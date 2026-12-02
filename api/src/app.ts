import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { config } from './config.ts';
import { db } from './db.ts';
import { rotaInexistente, tratarErros } from './erros.ts';
import { openapi } from './openapi.ts';
import { admin } from './rotas/admin.ts';
import { auth } from './rotas/auth.ts';
import { conta } from './rotas/conta.ts';
import { pedidos } from './rotas/pedidos.ts';
import { publico } from './rotas/publico.ts';

// Monta a aplicação sem ligar o servidor. Assim os testes usam o app direto.
export function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // a página do Swagger precisa carregar scripts próprios, então ela fica fora do helmet
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API Éclat Joias' }));
  app.get('/openapi.json', (_req, res) => { res.json(openapi); });

  app.use(helmet());
  app.use(cors({ origin: config.origens.length ? config.origens : true }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (_req, res) => { res.json({ api: 'Éclat Joias', versao: '1.0.0', documentacao: '/docs' }); });
  app.get('/saude', async (_req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', banco: 'ok' });
  });

  app.use('/', publico);
  app.use('/auth', auth);
  app.use('/conta', conta);
  app.use('/pedidos', pedidos);
  app.use('/admin', admin);

  app.use(rotaInexistente);
  app.use(tratarErros);
  return app;
}
