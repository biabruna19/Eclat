/*
 * Ponte entre o site e a API da Éclat (pasta api/).
 *
 * Sem API configurada, o site funciona em modo demonstração (tudo no navegador).
 * Com a API ligada, ao abrir cada página o site busca na API os produtos, a conta,
 * os favoritos e os pedidos e guarda no mesmo formato que as páginas já usam.
 * As ações que gravam dados (login, cadastro, compra, favoritos, conta e painel)
 * passam a chamar a API.
 *
 * Como ligar:
 *   - no GitHub Pages a loja usa a API publicada no Render (API_PUBLICADA, abaixo)
 *   - no computador, abra qualquer página com ?api=http://localhost:3333 (fica salvo no navegador)
 *   - para usar o modo demonstração: ?api=off (também fica salvo; ?api=padrao desfaz)
 */
(function () {
    const API_PUBLICADA = 'https://eclat-api-zlqb.onrender.com';
    // só o site publicado usa a API publicada; no computador o padrão é o modo demonstração
    const API_PADRAO = location.hostname.endsWith('github.io') ? API_PUBLICADA : '';
    const CHAVE_URL = 'eclat_api_url';
    const CHAVE_TOKEN = 'eclat_token';
    // caches que vêm da API (os mesmos nomes que o modo demonstração usa)
    const CACHES = ['eclat_produtos', 'eclat_usuarios', 'eclat_sessao', 'eclat_pedidos', 'eclat_favoritos'];

    // ---------- Configuração ----------
    const param = new URLSearchParams(location.search).get('api');
    if (param === 'off' || param === 'padrao') {
        // "off" fica salvo, para o site publicado não voltar sozinho para a API
        if (param === 'off') localStorage.setItem(CHAVE_URL, 'off'); else localStorage.removeItem(CHAVE_URL);
        localStorage.removeItem(CHAVE_TOKEN);
        CACHES.forEach(k => localStorage.removeItem(k));
    } else if (param) {
        const nova = param.replace(/\/+$/, '');
        if (nova !== localStorage.getItem(CHAVE_URL)) {
            // trocou de servidor: começa sem dados e sem sessão antigos
            localStorage.removeItem(CHAVE_TOKEN);
            CACHES.forEach(k => localStorage.removeItem(k));
        }
        localStorage.setItem(CHAVE_URL, nova);
    }
    const salvo = localStorage.getItem(CHAVE_URL);
    const url = salvo === 'off' ? '' : (salvo || API_PADRAO);
    let ativa = !!url;

    // ---------- Requisições ----------
    const token = () => localStorage.getItem(CHAVE_TOKEN);

    class ErroApi extends Error {
        constructor(status, mensagem, corpo) { super(mensagem); this.status = status; this.corpo = corpo; }
    }

    async function req(metodo, caminho, corpo) {
        let resposta;
        try {
            resposta = await fetch(url + caminho, {
                method: metodo,
                headers: { ...(corpo ? { 'Content-Type': 'application/json' } : {}), ...(token() ? { Authorization: `Bearer ${token()}` } : {}) },
                body: corpo ? JSON.stringify(corpo) : undefined,
            });
        } catch (e) {
            throw new ErroApi(0, 'Não foi possível falar com o servidor. Confira a conexão e tente de novo.');
        }
        if (resposta.status === 204) return null;
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) {
            // sessão vencida: desloga e segue como visitante
            if (resposta.status === 401 && token() && !caminho.startsWith('/auth/')) encerrarSessao();
            const detalhe = dados.campos && dados.campos.length ? ` ${dados.campos.map(c => c.mensagem).join(' ')}` : '';
            throw new ErroApi(resposta.status, (dados.erro || 'Algo deu errado.') + detalhe, dados);
        }
        return dados;
    }

    // busca todas as páginas de uma lista paginada
    async function todasAsPaginas(caminho, porPagina) {
        const sep = caminho.includes('?') ? '&' : '?';
        const primeira = await req('GET', `${caminho}${sep}porPagina=${porPagina}&pagina=1`);
        let itens = primeira.itens;
        for (let p = 2; p <= primeira.paginas; p++) itens = itens.concat((await req('GET', `${caminho}${sep}porPagina=${porPagina}&pagina=${p}`)).itens);
        return itens;
    }

    // ---------- Conversões (formato da API ⇄ formato do site) ----------
    const reais = (centavos) => Math.round(centavos) / 100;
    const centavos = (reaisValor) => Math.round(reaisValor * 100);
    const statusSite = (s) => s.toLowerCase();
    const statusApi = (s) => s.toUpperCase();
    const ler = (k, padrao) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } };
    // se a sincronização demorou demais e a página já abriu em modo demonstração,
    // a resposta que chegar atrasada não pode sobrescrever nada
    let cancelada = false;
    const gravar = (k, v) => { if (!cancelada) localStorage.setItem(k, JSON.stringify(v)); };

    const produtoDaApi = (p) => ({ id: p.id, nome: p.nome, descricao: p.descricao, preco: reais(p.precoCentavos), img: p.img, categoria: p.categoria, linha: p.linha, estoque: p.estoque });

    const usuarioDaApi = (u) => ({ nome: u.nome, email: u.email, telefone: u.telefone || '', endereco: u.endereco, criado: Date.parse(u.criadoEm) || Date.now() });

    function pedidoDaApi(p) {
        const imgs = Object.fromEntries(ler('eclat_produtos', []).map(x => [x.id, x.img]));
        const v = p.valores;
        return {
            numero: p.numero,
            cliente: p.cliente.nome,
            email: p.cliente.email,
            itens: p.itens.map(i => ({
                id: i.produtoId, nome: i.nome, img: imgs[i.produtoId] || '', qtd: i.quantidade,
                preco: reais(i.precoUnitarioCentavos + (i.gravacao ? i.gravacao.precoCentavos : 0)),
                ...(i.tamanho ? { tamanho: i.tamanho } : {}),
                ...(i.gravacao ? { gravacao: { texto: i.gravacao.texto, fonte: i.gravacao.fonte } } : {}),
            })),
            subtotal: reais(v.subtotalCentavos),
            desconto: reais(v.descontoCupomCentavos + v.descontoPixCentavos),
            cupom: p.cupom,
            frete: reais(v.freteCentavos),
            total: reais(v.totalCentavos),
            pagamento: p.pagamento.forma === 'PIX' ? 'Pix' : p.pagamento.forma === 'BOLETO' ? 'Boleto' : `Cartão em ${p.pagamento.parcelas}x`,
            entrega: p.entrega.tipo === 'EXPRESSA' ? 'Entrega expressa' : 'Entrega padrão',
            prazo: p.entrega.prazoDias,
            endereco: p.entrega.endereco,
            presente: p.presente,
            status: statusSite(p.status),
            criado: Date.parse(p.criadoEm),
            historico: p.historico.map(h => ({ status: statusSite(h.status), quando: Date.parse(h.quando) })),
        };
    }

    // pedido montado pelo checkout do site → corpo do POST /pedidos
    function pedidoParaApi(d) {
        const forma = d.pagamento === 'Pix' ? 'PIX' : d.pagamento === 'Boleto' ? 'BOLETO' : 'CARTAO';
        const parcelas = forma === 'CARTAO' ? (parseInt(String(d.pagamento).replace(/\D/g, ''), 10) || 1) : 1;
        const e = d.endereco;
        return {
            itens: d.itens.map(i => ({
                produtoId: i.id, quantidade: i.qtd,
                ...(i.tamanho ? { tamanho: +i.tamanho } : {}),
                ...(i.gravacao && i.gravacao.texto ? { gravacao: { texto: i.gravacao.texto, fonte: i.gravacao.fonte || 'classica' } } : {}),
            })),
            ...(d.cupom ? { cupom: d.cupom } : {}),
            pagamento: { forma, parcelas },
            entrega: d.entrega === 'Entrega expressa' ? 'EXPRESSA' : 'NORMAL',
            endereco: { cep: e.cep, rua: e.rua, numero: e.numero, complemento: e.complemento || '', bairro: e.bairro, cidade: e.cidade, uf: e.uf },
            ...(d.presente ? { presente: { para: d.presente.para || '', mensagem: d.presente.mensagem || '', semPreco: !!d.presente.semPreco } } : {}),
        };
    }

    // ---------- Sessão ----------
    function guardarSessao(resposta) {
        localStorage.setItem(CHAVE_TOKEN, resposta.token);
        const u = resposta.usuario;
        gravar('eclat_sessao', u.papel === 'ADMIN' ? { admin: true, email: u.email } : { email: u.email });
        gravar('eclat_usuarios', u.papel === 'ADMIN' ? [] : [usuarioDaApi(u)]);
        gravar('eclat_pedidos', []);
        gravar('eclat_favoritos', []);
    }
    function encerrarSessao() {
        localStorage.removeItem(CHAVE_TOKEN);
        gravar('eclat_sessao', null);
        gravar('eclat_usuarios', []);
        gravar('eclat_pedidos', []);
        gravar('eclat_favoritos', []);
    }

    // ---------- Sincronização ao abrir a página ----------
    async function sincronizar() {
        const produtos = await todasAsPaginas('/produtos?ordem=destaques', 60);
        gravar('eclat_produtos', produtos.map(produtoDaApi));
        if (!token()) {
            gravar('eclat_sessao', null);
            gravar('eclat_usuarios', []);
            gravar('eclat_pedidos', []);
            return;
        }
        let eu;
        try { eu = await req('GET', '/conta'); } catch (e) { if (e.status === 401) return; throw e; }
        if (eu.papel === 'ADMIN') {
            gravar('eclat_sessao', { admin: true, email: eu.email });
            gravar('eclat_usuarios', []);
            gravar('eclat_pedidos', (await todasAsPaginas('/admin/pedidos', 100)).map(pedidoDaApi));
        } else {
            gravar('eclat_sessao', { email: eu.email });
            gravar('eclat_usuarios', [usuarioDaApi(eu)]);
            const [favs, pedidos] = await Promise.all([req('GET', '/conta/favoritos'), req('GET', '/pedidos')]);
            gravar('eclat_favoritos', favs.map(p => p.id));
            gravar('eclat_pedidos', pedidos.map(pedidoDaApi));
        }
    }

    // No plano gratuito do Render a API "dorme" e leva cerca de 1 minuto para acordar.
    // Se não responder a tempo, a página abre em modo demonstração; a requisição
    // continua e acorda o servidor para as próximas páginas.
    const LIMITE_MS = 10000;
    const tempoEsgotado = () => new Promise((_, falha) => setTimeout(() => falha(new ErroApi(0, 'tempo')), LIMITE_MS));
    const pronto = ativa
        ? Promise.race([sincronizar(), tempoEsgotado()]).catch((e) => {
            console.warn('API indisponível, usando o modo demonstração nesta visita.', e);
            cancelada = true;
            ativa = false;
            window.EclatApi.falhou = true;
            window.EclatApi.motivo = e.message === 'tempo' ? 'lenta' : 'fora';
        })
        : Promise.resolve();

    window.EclatApi = {
        get ativa() { return ativa; },
        url, pronto, falhou: false, motivo: null, req, ErroApi,
        produtoDaApi, pedidoDaApi, pedidoParaApi, usuarioDaApi, guardarSessao, encerrarSessao, reais, centavos, statusApi,
    };
})();
