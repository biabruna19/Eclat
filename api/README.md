# API da Éclat Joias

Back-end da [loja Éclat](https://biabruna19.github.io/Eclat/): catálogo, contas de cliente, favoritos, pedidos e painel administrativo, com banco de dados de verdade.

O site continua funcionando sozinho em modo demonstração. Esta API é a versão "de produção" do que ele faz no navegador: as mesmas regras (cupons, desconto no Pix, gravação, frete por região, fluxo de status), só que no servidor.

**Stack:** Node.js 22 · TypeScript · Express 5 · PostgreSQL · Prisma 7 · Zod · JWT · bcrypt · Vitest + Supertest · Docker · GitHub Actions · Swagger (OpenAPI 3)

## Rodando com Docker (o jeito mais fácil)

Na pasta `api/`:

```bash
docker compose up --build
```

- API: http://localhost:3333
- Documentação interativa (Swagger): http://localhost:3333/docs

O container aplica as migrations e, se o banco estiver vazio, cadastra os 118 produtos do site, os cupons, duas contas e três pedidos de exemplo.

| Conta | E-mail | Senha |
|---|---|---|
| Cliente | `luiza@eclat.com` | `123456` |
| Administração | `admin@eclat.com` | `eclat2025` |

## Rodando sem Docker

Precisa de Node 20+ e de um PostgreSQL.

```bash
cd api
cp .env.example .env          # ajuste o DATABASE_URL
npm install
npm run db:migrate            # cria as tabelas
npm run db:seed               # carga inicial (apaga e recria os dados)
npm run dev                   # liga a API recarregando a cada mudança
```

## Publicando

**No ar:** https://eclat-api-zlqb.onrender.com (documentação em [/docs](https://eclat-api-zlqb.onrender.com/docs)). A loja do GitHub Pages já usa este endereço.


O repositório já tem tudo para publicar de graça no **Render**: o `render.yaml` (na raiz) cria a API e o banco PostgreSQL juntos, sem copiar nenhum endereço. O passo a passo está em [PUBLICAR.md](PUBLICAR.md).

## Ligando o site à API

O site (a loja na raiz do repositório) funciona sozinho em modo demonstração, e passa a usar esta API quando recebe o endereço dela:

```bash
# na raiz do repositório, em outro terminal
python3 -m http.server 8000
# e abra no navegador:
# http://localhost:8000/index.html?api=http://localhost:3333
```

- O endereço fica salvo no navegador. `?api=off` volta ao modo demonstração.
- Ao abrir cada página, o site busca na API os produtos, a conta, os favoritos e os pedidos.
- Login, cadastro, favoritos, dados da conta, compra e todo o painel administrativo gravam no banco.
- A sacola continua no navegador (como em muitas lojas) e só vira pedido no `POST /pedidos`, onde o servidor confere preço e estoque.
- Se a API não responder, o site avisa e segue em modo demonstração naquela visita.
- O endereço da API publicada fica em `API_PUBLICADA`, no começo do `js/api.js`, e só é usado no GitHub Pages. O `render.yaml` libera `https://biabruna19.github.io` no CORS.
- `?api=off` deixa o modo demonstração salvo no navegador; `?api=padrao` volta ao normal.
- Se a API demorar mais de 10 segundos para responder (servidor gratuito acordando), a página abre em modo demonstração e avisa.

Limitação atual: no modo API, a foto enviada ao cadastrar um produto no painel não é salva (o produto usa a imagem da coleção). Upload de imagens é um próximo passo.

## Testes

```bash
npm test
```

São 40 testes automatizados, que usam um banco só para teste (`DATABASE_URL_TESTE`, padrão `eclat_teste`):

- **regras de negócio:** frete, cupons, Pix, parcelas e fluxo de status;
- **rotas da loja, da conta, dos pedidos e da administração**, chamando a API de verdade;
- **casos difíceis:** estoque insuficiente desfaz o pedido inteiro, duas pessoas comprando a última peça ao mesmo tempo, preço enviado pelo navegador é ignorado, cliente não vê pedido de outra pessoa.

Há também um teste de ponta a ponta do **site ligado à API** (30 verificações no navegador, conferindo cada ação direto no banco):

```bash
npx playwright install chromium   # só na primeira vez
npm run build && npm run test:site
```

Ele usa o banco do `.env` e **recria os dados** antes de começar. Precisa do `psql` instalado (vem com o PostgreSQL).

No GitHub, cada mudança na API roda os testes com PostgreSQL, monta a imagem Docker e confere se ela sobe (`.github/workflows/api.yml`).

## Rotas

| Método | Rota | O que faz | Login |
|---|---|---|---|
| GET | `/saude` | API e banco no ar | |
| GET | `/categorias` | Categorias, coleções e quantidade de peças | |
| GET | `/produtos` | Lista com `categoria`, `linha`, `busca`, `ordem`, `disponiveis` e paginação | |
| GET | `/produtos/:id` | Um produto | |
| GET | `/frete?cep=` | Opções de entrega pelo CEP | |
| GET | `/cupons/:codigo` | Confere um cupom | |
| POST | `/auth/cadastro` | Cria conta e devolve o token | |
| POST | `/auth/entrar` | Login (token JWT) | |
| GET / PATCH | `/conta` | Meus dados e endereço | cliente |
| GET | `/conta/favoritos` | Meus favoritos | cliente |
| PUT / DELETE | `/conta/favoritos/:produtoId` | Salva ou tira dos favoritos | cliente |
| POST | `/pedidos` | Finaliza a compra | cliente |
| GET | `/pedidos` e `/pedidos/:numero` | Meus pedidos | cliente |
| POST | `/pedidos/:numero/cancelar` | Cancela antes do pagamento | cliente |
| GET | `/admin/resumo` | Números do painel | admin |
| GET / POST | `/admin/produtos` | Lista e cadastra produtos | admin |
| PATCH / DELETE | `/admin/produtos/:id` | Edita ou desativa | admin |
| PATCH | `/admin/produtos/:id/estoque` | Define ou ajusta o estoque | admin |
| GET | `/admin/pedidos` e `/admin/pedidos/:numero` | Pedidos, com filtro e busca | admin |
| PATCH | `/admin/pedidos/:numero/status` | Avança o status ou cancela | admin |

**Valores em dinheiro são sempre em centavos** (`49990` = R$ 499,90).

Exemplo de compra:

```bash
TOKEN=$(curl -s localhost:3333/auth/entrar -H 'Content-Type: application/json' \
  -d '{"email":"luiza@eclat.com","senha":"123456"}' | jq -r .token)

curl -s localhost:3333/pedidos -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{
  "itens": [{ "produtoId": "aneis-dourado-calme", "quantidade": 1, "tamanho": 16, "gravacao": { "texto": "B & L" } }],
  "cupom": "ECLAT10",
  "pagamento": { "forma": "PIX" },
  "endereco": { "cep": "01310-100", "rua": "Av. Paulista", "numero": "1000", "bairro": "Bela Vista", "cidade": "São Paulo", "uf": "SP" }
}'
```

## Organização

```
api/
├── prisma/
│   ├── schema.prisma      modelo do banco (tabelas e relações)
│   ├── migrations/        histórico das mudanças no banco
│   └── seed.ts            carga inicial (lê o catálogo do site)
├── src/
│   ├── server.ts          liga o servidor
│   ├── app.ts             monta o Express: segurança, rotas e erros
│   ├── regras.ts          regras de negócio puras (frete, totais, status)
│   ├── pedidos.ts         criar pedido (transação) e mudar status
│   ├── esquemas.ts        validação da entrada (Zod)
│   ├── formatar.ts        formato do JSON de saída
│   ├── auth.ts            JWT, permissão de admin e limite de tentativas
│   ├── erros.ts           respostas de erro padronizadas
│   ├── openapi.ts         documentação Swagger
│   └── rotas/             publico, auth, conta, pedidos, admin
├── testes/                Vitest + Supertest
├── Dockerfile e docker-compose.yml
└── GUIA.md                explicação de cada parte e das decisões
```

Para entender o porquê de cada escolha, veja o [GUIA.md](GUIA.md).
