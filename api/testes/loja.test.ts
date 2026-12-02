import { beforeAll, describe, expect, it } from 'vitest';
import { api, semear } from './ajuda.ts';

beforeAll(semear);

describe('rotas públicas da loja', () => {
  it('saúde: API e banco no ar', async () => {
    const r = await api().get('/saude').expect(200);
    expect(r.body).toEqual({ status: 'ok', banco: 'ok' });
  });

  it('categorias com as duas coleções e quantas peças têm', async () => {
    const r = await api().get('/categorias').expect(200);
    expect(r.body).toHaveLength(5);
    const aneis = r.body.find((c: { slug: string }) => c.slug === 'aneis');
    expect(aneis.colecoes).toEqual(expect.arrayContaining([expect.objectContaining({ linha: 'dourado', nome: 'Riviera', pecas: 12 })]));
  });

  it('lista com filtro, ordem e paginação', async () => {
    const r = await api().get('/produtos').query({ categoria: 'aneis', linha: 'dourado', ordem: 'menor', porPagina: 5 }).expect(200);
    expect(r.body.total).toBe(12);
    expect(r.body.paginas).toBe(3);
    expect(r.body.itens).toHaveLength(5);
    const precos = r.body.itens.map((p: { precoCentavos: number }) => p.precoCentavos);
    expect(precos).toEqual([...precos].sort((a, b) => a - b));
    expect(r.body.itens.every((p: { categoria: string; linha: string }) => p.categoria === 'aneis' && p.linha === 'dourado')).toBe(true);
  });

  it('busca por palavras sem diferenciar maiúsculas', async () => {
    const r = await api().get('/produtos').query({ busca: 'PÉROLAS' }).expect(200);
    expect(r.body.total).toBeGreaterThan(0);
    const nada = await api().get('/produtos').query({ busca: 'xyzabc' }).expect(200);
    expect(nada.body.total).toBe(0);
  });

  it('um produto, e 404 quando não existe', async () => {
    const r = await api().get('/produtos/aneis-dourado-calme').expect(200);
    expect(r.body).toMatchObject({ nome: 'Calme', colecao: 'Riviera', precoCentavos: 49500, disponivel: true });
    const e = await api().get('/produtos/nao-existe').expect(404);
    expect(e.body.erro).toBe('Produto não encontrado.');
  });

  it('frete pelo CEP e validação', async () => {
    const r = await api().get('/frete').query({ cep: '20000-000', subtotalCentavos: 10000 }).expect(200);
    expect(r.body.regiao).toBe('Rio de Janeiro e Espírito Santo');
    const e = await api().get('/frete').query({ cep: '123' }).expect(400);
    expect(e.body.campos[0]).toMatchObject({ campo: 'cep', mensagem: 'CEP deve ter 8 números.' });
  });

  it('cupom válido e inválido', async () => {
    await api().get('/cupons/eclat10').expect(200, { codigo: 'ECLAT10', tipo: 'PORCENTO', valor: 10, descricao: '10% de desconto' });
    await api().get('/cupons/NAOEXISTE').expect(404);
  });

  it('rota inexistente e JSON quebrado', async () => {
    await api().get('/nada').expect(404);
    const r = await api().post('/auth/entrar').set('Content-Type', 'application/json').send('{"email":').expect(400);
    expect(r.body.erro).toMatch(/JSON/);
  });

  it('documentação Swagger no ar', async () => {
    const r = await api().get('/openapi.json').expect(200);
    expect(r.body.info.title).toBe('API Éclat Joias');
  });
});
