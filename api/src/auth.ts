import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config } from './config.ts';
import { ErroApi } from './erros.ts';
import type { Papel } from './generated/prisma/enums.ts';

export type UsuarioLogado = { id: string; papel: Papel };

// Acrescenta "req.usuario" ao tipo do Express
declare global {
  namespace Express {
    interface Request {
      usuario?: UsuarioLogado;
    }
  }
}

// O token guarda só o id e o papel. Nunca dados sensíveis.
export const gerarToken = (u: UsuarioLogado) =>
  jwt.sign({ papel: u.papel }, config.jwtSegredo, { subject: u.id, expiresIn: config.jwtValidade });

// Exige o cabeçalho "Authorization: Bearer <token>"
export const autenticar: RequestHandler = (req, _res, next) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) throw new ErroApi(401, 'Faça login para continuar.');
  try {
    const dados = jwt.verify(token, config.jwtSegredo) as jwt.JwtPayload;
    req.usuario = { id: String(dados.sub), papel: dados.papel as Papel };
    next();
  } catch {
    throw new ErroApi(401, 'Sessão expirada ou inválida. Entre de novo.');
  }
};

export const exigirAdmin: RequestHandler = (req, _res, next) => {
  if (req.usuario?.papel !== 'ADMIN') throw new ErroApi(403, 'Acesso só para a administração.');
  next();
};

// Limite simples de tentativas por IP (protege o login contra força bruta).
// Fica na memória: suficiente para um servidor só.
export function limitarTentativas(maximo: number, janelaMs: number): RequestHandler {
  const registros = new Map<string, { conta: number; reinicia: number }>();
  return (req, res, next) => {
    const agora = Date.now();
    const chave = req.ip ?? 'desconhecido';
    const r = registros.get(chave);
    if (!r || r.reinicia < agora) registros.set(chave, { conta: 1, reinicia: agora + janelaMs });
    else if (++r.conta > maximo) {
      res.setHeader('Retry-After', Math.ceil((r.reinicia - agora) / 1000));
      throw new ErroApi(429, 'Muitas tentativas. Espere alguns minutos e tente de novo.');
    }
    next();
  };
}
