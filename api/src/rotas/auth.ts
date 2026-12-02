import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { config } from '../config.ts';
import { db } from '../db.ts';
import { gerarToken, limitarTentativas } from '../auth.ts';
import { ErroApi } from '../erros.ts';
import * as esquemas from '../esquemas.ts';
import * as formatar from '../formatar.ts';

export const auth = Router();
const limite = limitarTentativas(config.emTeste ? 1000 : 10, 15 * 60 * 1000);

auth.post('/cadastro', limite, async (req, res) => {
  const dados = esquemas.cadastro.parse(req.body);
  if (await db.usuario.findUnique({ where: { email: dados.email } })) {
    throw new ErroApi(409, 'Já existe uma conta com esse e-mail.');
  }
  // a senha nunca é guardada: só o "hash" do bcrypt, que não dá para desfazer
  const u = await db.usuario.create({
    data: { nome: dados.nome, email: dados.email, telefone: dados.telefone || null, senhaHash: await bcrypt.hash(dados.senha, 10) },
    include: { endereco: true },
  });
  res.status(201).json({ token: gerarToken(u), usuario: formatar.usuario(u) });
});

auth.post('/entrar', limite, async (req, res) => {
  const dados = esquemas.login.parse(req.body);
  const u = await db.usuario.findUnique({ where: { email: dados.email }, include: { endereco: true } });
  // mesma mensagem para e-mail ou senha errados: não revela quais e-mails existem
  if (!u || !(await bcrypt.compare(dados.senha, u.senhaHash))) throw new ErroApi(401, 'E-mail ou senha incorretos.');
  res.json({ token: gerarToken(u), usuario: formatar.usuario(u) });
});
