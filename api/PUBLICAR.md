# Publicando a API (Neon + Render, de graça)

São dois serviços gratuitos que não pedem cartão de crédito:

- **Neon**: o banco PostgreSQL;
- **Render**: roda a API (usa o `Dockerfile` e o arquivo `render.yaml` deste repositório).

Leva uns 15 minutos. No final você terá um endereço como `https://eclat-api.onrender.com`.

---

## 1. Criar o banco no Neon

1. Entre em **neon.tech** e crie a conta com **"Continue with GitHub"**.
2. Crie um projeto:
   - **Project name:** `eclat`
   - **Region:** `AWS US East (N. Virginia)`, a mesma região que o Render vai usar, para a API ficar perto do banco.
3. No painel do projeto, clique em **Connect**.
4. **Desmarque "Connection pooling"**. As migrations do Prisma precisam da conexão direta.
5. Copie o endereço que aparece. Ele começa com `postgresql://` e termina com `?sslmode=require`.

Guarde esse endereço, mas **não cole em nenhum arquivo do repositório**: ele contém a senha do banco.

## 2. Publicar a API no Render

1. Entre em **render.com** e crie a conta com **"GitHub"**.
2. Quando o Render pedir acesso aos repositórios, libere o **Eclat**.
3. No painel, clique em **New +** → **Blueprint**.
4. Escolha o repositório **biabruna19/Eclat**. O Render lê o `render.yaml` e mostra o serviço `eclat-api`.
5. Ele vai pedir o valor de **DATABASE_URL**: cole o endereço do Neon.
6. Clique em **Apply** (ou **Deploy Blueprint**).

A primeira publicação leva uns 5 minutos. Nos **Logs** do serviço, as últimas linhas devem ser:

```
All migrations have been successfully applied.
Banco pronto: 118 produtos, 3 cupons, 2 contas e 3 pedidos.
API Éclat no ar em http://localhost:10000  (documentação em /docs)
```

(O "localhost" é a visão de dentro do servidor. O endereço público aparece no topo da página do serviço.)

## 3. Conferir

Abra no navegador, trocando pelo seu endereço:

- `https://eclat-api.onrender.com/saude` deve mostrar `{"status":"ok","banco":"ok"}`;
- `https://eclat-api.onrender.com/docs` mostra a documentação Swagger.

Depois teste a loja ligada à API publicada:

```
https://biabruna19.github.io/Eclat/index.html?api=https://eclat-api.onrender.com
```

## 4. Deixar a loja usando a API de vez

Coloque o endereço em `API_PADRAO`, no começo do `js/api.js`:

```js
const API_PADRAO = 'https://eclat-api.onrender.com';
```

A partir daí, a loja no GitHub Pages usa a API sem precisar do `?api=`.

---

## Bom saber

- **O servidor "dorme".** No plano gratuito do Render, a API desliga depois de 15 minutos sem uso e leva cerca de 1 minuto para ligar de novo. Se ela demorar mais de 10 segundos, a loja abre em modo demonstração e avisa que o servidor está ligando; na próxima página já usa a API.
- **Atualizações automáticas.** Cada merge no `main` que mexa em `api/`, no `js/catalogo.js` ou no `render.yaml` publica a API de novo. Mudanças só no site não reiniciam a API.
- **Dados de demonstração.** As contas de exemplo (`luiza@eclat.com` e `admin@eclat.com`) estão no README, então qualquer visitante pode entrar e mexer nos dados. Para um portfólio isso é o esperado. Para voltar ao estado inicial, rode no seu computador, na pasta `api/`:

  ```bash
  DATABASE_URL="endereço do Neon" npm run db:seed
  ```

- **Erro de SSL ao conectar no Neon:** se os logs reclamarem de `channel_binding`, apague `&channel_binding=require` do final do endereço no Render (**Environment** → **DATABASE_URL**) e publique de novo.
- **Limites do plano gratuito:** o Render dá 750 horas por mês (o suficiente para um serviço ligado o mês todo) e o Neon dá 0,5 GB de banco, bem mais do que a loja usa.
