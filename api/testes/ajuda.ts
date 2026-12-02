import request from 'supertest';
import { criarApp } from '../src/app.ts';
import { CONTAS_DEMO, semear } from '../prisma/seed.ts';

export const app = criarApp();
export const api = () => request(app);
export { CONTAS_DEMO, semear };

export async function entrar(conta: { email: string; senha: string }) {
  const r = await api().post('/auth/entrar').send({ email: conta.email, senha: conta.senha }).expect(200);
  return r.body.token as string;
}

export const enderecoSP = { cep: '01310-100', rua: 'Avenida Paulista', numero: '1000', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'sp' };
