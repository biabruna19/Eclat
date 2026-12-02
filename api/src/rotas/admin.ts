import { Router } from 'express';
import { db } from '../db.ts';
import { autenticar, exigirAdmin } from '../auth.ts';
import { ErroApi, naoEncontrado } from '../erros.ts';
import * as esquemas from '../esquemas.ts';
import * as formatar from '../formatar.ts';
import type { Prisma } from '../generated/prisma/client.ts';
import { aplicarStatus } from '../pedidos.ts';
import { idDoNumero, numeroPedido, podeMudarStatus } from '../regras.ts';

export const admin = Router();
admin.use(autenticar, exigirAdmin);

// Números para o topo do painel
admin.get('/resumo', async (_req, res) => {
  const [porStatus, vendas, esgotados, estoqueBaixo, clientes] = await Promise.all([
    db.pedido.groupBy({ by: ['status'], _count: true }),
    db.pedido.aggregate({ where: { status: { notIn: ['CANCELADO', 'AGUARDANDO'] } }, _sum: { totalCentavos: true }, _count: true }),
    db.produto.count({ where: { ativo: true, estoque: 0 } }),
    db.produto.findMany({ where: { ativo: true, estoque: { gt: 0, lte: 3 } }, select: { id: true, nome: true, estoque: true }, orderBy: { estoque: 'asc' } }),
    db.usuario.count({ where: { papel: 'CLIENTE' } }),
  ]);
  res.json({
    pedidosPorStatus: Object.fromEntries(porStatus.map((s) => [s.status, s._count])),
    vendasPagas: { pedidos: vendas._count, totalCentavos: vendas._sum.totalCentavos ?? 0 },
    produtosEsgotados: esgotados,
    estoqueBaixo,
    clientes,
  });
});

// ---------- Produtos ----------
admin.get('/produtos', async (req, res) => {
  const busca = typeof req.query.busca === 'string' ? req.query.busca.trim() : '';
  const categoria = typeof req.query.categoria === 'string' ? req.query.categoria : undefined;
  const lista = await db.produto.findMany({
    where: { ...(categoria ? { categoriaSlug: categoria } : {}), ...(busca ? { nome: { contains: busca, mode: 'insensitive' } } : {}) },
    include: formatar.incluirColecao,
    orderBy: [{ categoriaSlug: 'asc' }, { nome: 'asc' }],
  });
  res.json(lista.map(formatar.produto));
});

admin.post('/produtos', async (req, res) => {
  const d = esquemas.produtoAdmin.parse(req.body);
  if (!(await db.categoria.findUnique({ where: { slug: d.categoria } }))) throw new ErroApi(400, `Categoria "${d.categoria}" não existe.`);
  if (await db.produto.findUnique({ where: { id: d.id } })) throw new ErroApi(409, 'Já existe um produto com esse código.');
  const p = await db.produto.create({
    data: { id: d.id, nome: d.nome, descricao: d.descricao, precoCentavos: d.precoCentavos, img: d.img, categoriaSlug: d.categoria, linha: d.linha, estoque: d.estoque },
    include: formatar.incluirColecao,
  });
  res.status(201).json(formatar.produto(p));
});

admin.patch('/produtos/:id', async (req, res) => {
  const d = esquemas.editarProduto.parse(req.body);
  if (!(await db.produto.findUnique({ where: { id: req.params.id } }))) throw naoEncontrado('Produto');
  const { categoria, ...resto } = d;
  const p = await db.produto.update({
    where: { id: req.params.id },
    data: { ...resto, ...(categoria ? { categoriaSlug: categoria } : {}) },
    include: formatar.incluirColecao,
  });
  res.json(formatar.produto(p));
});

admin.patch('/produtos/:id/estoque', async (req, res) => {
  const d = esquemas.ajustarEstoque.parse(req.body);
  const atual = await db.produto.findUnique({ where: { id: req.params.id } });
  if (!atual) throw naoEncontrado('Produto');
  const novo = d.estoque ?? atual.estoque + (d.ajuste ?? 0);
  if (novo < 0) throw new ErroApi(400, `O estoque não pode ficar negativo (hoje tem ${atual.estoque}).`);
  const p = await db.produto.update({ where: { id: atual.id }, data: { estoque: novo }, include: formatar.incluirColecao });
  res.json(formatar.produto(p));
});

// "Remover" só desativa: o produto some da loja, mas os pedidos antigos continuam com ele
admin.delete('/produtos/:id', async (req, res) => {
  const r = await db.produto.updateMany({ where: { id: req.params.id }, data: { ativo: false } });
  if (r.count === 0) throw naoEncontrado('Produto');
  res.status(204).end();
});

// ---------- Pedidos ----------
admin.get('/pedidos', async (req, res) => {
  const f = esquemas.filtrosPedidosAdmin.parse(req.query);
  const idBusca = f.busca ? idDoNumero(f.busca) : null;
  const onde: Prisma.PedidoWhereInput = {
    ...(f.status ? { status: f.status } : {}),
    ...(f.busca
      ? { OR: [...(idBusca ? [{ id: idBusca }] : []), { usuario: { nome: { contains: f.busca, mode: 'insensitive' as const } } }, { usuario: { email: { contains: f.busca, mode: 'insensitive' as const } } }] }
      : {}),
  };
  const [total, lista] = await Promise.all([
    db.pedido.count({ where: onde }),
    db.pedido.findMany({ where: onde, include: formatar.incluirPedido, orderBy: { id: 'desc' }, skip: (f.pagina - 1) * f.porPagina, take: f.porPagina }),
  ]);
  res.json({ itens: lista.map(formatar.pedido), total, pagina: f.pagina, paginas: Math.max(1, Math.ceil(total / f.porPagina)) });
});

async function pedidoPorNumero(numero: string) {
  const id = idDoNumero(numero);
  const p = id ? await db.pedido.findUnique({ where: { id }, include: formatar.incluirPedido }) : null;
  if (!p) throw naoEncontrado('Pedido');
  return p;
}

admin.get('/pedidos/:numero', async (req, res) => {
  res.json(formatar.pedido(await pedidoPorNumero(req.params.numero)));
});

admin.patch('/pedidos/:numero/status', async (req, res) => {
  const { status } = esquemas.mudarStatus.parse(req.body);
  const p = await pedidoPorNumero(req.params.numero);
  if (!podeMudarStatus(p.status, status)) {
    throw new ErroApi(409, `Não dá para mudar o pedido ${numeroPedido(p.id)} de ${p.status} para ${status}.`);
  }
  res.json(await aplicarStatus(p.id, status));
});
