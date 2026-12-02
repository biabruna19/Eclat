// Regras de negócio da loja, iguais às do site (js/loja.js e js/paginas/checkout.js).
// São funções "puras": recebem valores e devolvem valores, sem banco de dados.
// Por isso são fáceis de testar (veja testes/regras.test.ts).
// Todo dinheiro aqui está em CENTAVOS.

import type { FormaPagamento, TipoCupom, TipoEntrega } from './generated/prisma/enums.ts';

export const PRECO_GRAVACAO = 4900; // R$ 49,00
export const LIMITE_GRAVACAO = 12; // caracteres
export const FONTES_GRAVACAO = ['classica', 'cursiva'] as const;
export const ARO = { min: 12, max: 24 };
export const DESCONTO_PIX = 0.05; // 5%
export const FRETE_GRATIS_ACIMA = 99900; // R$ 999,00
export const PARCELAS_MAX = 10;
export const PARCELA_MINIMA = 5000; // cada parcela tem pelo menos R$ 50,00

export const precisaTamanho = (categoria: string) => categoria === 'aneis';
export const aceitaGravacao = (categoria: string) => categoria === 'aneis' || categoria === 'braceletes';

// Tabela de frete por região, pelo primeiro dígito do CEP
const REGIOES = [
  { de: 0, ate: 1, nome: 'São Paulo', preco: 1990, dias: 3 },
  { de: 2, ate: 2, nome: 'Rio de Janeiro e Espírito Santo', preco: 2490, dias: 4 },
  { de: 3, ate: 3, nome: 'Minas Gerais', preco: 2490, dias: 4 },
  { de: 4, ate: 5, nome: 'Nordeste', preco: 3490, dias: 7 },
  { de: 6, ate: 6, nome: 'Norte e Nordeste', preco: 3990, dias: 9 },
  { de: 7, ate: 7, nome: 'Centro-Oeste', preco: 2990, dias: 5 },
  { de: 8, ate: 9, nome: 'Sul', preco: 2790, dias: 5 },
];

export type OpcaoFrete = { tipo: TipoEntrega; nome: string; precoCentavos: number; dias: number };

export const limparCep = (cep: string) => String(cep ?? '').replace(/\D/g, '');

export function calcularFrete(cep: string, subtotalCentavos: number): { regiao: string; opcoes: OpcaoFrete[] } | null {
  const n = limparCep(cep);
  if (n.length !== 8) return null;
  const r = REGIOES.find((x) => +n[0] >= x.de && +n[0] <= x.ate)!;
  const gratis = subtotalCentavos >= FRETE_GRATIS_ACIMA;
  return {
    regiao: r.nome,
    opcoes: [
      { tipo: 'NORMAL', nome: 'Entrega padrão', precoCentavos: gratis ? 0 : r.preco, dias: r.dias },
      { tipo: 'EXPRESSA', nome: 'Entrega expressa', precoCentavos: Math.round(r.preco * 1.8), dias: Math.max(1, Math.ceil(r.dias / 2)) },
    ],
  };
}

// Quantas parcelas sem juros o valor permite (no mínimo 1, no máximo 10)
export const parcelasMaximas = (totalCentavos: number) =>
  Math.max(1, Math.min(PARCELAS_MAX, Math.floor(totalCentavos / PARCELA_MINIMA)));

export type ItemParaTotal = { precoUnitarioCentavos: number; quantidade: number; precoGravacaoCentavos: number };
export type CupomParaTotal = { tipo: TipoCupom; valor: number } | null;

// Calcula o resumo do pedido exatamente como o checkout do site:
// 1) cupom de % sai do subtotal; 2) o Pix dá 5% sobre o que sobrou; 3) soma o frete.
export function calcularTotais(entrada: {
  itens: ItemParaTotal[];
  cupom: CupomParaTotal;
  pagamento: FormaPagamento;
  frete: OpcaoFrete;
}) {
  const subtotal = entrada.itens.reduce((s, i) => s + (i.precoUnitarioCentavos + i.precoGravacaoCentavos) * i.quantidade, 0);
  const descontoCupom = entrada.cupom?.tipo === 'PORCENTO' ? Math.round((subtotal * entrada.cupom.valor) / 100) : 0;
  const frete = entrada.cupom?.tipo === 'FRETE' && entrada.frete.tipo === 'NORMAL' ? 0 : entrada.frete.precoCentavos;
  const descontoPix = entrada.pagamento === 'PIX' ? Math.round((subtotal - descontoCupom) * DESCONTO_PIX) : 0;
  return {
    subtotalCentavos: subtotal,
    descontoCupomCentavos: descontoCupom,
    descontoPixCentavos: descontoPix,
    freteCentavos: frete,
    totalCentavos: subtotal - descontoCupom - descontoPix + frete,
  };
}

// Número que o cliente vê: EC10451, EC10452...
export const numeroPedido = (id: number) => `EC${10450 + id}`;
export const idDoNumero = (numero: string) => {
  const n = Number(String(numero).toUpperCase().replace(/^EC/, ''));
  return Number.isInteger(n) && n > 10450 ? n - 10450 : null;
};

// Fluxo de status permitido no painel administrativo
const PROXIMOS: Record<string, string[]> = {
  AGUARDANDO: ['APROVADO', 'CANCELADO'],
  APROVADO: ['SEPARACAO', 'CANCELADO'],
  SEPARACAO: ['ENVIADO', 'CANCELADO'],
  ENVIADO: ['ENTREGUE'],
  ENTREGUE: [],
  CANCELADO: [],
};
export const podeMudarStatus = (de: string, para: string) => (PROXIMOS[de] ?? []).includes(para);
