import { Router } from 'express';
import { db } from '../db.ts';
import { naoEncontrado, ErroApi } from '../erros.ts';
import * as esquemas from '../esquemas.ts';
import * as formatar from '../formatar.ts';
import type { Prisma } from '../generated/prisma/client.ts';
import { calcularFrete } from '../regras.ts';

export const publico = Router();

// Categorias com as duas coleções (prata e dourado) e quantas peças cada uma tem
publico.get('/categorias', async (_req, res) => {
  const categorias = await db.categoria.findMany({ include: { colecoes: true }, orderBy: { slug: 'asc' } });
  const contagem = await db.produto.groupBy({ by: ['categoriaSlug', 'linha'], where: { ativo: true }, _count: true });
  res.json(
    categorias.map((c) => ({
      slug: c.slug,
      nome: c.nome,
      singular: c.singular,
      colecoes: c.colecoes.map((col) => ({
        linha: formatar.linhaTexto(col.linha),
        nome: col.nome,
        descricao: col.descricao,
        pecas: contagem.find((x) => x.categoriaSlug === c.slug && x.linha === col.linha)?._count ?? 0,
      })),
    })),
  );
});

// Lista com filtros, busca, ordem e paginação
publico.get('/produtos', async (req, res) => {
  const f = esquemas.filtrosProdutos.parse(req.query);
  const onde: Prisma.ProdutoWhereInput = {
    ativo: true,
    ...(f.categoria ? { categoriaSlug: f.categoria } : {}),
    ...(f.linha ? { linha: f.linha } : {}),
    ...(f.disponiveis ? { estoque: { gt: 0 } } : {}),
    // cada palavra da busca precisa aparecer no nome, na descrição ou na categoria
    ...(f.busca
      ? {
          AND: f.busca.split(/\s+/).map((palavra) => ({
            OR: [
              { nome: { contains: palavra, mode: 'insensitive' as const } },
              { descricao: { contains: palavra, mode: 'insensitive' as const } },
              { categoria: { nome: { contains: palavra, mode: 'insensitive' as const } } },
            ],
          })),
        }
      : {}),
  };
  const ordem: Prisma.ProdutoOrderByWithRelationInput[] =
    f.ordem === 'menor' ? [{ precoCentavos: 'asc' }] : f.ordem === 'maior' ? [{ precoCentavos: 'desc' }] : f.ordem === 'nome' ? [{ nome: 'asc' }] : [{ categoriaSlug: 'asc' }, { linha: 'desc' }, { nome: 'asc' }];
  const [total, itens] = await Promise.all([
    db.produto.count({ where: onde }),
    db.produto.findMany({ where: onde, orderBy: ordem, skip: (f.pagina - 1) * f.porPagina, take: f.porPagina, include: formatar.incluirColecao }),
  ]);
  res.json({ itens: itens.map(formatar.produto), total, pagina: f.pagina, paginas: Math.max(1, Math.ceil(total / f.porPagina)) });
});

publico.get('/produtos/:id', async (req, res) => {
  const p = await db.produto.findFirst({ where: { id: req.params.id, ativo: true }, include: formatar.incluirColecao });
  if (!p) throw naoEncontrado('Produto');
  res.json(formatar.produto(p));
});

publico.get('/frete', (req, res) => {
  const f = esquemas.consultaFrete.parse(req.query);
  res.json(calcularFrete(f.cep, f.subtotalCentavos));
});

publico.get('/cupons/:codigo', async (req, res) => {
  const cupom = await db.cupom.findFirst({ where: { codigo: req.params.codigo.trim().toUpperCase(), ativo: true } });
  if (!cupom) throw new ErroApi(404, 'Cupom inválido ou expirado.');
  res.json({ codigo: cupom.codigo, tipo: cupom.tipo, valor: cupom.valor, descricao: cupom.descricao });
});
