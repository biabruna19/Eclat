// Regras de pedidos que usam o banco: criar e cancelar/mudar status.
import type { z } from 'zod';
import { db } from './db.ts';
import { ErroApi } from './erros.ts';
import type * as esquemas from './esquemas.ts';
import * as formatar from './formatar.ts';
import type { StatusPedido } from './generated/prisma/enums.ts';
import { aceitaGravacao, calcularFrete, calcularTotais, parcelasMaximas, PRECO_GRAVACAO, precisaTamanho } from './regras.ts';

type NovoPedido = z.infer<typeof esquemas.novoPedido>;

export async function criarPedido(usuarioId: string, dados: NovoPedido) {
  // 1) Busca os produtos no banco. Preço e estoque vêm SEMPRE daqui, nunca do navegador.
  const ids = [...new Set(dados.itens.map((i) => i.produtoId))];
  const produtos = await db.produto.findMany({ where: { id: { in: ids }, ativo: true } });
  const porId = new Map(produtos.map((p) => [p.id, p]));

  const itens = dados.itens.map((item) => {
    const p = porId.get(item.produtoId);
    if (!p) throw new ErroApi(400, `Produto "${item.produtoId}" não existe ou saiu de linha.`);
    if (precisaTamanho(p.categoriaSlug) && !item.tamanho) throw new ErroApi(400, `Escolha o tamanho do aro de "${p.nome}".`);
    if (!precisaTamanho(p.categoriaSlug) && item.tamanho) throw new ErroApi(400, `"${p.nome}" não tem opção de tamanho.`);
    if (item.gravacao && !aceitaGravacao(p.categoriaSlug)) throw new ErroApi(400, `"${p.nome}" não aceita gravação.`);
    return {
      produtoId: p.id,
      nome: p.nome,
      precoUnitarioCentavos: p.precoCentavos,
      quantidade: item.quantidade,
      tamanho: item.tamanho ?? null,
      gravacaoTexto: item.gravacao?.texto ?? null,
      gravacaoFonte: item.gravacao?.fonte ?? null,
      precoGravacaoCentavos: item.gravacao ? PRECO_GRAVACAO : 0,
    };
  });

  // 2) Cupom
  let cupom = null;
  if (dados.cupom) {
    cupom = await db.cupom.findFirst({ where: { codigo: dados.cupom, ativo: true } });
    if (!cupom) throw new ErroApi(400, 'Cupom inválido ou expirado.');
  }

  // 3) Frete, totais e parcelas
  const subtotalBruto = itens.reduce((s, i) => s + (i.precoUnitarioCentavos + i.precoGravacaoCentavos) * i.quantidade, 0);
  const frete = calcularFrete(dados.endereco.cep, subtotalBruto)!.opcoes.find((o) => o.tipo === dados.entrega)!;
  const totais = calcularTotais({ itens, cupom, pagamento: dados.pagamento.forma, frete });
  const parcelas = dados.pagamento.forma === 'CARTAO' ? dados.pagamento.parcelas : 1;
  if (parcelas > parcelasMaximas(totais.totalCentavos)) {
    throw new ErroApi(400, `Esse valor pode ser parcelado em até ${parcelasMaximas(totais.totalCentavos)}x.`);
  }
  // cartão é aprovado na hora (simulação); Pix e boleto aguardam o pagamento
  const status: StatusPedido = dados.pagamento.forma === 'CARTAO' ? 'APROVADO' : 'AGUARDANDO';

  // 4) Transação: baixa o estoque e grava o pedido. Se algo falhar, nada é salvo.
  const qtdPorProduto = new Map<string, number>();
  for (const i of itens) qtdPorProduto.set(i.produtoId, (qtdPorProduto.get(i.produtoId) ?? 0) + i.quantidade);

  const criado = await db.$transaction(async (tx) => {
    for (const [produtoId, qtd] of qtdPorProduto) {
      // só diminui se ainda houver estoque suficiente (checagem e baixa num passo só)
      const r = await tx.produto.updateMany({ where: { id: produtoId, estoque: { gte: qtd } }, data: { estoque: { decrement: qtd } } });
      if (r.count === 0) {
        const p = await tx.produto.findUnique({ where: { id: produtoId } });
        throw new ErroApi(409, p && p.estoque > 0 ? `Só restam ${p.estoque} unidade(s) de "${p.nome}".` : `"${p?.nome ?? produtoId}" esgotou.`);
      }
    }
    return tx.pedido.create({
      data: {
        usuarioId,
        status,
        pagamento: dados.pagamento.forma,
        parcelas,
        entrega: frete.tipo,
        prazoDias: frete.dias,
        ...totais,
        cupomCodigo: cupom?.codigo ?? null,
        endereco: dados.endereco,
        presente: dados.presente ?? undefined,
        itens: { create: itens },
        historico: { create: { status } },
      },
      include: formatar.incluirPedido,
    });
  });
  return formatar.pedido(criado);
}

// Muda o status e registra no histórico. Ao cancelar, devolve as peças ao estoque.
export async function aplicarStatus(id: number, para: StatusPedido) {
  return db.$transaction(async (tx) => {
    const atualizado = await tx.pedido.update({
      where: { id },
      data: { status: para, historico: { create: { status: para } } },
      include: formatar.incluirPedido,
    });
    if (para === 'CANCELADO') {
      for (const item of atualizado.itens) {
        await tx.produto.update({ where: { id: item.produtoId }, data: { estoque: { increment: item.quantidade } } });
      }
    }
    return formatar.pedido(atualizado);
  });
}

