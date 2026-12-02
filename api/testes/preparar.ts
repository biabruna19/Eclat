import { execSync } from 'node:child_process';

// Roda uma vez antes de todos os testes: aplica as migrations no banco de teste.
export default function preparar() {
  const url = process.env.DATABASE_URL_TESTE ?? 'postgresql://postgres@127.0.0.1:5433/eclat_teste';
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: { ...process.env, DATABASE_URL: url } });
}
