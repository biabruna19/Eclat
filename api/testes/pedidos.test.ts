import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db.ts';
import { api, CONTAS_DEMO, entrar, enderecoSP, semear } from './ajuda.ts';

let auth: { Authorization: string };
beforeEach(async () => {
  await semear();
  auth = { Authorization: `Bearer ${await entrar(CONTAS_DEMO.cliente)}` };
});
const estoque = async (id: string) => (await db.produto.findUniqueOrThrow({ where: { id } })).estoque;
const pedido = (extra: object = {}) => ({
  itens: [{ produtoId: 'aneis-dourado-calme', quantidade: 2, tamanho: 16, gravacao: { texto: 'B & L', fonte: 'cursiva' } }],
  pagamento: { forma: 'CARTAO', parcelas: 3 },
  entrega: 'NORMAL',
  endereco: enderecoSP,
  ...extra,
});

describe('finalizar compra', () => {
  it('calcula tudo no servidor, aprova o cartão e baixa o estoque', async () => {
    const antes = await estoque('aneis-dourado-calme');
    const r = await api().post('/pedidos').set(auth).send(pedido()).expect(201);
    // 2 x (495,00 + 49,00 de gravação) = 1.088,00 → frete padrão grátis
    expect(r.body.valores).toEqual({ subtotalCentavos: 108800, descontoCupomCentavos: 0, descontoPixCentavos: 0, freteCentavos: 0, totalCentavos: 108800 });
    expect(r.body).toMatchObject({ numero: 'EC10454', status: 'APROVADO', pagamento: { forma: 'CARTAO', parcelas: 3 } });
    expect(r.body.itens[0]).toMatchObject({ tamanho: 16, gravacao: { texto: 'B & L', fonte: 'cursiva', precoCentavos: 4900 } });
    expect(r.body.entrega.endereco.uf).toBe('SP');
    expect(await estoque('aneis-dourado-calme')).toBe(antes - 2);
  });

  it('ignora preço enviado pelo navegador', async () => {
    const r = await api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'colares-dourado-lumiere', quantidade: 1, precoCentavos: 1 }] })).expect(201);
    expect(r.body.itens[0].precoUnitarioCentavos).toBe(60000);
  });

  it('Pix com cupom: 10% e depois 5% e fica aguardando pagamento', async () => {
    const r = await api().post('/pedidos').set(auth).send(pedido({
      itens: [{ produtoId: 'colares-dourado-lumiere', quantidade: 1 }], cupom: 'eclat10', pagamento: { forma: 'PIX' },
    })).expect(201);
    expect(r.body.valores).toEqual({ subtotalCentavos: 60000, descontoCupomCentavos: 6000, descontoPixCentavos: 2700, freteCentavos: 1990, totalCentavos: 53290 });
    expect(r.body.status).toBe('AGUARDANDO');
    expect(r.body.cupom).toBe('ECLAT10');
  });

  it('cupom de frete grátis e entrega expressa', async () => {
    const base = { itens: [{ produtoId: 'colares-dourado-lumiere', quantidade: 1 }], cupom: 'FRETEGRATIS', pagamento: { forma: 'BOLETO' } };
    const normal = await api().post('/pedidos').set(auth).send(pedido(base)).expect(201);
    expect(normal.body.valores.freteCentavos).toBe(0);
    const expressa = await api().post('/pedidos').set(auth).send(pedido({ ...base, entrega: 'EXPRESSA' })).expect(201);
    expect(expressa.body.valores.freteCentavos).toBe(3582);
  });

  it('valida regras da peça: tamanho do anel e gravação', async () => {
    const semAro = await api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'aneis-dourado-calme', quantidade: 1 }] })).expect(400);
    expect(semAro.body.erro).toMatch(/tamanho do aro/);
    const gravarColar = await api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'colares-dourado-lumiere', quantidade: 1, gravacao: { texto: 'Oi' } }] })).expect(400);
    expect(gravarColar.body.erro).toMatch(/não aceita gravação/);
    const longa = await api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'aneis-dourado-calme', quantidade: 1, tamanho: 16, gravacao: { texto: 'texto grande demais' } }] })).expect(400);
    expect(longa.body.campos[0].mensagem).toMatch(/12 caracteres/);
    await api().post('/pedidos').set(auth).send(pedido({ cupom: 'FALSO' })).expect(400);
    await api().post('/pedidos').set(auth).send(pedido({ itens: [] })).expect(400);
  });

  it('não parcela além do permitido', async () => {
    const r = await api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'aneis-dourado-bonne', quantidade: 1, tamanho: 14 }], pagamento: { forma: 'CARTAO', parcelas: 10 } })).expect(400);
    expect(r.body.erro).toBe('Esse valor pode ser parcelado em até 6x.'); // 299,00 + 19,90 de frete
  });

  it('sem estoque: recusa e não baixa nada (transação)', async () => {
    await db.produto.update({ where: { id: 'brincos-dourado-calisson' }, data: { estoque: 1 } });
    const antes = await estoque('aneis-dourado-calme');
    const r = await api().post('/pedidos').set(auth).send(pedido({
      itens: [{ produtoId: 'aneis-dourado-calme', quantidade: 1, tamanho: 15 }, { produtoId: 'brincos-dourado-calisson', quantidade: 2 }],
    })).expect(409);
    expect(r.body.erro).toMatch(/Só restam 1/);
    expect(await estoque('aneis-dourado-calme')).toBe(antes); // o primeiro item também voltou
    expect(await db.pedido.count()).toBe(3);
  });

  it('duas compras ao mesmo tempo da última peça: só uma passa', async () => {
    await db.produto.update({ where: { id: 'colares-dourado-lumiere' }, data: { estoque: 1 } });
    const compra = () => api().post('/pedidos').set(auth).send(pedido({ itens: [{ produtoId: 'colares-dourado-lumiere', quantidade: 1 }] }));
    const [a, b] = await Promise.all([compra(), compra()]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await estoque('colares-dourado-lumiere')).toBe(0);
  });
});

describe('meus pedidos', () => {
  it('lista e mostra só os meus', async () => {
    const lista = await api().get('/pedidos').set(auth).expect(200);
    expect(lista.body.map((p: { numero: string }) => p.numero)).toEqual(['EC10453', 'EC10452', 'EC10451']);
    expect(lista.body[2].historico.map((h: { status: string }) => h.status)).toEqual(['APROVADO', 'SEPARACAO', 'ENVIADO', 'ENTREGUE']);
    const outra = await api().post('/auth/cadastro').send({ nome: 'Outra', email: 'outra@exemplo.com', senha: '123456' });
    await api().get('/pedidos/EC10451').set('Authorization', `Bearer ${outra.body.token}`).expect(404);
  });

  it('cancela antes do pagamento e devolve o estoque; depois de pago não', async () => {
    const antes = await estoque('braceletes-dourado-lys-blanc');
    const r = await api().post('/pedidos/EC10453/cancelar').set(auth).expect(200);
    expect(r.body.status).toBe('CANCELADO');
    expect(await estoque('braceletes-dourado-lys-blanc')).toBe(antes + 1);
    await api().post('/pedidos/EC10452/cancelar').set(auth).expect(409);
  });
});
