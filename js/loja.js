/*
 * Éclat Joias: núcleo da loja (modo demonstração).
 *
 * A versão original usava PHP e MySQL, que não rodam no GitHub Pages:
 * o carrinho dependia da sessão do PHP, e o estoque e os pedidos, de um banco
 * que nem estava no repositório. Agora tudo fica salvo no navegador
 * (localStorage), então a loja funciona inteira só com HTML, CSS e JS.
 */
(function () {
    const RAIZ = document.documentElement.dataset.raiz || './';
    const CHAVES = {
        produtos: 'eclat_produtos',
        sacola: 'eclat_sacola',
        favoritos: 'eclat_favoritos',
        usuarios: 'eclat_usuarios',
        sessao: 'eclat_sessao',
        pedidos: 'eclat_pedidos',
        aviso: 'eclat_aviso_demo',
        news: 'eclat_newsletter',
    };

    const ler = (chave, padrao) => {
        try { const v = localStorage.getItem(chave); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; }
    };
    const gravar = (chave, valor) => localStorage.setItem(chave, JSON.stringify(valor));
    // Modo API (js/api.js): quando ligado, os dados vêm do servidor
    const API = window.EclatApi || { ativa: false, pronto: Promise.resolve() };
    const modoApi = () => API.ativa;
    // As páginas só desenham depois que os dados da API chegam.
    // No modo demonstração roda na hora, como antes.
    const fila = [];
    let carregado = !API.ativa;
    function quandoPronto(fn) { if (carregado) fn(); else fila.push(fn); }
    API.pronto.then(() => { carregado = true; fila.splice(0).forEach(fn => fn()); });
    const ouvintes = [];
    const avisar = (o) => ouvintes.forEach(fn => fn(o));
    // outra aba mudou a sacola, os favoritos ou o estoque: atualiza esta também
    window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith('eclat_')) avisar(e.key); });

    // ---------- Ícones ----------
    const ICONES = {
        sacola: '<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
        coracao: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9Z"/>',
        usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
        menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
        fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
        mais: '<path d="M12 5v14M5 12h14"/>',
        menos: '<path d="M5 12h14"/>',
        lixeira: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
        seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
        esquerda: '<path d="m15 6-6 6 6 6"/>',
        direita: '<path d="m9 6 6 6-6 6"/>',
        baixo: '<path d="m6 9 6 6 6-6"/>',
        check: '<path d="m5 12 5 5 9-10"/>',
        caminhao: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
        escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
        joia: '<path d="M6 3h12l3 6-9 12L3 9l3-6Z"/><path d="M3 9h18M9 3l3 18M15 3l-3 18"/>',
        presente: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8Zm0 0s2-5 4.5-3.5S15 8 12 8Z"/>',
        cartao: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
        pix: '<path d="m12 3 4 4-4 4-4-4 4-4Zm0 10 4 4-4 4-4-4 4-4ZM3 12l4-4 4 4-4 4-4-4Zm10 0 4-4 4 4-4 4-4-4Z"/>',
        boleto: '<path d="M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14"/>',
        pino: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
        pacote: '<path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
        sair: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
        editar: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
        estrela: '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3Z"/>',
        relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        email: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/>',
        olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
        conversa: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.7A8 8 0 1 1 21 12Z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
        copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
        painel: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
        instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
        facebook: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3Z"/>',
        pinterest: '<circle cx="12" cy="12" r="9"/><path d="m10 20 2.2-8.5M9.5 13.5c-.6-2.6 1-5.5 3.7-5.5 2.2 0 3.3 1.6 3.3 3.4 0 2.4-1.3 4.3-3 4.3-1 0-1.6-.8-1.4-1.7"/>',
        github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
        linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    };
    const icone = (nome, extra = '') => `<svg class="icone ${extra}" viewBox="0 0 24 24" aria-hidden="true">${ICONES[nome] || ''}</svg>`;

    // ---------- Formatação ----------
    const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const real = (v) => moeda.format(v);
    const PARCELAS_MAX = 10;
    const parcelas = (v) => {
        const n = Math.max(1, Math.min(PARCELAS_MAX, Math.floor(v / 50)));
        return n > 1 ? `ou ${n}x de ${real(v / n)} sem juros` : 'à vista';
    };
    const DESCONTO_PIX = 0.05;
    // arredonda para centavos (0,5 centavo sobe), como a API
    const centavos = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
    const escapar = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const dataHora = (ms) => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const dataCurta = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

    // ---------- Produtos e estoque ----------
    const CAT = window.CATALOGO.categorias;
    function produtos() {
        const salvos = ler(CHAVES.produtos, null);
        return Array.isArray(salvos) ? salvos : window.CATALOGO.produtos;
    }
    function salvarProdutos(lista) {
        const antes = produtos();
        gravar(CHAVES.produtos, lista); avisar(CHAVES.produtos);
        if (modoApi()) sincronizarProdutos(antes, lista);
    }
    // Painel no modo API: compara a lista antiga com a nova e envia só o que mudou
    async function sincronizarProdutos(antes, depois) {
        const porId = new Map(antes.map(p => [p.id, p]));
        const novos = new Set(depois.map(p => p.id));
        try {
            for (const p of depois) {
                const a = porId.get(p.id);
                const img = /^data:/.test(p.img) ? (a ? a.img : CAT[p.categoria][p.linha].img) : p.img;
                if (/^data:/.test(p.img)) aviso('No modo API a foto enviada não é salva: o produto usa a imagem da coleção.', { icone: 'fechar', duracao: 6000 });
                if (!a) {
                    await API.req('POST', '/admin/produtos', { id: p.id, nome: p.nome, descricao: p.descricao, precoCentavos: API.centavos(p.preco), img, categoria: p.categoria, linha: p.linha, estoque: p.estoque });
                    continue;
                }
                const mudou = {};
                if (a.nome !== p.nome) mudou.nome = p.nome;
                if (a.descricao !== p.descricao) mudou.descricao = p.descricao;
                if (a.preco !== p.preco) mudou.precoCentavos = API.centavos(p.preco);
                if (a.linha !== p.linha) mudou.linha = p.linha;
                if (a.img !== img) mudou.img = img;
                if (Object.keys(mudou).length) await API.req('PATCH', `/admin/produtos/${encodeURIComponent(p.id)}`, mudou);
                if (a.estoque !== p.estoque) await API.req('PATCH', `/admin/produtos/${encodeURIComponent(p.id)}/estoque`, { estoque: p.estoque });
            }
            for (const a of antes) if (!novos.has(a.id)) await API.req('DELETE', `/admin/produtos/${encodeURIComponent(a.id)}`);
        } catch (e) {
            aviso(`Não deu para salvar no servidor: ${e.message}`, { icone: 'fechar', duracao: 7000 });
            // volta a lista ao que está no servidor
            const doServidor = await API.req('GET', '/produtos?porPagina=60&pagina=1').catch(() => null);
            if (doServidor) location.reload();
        }
    }
    const produto = (id) => produtos().find(p => p.id === id) || null;
    const colecao = (p) => (CAT[p.categoria] && CAT[p.categoria][p.linha]) ? CAT[p.categoria][p.linha].nome : '';
    const img = (caminho) => /^(data:|https?:)/.test(caminho) ? caminho : RAIZ + caminho;

    // ---------- Sacola ----------
    // Cada item: { id, qtd, tamanho?, gravacao?: { texto, fonte } }.
    // A mesma joia com tamanho ou gravação diferente vira outra linha.
    const PRECO_GRAVACAO = 49;
    const ARO = { min: 12, max: 24 };
    const precisaTamanho = (p) => p && p.categoria === 'aneis';
    const aceitaGravacao = (p) => p && (p.categoria === 'aneis' || p.categoria === 'braceletes');
    const chave = (i) => [i.id, i.tamanho || '', i.gravacao ? i.gravacao.texto + '/' + i.gravacao.fonte : ''].join('|');
    const sacola = () => ler(CHAVES.sacola, []).filter(i => produto(i.id)).map(i => ({ ...i, chave: chave(i) }));
    function salvarSacola(itens) { gravar(CHAVES.sacola, itens.map(({ chave: _c, ...i }) => i)); avisar(CHAVES.sacola); }
    const precoItem = (i) => (produto(i.id)?.preco || 0) + (i.gravacao ? PRECO_GRAVACAO : 0);
    const naSacola = (id, itens = sacola()) => itens.filter(i => i.id === id).reduce((s, i) => s + i.qtd, 0);
    function adicionar(id, qtd = 1, opcoes = {}) {
        const p = produto(id);
        if (!p || p.estoque <= 0) return { ok: false, motivo: 'esgotado' };
        if (precisaTamanho(p) && !opcoes.tamanho) return { ok: false, motivo: 'tamanho' };
        const itens = sacola();
        const novo = { id, qtd: 0, ...(opcoes.tamanho ? { tamanho: +opcoes.tamanho } : {}), ...(opcoes.gravacao && opcoes.gravacao.texto ? { gravacao: opcoes.gravacao } : {}) };
        const k = chave(novo);
        let item = itens.find(i => i.chave === k);
        const livre = p.estoque - naSacola(id, itens);
        const somar = Math.min(qtd, livre);
        if (somar <= 0) return { ok: false, motivo: 'limite', max: p.estoque };
        if (!item) { item = { ...novo, chave: k }; itens.push(item); }
        item.qtd += somar;
        salvarSacola(itens);
        return { ok: true, qtd: item.qtd, chave: k, limitado: somar < qtd };
    }
    function mudarQtd(k, qtd) {
        let itens = sacola();
        const item = itens.find(i => i.chave === k);
        if (!item) return;
        if (qtd <= 0) itens = itens.filter(i => i.chave !== k);
        else {
            const p = produto(item.id);
            const outros = naSacola(item.id, itens) - item.qtd;
            item.qtd = Math.max(1, Math.min(qtd, p.estoque - outros));
        }
        salvarSacola(itens);
    }
    const remover = (k) => mudarQtd(k, 0);
    function restaurarItem(item) { // usado pelo "Desfazer"
        const itens = sacola();
        if (!itens.some(i => i.chave === item.chave)) { itens.push(item); salvarSacola(itens); }
    }
    const qtdSacola = () => sacola().reduce((s, i) => s + i.qtd, 0);
    const subtotal = (itens = sacola()) => itens.reduce((s, i) => s + precoItem(i) * i.qtd, 0);
    // "Aro 16 · gravação “B & L” (cursiva)"
    const FONTES = { classica: 'clássica', cursiva: 'cursiva' };
    function opcoesTexto(i) {
        const partes = [];
        if (i.tamanho) partes.push(`Aro ${i.tamanho}`);
        if (i.gravacao) partes.push(`Gravação “${i.gravacao.texto}” (${FONTES[i.gravacao.fonte] || i.gravacao.fonte})`);
        return partes.join(' · ');
    }

    // ---------- Guia de tamanhos ----------
    // Tabela de aros brasileiros: diâmetro interno aproximado em milímetros
    const TABELA_AROS = [[12, 16.5], [13, 16.8], [14, 17.2], [15, 17.5], [16, 17.8], [17, 18.2], [18, 18.5], [19, 18.8], [20, 19.1], [21, 19.4], [22, 19.8], [23, 20.1], [24, 20.4]];
    const aroPeloDiametro = (mm) => TABELA_AROS.reduce((melhor, [aro, d]) => Math.abs(d - mm) < Math.abs(melhor[1] - mm) ? [aro, d] : melhor, TABELA_AROS[0])[0];
    function guiaTamanhosHtml() {
        return `
        <ol class="passos-guia">
            <li><strong>Escolha um anel</strong> que sirva bem no dedo em que você vai usar a joia.</li>
            <li><strong>Meça o diâmetro interno</strong> com uma régua, de uma borda interna à outra, em milímetros.</li>
            <li><strong>Digite a medida abaixo</strong> ou procure na tabela o aro mais próximo.</li>
        </ol>
        <div class="calculadora-aro">
            <label for="mmAro">Diâmetro interno (mm)</label>
            <div class="linha-form"><input class="entrada" id="mmAro" type="number" min="14" max="23" step="0.1" placeholder="Ex.: 17,8" inputmode="decimal"><output id="resultadoAro" aria-live="polite">Seu aro aparece aqui</output></div>
        </div>
        <div class="tabela-envolve-aros"><table class="tabela-aros"><thead><tr><th>Aro</th>${TABELA_AROS.map(([a]) => `<td>${a}</td>`).join('')}</tr></thead>
            <tbody><tr><th>mm</th>${TABELA_AROS.map(([, d]) => `<td>${d.toString().replace('.', ',')}</td>`).join('')}</tr></tbody></table></div>
        <p class="ajuda">Entre dois tamanhos, prefira o maior. Se o anel não servir, a troca é grátis em até 30 dias.</p>`;
    }
    function iniciarGuia(raiz, aoEscolher) {
        const campo = raiz.querySelector('#mmAro');
        const saida = raiz.querySelector('#resultadoAro');
        campo.addEventListener('input', () => {
            const mm = parseFloat(String(campo.value).replace(',', '.'));
            if (!(mm >= 14 && mm <= 23)) { saida.textContent = 'Digite uma medida entre 14 e 23 mm'; saida.dataset.aro = ''; return; }
            const aro = aroPeloDiametro(mm);
            saida.innerHTML = `Seu aro é <strong>${aro}</strong>${aoEscolher ? ` <button type="button" class="link" data-usar-aro="${aro}">usar este</button>` : ''}`;
            raiz.querySelectorAll('.tabela-aros td').forEach((td, i) => td.classList.toggle('destaque', TABELA_AROS[i % TABELA_AROS.length][0] === aro));
        });
        if (aoEscolher) raiz.addEventListener('click', (e) => { const b = e.target.closest('[data-usar-aro]'); if (b) aoEscolher(+b.dataset.usarAro); });
    }

    // ---------- Cupons e frete (simulados) ----------
    const CUPONS = {
        ECLAT10: { tipo: 'porcento', valor: 10, texto: '10% de desconto' },
        BEMVINDA15: { tipo: 'porcento', valor: 15, texto: '15% na primeira compra' },
        FRETEGRATIS: { tipo: 'frete', valor: 0, texto: 'Frete grátis' },
    };
    const FRETE_GRATIS_ACIMA = 999;
    // Tabela por região, a partir do primeiro dígito do CEP
    const REGIOES = [
        { de: 0, ate: 1, nome: 'São Paulo', preco: 19.9, dias: 3 },
        { de: 2, ate: 2, nome: 'Rio de Janeiro e Espírito Santo', preco: 24.9, dias: 4 },
        { de: 3, ate: 3, nome: 'Minas Gerais', preco: 24.9, dias: 4 },
        { de: 4, ate: 5, nome: 'Nordeste', preco: 34.9, dias: 7 },
        { de: 6, ate: 6, nome: 'Norte e Nordeste', preco: 39.9, dias: 9 },
        { de: 7, ate: 7, nome: 'Centro-Oeste', preco: 29.9, dias: 5 },
        { de: 8, ate: 9, nome: 'Sul', preco: 27.9, dias: 5 },
    ];
    function frete(cep, valor) {
        const n = String(cep || '').replace(/\D/g, '');
        if (n.length !== 8) return null;
        const r = REGIOES.find(x => +n[0] >= x.de && +n[0] <= x.ate);
        const gratis = valor >= FRETE_GRATIS_ACIMA;
        return {
            regiao: r.nome,
            opcoes: [
                { id: 'normal', nome: 'Entrega padrão', preco: gratis ? 0 : r.preco, dias: r.dias },
                { id: 'expressa', nome: 'Entrega expressa', preco: +(r.preco * 1.8).toFixed(2), dias: Math.max(1, Math.ceil(r.dias / 2)) },
            ],
        };
    }
    const mascaraCep = (v) => v.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');

    // ---------- Favoritos ----------
    const favoritos = () => ler(CHAVES.favoritos, []).filter(id => produto(id));
    const ehFavorito = (id) => favoritos().includes(id);
    function alternarFavorito(id) {
        const lista = favoritos();
        const agora = !lista.includes(id);
        gravar(CHAVES.favoritos, agora ? [...lista, id] : lista.filter(x => x !== id));
        avisar(CHAVES.favoritos);
        if (modoApi() && usuarioAtual()) {
            API.req(agora ? 'PUT' : 'DELETE', `/conta/favoritos/${encodeURIComponent(id)}`)
                .catch(e => aviso(`Não deu para salvar o favorito: ${e.message}`, { icone: 'fechar' }));
        }
        return agora;
    }

    // ---------- Contas (demonstração) ----------
    // Senhas guardadas com um resumo simples só para não ficarem legíveis
    // no localStorage. Num site de verdade isso fica no servidor.
    const resumo = (t) => { let h = 5381; for (const c of String(t)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return 'h' + h.toString(36); };
    const ADMIN = { email: 'admin@eclat.com', senha: 'eclat2025', nome: 'Luiza' };
    const CLIENTE_DEMO = {
        nome: 'Luiza Soares', email: 'luiza@eclat.com', senha: resumo('123456'), telefone: '(11) 98765-4321',
        endereco: { cep: '06320-010', rua: 'Estrada da Aldeinha', numero: '1016', complemento: '', bairro: 'Aldeia', cidade: 'Carapicuíba', uf: 'SP' },
        criado: Date.now() - 1000 * 60 * 60 * 24 * 40,
    };
    function usuarios() {
        let lista = ler(CHAVES.usuarios, null);
        if (modoApi()) return lista || [];
        if (!lista) { lista = [CLIENTE_DEMO]; gravar(CHAVES.usuarios, lista); }
        return lista;
    }
    const sessao = () => ler(CHAVES.sessao, null);
    const usuarioAtual = () => { const s = sessao(); return s && !s.admin ? usuarios().find(u => u.email === s.email) || null : null; };
    const ehAdmin = () => !!(sessao() && sessao().admin);
    // No modo API, entrar e cadastrar devolvem uma Promise com o mesmo formato de resposta
    async function entrarNaApi(email, senha) {
        try {
            const r = await API.req('POST', '/auth/entrar', { email, senha });
            API.guardarSessao(r);
            avisar(CHAVES.sessao);
            return { ok: true, admin: r.usuario.papel === 'ADMIN' };
        } catch (e) {
            return { ok: false, campo: e.status === 0 ? 'email' : 'senha', msg: e.message };
        }
    }
    async function cadastrarNaApi(dados) {
        try {
            const r = await API.req('POST', '/auth/cadastro', { nome: dados.nome.trim(), email: dados.email.trim(), senha: dados.senha, ...(dados.telefone ? { telefone: dados.telefone } : {}) });
            API.guardarSessao(r);
            avisar(CHAVES.sessao);
            return { ok: true };
        } catch (e) {
            return { ok: false, campo: 'email', msg: e.message };
        }
    }
    function entrar(email, senha) {
        email = String(email).trim().toLowerCase();
        if (modoApi()) return entrarNaApi(email, senha);
        if (email === ADMIN.email && senha === ADMIN.senha) { gravar(CHAVES.sessao, { admin: true, email }); avisar(CHAVES.sessao); return { ok: true, admin: true }; }
        const u = usuarios().find(x => x.email === email);
        if (!u) return { ok: false, campo: 'email', msg: 'Não encontramos uma conta com esse e-mail.' };
        if (u.senha !== resumo(senha)) return { ok: false, campo: 'senha', msg: 'Senha incorreta.' };
        gravar(CHAVES.sessao, { email }); avisar(CHAVES.sessao);
        return { ok: true };
    }
    function cadastrar(dados) {
        if (modoApi()) return cadastrarNaApi(dados);
        const email = dados.email.trim().toLowerCase();
        if (email === ADMIN.email || usuarios().some(u => u.email === email)) return { ok: false, campo: 'email', msg: 'Já existe uma conta com esse e-mail.' };
        const u = { nome: dados.nome.trim(), email, senha: resumo(dados.senha), telefone: dados.telefone || '', endereco: null, criado: Date.now() };
        gravar(CHAVES.usuarios, [...usuarios(), u]);
        gravar(CHAVES.sessao, { email }); avisar(CHAVES.sessao);
        return { ok: true };
    }
    function atualizarUsuario(mudancas) {
        const atual = usuarioAtual();
        if (!atual) return;
        gravar(CHAVES.usuarios, usuarios().map(u => u.email === atual.email ? { ...u, ...mudancas } : u));
        avisar(CHAVES.usuarios);
        if (modoApi()) {
            const corpo = {};
            if (mudancas.nome) corpo.nome = mudancas.nome;
            if (mudancas.telefone !== undefined) corpo.telefone = mudancas.telefone;
            if (mudancas.endereco) corpo.endereco = { ...mudancas.endereco, complemento: mudancas.endereco.complemento || '' };
            return API.req('PATCH', '/conta', corpo)
                .then(() => ({ ok: true }))
                .catch(e => { aviso(`Não deu para salvar seus dados: ${e.message}`, { icone: 'fechar', duracao: 6000 }); return { ok: false }; });
        }
        return Promise.resolve({ ok: true });
    }
    function sair() {
        if (modoApi()) API.encerrarSessao();
        localStorage.removeItem(CHAVES.sessao); avisar(CHAVES.sessao);
    }

    // ---------- Pedidos ----------
    const STATUS = {
        aguardando: 'Aguardando pagamento',
        aprovado: 'Pagamento aprovado',
        separacao: 'Em separação',
        enviado: 'Enviado',
        entregue: 'Entregue',
        cancelado: 'Cancelado',
    };
    const ETAPAS = ['aprovado', 'separacao', 'enviado', 'entregue'];
    const seloStatus = (s) => `<span class="status status-${s}">${STATUS[s] || s}</span>`;
    function pedidosIniciais() {
        // Alguns pedidos de exemplo, para o painel não começar vazio
        const dia = 1000 * 60 * 60 * 24;
        const lista = window.CATALOGO.produtos;
        const pega = (i) => ({ id: lista[i].id, nome: lista[i].nome, preco: lista[i].preco, img: lista[i].img, qtd: 1 });
        const exemplo = (n, cliente, email, itens, status, diasAtras, pagamento, cidade) => {
            const sub = itens.reduce((s, i) => s + i.preco * i.qtd, 0);
            return { numero: n, cliente, email, itens, subtotal: sub, desconto: 0, frete: sub >= FRETE_GRATIS_ACIMA ? 0 : 19.9, total: sub + (sub >= FRETE_GRATIS_ACIMA ? 0 : 19.9), pagamento, entrega: 'Entrega padrão', endereco: { cidade, uf: 'SP', rua: 'Rua das Flores', numero: '120', bairro: 'Centro', cep: '01310-100' }, status, criado: Date.now() - diasAtras * dia, historico: [{ status, quando: Date.now() - diasAtras * dia }] };
        };
        return [
            exemplo('EC10421', 'Luiza Soares', 'luiza@eclat.com', [pega(30), pega(5)], 'entregue', 21, 'Cartão em 3x', 'Carapicuíba'),
            exemplo('EC10437', 'Marina Alves', 'marina@exemplo.com', [pega(12)], 'enviado', 4, 'Pix', 'São Paulo'),
            exemplo('EC10442', 'Camila Rocha', 'camila@exemplo.com', [pega(62), { ...pega(70), qtd: 2 }], 'separacao', 2, 'Cartão em 10x', 'Campinas'),
            exemplo('EC10446', 'Juliana Costa', 'juliana@exemplo.com', [pega(95)], 'aguardando', 1, 'Boleto', 'Santos'),
            exemplo('EC10449', 'Beatriz Lima', 'beatriz.lima@exemplo.com', [pega(48)], 'aprovado', 0.2, 'Pix', 'Osasco'),
        ];
    }
    function pedidos() {
        let lista = ler(CHAVES.pedidos, null);
        if (modoApi()) return lista || [];
        if (!lista) { lista = pedidosIniciais(); gravar(CHAVES.pedidos, lista); }
        return lista;
    }
    function salvarPedidos(lista) { gravar(CHAVES.pedidos, lista); avisar(CHAVES.pedidos); }
    // No modo API devolve uma Promise: o servidor confere preço, estoque e calcula os valores
    async function criarPedidoNaApi(dados) {
        const r = await API.req('POST', '/pedidos', API.pedidoParaApi(dados));
        const pedido = API.pedidoDaApi(r);
        gravar(CHAVES.pedidos, [pedido, ...pedidos()]);
        // estoque atualizado pelo servidor
        const atualizados = await API.req('GET', '/produtos?porPagina=60&pagina=1').then(async (pg) => {
            let itens = pg.itens;
            for (let n = 2; n <= pg.paginas; n++) itens = itens.concat((await API.req('GET', `/produtos?porPagina=60&pagina=${n}`)).itens);
            return itens.map(API.produtoDaApi);
        }).catch(() => null);
        if (atualizados) gravar(CHAVES.produtos, atualizados);
        avisar(CHAVES.pedidos);
        return pedido;
    }
    function criarPedido(dados) {
        if (modoApi()) return criarPedidoNaApi(dados);
        const lista = pedidos();
        const ultimo = lista.reduce((m, p) => Math.max(m, +p.numero.replace(/\D/g, '') || 0), 10450);
        const pedido = { numero: 'EC' + (ultimo + 1), criado: Date.now(), historico: [{ status: dados.status, quando: Date.now() }], ...dados };
        // baixa o estoque
        salvarProdutos(produtos().map(p => {
            const qtd = dados.itens.filter(i => i.id === p.id).reduce((t, i) => t + i.qtd, 0);
            return qtd ? { ...p, estoque: Math.max(0, p.estoque - qtd) } : p;
        }));
        salvarPedidos([pedido, ...lista]);
        return pedido;
    }
    function mudarStatus(numero, status) {
        if (modoApi()) {
            return API.req('PATCH', `/admin/pedidos/${encodeURIComponent(numero)}/status`, { status: API.statusApi(status) })
                .then((r) => { salvarPedidos(pedidos().map(p => p.numero === numero ? API.pedidoDaApi(r) : p)); return { ok: true }; })
                .catch((e) => { aviso(e.message, { icone: 'fechar', duracao: 6000 }); avisar(CHAVES.pedidos); return { ok: false }; });
        }
        salvarPedidos(pedidos().map(p => p.numero === numero ? { ...p, status, historico: [...(p.historico || []), { status, quando: Date.now() }] } : p));
    }
    function restaurarDemo() {
        if (modoApi()) return;
        Object.values(CHAVES).forEach(k => { if (k !== CHAVES.aviso) localStorage.removeItem(k); });
        avisar('tudo');
    }

    // ---------- Avisos rápidos ----------
    function aviso(texto, opcoes = {}) {
        let pilha = document.getElementById('avisos');
        if (!pilha) {
            pilha = document.createElement('div');
            pilha.id = 'avisos'; pilha.className = 'avisos';
            pilha.setAttribute('role', 'status'); pilha.setAttribute('aria-live', 'polite');
            document.body.appendChild(pilha);
        }
        const el = document.createElement('div');
        el.className = 'aviso';
        el.innerHTML = `${icone(opcoes.icone || 'check')}<span></span>${opcoes.acao ? `<a href="${opcoes.link || '#'}">${escapar(opcoes.acao)}</a>` : ''}`;
        el.querySelector('span').textContent = texto;
        if (opcoes.aoAcionar) el.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); opcoes.aoAcionar(); fechar(); });
        pilha.appendChild(el);
        const fechar = () => { el.classList.add('saindo'); setTimeout(() => el.remove(), 260); };
        setTimeout(fechar, opcoes.duracao || 3800);
    }

    // ---------- Cartão de produto ----------
    // Fotos de clima (modelo usando joias) só aparecem em seções editoriais,
    // nunca no lugar da foto da peça, para não sugerir que é aquela joia.
    const MATERIAL_CURTO = { dourado: 'Ouro 18k', prata: 'Prata 925' };
    function cartao(p) {
        const fav = ehFavorito(p.id);
        const esgotado = p.estoque <= 0;
        const etiqueta = esgotado ? '<span class="peca-etiqueta esgotada">Esgotado</span>' : p.estoque <= 3 ? `<span class="peca-etiqueta">Últimas ${p.estoque}</span>` : '';
        const link = `${RAIZ}produto.html?id=${encodeURIComponent(p.id)}`;
        return `
        <article class="peca produto ${esgotado ? 'esgotada' : ''}" data-id="${p.id}">
            <div class="peca-midia">
                <a class="peca-foto" href="${link}" aria-label="${escapar(p.nome)}">
                    <img class="foto-1" src="${img(p.img)}" alt="" loading="lazy" width="640" height="640">
                </a>
                ${etiqueta}
                <button type="button" class="peca-fav" data-favorito="${p.id}" aria-pressed="${fav}" aria-label="${fav ? 'Tirar dos favoritos' : 'Salvar nos favoritos'}: ${escapar(p.nome)}">${icone('coracao')}</button>
                <div class="peca-acoes">
                    <button type="button" class="peca-rapido" data-rapido="${p.id}" aria-label="Visualização rápida: ${escapar(p.nome)}">${icone('olho')}<span>Ver rápido</span></button>
                    <button type="button" class="peca-add" data-comprar="${p.id}" ${esgotado ? 'disabled' : ''} aria-label="${esgotado ? 'Esgotado' : p.categoria === 'aneis' ? 'Escolher tamanho' : 'Adicionar à sacola'}: ${escapar(p.nome)}">${icone('sacola')}<span>${esgotado ? 'Esgotado' : p.categoria === 'aneis' ? 'Escolher tamanho' : 'Adicionar'}</span></button>
                </div>
            </div>
            <div class="peca-info">
                <span class="peca-material"><i class="ponto-${p.linha}"></i>${MATERIAL_CURTO[p.linha]} · ${escapar(colecao(p))}</span>
                <h3><a href="${link}">${escapar(p.nome)}</a></h3>
                <p>${real(p.preco)}</p>
                <p class="parcelas">${parcelas(p.preco)}</p>
            </div>
        </article>`;
    }

    // ---------- Visualização rápida ----------
    let rapidoAro = null;
    function visualizacaoRapida(id) {
        const p = produto(id);
        if (!p) return;
        rapidoAro = null;
        let j = document.getElementById('janelaRapida');
        if (!j) {
            j = document.createElement('dialog');
            j.id = 'janelaRapida';
            j.className = 'janela-rapida';
            j.setAttribute('aria-labelledby', 'tituloRapido');
            document.body.appendChild(j);
            j.addEventListener('click', (e) => { if (e.target === j) j.close(); });
        }
        const c = CAT[p.categoria];
        const esgotado = p.estoque <= 0;
        j.innerHTML = `
            <button type="button" class="botao-icone fechar-rapido" aria-label="Fechar">${icone('fechar')}</button>
            <div class="rapido-foto"><img src="${img(p.img)}" alt="${escapar(c.singular + ' ' + p.nome)}"></div>
            <div class="rapido-info">
                <span class="sobretitulo">${c.singular} · Coleção ${escapar(colecao(p))}</span>
                <h2 id="tituloRapido">${escapar(p.nome)}</h2>
                <p class="rapido-desc">${escapar(p.descricao.replace(/\.?$/, "."))}</p>
                <p class="preco-grande">${real(p.preco)}</p>
                <p class="parcelas">${parcelas(p.preco)} · ${real(p.preco * (1 - DESCONTO_PIX))} no Pix</p>
                ${precisaTamanho(p) && !esgotado ? `
                <div class="escolha"><span class="rotulo" id="rotuloAroRapido">Tamanho (aro)</span>
                    <div class="aros" role="radiogroup" aria-labelledby="rotuloAroRapido">${Array.from({ length: ARO.max - ARO.min + 1 }, (_, i) => ARO.min + i).map(a => `<button type="button" role="radio" data-aro-rapido="${a}" aria-checked="false">${a}</button>`).join('')}</div>
                    <p class="erro" id="erroAroRapido"></p>
                </div>` : ''}
                <div class="rapido-botoes">
                    <button type="button" class="botao botao-escuro" id="addRapido" ${esgotado ? 'disabled' : ''}>${icone('sacola')} ${esgotado ? 'Esgotado' : 'Adicionar à sacola'}</button>
                    <button type="button" class="coracao-grande" data-favorito="${p.id}" aria-pressed="${ehFavorito(p.id)}" aria-label="Salvar nos favoritos">${icone('coracao')}</button>
                </div>
                <a class="link-sublinhado" href="${RAIZ}produto.html?id=${encodeURIComponent(p.id)}">Ver todos os detalhes ${icone('seta')}</a>
                ${aceitaGravacao(p) ? '<p class="ajuda" style="margin-top:14px">Gravação personalizada disponível na página da joia.</p>' : ''}
            </div>`;
        j.querySelector('.fechar-rapido').addEventListener('click', () => j.close());
        j.querySelectorAll('[data-aro-rapido]').forEach(b => b.addEventListener('click', () => {
            rapidoAro = +b.dataset.aroRapido;
            j.querySelectorAll('[data-aro-rapido]').forEach(x => x.setAttribute('aria-checked', x === b));
            j.querySelector('#erroAroRapido').textContent = '';
        }));
        j.querySelector('#addRapido').addEventListener('click', () => {
            if (precisaTamanho(p) && !rapidoAro) { j.querySelector('#erroAroRapido').textContent = 'Escolha o tamanho do anel.'; j.querySelector('[data-aro-rapido]').focus(); return; }
            const r = adicionar(p.id, 1, rapidoAro ? { tamanho: rapidoAro } : {});
            if (r.ok) { j.close(); abrirSacola(r.chave); }
            else if (r.motivo === 'limite') aviso(`Só temos ${r.max} ${r.max === 1 ? 'unidade' : 'unidades'} desta peça.`, { icone: 'pacote' });
        });
        j.showModal();
    }

    // Cliques nos cartões (funciona em qualquer página)
    document.addEventListener('click', (e) => {
        const fav = e.target.closest('[data-favorito]');
        if (fav) {
            e.preventDefault();
            const agora = alternarFavorito(fav.dataset.favorito);
            document.querySelectorAll(`[data-favorito="${CSS.escape(fav.dataset.favorito)}"]`).forEach(b => {
                b.setAttribute('aria-pressed', agora);
                const nome = produto(fav.dataset.favorito)?.nome || '';
                if (b.classList.contains('peca-fav')) b.setAttribute('aria-label', `${agora ? 'Tirar dos favoritos' : 'Salvar nos favoritos'}: ${nome}`);
                b.classList.remove('pulsar'); void b.offsetWidth; b.classList.add('pulsar');
            });
            aviso(agora ? 'Salvo nos favoritos' : 'Removido dos favoritos', agora ? { icone: 'coracao', acao: 'Ver favoritos', link: RAIZ + 'favoritos.html' } : { icone: 'coracao' });
            return;
        }
        const rapido = e.target.closest('[data-rapido]');
        if (rapido) { e.preventDefault(); visualizacaoRapida(rapido.dataset.rapido); return; }
        const comprar = e.target.closest('[data-comprar]');
        if (comprar) {
            e.preventDefault();
            // anéis precisam de tamanho: abre a visualização rápida com os aros
            if (precisaTamanho(produto(comprar.dataset.comprar))) { visualizacaoRapida(comprar.dataset.comprar); return; }
            const r = adicionar(comprar.dataset.comprar, 1);
            if (r.ok) abrirSacola(comprar.dataset.comprar);
            else if (r.motivo === 'limite') aviso(`Só temos ${r.max} ${r.max === 1 ? 'unidade' : 'unidades'} desta peça.`, { icone: 'pacote' });
            else aviso('Esta peça está esgotada.', { icone: 'pacote' });
        }
    });

    // ---------- Topo e rodapé ----------
    const LINKS_REDES = {
        instagram: 'https://www.instagram.com/eclatjoias_oficial/',
        facebook: 'https://www.facebook.com/share/17oPPh1v44/',
        pinterest: 'https://pin.it/4njZyGX1p',
    };
    const ORDEM = ['colares', 'brincos', 'aneis', 'relogios', 'braceletes'];
    const urlColecao = (cat, linha) => `${RAIZ}colecao.html?categoria=${cat}${linha ? '&linha=' + linha : ''}`;

    const ANUNCIOS = [
        `Frete grátis em compras acima de ${real(FRETE_GRATIS_ACIMA)}`,
        'Embalagem de presente em todas as compras',
        'Até 10x sem juros · 5% de desconto no Pix',
        API.ativa ? 'Pagamento simulado: nenhuma compra é cobrada' : 'Loja de demonstração: nenhuma compra é real',
    ];
    const capaColecao = (c, l) => produtos().find(p => p.categoria === c && p.linha === l && p.estoque > 0) || produtos().find(p => p.categoria === c && p.linha === l);

    function montarTopo() {
        const lugar = document.getElementById('topo');
        if (!lugar) return;
        const atual = new URLSearchParams(location.search).get('categoria');
        const conta = ehAdmin() ? ['admin/index.html', 'Painel administrativo', 'painel'] : usuarioAtual() ? ['conta.html', 'Minha conta', 'usuario'] : ['entrar.html', 'Entrar', 'usuario'];
        lugar.outerHTML = `
        <a class="pular" href="#conteudo">Pular para o conteúdo</a>
        <div class="anuncio"><p class="miuda" id="anuncio">${ANUNCIOS[0]}</p></div>
        <header class="cabecalho" id="cabecalho">
            <div class="envolve cabecalho-topo">
                <div class="cab-esq">
                    <button type="button" class="icone-topo botao-menu" id="abrirMenu" aria-label="Abrir menu" aria-expanded="false" aria-controls="gavetaMenu">${icone('menu')}</button>
                    <a class="marca" href="${RAIZ}index.html"><img src="${RAIZ}imagens/logo.webp" alt="Éclat Joias" width="424" height="271"></a>
                </div>
                <nav class="navegacao miuda" aria-label="Categorias">
                    ${ORDEM.map(c => `
                    <div class="nav-item ${atual === c ? 'ativo' : ''}"><a href="${urlColecao(c)}">${CAT[c].nome}</a>
                        <div class="mega"><div class="envolve mega-grade">
                            <div class="mega-lista"><h3>${CAT[c].nome}</h3>
                                <a href="${urlColecao(c)}">Ver todos</a><a href="${urlColecao(c, 'dourado')}">Coleção ${CAT[c].dourado.nome}</a><a href="${urlColecao(c, 'prata')}">Coleção ${CAT[c].prata.nome}</a></div>
                            ${['dourado', 'prata'].map(l => { const p = capaColecao(c, l); return `
                            <a class="mega-card" href="${urlColecao(c, l)}"><div class="foto">${p ? `<img src="${img(p.img)}" alt="" loading="lazy">` : ''}</div>
                                <div><span class="miuda dourada">${l === 'dourado' ? 'Ouro 18k' : 'Prata 925'}</span><h4>${CAT[c][l].nome}</h4><p>${escapar(CAT[c][l].descricao)}</p><span class="link-sublinhado">Descobrir</span></div></a>`; }).join('')}
                        </div></div>
                    </div>`).join('')}
                    <div class="nav-item"><a href="${RAIZ}servicos.html">Serviços</a></div>
                    <div class="nav-item"><a href="${RAIZ}sobre.html">Nossa história</a></div>
                </nav>
                <div class="cab-dir">
                    <button type="button" class="icone-topo" id="abrirBusca" aria-label="Buscar" aria-expanded="false" aria-controls="painelBusca">${icone('busca')}</button>
                    <a class="icone-topo" href="${RAIZ}${conta[0]}" aria-label="${conta[1]}">${icone(conta[2])}</a>
                    <a class="icone-topo" href="${RAIZ}favoritos.html" aria-label="Favoritos">${icone('coracao')}<span class="bolinha" data-contador="favoritos"></span></a>
                    <button type="button" class="icone-topo" id="abrirSacola" aria-label="Sacola" aria-controls="gavetaSacola">${icone('sacola')}<span class="bolinha" data-contador="sacola"></span></button>
                </div>
            </div>
            <div class="busca-painel" id="painelBusca" hidden>
                <div class="envolve busca-painel-dentro">
                    <form class="busca-campo" id="buscaForm" role="search" action="${RAIZ}colecao.html" autocomplete="off">
                        ${icone('busca')}
                        <label class="sr-only" for="buscaTopo">Buscar joias</label>
                        <input id="buscaTopo" name="busca" type="search" placeholder="O que você procura?" aria-controls="sugestoesBusca">
                        <button type="button" class="icone-topo" id="fecharBusca" aria-label="Fechar busca">${icone('fechar')}</button>
                    </form>
                    <div class="busca-populares"><span>Mais buscados:</span>${['Argolas', 'Pérolas', 'Solitário', 'Relógio rosé', 'Corrente fina'].map(t => `<a href="${RAIZ}colecao.html?busca=${encodeURIComponent(t)}">${t}</a>`).join('')}</div>
                    <p class="busca-titulo miuda" id="buscaTitulo">Sugestões para você</p>
                    <div class="busca-sugestoes" id="sugestoesBusca" aria-live="polite"></div>
                </div>
            </div>
        </header>
        <div class="gaveta gaveta-esquerda" id="gavetaMenu" aria-hidden="true">
            <div class="gaveta-fundo" data-fechar-gaveta></div>
            <div class="gaveta-painel" role="dialog" aria-modal="true" aria-label="Menu">
                <div class="gaveta-cabeca"><img src="${RAIZ}imagens/logo.webp" alt="Éclat Joias" style="height:38px;width:auto"><button type="button" class="botao-icone" data-fechar-gaveta aria-label="Fechar menu">${icone('fechar')}</button></div>
                <div class="gaveta-corpo menu-celular">
                    ${ORDEM.map(c => `
                    <details><summary>${CAT[c].nome}${icone('baixo')}</summary>
                        <a href="${urlColecao(c)}">Ver todos</a>
                        <a href="${urlColecao(c, 'dourado')}">Coleção ${CAT[c].dourado.nome} · ouro</a>
                        <a href="${urlColecao(c, 'prata')}">Coleção ${CAT[c].prata.nome} · prata</a>
                    </details>`).join('')}
                    <a href="${RAIZ}servicos.html">Serviços</a>
                    <a href="${RAIZ}sobre.html">Nossa história</a>
                    <a href="${RAIZ}favoritos.html">Favoritos</a>
                    <a href="${RAIZ}${conta[0]}">${usuarioAtual() || ehAdmin() ? conta[1] : 'Entrar ou criar conta'}</a>
                </div>
            </div>
        </div>
        <div class="gaveta gaveta-direita" id="gavetaSacola" aria-hidden="true">
            <div class="gaveta-fundo" data-fechar-gaveta></div>
            <div class="gaveta-painel" role="dialog" aria-modal="true" aria-labelledby="tituloSacola">
                <div class="gaveta-cabeca"><h2 id="tituloSacola">Sua sacola</h2><button type="button" class="botao-icone" data-fechar-gaveta aria-label="Fechar sacola">${icone('fechar')}</button></div>
                <div class="gaveta-corpo" id="miniSacola"></div>
                <div class="gaveta-pe" id="miniSacolaPe"></div>
            </div>
        </div>`;

        document.getElementById('abrirMenu').addEventListener('click', () => abrirGaveta('gavetaMenu', document.getElementById('abrirMenu')));
        document.getElementById('abrirSacola').addEventListener('click', () => abrirSacola());
        iniciarBusca();
        // cabeçalho encolhe ao rolar
        const cab = document.getElementById('cabecalho');
        addEventListener('scroll', () => cab.classList.toggle('rolou', scrollY > 40), { passive: true });
        // anúncio que alterna
        let n = 0;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
            const el = document.getElementById('anuncio');
            el.classList.add('saindo');
            setTimeout(() => { n = (n + 1) % ANUNCIOS.length; el.textContent = ANUNCIOS[n]; el.classList.remove('saindo'); }, 600);
        }, 4500);
        const termo = new URLSearchParams(location.search).get('busca');
        if (termo) document.querySelectorAll('input[name="busca"]').forEach(i => { i.value = termo; });
        atualizarContadores();
    }

    // ---------- Busca do topo (sugestões enquanto digita) ----------
    const semAcento = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function iniciarBusca() {
        const painel = document.getElementById('painelBusca');
        const botao = document.getElementById('abrirBusca');
        const form = document.getElementById('buscaForm');
        const campo = document.getElementById('buscaTopo');
        const caixa = document.getElementById('sugestoesBusca');
        const titulo = document.getElementById('buscaTitulo');
        const DESTAQUES = ['brincos-dourado-calisson', 'colares-dourado-fantaisie', 'aneis-dourado-calme', 'relogios-dourado-charme'];
        const cartaoBusca = (p) => `<a class="busca-item" href="${RAIZ}produto.html?id=${encodeURIComponent(p.id)}"><img src="${img(p.img)}" alt=""><strong>${escapar(p.nome)}</strong><small>${escapar(CAT[p.categoria].singular)} · ${real(p.preco)}</small></a>`;
        const desenhar = () => {
            const bruto = campo.value.trim();
            const termo = semAcento(bruto);
            if (termo.length < 2) {
                titulo.textContent = 'Sugestões para você';
                caixa.innerHTML = DESTAQUES.map(id => produtos().find(p => p.id === id)).filter(Boolean).map(cartaoBusca).join('');
                return;
            }
            const termos = termo.split(/\s+/);
            const achados = produtos().filter(p => {
                const texto = semAcento(`${p.nome} ${colecao(p)} ${CAT[p.categoria].nome} ${CAT[p.categoria].singular} ${p.linha} ${p.descricao}`);
                return termos.every(t => texto.includes(t));
            });
            titulo.innerHTML = achados.length ? `${achados.length} ${achados.length === 1 ? 'joia encontrada' : 'joias encontradas'} <button type="submit" form="buscaForm" class="busca-todos">Ver todas ${icone('seta')}</button>` : '';
            caixa.innerHTML = achados.length ? achados.slice(0, 4).map(cartaoBusca).join('') : `<p class="busca-nada">Nada encontrado para “${escapar(bruto)}”. Tente “argola”, “pérola” ou “relógio”.</p>`;
        };
        const alternar = (abrir) => {
            painel.hidden = !abrir;
            botao.setAttribute('aria-expanded', abrir);
            document.getElementById('cabecalho').classList.toggle('buscando', abrir);
            if (abrir) { desenhar(); campo.focus(); } else botao.focus();
        };
        botao.addEventListener('click', () => alternar(painel.hidden));
        document.getElementById('fecharBusca').addEventListener('click', () => alternar(false));
        painel.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternar(false); });
        campo.addEventListener('input', desenhar);
        form.addEventListener('submit', (e) => { if (!campo.value.trim()) { e.preventDefault(); campo.focus(); } });
        document.addEventListener('click', (e) => { if (!painel.hidden && !painel.contains(e.target) && !botao.contains(e.target)) alternar(false); });
    }

    let focoAntes = null;
    function abrirGaveta(id, origem) {
        const g = document.getElementById(id);
        focoAntes = origem || document.activeElement;
        g.classList.add('aberta'); g.setAttribute('aria-hidden', 'false');
        if (origem) origem.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        setTimeout(() => g.querySelector('[data-fechar-gaveta].botao-icone, a, button')?.focus(), 50);
    }
    function fecharGavetas() {
        document.querySelectorAll('.gaveta.aberta').forEach(g => { g.classList.remove('aberta'); g.setAttribute('aria-hidden', 'true'); });
        document.querySelectorAll('[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
        document.body.style.overflow = '';
        if (focoAntes) { focoAntes.focus(); focoAntes = null; }
    }
    document.addEventListener('click', (e) => { if (e.target.closest('[data-fechar-gaveta]')) fecharGavetas(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharGavetas(); });

    function desenharMiniSacola(destaque) {
        const corpo = document.getElementById('miniSacola');
        if (!corpo) return;
        const itens = sacola();
        const pe = document.getElementById('miniSacolaPe');
        if (!itens.length) {
            corpo.innerHTML = `<div class="vazio" style="border:0;background:none;padding:60px 0">${icone('sacola')}<h2>Sua sacola está vazia</h2><p>Comece pelas novidades da coleção Riviera.</p><a class="botao botao-escuro" href="${RAIZ}colecao.html?categoria=aneis&linha=dourado">Descobrir</a></div>`;
            pe.innerHTML = '';
            return;
        }
        corpo.innerHTML = itens.map(i => {
            const p = produto(i.id);
            return `<div class="mini-item" ${i.chave === destaque || i.id === destaque ? 'style="background:linear-gradient(90deg,rgba(207,162,102,.14),transparent)"' : ''}>
                <img src="${img(p.img)}" alt="">
                <div><strong>${escapar(p.nome)}</strong><small>${escapar(opcoesTexto(i) || colecao(p))} · ${i.qtd} ${i.qtd > 1 ? 'unidades' : 'unidade'}</small></div>
                <span>${real(precoItem(i) * i.qtd)}</span>
            </div>`;
        }).join('');
        const sub = subtotal(itens);
        const falta = FRETE_GRATIS_ACIMA - sub;
        pe.innerHTML = `
            <p class="ajuda">${falta > 0 ? `Faltam <strong>${real(falta)}</strong> para o frete grátis.` : 'Você ganhou <strong>frete grátis</strong>!'}</p>
            <div class="mini-total"><span>Subtotal</span><strong>${real(sub)}</strong></div>
            <a class="botao botao-escuro" href="${RAIZ}checkout.html">Finalizar compra</a>
            <a class="botao botao-contorno" href="${RAIZ}sacola.html">Ver sacola</a>`;
    }
    function abrirSacola(destaque) {
        desenharMiniSacola(destaque);
        abrirGaveta('gavetaSacola', document.getElementById('abrirSacola'));
    }

    function atualizarContadores(pular) {
        const valores = { sacola: qtdSacola(), favoritos: favoritos().length };
        document.querySelectorAll('[data-contador]').forEach(el => {
            const v = valores[el.dataset.contador];
            const texto = v ? String(v) : '';
            if (el.textContent !== texto && pular) { el.classList.remove('pulo'); void el.offsetWidth; el.classList.add('pulo'); }
            el.textContent = texto;
        });
        const botao = document.getElementById('abrirSacola');
        if (botao) botao.setAttribute('aria-label', `Sacola, ${valores.sacola} ${valores.sacola === 1 ? 'item' : 'itens'}`);
    }
    ouvintes.push(() => { atualizarContadores(true); desenharMiniSacola(); });

    function montarRodape() {
        const lugar = document.getElementById('rodape');
        if (!lugar) return;
        lugar.outerHTML = `
        <footer class="rodape-novo">
            <div class="envolve">
                <div class="grade">
                    <div>
                        <img src="${RAIZ}imagens/logo.webp" alt="Éclat Joias" width="424" height="271">
                        <p>Elegância, tradição e significado. Joias em ouro 18k e prata 925 inspiradas na Riviera Francesa.</p>
                        <div class="redes-novo">
                            <a href="${LINKS_REDES.instagram}" target="_blank" rel="noopener" aria-label="Instagram da Éclat">${icone('instagram')}</a>
                            <a href="${LINKS_REDES.facebook}" target="_blank" rel="noopener" aria-label="Facebook da Éclat">${icone('facebook')}</a>
                            <a href="${LINKS_REDES.pinterest}" target="_blank" rel="noopener" aria-label="Pinterest da Éclat">${icone('pinterest')}</a>
                        </div>
                    </div>
                    <div><h3>Joias</h3><ul>${ORDEM.map(c => `<li><a href="${urlColecao(c)}">${CAT[c].nome}</a></li>`).join('')}</ul></div>
                    <div><h3>A Éclat</h3><ul>
                        <li><a href="${RAIZ}sobre.html">Nossa história</a></li>
                        <li><a href="${RAIZ}servicos.html#gravacao">Gravação personalizada</a></li>
                        <li><a href="${RAIZ}servicos.html#tamanhos">Guia de tamanhos</a></li>
                        <li><a href="${RAIZ}servicos.html#presente">Embalagem de presente</a></li>
                        <li><a href="${RAIZ}favoritos.html">Favoritos</a></li>
                        <li><a href="${RAIZ}conta.html">Minha conta</a></li>
                        <li><a href="${RAIZ}entrar.html?admin=1">Acesso administrador</a></li>
                    </ul></div>
                    <div><h3>Atendimento</h3><ul>
                        <li>Segunda a sábado, 9h às 18h</li>
                        <li>contato@eclatjoias.com.br</li>
                        <li>Trocas em até 30 dias</li>
                    </ul><div class="pagamentos"><span>Pix</span><span>Visa</span><span>Master</span><span>Elo</span><span>Boleto</span></div></div>
                </div>
                <div class="rodape-base">
                    <span>© ${new Date().getFullYear()} Éclat Joias · loja fictícia, projeto de portfólio</span>
                    <span>Desenvolvido por <strong>Beatriz Oliveira</strong> ·
                        <a href="https://github.com/biabruna19" target="_blank" rel="noopener">GitHub</a> ·
                        <a href="https://www.linkedin.com/in/beatriz-oliveira-759867294/" target="_blank" rel="noopener">LinkedIn</a></span>
                </div>
            </div>
        </footer>`;
    }

    function revelar() {
        const itens = document.querySelectorAll('.revelar');
        if (!('IntersectionObserver' in window)) { itens.forEach(el => el.classList.add('visivel')); return; }
        const obs = new IntersectionObserver((ents) => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' });
        itens.forEach(el => obs.observe(el));
    }

    // ---------- Atendimento (botão flutuante) ----------
    function montarAtendimento() {
        if (document.body.classList.contains('admin')) return;
        const caixa = document.createElement('div');
        caixa.className = 'atendimento-flutuante';
        caixa.innerHTML = `
            <div class="atendimento-painel" id="painelAtendimento" role="dialog" aria-labelledby="tituloAtendimento" hidden>
                <div class="atendimento-cabeca">
                    <span class="atendimento-avatar">${icone('conversa')}</span>
                    <div><strong id="tituloAtendimento">Atendimento Éclat</strong><small><i></i>Segunda a sábado, 9h às 18h</small></div>
                    <button type="button" class="botao-icone" data-fechar-atendimento aria-label="Fechar">${icone('fechar')}</button>
                </div>
                <p class="atendimento-ola">Olá! Como podemos ajudar?</p>
                <nav class="atendimento-opcoes">
                    <a href="${RAIZ}servicos.html#tamanhos">${icone('joia')}<span>Descobrir o tamanho do anel</span>${icone('direita')}</a>
                    <a href="${RAIZ}servicos.html#gravacao">${icone('editar')}<span>Gravação personalizada</span>${icone('direita')}</a>
                    <a href="${RAIZ}servicos.html#presente">${icone('presente')}<span>Embalagem de presente</span>${icone('direita')}</a>
                    <a href="${RAIZ}${usuarioAtual() ? 'conta.html#pedidos' : 'entrar.html?volta=conta.html'}">${icone('pacote')}<span>Acompanhar meu pedido</span>${icone('direita')}</a>
                    <a href="mailto:contato@eclatjoias.com.br">${icone('email')}<span>Falar por e-mail</span>${icone('direita')}</a>
                </nav>
                <p class="ajuda atendimento-nota">Loja de demonstração: os contatos são fictícios.</p>
            </div>
            <button type="button" class="atendimento-botao" aria-expanded="false" aria-controls="painelAtendimento">${icone('conversa')}<span>Atendimento</span></button>`;
        document.body.appendChild(caixa);
        const botao = caixa.querySelector('.atendimento-botao');
        const painel = caixa.querySelector('#painelAtendimento');
        const alternar = (abrir) => {
            painel.hidden = !abrir;
            botao.setAttribute('aria-expanded', abrir);
            caixa.classList.toggle('aberto', abrir);
            if (abrir) painel.querySelector('a').focus(); else botao.focus();
        };
        botao.addEventListener('click', () => alternar(painel.hidden));
        caixa.querySelector('[data-fechar-atendimento]').addEventListener('click', () => alternar(false));
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) alternar(false); });
        document.addEventListener('click', (e) => { if (!painel.hidden && !caixa.contains(e.target)) { painel.hidden = true; botao.setAttribute('aria-expanded', 'false'); caixa.classList.remove('aberto'); } });
    }

    window.Loja = {
        RAIZ, CAT, ORDEM, CUPONS, STATUS, ETAPAS, FRETE_GRATIS_ACIMA, DESCONTO_PIX, ADMIN, CLIENTE_DEMO,
        icone, real, parcelas, escapar, dataHora, dataCurta, img, urlColecao, seloStatus, mascaraCep,
        produtos, produto, salvarProdutos, colecao,
        sacola, adicionar, mudarQtd, remover, restaurarItem, qtdSacola, subtotal, salvarSacola, frete, naSacola,
        PRECO_GRAVACAO, ARO, precisaTamanho, aceitaGravacao, precoItem, opcoesTexto, guiaTamanhosHtml, iniciarGuia,
        favoritos, ehFavorito, alternarFavorito,
        usuarios, usuarioAtual, sessao, ehAdmin, entrar, cadastrar, atualizarUsuario, sair,
        pedidos, salvarPedidos, criarPedido, mudarStatus, restaurarDemo,
        quandoPronto, modoApi, API, centavos,
        aviso, cartao, abrirSacola, visualizacaoRapida, MATERIAL_CURTO, aoMudar: (fn) => ouvintes.push(fn),
    };

    document.addEventListener('DOMContentLoaded', () => quandoPronto(() => {
        montarTopo();
        montarRodape();
        montarAtendimento();
        revelar();
        if (API.falhou) aviso(API.motivo === 'lenta'
            ? 'O servidor está ligando (leva até 1 minuto depois de um tempo parado). Por enquanto a loja abriu em modo demonstração: recarregue a página em instantes.'
            : 'Não foi possível conectar à API. A loja está em modo demonstração nesta visita.', { icone: 'fechar', duracao: 9000 });
    }));
})();
