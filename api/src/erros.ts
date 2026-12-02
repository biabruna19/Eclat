import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

// Erro "esperado" da API: já sabe qual status HTTP e mensagem devolver.
export class ErroApi extends Error {
  constructor(
    public status: number,
    message: string,
    public detalhes?: unknown,
  ) {
    super(message);
  }
}

export const naoEncontrado = (o_que = 'Recurso') => new ErroApi(404, `${o_que} não encontrado.`);

// Rota que não existe
export const rotaInexistente: RequestHandler = (req, _res, next) => {
  next(new ErroApi(404, `Rota ${req.method} ${req.path} não existe.`));
};

// Último middleware: transforma qualquer erro numa resposta JSON padronizada.
export const tratarErros: ErrorRequestHandler = (erro, _req, res, _next) => {
  if (erro instanceof ZodError) {
    res.status(400).json({
      erro: 'Dados inválidos.',
      campos: erro.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
    return;
  }
  if (erro instanceof ErroApi) {
    res.status(erro.status).json({ erro: erro.message, ...(erro.detalhes ? { detalhes: erro.detalhes } : {}) });
    return;
  }
  if (erro?.type === 'entity.parse.failed') {
    res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.' });
    return;
  }
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno. Tente de novo em instantes.' });
};
