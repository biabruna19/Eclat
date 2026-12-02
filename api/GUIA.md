# Guia da API Éclat

Este guia explica como a API funciona, por que cada decisão foi tomada e como falar sobre ela numa entrevista. Leia com o código aberto ao lado.

---

## 1. A ideia geral

O site da Éclat guarda tudo no navegador (localStorage). Isso funciona para demonstração, mas numa loja de verdade tem três problemas:

1. **Qualquer pessoa pode mudar o preço** pelo console do navegador.
2. **O estoque não é compartilhado**: cada navegador tem o seu.
3. **Não existe conta de verdade**: a senha fica no próprio computador.

A API resolve isso colocando as regras e os dados num servidor, com um banco PostgreSQL. O navegador passa só a **pedir** coisas ("quero comprar 1 anel Calme, aro 16") e o servidor decide preço, desconto, frete e se tem estoque.

---

## 2. O caminho de uma requisição

Exemplo: `POST /pedidos` (finalizar compra).

```
navegador
  → server.ts         o Node está escutando na porta 3333
  → app.ts            helmet (cabeçalhos de segurança), cors, express.json
  → rotas/pedidos.ts  a rota POST /
      → auth.ts          autenticar: confere o token JWT e coloca req.usuario
      → esquemas.ts      novoPedido.parse(req.body): valida os dados com Zod
      → pedidos.ts       criarPedido(): busca preços, calcula, abre transação
          → regras.ts      calcularFrete(), calcularTotais(), parcelasMaximas()
          → db.ts          Prisma conversa com o PostgreSQL
      → formatar.ts      monta o JSON de resposta
  ← 201 Created com o pedido
```

Se algo der errado em qualquer ponto, um erro é lançado (`throw`) e cai no `tratarErros` (em `erros.ts`), que devolve uma resposta padronizada:

```json
{ "erro": "Dados inválidos.", "campos": [{ "campo": "cep", "mensagem": "CEP deve ter 8 números." }] }
```

No **Express 5**, erros de funções `async` vão sozinhos para esse tratador. No Express 4 era preciso um `try/catch` em cada rota.

---

## 3. Cada arquivo

### `prisma/schema.prisma`: o banco

Define as tabelas e as relações:

- `Usuario` (1) → (0..1) `Endereco`
- `Usuario` (1) → (N) `Pedido` (1) → (N) `ItemPedido`
- `Pedido` (1) → (N) `HistoricoStatus`
- `Categoria` (1) → (N) `Colecao` e (N) `Produto`
- `Usuario` (N) ↔ (N) `Produto` pela tabela `Favorito`, com chave composta (`usuarioId` + `produtoId`), o que impede favoritar duas vezes

Decisões importantes:

- **Dinheiro em centavos (`Int`)**: em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Com inteiros não existe esse problema. R$ 499,90 vira `49990`.
- **O pedido guarda cópias** do nome e do preço de cada item (`nome`, `precoUnitarioCentavos`) e do endereço. Se o produto mudar de preço amanhã, o pedido antigo continua mostrando o valor que o cliente pagou.
- **O número do pedido** (`EC10451`) é calculado a partir do `id` autoincremento (`10450 + id`). Não precisa de outra coluna e não tem risco de dois pedidos com o mesmo número.
- **Índices** em `Pedido(usuarioId)`, `Pedido(status)` e `Produto(categoriaSlug, linha)`, que são as buscas mais comuns.

`prisma/migrations/` guarda o SQL de cada mudança no banco. É como um "git do banco": em outro computador, `prisma migrate deploy` recria tudo igual.

### `prisma/seed.ts`: a carga inicial

Lê o `js/catalogo.js` do site e cadastra os 118 produtos. Assim o catálogo existe num lugar só: mudou no site, roda o seed de novo.

O `catalogo.js` cria `window.CATALOGO`, mas no Node não existe `window`. Por isso ele roda dentro de uma "caixa" (`vm.runInNewContext`) com um `window` falso.

### `src/regras.ts`: as regras de negócio

Só funções puras: recebem valores e devolvem valores, sem banco e sem internet. Por isso são as mais fáceis de testar.

- `calcularFrete(cep, subtotal)`: região pelo 1º dígito do CEP. Frete padrão grátis a partir de R$ 999. A expressa custa 1,8× o preço da padrão.
- `calcularTotais(...)`: a mesma ordem do checkout do site. Primeiro o cupom de % sai do subtotal, depois o Pix dá 5% sobre o que sobrou, e por fim soma o frete. O cupom `FRETEGRATIS` só zera a entrega padrão.
- `parcelasMaximas(total)`: cada parcela tem no mínimo R$ 50, até 10x.
- `podeMudarStatus(de, para)`: o fluxo permitido é AGUARDANDO → APROVADO → SEPARACAO → ENVIADO → ENTREGUE. Cancelar só é possível antes do envio.

### `src/esquemas.ts`: validação com Zod

Tudo que chega de fora é suspeito. O Zod confere tipo, tamanho e formato **e** já limpa os dados: tira espaços, deixa o e-mail em minúsculas e a UF em maiúsculas.

Detalhe que um teste pegou: no esquema de **edição** de produto, os campos não podem ter valor padrão. Senão, editar só o preço zerava o estoque, porque o "padrão 0" do cadastro era aplicado.

### `src/pedidos.ts`: criar o pedido (a parte mais importante)

1. Busca os produtos **no banco**. O preço que o navegador mandar é ignorado; existe um teste que manda `precoCentavos: 1` e confere que o pedido sai com o preço real.
2. Confere as regras da peça: anel exige o aro, e só anéis e braceletes aceitam gravação.
3. Valida o cupom, calcula o frete, os totais e as parcelas.
4. Abre uma **transação** (`db.$transaction`): baixa o estoque de cada produto e cria o pedido. Se qualquer passo falhar, **nada** é salvo.

O ponto mais interessante é a baixa de estoque:

```ts
tx.produto.updateMany({
  where: { id: produtoId, estoque: { gte: qtd } },   // só se ainda tiver
  data: { estoque: { decrement: qtd } },
});
```

Conferir e diminuir acontecem **num comando só** no banco. Se fosse "lê o estoque, confere no JavaScript, depois grava", duas pessoas comprando a última peça ao mesmo tempo poderiam ler "1" e as duas comprarem. Esse problema se chama **condição de corrida** (_race condition_). Existe um teste que faz duas compras simultâneas da última peça e confere que só uma passa.

Ao cancelar (`aplicarStatus` com `CANCELADO`), as peças voltam ao estoque, também dentro de uma transação.

### `src/auth.ts`: login e permissões

- **Senha:** nunca é guardada. O bcrypt gera um _hash_ (um resumo que não dá para desfazer). No login, o `bcrypt.compare` confere a senha digitada contra o hash.
- **JWT:** depois do login, a API devolve um token assinado com o `JWT_SEGREDO`. O navegador manda esse token em toda requisição (`Authorization: Bearer ...`). O token guarda só o id e o papel (CLIENTE ou ADMIN) e vale 7 dias.
- `autenticar` confere o token e `exigirAdmin` bloqueia quem não é ADMIN (403).
- `limitarTentativas`: no máximo 10 tentativas de login a cada 15 minutos por IP, contra quem tenta adivinhar senhas.
- O login dá **a mesma mensagem** para e-mail inexistente e senha errada, para não revelar quais e-mails têm conta.
- Um cliente que pede o pedido de outra pessoa recebe **404**, e não 403. Assim nem a existência do pedido é revelada.

### `src/formatar.ts`: o formato da resposta

Converte o registro do banco no JSON da API: tira o `senhaHash`, transforma `PRATA` em `prata`, junta os valores em `valores: {...}` e por aí vai. Assim, se o banco mudar por dentro, quem usa a API não percebe.

### `src/app.ts` e `src/server.ts`

`app.ts` monta o Express e não liga o servidor. Assim os testes usam o app direto (com o Supertest), sem precisar de uma porta. `server.ts` só faz o `listen` e fecha o banco com calma quando o processo é encerrado.

- `helmet`: cabeçalhos de segurança HTTP.
- `cors`: define quais sites podem chamar a API (`ORIGENS_PERMITIDAS`).
- `express.json({ limit: '100kb' })`: recusa corpos gigantes.

### `src/openapi.ts`: documentação

A especificação OpenAPI, mostrada pelo Swagger UI em `/docs`. Dá para testar todas as rotas pelo navegador: faça o login em `POST /auth/entrar`, copie o token e clique em **Authorize**.

---

## 4. Testes

- **Vitest** roda os testes e o **Supertest** faz requisições ao app sem ligar servidor.
- Os testes usam um banco separado (`eclat_teste`). Antes de cada teste, `semear()` recria os dados, então cada teste começa do mesmo ponto e um não atrapalha o outro.
- `fileParallelism: false`: os arquivos rodam um de cada vez, porque dividem o mesmo banco.

São três tipos:

- **unitários** (`regras.test.ts`): funções puras;
- **de integração** (os outros): a API inteira com banco real;
- **casos de borda**: estoque acabando no meio do pedido, compra simultânea, token falso, JSON quebrado, cliente sem permissão.

---

## 5. Docker e CI

- O `Dockerfile` tem **duas etapas**: a primeira instala tudo e compila o TypeScript; a segunda leva só o necessário para rodar, o que deixa a imagem menor.
- Ao ligar, o container roda `prisma migrate deploy` (cria ou atualiza as tabelas), faz a carga inicial **só se o banco estiver vazio** e liga a API.
- O `docker-compose.yml` sobe o PostgreSQL e a API juntos. O `healthcheck` faz a API esperar o banco ficar pronto.
- O workflow `.github/workflows/api.yml` roda a cada mudança na API: checagem de tipos, testes com PostgreSQL, build e, num segundo job, monta a imagem Docker e confere se ela responde.

---

## 6. Perguntas que podem aparecer na entrevista

**Por que guardar dinheiro em centavos?**
Porque números decimais em ponto flutuante têm erro de arredondamento (`0.1 + 0.2 !== 0.3`). Com inteiros a conta é exata.

**E se duas pessoas comprarem a última peça ao mesmo tempo?**
A baixa do estoque é um `UPDATE ... WHERE estoque >= qtd`, atômico no banco. Só uma atualização acontece, e a outra recebe 409. Tudo fica dentro de uma transação, então o pedido não é criado pela metade.

**Por que não confiar no preço que vem do front-end?**
Porque qualquer pessoa pode alterar a requisição. O servidor sempre busca o preço no banco.

**Como funciona a autenticação?**
O cadastro guarda o hash da senha (bcrypt). O login compara a senha com o hash e devolve um JWT assinado. As rotas protegidas conferem a assinatura do token e o papel do usuário.

**O que é uma migration?**
Um arquivo com as mudanças no banco, versionado no Git. Garante que todo ambiente (o meu, o do CI, o de produção) tenha a mesma estrutura.

**Por que "excluir" produto só desativa?**
Porque existem pedidos antigos ligados a ele. O produto some da loja, mas o histórico continua correto. Isso se chama _soft delete_.

**Por que separar `regras.ts` das rotas?**
Para testar as regras sem banco e sem HTTP, e para reaproveitá-las (o seed usa as mesmas funções de frete e totais).

**Por que 404 e não 403 quando o pedido é de outra pessoa?**
Para não confirmar que aquele número de pedido existe.

---

## 7. Pontos de atenção (ser honesta numa entrevista ajuda)

- **O pagamento é simulado:** cartão é aprovado na hora, e Pix e boleto ficam aguardando até a administração aprovar. Numa loja real entraria um gateway (Mercado Pago, Stripe) com _webhook_.
- **O limite de tentativas de login fica na memória:** funciona com um servidor. Com vários servidores, o certo é usar Redis.
- **O `npm audit` aponta um alerta** na biblioteca `effect`, usada só pela linha de comando do Prisma (para as migrations), não pelo código que atende as requisições. A correção sugerida rebaixa o Prisma para a versão 6, então vale acompanhar as próximas versões.
- **O site usa a API só quando recebe o endereço dela** (`?api=`). Enquanto a API não estiver publicada, o site no GitHub Pages segue em modo demonstração.

---

## 8. Como o site conversa com a API

A ponte fica em `js/api.js`, carregado em todas as páginas antes do `js/loja.js`.

**O problema:** as páginas foram feitas para ler os dados na hora (`Loja.produtos()`, `Loja.pedidos()`), mas uma API demora para responder.

**A solução:**

1. Ao abrir a página, o `api.js` busca na API tudo o que a página pode precisar (produtos e, com login, a conta, os favoritos e os pedidos).
2. Ele guarda esses dados no `localStorage`, **no mesmo formato** que o modo demonstração já usava. Por isso as páginas quase não mudaram.
3. Cada página começa com `Loja.quandoPronto(...)` em vez de rodar direto. No modo demonstração isso roda na hora; no modo API, espera os dados chegarem.
4. As ações que gravam (`entrar`, `cadastrar`, `criarPedido`, `mudarStatus`, `alternarFavorito`, `atualizarUsuario`, `salvarProdutos`) chamam a API quando ela está ligada. Algumas passaram a devolver uma **Promise**, então as páginas usam `Promise.resolve(...)`, que funciona com ou sem a API.
5. O token JWT fica no `localStorage` (`eclat_token`) e vai no cabeçalho `Authorization` de cada requisição. Se a API responder 401 (sessão vencida), o site desloga sozinho.
6. Conversões: a API fala em centavos (`49990`) e o site em reais (`499.9`); o status é `APROVADO` na API e `aprovado` no site.

**Painel de estoque:** o painel salva a lista inteira de produtos. No modo API, `sincronizarProdutos` compara a lista antiga com a nova e envia só o que mudou (`POST` para produto novo, `PATCH` para edição e estoque, `DELETE` para remoção).

**Um detalhe que o teste pegou:** o checkout mostrava R$ 443,13 e o servidor cobrava R$ 443,12. O site arredondava só o total; a API arredonda cada desconto para centavos. Agora os dois usam a mesma regra (`Loja.centavos`).

O teste `npm run test:site` (pasta `e2e/`) abre o site num navegador de verdade, faz login, compra, favorita e usa o painel, e confere cada ação direto no banco.

## 9. Próximos passos sugeridos (bons para praticar sozinha)

1. **Upload de fotos no painel:** hoje, no modo API, a foto enviada não é salva. Uma solução é guardar o arquivo num serviço de armazenamento (como o Supabase Storage) e salvar só o endereço na API.
2. **Publicar a API** num serviço gratuito (Render, Railway ou Fly.io) com um PostgreSQL gerenciado (Neon ou Supabase).
3. **Cupons pelo painel:** rotas `GET/POST/PATCH /admin/cupons`. É um ótimo exercício, porque segue o mesmo padrão das rotas de produto.
4. **Avaliações de produto:** uma tabela nova, uma migration, rotas e testes. Exercita tudo do começo ao fim.

Para ter segurança na entrevista: escolha um desses itens e faça **sem ajuda**, olhando este guia e o código existente como modelo.
