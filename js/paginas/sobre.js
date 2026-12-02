/* Nossa história: ícones e números que sobem quando aparecem na tela. */
Loja.quandoPronto(function () {
    document.querySelectorAll('[data-icone]').forEach(el => el.insertAdjacentHTML('afterbegin', Loja.icone(el.dataset.icone)));
    // capítulo "Hoje": uma peça de cada categoria em ouro
    if (document.getElementById('pecasHoje')) document.getElementById('pecasHoje').innerHTML = ['colares-dourado-lumiere', 'brincos-dourado-calisson', 'aneis-dourado-calme']
        .map(Loja.produto).filter(Boolean).map(p => `<img src="${Loja.img(p.img)}" alt="">`).join('');
    const caixa = document.getElementById('numeros');
    const contar = () => caixa.querySelectorAll('[data-ate]').forEach(el => {
        const fim = +el.dataset.ate, ini = performance.now();
        const passo = (t) => { const k = Math.min(1, (t - ini) / 1400); el.textContent = Math.round(fim * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(passo); };
        requestAnimationFrame(passo);
    });
    if (!('IntersectionObserver' in window)) return contar();
    const obs = new IntersectionObserver((e) => { if (e[0].isIntersecting) { contar(); obs.disconnect(); } }, { threshold: .4 });
    obs.observe(caixa);
});
