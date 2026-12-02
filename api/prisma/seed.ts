// Carga inicial do banco: catálogo, cupons, uma conta de cliente, a conta de
// administração e alguns pedidos de exemplo para o painel não começar vazio.
// Rode com: npm run db:seed  (apaga os dados e cria tudo de novo)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import bcrypt from 'bcryptjs';
import { db } from '../src/db.ts';
import { calcularFrete, calcularTotais, numeroPedido } from '../src/regras.ts';

type ProdutoSite = { id: string; nome: string; descricao: string; preco: number; img: string; categoria: string; linha: 'prata' | 'dourado'; estoque: number };
type CategoriaSite = { nome: string; singular: string; prata: { nome: string; descricao: string }; dourado: { nome: string; descricao: string } };

// O catálogo do site é um arquivo JS que cria window.CATALOGO.
// Executamos ele numa "caixa" isolada para ler os dados sem duplicar nada.
function lerCatalogoDoSite() {
  const caminho = fileURLToPath(new URL('../../js/catalogo.js', import.meta.url));
  const caixa = { window: {} as { CATALOGO?: { categorias: Record<string, CategoriaSite>; produtos: ProdutoSite[] } } };
  vm.runInNewContext(readFileSync(caminho, 'utf8'), caixa);
  if (!caixa.window.CATALOGO) throw new Error('Não foi possível ler js/catalogo.js');
  return caixa.window.CATALOGO;
}

export const CONTAS_DEMO = {
  admin: { nome: 'Luiza (administração)', email: 'admin@eclat.com', senha: 'eclat2025' },
  cliente: { nome: 'Luiza Soares', email: 'luiza@eclat.com', senha: '123456' },
};

export async function semear() {
  const catalogo = lerCatalogoDoSite();

  // apaga na ordem certa por causa das chaves estrangeiras
  await db.historicoStatus.deleteMany();
  await db.itemPedido.deleteMany();
  await db.pedido.deleteMany();
  await db.favorito.deleteMany();
  await db.endereco.deleteMany();
  await db.usuario.deleteMany();
  await db.produto.deleteMany();
  await db.colecao.deleteMany();
  await db.categoria.deleteMany();
  await db.cupom.deleteMany();
  // os números dos pedidos voltam a começar em EC10451
  await db.$executeRawUnsafe('ALTER SEQUENCE "Pedido_id_seq" RESTART WITH 1');

  for (const [slug, c] of Object.entries(catalogo.categorias)) {
    await db.categoria.create({
      data: {
        slug, nome: c.nome, singular: c.singular,
        colecoes: { create: [
          { linha: 'PRATA', nome: c.prata.nome, descricao: c.prata.descricao },
          { linha: 'DOURADO', nome: c.dourado.nome, descricao: c.dourado.descricao },
        ] },
      },
    });
  }

  await db.produto.createMany({
    data: catalogo.produtos.map((p) => ({
      id: p.id, nome: p.nome, descricao: p.descricao,
      precoCentavos: Math.round(p.preco * 100),
      img: p.img, categoriaSlug: p.categoria,
      linha: p.linha === 'prata' ? 'PRATA' : 'DOURADO',
      estoque: p.estoque,
    })),
  });

  await db.cupom.createMany({
    data: [
      { codigo: 'ECLAT10', tipo: 'PORCENTO', valor: 10, descricao: '10% de desconto' },
      { codigo: 'BEMVINDA15', tipo: 'PORCENTO', valor: 15, descricao: '15% na primeira compra' },
      { codigo: 'FRETEGRATIS', tipo: 'FRETE', valor: 0, descricao: 'Frete grátis' },
    ],
  });

  await db.usuario.create({
    data: { nome: CONTAS_DEMO.admin.nome, email: CONTAS_DEMO.admin.email, senhaHash: await bcrypt.hash(CONTAS_DEMO.admin.senha, 10), papel: 'ADMIN' },
  });
  const endereco = { cep: '06320-010', rua: 'Estrada da Aldeinha', numero: '1016', complemento: '', bairro: 'Aldeia', cidade: 'Carapicuíba', uf: 'SP' };
  const cliente = await db.usuario.create({
    data: {
      nome: CONTAS_DEMO.cliente.nome, email: CONTAS_DEMO.cliente.email, telefone: '(11) 98765-4321',
      senhaHash: await bcrypt.hash(CONTAS_DEMO.cliente.senha, 10),
      endereco: { create: endereco },
    },
  });

  // pedidos de exemplo, em status diferentes
  const exemplos: { itens: string[]; status: 'ENTREGUE' | 'ENVIADO' | 'AGUARDANDO'; pagamento: 'CARTAO' | 'PIX' | 'BOLETO'; diasAtras: number }[] = [
    { itens: ['colares-dourado-lumiere', 'brincos-dourado-calisson'], status: 'ENTREGUE', pagamento: 'CARTAO', diasAtras: 21 },
    { itens: ['relogios-dourado-charme'], status: 'ENVIADO', pagamento: 'PIX', diasAtras: 4 },
    { itens: ['braceletes-dourado-lys-blanc'], status: 'AGUARDANDO', pagamento: 'BOLETO', diasAtras: 1 },
  ];
  const fluxo = ['APROVADO', 'SEPARACAO', 'ENVIADO', 'ENTREGUE'] as const;
  for (const ex of exemplos) {
    const produtos = await db.produto.findMany({ where: { id: { in: ex.itens } } });
    const itens = produtos.map((p) => ({ produtoId: p.id, nome: p.nome, precoUnitarioCentavos: p.precoCentavos, quantidade: 1, precoGravacaoCentavos: 0 }));
    const sub = itens.reduce((s, i) => s + i.precoUnitarioCentavos, 0);
    const opcao = calcularFrete(endereco.cep, sub)!.opcoes[0];
    const totais = calcularTotais({ itens, cupom: null, pagamento: ex.pagamento, frete: opcao });
    const criado = new Date(Date.now() - ex.diasAtras * 86_400_000);
    const etapas = ex.status === 'AGUARDANDO' ? ['AGUARDANDO' as const] : fluxo.slice(0, fluxo.indexOf(ex.status) + 1);
    const pedido = await db.pedido.create({
      data: {
        usuarioId: cliente.id, status: ex.status, pagamento: ex.pagamento, parcelas: ex.pagamento === 'CARTAO' ? 3 : 1,
        entrega: 'NORMAL', prazoDias: opcao.dias, ...totais, endereco, criadoEm: criado,
        itens: { create: itens },
        historico: { create: etapas.map((status, i) => ({ status, quando: new Date(criado.getTime() + i * 86_400_000) })) },
      },
    });
    console.log(`  pedido ${numeroPedido(pedido.id)} (${ex.status})`);
  }

  console.log(`Banco pronto: ${catalogo.produtos.length} produtos, 3 cupons, 2 contas e ${exemplos.length} pedidos.`);
}

// Quando rodado direto pelo terminal (e não importado pelos testes)
// Com --se-vazio (usado no Docker), só preenche se o banco ainda não tiver produtos.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  (async () => {
    if (process.argv.includes('--se-vazio') && (await db.produto.count()) > 0) {
      console.log('O banco já tem dados; carga inicial ignorada.');
      return;
    }
    await semear();
  })()
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => db.$disconnect());
}
