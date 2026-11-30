/* Serviços: gravação, presente, guia de tamanhos (com calculadora) e atendimento. */
(function () {
    document.querySelectorAll('[data-icone]').forEach(el => el.insertAdjacentHTML('afterbegin', Loja.icone(el.dataset.icone)));
    document.querySelectorAll('.lista-fina li').forEach(li => { li.innerHTML = li.innerHTML.replace('${PRECO}', Loja.real(Loja.PRECO_GRAVACAO)); });
    const anel = Loja.produto('aneis-dourado-chaleureux') || Loja.produto('aneis-dourado-calme');
    if (anel) document.getElementById('anelGravacao').src = Loja.img(anel.img);
    const guia = document.getElementById('guia');
    guia.innerHTML = Loja.guiaTamanhosHtml();
    Loja.iniciarGuia(guia);
})();
