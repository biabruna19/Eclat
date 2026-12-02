import { beforeEach, describe, expect, it } from 'vitest';
import { api, CONTAS_DEMO, entrar, semear } from './ajuda.ts';

let adm: { Authorization: string };
beforeEach(async () => {
  await semear();
  adm = { Authorization: `Bearer ${await entrar(CONTAS_DEMO.admin)}` };
});

describe('administração', () => {
  it('cliente não entra no painel', async () => {
    const cliente = await entrar(CONTAS_DEMO.cliente);
    await api().get('/admin/resumo').set('Authorization', `Bearer ${cliente}`).expect(403);
    await api().get('/admin/resumo').expect(401);
  });

  it('resumo com pedidos, vendas e estoque', async () => {
    const r = await api().get('/admin/resumo').set(adm).expect(200);
    expect(r.body.pedidosPorStatus).toEqual({ ENTREGUE: 1, ENVIADO: 1, AGUARDANDO: 1 });
    expect(r.body.vendasPagas.pedidos).toBe(2);
    expect(r.body.clientes).toBe(1);
  });

  it('cadastra, edita, ajusta estoque e desativa um produto', async () => {
    const novo = { id: 'aneis-dourado-aurora', nome: 'Aurora', descricao: 'Anel teste', precoCentavos: 35000, img: 'imagens/produtos/aneis/calme.webp', categoria: 'aneis', linha: 'dourado', estoque: 2 };
    await api().post('/admin/produtos').set(adm).send(novo).expect(201);
    await api().post('/admin/produtos').set(adm).send(novo).expect(409);
    await api().get('/produtos/aneis-dourado-aurora').expect(200);

    const editado = await api().patch('/admin/produtos/aneis-dourado-aurora').set(adm).send({ precoCentavos: 39900 }).expect(200);
    expect(editado.body.precoCentavos).toBe(39900);
    expect(editado.body.estoque).toBe(2); // editar o preço não mexe no estoque

    const mais = await api().patch('/admin/produtos/aneis-dourado-aurora/estoque').set(adm).send({ ajuste: 3 }).expect(200);
    expect(mais.body.estoque).toBe(5);
    await api().patch('/admin/produtos/aneis-dourado-aurora/estoque').set(adm).send({ ajuste: -9 }).expect(400);
    await api().patch('/admin/produtos/aneis-dourado-aurora/estoque').set(adm).send({ estoque: 1, ajuste: 1 }).expect(400);

    await api().delete('/admin/produtos/aneis-dourado-aurora').set(adm).expect(204);
    await api().get('/produtos/aneis-dourado-aurora').expect(404); // some da loja
    const todos = await api().get('/admin/produtos').set(adm).query({ busca: 'aurora' }).expect(200);
    expect(todos.body[0]).toMatchObject({ id: 'aneis-dourado-aurora', ativo: false }); // mas continua no painel
  });

  it('valida o produto novo', async () => {
    const r = await api().post('/admin/produtos').set(adm).send({ id: 'Com Espaço', nome: 'X', precoCentavos: 10, categoria: 'aneis', linha: 'ouro' }).expect(400);
    const campos = r.body.campos.map((c: { campo: string }) => c.campo);
    expect(campos).toEqual(expect.arrayContaining(['id', 'descricao', 'precoCentavos', 'img', 'linha']));
    await api().post('/admin/produtos').set(adm).send({ id: 'x-y-z', nome: 'X', descricao: 'd', precoCentavos: 1000, img: 'a.webp', categoria: 'sapatos', linha: 'prata' }).expect(400);
  });

  it('segue o fluxo de status e registra o histórico', async () => {
    const aprovado = await api().patch('/admin/pedidos/EC10453/status').set(adm).send({ status: 'APROVADO' }).expect(200);
    expect(aprovado.body.historico.map((h: { status: string }) => h.status)).toEqual(['AGUARDANDO', 'APROVADO']);
    const pulo = await api().patch('/admin/pedidos/EC10453/status').set(adm).send({ status: 'ENTREGUE' }).expect(409);
    expect(pulo.body.erro).toMatch(/APROVADO para ENTREGUE/);
    await api().patch('/admin/pedidos/EC10451/status').set(adm).send({ status: 'CANCELADO' }).expect(409); // já entregue
    await api().patch('/admin/pedidos/EC99999/status').set(adm).send({ status: 'APROVADO' }).expect(404);
  });

  it('lista e busca pedidos por status, número ou cliente', async () => {
    const todos = await api().get('/admin/pedidos').set(adm).expect(200);
    expect(todos.body.total).toBe(3);
    const aguardando = await api().get('/admin/pedidos').set(adm).query({ status: 'AGUARDANDO' }).expect(200);
    expect(aguardando.body.itens.map((p: { numero: string }) => p.numero)).toEqual(['EC10453']);
    const porNumero = await api().get('/admin/pedidos').set(adm).query({ busca: 'ec10452' }).expect(200);
    expect(porNumero.body.itens[0].numero).toBe('EC10452');
    const porNome = await api().get('/admin/pedidos').set(adm).query({ busca: 'luiza' }).expect(200);
    expect(porNome.body.total).toBe(3);
  });
});
