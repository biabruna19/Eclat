import { beforeEach, describe, expect, it } from 'vitest';
import { api, CONTAS_DEMO, entrar, enderecoSP, semear } from './ajuda.ts';

beforeEach(semear);

describe('cadastro e login', () => {
  it('cria conta e já devolve um token que funciona', async () => {
    const r = await api().post('/auth/cadastro').send({ nome: '  Ana Clara ', email: 'ANA@exemplo.com', senha: 'segredo1' }).expect(201);
    expect(r.body.usuario).toMatchObject({ nome: 'Ana Clara', email: 'ana@exemplo.com', papel: 'CLIENTE', endereco: null });
    expect(r.body.usuario).not.toHaveProperty('senhaHash');
    const eu = await api().get('/conta').set('Authorization', `Bearer ${r.body.token}`).expect(200);
    expect(eu.body.email).toBe('ana@exemplo.com');
  });

  it('não aceita e-mail repetido nem dados inválidos', async () => {
    await api().post('/auth/cadastro').send({ nome: 'Outra', email: CONTAS_DEMO.cliente.email, senha: '123456' }).expect(409);
    const r = await api().post('/auth/cadastro').send({ nome: '', email: 'sem-arroba', senha: '123' }).expect(400);
    expect(r.body.campos.map((c: { campo: string }) => c.campo).sort()).toEqual(['email', 'nome', 'senha']);
  });

  it('login certo e errado (mesma mensagem para e-mail ou senha)', async () => {
    const ok = await api().post('/auth/entrar').send({ email: 'LUIZA@eclat.com', senha: '123456' }).expect(200);
    expect(ok.body.usuario.endereco.cidade).toBe('Carapicuíba');
    const a = await api().post('/auth/entrar').send({ email: 'luiza@eclat.com', senha: 'errada' }).expect(401);
    const b = await api().post('/auth/entrar').send({ email: 'ninguem@eclat.com', senha: 'errada' }).expect(401);
    expect(a.body.erro).toBe(b.body.erro);
  });

  it('rotas da conta exigem token válido', async () => {
    await api().get('/conta').expect(401);
    await api().get('/conta').set('Authorization', 'Bearer token-falso').expect(401);
  });
});

describe('minha conta', () => {
  it('atualiza dados e endereço', async () => {
    const token = await entrar(CONTAS_DEMO.cliente);
    const r = await api().patch('/conta').set('Authorization', `Bearer ${token}`).send({ telefone: '(11) 90000-0000', endereco: enderecoSP }).expect(200);
    expect(r.body.telefone).toBe('(11) 90000-0000');
    expect(r.body.endereco).toMatchObject({ cidade: 'São Paulo', uf: 'SP' });
  });

  it('favoritos: salvar, listar e tirar', async () => {
    const token = await entrar(CONTAS_DEMO.cliente);
    const auth = { Authorization: `Bearer ${token}` };
    await api().put('/conta/favoritos/aneis-dourado-calme').set(auth).expect(204);
    await api().put('/conta/favoritos/aneis-dourado-calme').set(auth).expect(204); // repetir não duplica
    await api().put('/conta/favoritos/nao-existe').set(auth).expect(404);
    let lista = await api().get('/conta/favoritos').set(auth).expect(200);
    expect(lista.body.map((p: { id: string }) => p.id)).toEqual(['aneis-dourado-calme']);
    await api().delete('/conta/favoritos/aneis-dourado-calme').set(auth).expect(204);
    lista = await api().get('/conta/favoritos').set(auth).expect(200);
    expect(lista.body).toEqual([]);
  });
});
