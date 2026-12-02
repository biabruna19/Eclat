import { criarApp } from './app.ts';
import { config } from './config.ts';
import { db } from './db.ts';

const servidor = criarApp().listen(config.porta, () => {
  console.log(`API Éclat no ar em http://localhost:${config.porta}  (documentação em /docs)`);
});

// desliga com calma (termina as requisições e fecha o banco) quando o processo é encerrado
for (const sinal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sinal, () => {
    servidor.close(() => db.$disconnect().finally(() => process.exit(0)));
  });
}
