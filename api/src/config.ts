import 'dotenv/config';

// Lê as variáveis de ambiente num lugar só e falha cedo se faltar algo importante.
function obrigatoria(nome: string): string {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Variável de ambiente ${nome} não definida. Veja o arquivo .env.example.`);
  return valor;
}

export const config = {
  // PORT é a variável que serviços como o Render usam; PORTA é a do nosso .env
  porta: Number(process.env.PORT ?? process.env.PORTA ?? 3333),
  bancoUrl: obrigatoria('DATABASE_URL'),
  jwtSegredo: obrigatoria('JWT_SEGREDO'),
  jwtValidade: '7d',
  origens: (process.env.ORIGENS_PERMITIDAS ?? '').split(',').map((o) => o.trim()).filter(Boolean),
  emTeste: process.env.NODE_ENV === 'test',
} as const;
