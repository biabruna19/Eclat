import { Router } from 'express';
import { db } from '../db.ts';
import { autenticar } from '../auth.ts';
import { ErroApi, naoEncontrado } from '../erros.ts';
import * as esquemas from '../esquemas.ts';
import * as formatar from '../formatar.ts';
import { aplicarStatus, criarPedido } from '../pedidos.ts';
import { idDoNumero } from '../regras.ts';

export const pedidos = Router();
pedidos.use(autenticar);

pedidos.post('/', async (req, res) => {
  const dados = esquemas.novoPedido.parse(req.body);
  res.status(201).json(await criarPedido(req.usuario!.id, dados));
});

pedidos.get('/', async (req, res) => {
  const lista = await db.pedido.findMany({ where: { usuarioId: req.usuario!.id }, include: formatar.incluirPedido, orderBy: { id: 'desc' } });
  res.json(lista.map(formatar.pedido));
});

// Busca um pedido do próprio cliente (pedido de outra pessoa responde 404, sem revelar que existe)
async function meuPedido(numero: string, usuarioId: string) {
  const id = idDoNumero(numero);
  const p = id ? await db.pedido.findFirst({ where: { id, usuarioId }, include: formatar.incluirPedido }) : null;
  if (!p) throw naoEncontrado('Pedido');
  return p;
}

pedidos.get('/:numero', async (req, res) => {
  res.json(formatar.pedido(await meuPedido(req.params.numero, req.usuario!.id)));
});

// O cliente pode cancelar enquanto o pagamento não foi aprovado
pedidos.post('/:numero/cancelar', async (req, res) => {
  const p = await meuPedido(req.params.numero, req.usuario!.id);
  if (p.status !== 'AGUARDANDO') throw new ErroApi(409, 'Este pedido já foi pago e não pode mais ser cancelado por aqui. Fale com o atendimento.');
  res.json(await aplicarStatus(p.id, 'CANCELADO'));
});
