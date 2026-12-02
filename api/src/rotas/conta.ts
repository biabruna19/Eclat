import { Router } from 'express';
import { db } from '../db.ts';
import { autenticar } from '../auth.ts';
import { naoEncontrado } from '../erros.ts';
import * as esquemas from '../esquemas.ts';
import * as formatar from '../formatar.ts';

export const conta = Router();
conta.use(autenticar);

conta.get('/', async (req, res) => {
  const u = await db.usuario.findUnique({ where: { id: req.usuario!.id }, include: { endereco: true } });
  if (!u) throw naoEncontrado('Usuário');
  res.json(formatar.usuario(u));
});

conta.patch('/', async (req, res) => {
  const dados = esquemas.atualizarConta.parse(req.body);
  const u = await db.usuario.update({
    where: { id: req.usuario!.id },
    data: {
      ...(dados.nome ? { nome: dados.nome } : {}),
      ...(dados.telefone !== undefined ? { telefone: dados.telefone || null } : {}),
      ...(dados.endereco ? { endereco: { upsert: { create: dados.endereco, update: dados.endereco } } } : {}),
    },
    include: { endereco: true },
  });
  res.json(formatar.usuario(u));
});

// Favoritos
conta.get('/favoritos', async (req, res) => {
  const favs = await db.favorito.findMany({
    where: { usuarioId: req.usuario!.id, produto: { ativo: true } },
    include: { produto: { include: formatar.incluirColecao } },
    orderBy: { criadoEm: 'desc' },
  });
  res.json(favs.map((f) => formatar.produto(f.produto)));
});

conta.put('/favoritos/:produtoId', async (req, res) => {
  const produto = await db.produto.findFirst({ where: { id: req.params.produtoId, ativo: true } });
  if (!produto) throw naoEncontrado('Produto');
  await db.favorito.upsert({
    where: { usuarioId_produtoId: { usuarioId: req.usuario!.id, produtoId: produto.id } },
    create: { usuarioId: req.usuario!.id, produtoId: produto.id },
    update: {},
  });
  res.status(204).end();
});

conta.delete('/favoritos/:produtoId', async (req, res) => {
  await db.favorito.deleteMany({ where: { usuarioId: req.usuario!.id, produtoId: req.params.produtoId } });
  res.status(204).end();
});
