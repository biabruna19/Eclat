// Documentação da API no padrão OpenAPI 3. Aparece navegável em /docs (Swagger UI).

const json = (schema: object) => ({ content: { 'application/json': { schema } } });
const ref = (nome: string) => ({ $ref: `#/components/schemas/${nome}` });
const erro = (descricao: string) => ({ description: descricao, ...json(ref('Erro')) });
const seguro = [{ bearer: [] }];
const caminho = (nome: string, descricao: string) => ({ name: nome, in: 'path', required: true, description: descricao, schema: { type: 'string' } });
const consulta = (nome: string, schema: object, descricao = '') => ({ name: nome, in: 'query', required: false, description: descricao, schema });

const centavos = { type: 'integer', description: 'Valor em centavos (49990 = R$ 499,90)' };
const endereco = {
  type: 'object',
  required: ['cep', 'rua', 'numero', 'bairro', 'cidade', 'uf'],
  properties: { cep: { type: 'string', example: '06320-010' }, rua: { type: 'string' }, numero: { type: 'string' }, complemento: { type: 'string' }, bairro: { type: 'string' }, cidade: { type: 'string' }, uf: { type: 'string', example: 'SP' } },
};

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'API Éclat Joias',
    version: '1.0.0',
    description:
      'API da loja Éclat Joias: catálogo, contas, favoritos, pedidos e painel administrativo.\n\n' +
      '**Valores em dinheiro são sempre em centavos.**\n\n' +
      'Contas de demonstração: cliente `luiza@eclat.com` / `123456` e administração `admin@eclat.com` / `eclat2025`. ' +
      'Use `POST /auth/entrar`, copie o `token` e clique em **Authorize**.',
  },
  tags: [
    { name: 'Loja', description: 'Rotas públicas' },
    { name: 'Autenticação' },
    { name: 'Conta', description: 'Precisa de login' },
    { name: 'Pedidos', description: 'Precisa de login' },
    { name: 'Administração', description: 'Precisa de login de administração' },
  ],
  components: {
    securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Erro: { type: 'object', properties: { erro: { type: 'string' }, campos: { type: 'array', items: { type: 'object', properties: { campo: { type: 'string' }, mensagem: { type: 'string' } } } } } },
      Produto: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'aneis-dourado-calme' }, nome: { type: 'string' }, descricao: { type: 'string' },
          precoCentavos: centavos, parcelasSemJuros: { type: 'integer' }, img: { type: 'string' },
          categoria: { type: 'string', example: 'aneis' }, linha: { type: 'string', enum: ['prata', 'dourado'] },
          colecao: { type: 'string', example: 'Riviera' }, estoque: { type: 'integer' }, disponivel: { type: 'boolean' },
        },
      },
      Usuario: { type: 'object', properties: { id: { type: 'string' }, nome: { type: 'string' }, email: { type: 'string' }, telefone: { type: 'string', nullable: true }, papel: { type: 'string', enum: ['CLIENTE', 'ADMIN'] }, endereco: { ...endereco, nullable: true } } },
      Sessao: { type: 'object', properties: { token: { type: 'string' }, usuario: ref('Usuario') } },
      Endereco: endereco,
      NovoPedido: {
        type: 'object',
        required: ['itens', 'pagamento', 'endereco'],
        properties: {
          itens: {
            type: 'array',
            items: {
              type: 'object', required: ['produtoId', 'quantidade'],
              properties: {
                produtoId: { type: 'string', example: 'aneis-dourado-calme' }, quantidade: { type: 'integer', example: 1 },
                tamanho: { type: 'integer', minimum: 12, maximum: 24, description: 'Obrigatório para anéis', example: 16 },
                gravacao: { type: 'object', properties: { texto: { type: 'string', maxLength: 12, example: 'B & L' }, fonte: { type: 'string', enum: ['classica', 'cursiva'] } }, description: 'Só anéis e braceletes (R$ 49,00)' },
              },
            },
          },
          cupom: { type: 'string', example: 'ECLAT10' },
          pagamento: { type: 'object', properties: { forma: { type: 'string', enum: ['PIX', 'BOLETO', 'CARTAO'] }, parcelas: { type: 'integer', example: 3 } } },
          entrega: { type: 'string', enum: ['NORMAL', 'EXPRESSA'] },
          endereco: ref('Endereco'),
          presente: { type: 'object', properties: { para: { type: 'string' }, mensagem: { type: 'string' }, semPreco: { type: 'boolean' } } },
        },
      },
      Pedido: {
        type: 'object',
        properties: {
          numero: { type: 'string', example: 'EC10451' }, status: { type: 'string', enum: ['AGUARDANDO', 'APROVADO', 'SEPARACAO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'] },
          criadoEm: { type: 'string', format: 'date-time' }, itens: { type: 'array', items: { type: 'object' } },
          valores: { type: 'object', properties: { subtotalCentavos: centavos, descontoCupomCentavos: centavos, descontoPixCentavos: centavos, freteCentavos: centavos, totalCentavos: centavos } },
          historico: { type: 'array', items: { type: 'object', properties: { status: { type: 'string' }, quando: { type: 'string', format: 'date-time' } } } },
        },
      },
    },
  },
  paths: {
    '/saude': { get: { tags: ['Loja'], summary: 'A API e o banco estão no ar?', responses: { 200: { description: 'Tudo certo' } } } },
    '/categorias': { get: { tags: ['Loja'], summary: 'Categorias e coleções', responses: { 200: { description: 'Lista' } } } },
    '/produtos': {
      get: {
        tags: ['Loja'], summary: 'Lista produtos com filtros e paginação',
        parameters: [
          consulta('categoria', { type: 'string', example: 'aneis' }), consulta('linha', { type: 'string', enum: ['prata', 'dourado'] }),
          consulta('busca', { type: 'string' }, 'Palavras no nome, descrição ou categoria'), consulta('ordem', { type: 'string', enum: ['destaques', 'menor', 'maior', 'nome'] }),
          consulta('disponiveis', { type: 'boolean' }, 'Só com estoque'), consulta('pagina', { type: 'integer' }), consulta('porPagina', { type: 'integer', maximum: 60 }),
        ],
        responses: { 200: { description: 'Página de produtos', ...json({ type: 'object', properties: { itens: { type: 'array', items: ref('Produto') }, total: { type: 'integer' }, pagina: { type: 'integer' }, paginas: { type: 'integer' } } }) } },
      },
    },
    '/produtos/{id}': { get: { tags: ['Loja'], summary: 'Um produto', parameters: [caminho('id', 'Código do produto')], responses: { 200: { description: 'Produto', ...json(ref('Produto')) }, 404: erro('Não existe') } } },
    '/frete': { get: { tags: ['Loja'], summary: 'Calcula o frete pelo CEP', parameters: [{ ...consulta('cep', { type: 'string', example: '01310-100' }), required: true }, consulta('subtotalCentavos', { type: 'integer' }, 'Acima de 99900 o frete padrão é grátis')], responses: { 200: { description: 'Opções de entrega' }, 400: erro('CEP inválido') } } },
    '/cupons/{codigo}': { get: { tags: ['Loja'], summary: 'Confere um cupom', parameters: [caminho('codigo', 'Ex.: ECLAT10')], responses: { 200: { description: 'Cupom válido' }, 404: erro('Cupom inválido') } } },
    '/auth/cadastro': { post: { tags: ['Autenticação'], summary: 'Cria uma conta de cliente', requestBody: json({ type: 'object', required: ['nome', 'email', 'senha'], properties: { nome: { type: 'string' }, email: { type: 'string' }, senha: { type: 'string', minLength: 6 }, telefone: { type: 'string' } } }), responses: { 201: { description: 'Conta criada', ...json(ref('Sessao')) }, 400: erro('Dados inválidos'), 409: erro('E-mail já cadastrado') } } },
    '/auth/entrar': { post: { tags: ['Autenticação'], summary: 'Login (devolve o token JWT)', requestBody: json({ type: 'object', required: ['email', 'senha'], properties: { email: { type: 'string', example: 'luiza@eclat.com' }, senha: { type: 'string', example: '123456' } } }), responses: { 200: { description: 'Sessão', ...json(ref('Sessao')) }, 401: erro('E-mail ou senha incorretos'), 429: erro('Muitas tentativas') } } },
    '/conta': {
      get: { tags: ['Conta'], security: seguro, summary: 'Meus dados', responses: { 200: { description: 'Usuário', ...json(ref('Usuario')) }, 401: erro('Sem login') } },
      patch: { tags: ['Conta'], security: seguro, summary: 'Atualiza nome, telefone e endereço', requestBody: json({ type: 'object', properties: { nome: { type: 'string' }, telefone: { type: 'string' }, endereco: ref('Endereco') } }), responses: { 200: { description: 'Atualizado', ...json(ref('Usuario')) } } },
    },
    '/conta/favoritos': { get: { tags: ['Conta'], security: seguro, summary: 'Meus favoritos', responses: { 200: { description: 'Produtos', ...json({ type: 'array', items: ref('Produto') }) } } } },
    '/conta/favoritos/{produtoId}': {
      put: { tags: ['Conta'], security: seguro, summary: 'Salva nos favoritos', parameters: [caminho('produtoId', 'Código do produto')], responses: { 204: { description: 'Salvo' }, 404: erro('Produto não existe') } },
      delete: { tags: ['Conta'], security: seguro, summary: 'Tira dos favoritos', parameters: [caminho('produtoId', 'Código do produto')], responses: { 204: { description: 'Removido' } } },
    },
    '/pedidos': {
      get: { tags: ['Pedidos'], security: seguro, summary: 'Meus pedidos', responses: { 200: { description: 'Lista', ...json({ type: 'array', items: ref('Pedido') }) } } },
      post: { tags: ['Pedidos'], security: seguro, summary: 'Finaliza uma compra', description: 'Preços, descontos e frete são calculados no servidor. O estoque é baixado numa transação.', requestBody: json(ref('NovoPedido')), responses: { 201: { description: 'Pedido criado', ...json(ref('Pedido')) }, 400: erro('Dados inválidos'), 409: erro('Estoque insuficiente') } },
    },
    '/pedidos/{numero}': { get: { tags: ['Pedidos'], security: seguro, summary: 'Um pedido meu', parameters: [caminho('numero', 'Ex.: EC10451')], responses: { 200: { description: 'Pedido', ...json(ref('Pedido')) }, 404: erro('Não encontrado') } } },
    '/pedidos/{numero}/cancelar': { post: { tags: ['Pedidos'], security: seguro, summary: 'Cancela (só antes do pagamento)', parameters: [caminho('numero', 'Ex.: EC10453')], responses: { 200: { description: 'Cancelado, estoque devolvido' }, 409: erro('Já foi pago') } } },
    '/admin/resumo': { get: { tags: ['Administração'], security: seguro, summary: 'Números do painel', responses: { 200: { description: 'Resumo' }, 403: erro('Não é administração') } } },
    '/admin/produtos': {
      get: { tags: ['Administração'], security: seguro, summary: 'Todos os produtos (inclusive desativados)', parameters: [consulta('busca', { type: 'string' }), consulta('categoria', { type: 'string' })], responses: { 200: { description: 'Lista' } } },
      post: { tags: ['Administração'], security: seguro, summary: 'Cadastra produto', requestBody: json({ type: 'object', required: ['id', 'nome', 'descricao', 'precoCentavos', 'img', 'categoria', 'linha'], properties: { id: { type: 'string', example: 'aneis-dourado-aurora' }, nome: { type: 'string' }, descricao: { type: 'string' }, precoCentavos: centavos, img: { type: 'string' }, categoria: { type: 'string' }, linha: { type: 'string', enum: ['prata', 'dourado'] }, estoque: { type: 'integer' } } }), responses: { 201: { description: 'Criado' }, 409: erro('Código já existe') } },
    },
    '/admin/produtos/{id}': {
      patch: { tags: ['Administração'], security: seguro, summary: 'Edita produto', parameters: [caminho('id', 'Código')], requestBody: json({ type: 'object' }), responses: { 200: { description: 'Atualizado' } } },
      delete: { tags: ['Administração'], security: seguro, summary: 'Desativa produto (some da loja)', parameters: [caminho('id', 'Código')], responses: { 204: { description: 'Desativado' } } },
    },
    '/admin/produtos/{id}/estoque': { patch: { tags: ['Administração'], security: seguro, summary: 'Define ou ajusta o estoque', parameters: [caminho('id', 'Código')], requestBody: json({ type: 'object', properties: { estoque: { type: 'integer', description: 'Valor final' }, ajuste: { type: 'integer', description: 'Somar (+) ou tirar (-)' } } }), responses: { 200: { description: 'Atualizado' } } } },
    '/admin/pedidos': { get: { tags: ['Administração'], security: seguro, summary: 'Todos os pedidos', parameters: [consulta('status', { type: 'string' }), consulta('busca', { type: 'string' }, 'Número, nome ou e-mail'), consulta('pagina', { type: 'integer' })], responses: { 200: { description: 'Página de pedidos' } } } },
    '/admin/pedidos/{numero}': { get: { tags: ['Administração'], security: seguro, summary: 'Um pedido', parameters: [caminho('numero', 'Ex.: EC10451')], responses: { 200: { description: 'Pedido' } } } },
    '/admin/pedidos/{numero}/status': { patch: { tags: ['Administração'], security: seguro, summary: 'Muda o status', description: 'Fluxo: AGUARDANDO → APROVADO → SEPARACAO → ENVIADO → ENTREGUE (cancelar devolve o estoque).', parameters: [caminho('numero', 'Ex.: EC10453')], requestBody: json({ type: 'object', properties: { status: { type: 'string', example: 'APROVADO' } } }), responses: { 200: { description: 'Atualizado' }, 409: erro('Mudança não permitida') } } },
  },
};
