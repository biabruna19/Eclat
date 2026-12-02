// Converte os registros do banco no formato que a API devolve.
// Assim o JSON fica estável mesmo se o banco mudar por dentro.
import type { Prisma } from './generated/prisma/client.ts';
import { numeroPedido, parcelasMaximas } from './regras.ts';

export const linhaTexto = (l: 'PRATA' | 'DOURADO') => (l === 'PRATA' ? 'prata' : 'dourado') as 'prata' | 'dourado';

type ProdutoComColecao = Prisma.ProdutoGetPayload<{ include: { categoria: { include: { colecoes: true } } } }>;

export function produto(p: ProdutoComColecao) {
  return {
    id: p.id,
    nome: p.nome,
    descricao: p.descricao,
    precoCentavos: p.precoCentavos,
    parcelasSemJuros: parcelasMaximas(p.precoCentavos),
    img: p.img,
    categoria: p.categoriaSlug,
    linha: linhaTexto(p.linha),
    colecao: p.categoria.colecoes.find((c) => c.linha === p.linha)?.nome ?? null,
    estoque: p.estoque,
    disponivel: p.ativo && p.estoque > 0,
    ...(p.ativo ? {} : { ativo: false }),
  };
}
export const incluirColecao = { categoria: { include: { colecoes: true } } } as const;

type PedidoCompleto = Prisma.PedidoGetPayload<{ include: { itens: true; historico: true; usuario: true } }>;

export function pedido(p: PedidoCompleto) {
  return {
    numero: numeroPedido(p.id),
    status: p.status,
    criadoEm: p.criadoEm,
    cliente: { nome: p.usuario.nome, email: p.usuario.email },
    pagamento: { forma: p.pagamento, parcelas: p.parcelas },
    entrega: { tipo: p.entrega, prazoDias: p.prazoDias, endereco: p.endereco },
    presente: p.presente,
    cupom: p.cupomCodigo,
    itens: p.itens.map((i) => ({
      produtoId: i.produtoId,
      nome: i.nome,
      quantidade: i.quantidade,
      precoUnitarioCentavos: i.precoUnitarioCentavos,
      ...(i.tamanho ? { tamanho: i.tamanho } : {}),
      ...(i.gravacaoTexto ? { gravacao: { texto: i.gravacaoTexto, fonte: i.gravacaoFonte, precoCentavos: i.precoGravacaoCentavos } } : {}),
    })),
    valores: {
      subtotalCentavos: p.subtotalCentavos,
      descontoCupomCentavos: p.descontoCupomCentavos,
      descontoPixCentavos: p.descontoPixCentavos,
      freteCentavos: p.freteCentavos,
      totalCentavos: p.totalCentavos,
    },
    historico: [...p.historico].sort((a, b) => +a.quando - +b.quando).map((h) => ({ status: h.status, quando: h.quando })),
  };
}
export const incluirPedido = { itens: true, historico: true, usuario: true } as const;

type UsuarioComEndereco = Prisma.UsuarioGetPayload<{ include: { endereco: true } }>;

export function usuario(u: UsuarioComEndereco) {
  const { id: _id, usuarioId: _u, ...endereco } = u.endereco ?? ({} as NonNullable<UsuarioComEndereco['endereco']>);
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    telefone: u.telefone,
    papel: u.papel,
    endereco: u.endereco ? endereco : null,
    criadoEm: u.criadoEm,
  };
}
