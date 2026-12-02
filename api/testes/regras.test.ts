import { describe, expect, it } from 'vitest';
import { calcularFrete, calcularTotais, idDoNumero, numeroPedido, parcelasMaximas, podeMudarStatus } from '../src/regras.ts';

describe('frete', () => {
  it('usa a região pelo primeiro dígito do CEP', () => {
    expect(calcularFrete('01310-100', 0)?.regiao).toBe('São Paulo');
    expect(calcularFrete('90000000', 0)?.regiao).toBe('Sul');
    expect(calcularFrete('69000-000', 0)?.opcoes[0]).toMatchObject({ precoCentavos: 3990, dias: 9 });
  });
  it('entrega padrão é grátis a partir de R$ 999,00, a expressa não', () => {
    const f = calcularFrete('01310100', 99900)!;
    expect(f.opcoes[0].precoCentavos).toBe(0);
    expect(f.opcoes[1].precoCentavos).toBe(3582); // 19,90 x 1,8
    expect(calcularFrete('01310100', 99899)!.opcoes[0].precoCentavos).toBe(1990);
  });
  it('CEP incompleto não tem frete', () => {
    expect(calcularFrete('0131', 0)).toBeNull();
  });
});

describe('totais do pedido', () => {
  const itens = [{ precoUnitarioCentavos: 50000, quantidade: 2, precoGravacaoCentavos: 4900 }]; // 2 x (500 + 49)
  const normal = { tipo: 'NORMAL' as const, nome: '', precoCentavos: 1990, dias: 3 };
  it('soma gravação e frete', () => {
    expect(calcularTotais({ itens, cupom: null, pagamento: 'CARTAO', frete: normal })).toEqual({
      subtotalCentavos: 109800, descontoCupomCentavos: 0, descontoPixCentavos: 0, freteCentavos: 1990, totalCentavos: 111790,
    });
  });
  it('cupom de 10% e depois 5% do Pix sobre o que sobrou', () => {
    const t = calcularTotais({ itens, cupom: { tipo: 'PORCENTO', valor: 10 }, pagamento: 'PIX', frete: normal });
    expect(t.descontoCupomCentavos).toBe(10980);
    expect(t.descontoPixCentavos).toBe(Math.round((109800 - 10980) * 0.05));
    expect(t.totalCentavos).toBe(109800 - 10980 - 4941 + 1990);
  });
  it('cupom de frete grátis só vale para a entrega padrão', () => {
    const cupom = { tipo: 'FRETE' as const, valor: 0 };
    expect(calcularTotais({ itens, cupom, pagamento: 'BOLETO', frete: normal }).freteCentavos).toBe(0);
    expect(calcularTotais({ itens, cupom, pagamento: 'BOLETO', frete: { ...normal, tipo: 'EXPRESSA', precoCentavos: 3582 } }).freteCentavos).toBe(3582);
  });
});

describe('outras regras', () => {
  it('parcelas: mínimo de R$ 50 por parcela, até 10x', () => {
    expect(parcelasMaximas(4000)).toBe(1);
    expect(parcelasMaximas(29900)).toBe(5);
    expect(parcelasMaximas(900000)).toBe(10);
  });
  it('número do pedido vai e volta', () => {
    expect(numeroPedido(1)).toBe('EC10451');
    expect(idDoNumero('ec10451')).toBe(1);
    expect(idDoNumero('EC10450')).toBeNull();
    expect(idDoNumero('abc')).toBeNull();
  });
  it('fluxo de status', () => {
    expect(podeMudarStatus('AGUARDANDO', 'APROVADO')).toBe(true);
    expect(podeMudarStatus('APROVADO', 'ENTREGUE')).toBe(false);
    expect(podeMudarStatus('ENTREGUE', 'CANCELADO')).toBe(false);
  });
});
