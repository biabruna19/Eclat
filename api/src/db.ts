import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.ts';
import { config } from './config.ts';

// Uma única conexão (pool) com o PostgreSQL para a aplicação inteira.
const adaptador = new PrismaPg({ connectionString: config.bancoUrl });
export const db = new PrismaClient({ adapter: adaptador });
