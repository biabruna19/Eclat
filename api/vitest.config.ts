import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // os testes usam um banco próprio (nunca o de desenvolvimento)
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.DATABASE_URL_TESTE ?? 'postgresql://postgres@127.0.0.1:5433/eclat_teste',
      JWT_SEGREDO: 'segredo-dos-testes',
    },
    globalSetup: './testes/preparar.ts',
    // todos os arquivos dividem o mesmo banco, então rodam um de cada vez
    fileParallelism: false,
    testTimeout: 15000,
  },
});
