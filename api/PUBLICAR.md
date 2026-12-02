# Publicando a API no Render (de graça, sem copiar nada)

> **Já publicada:** https://eclat-api-zlqb.onrender.com. Este guia fica para quando precisar publicar de novo.

O arquivo `render.yaml`, na raiz do repositório, já descreve tudo: a API (usando o `Dockerfile`) e o banco PostgreSQL. O Render cria os dois e liga um no outro sozinho.

## Passo a passo (uns 10 minutos, só cliques)

1. Entre em **render.com** e clique em **Get Started**. Escolha **GitHub** para criar a conta.
2. Quando o Render pedir acesso aos repositórios, libere o **Eclat** (ou "All repositories").
3. No painel, clique em **New +** → **Blueprint**.
4. Escolha o repositório **biabruna19/Eclat** e clique em **Connect**.
5. O Render mostra o que vai criar: **eclat-api** (Web Service) e **eclat-banco** (PostgreSQL). Clique em **Apply** (ou **Deploy Blueprint**).

Pronto. Agora é só esperar uns 5 a 10 minutos.

## Como saber se deu certo

1. No painel do Render, abra o serviço **eclat-api**.
2. No topo aparece o endereço, algo como `https://eclat-api.onrender.com` (o final pode ter letras a mais).
3. Abra esse endereço com `/saude` no final, por exemplo `https://eclat-api.onrender.com/saude`. Deve aparecer:

   ```
   {"status":"ok","banco":"ok"}
   ```

4. Com `/docs` no final, aparece a documentação Swagger.

**Me mande esse endereço** (só o endereço da API, nada de senhas). Eu coloco no site, e a loja do GitHub Pages passa a usar a API.

Se aparecer erro, abra **eclat-api** → **Logs** e me mande um print das últimas linhas.

---

## Bom saber

- **O servidor "dorme".** No plano gratuito, a API desliga depois de 15 minutos sem uso e leva cerca de 1 minuto para ligar. A loja já está preparada: se a API demorar mais de 10 segundos, abre em modo demonstração e avisa.
- **O banco gratuito do Render dura 30 dias.** Depois disso, o Render pede para passar para um plano pago ou apagar o banco. Para continuar de graça:
  1. apague o banco antigo no painel (**eclat-banco** → **Settings** → **Delete**);
  2. abra o Blueprint e clique em **Manual Sync**: o Render cria um banco novo;
  3. a API refaz as tabelas e cadastra os produtos sozinha na próxima vez que ligar.

  Os pedidos de teste se perdem, o que para uma loja de demonstração não faz diferença.
- **Banco permanente (opcional, para depois):** o **Neon** (neon.tech) tem PostgreSQL gratuito sem prazo. Basta criar o projeto lá e trocar o valor de `DATABASE_URL` no Render (**eclat-api** → **Environment**) pelo endereço de conexão do Neon (o que termina em `?sslmode=require`).
- **Atualizações automáticas.** Cada merge no `main` que mexa em `api/`, no `js/catalogo.js` ou no `render.yaml` publica a API de novo.
- **Dados de demonstração.** As contas de exemplo (`luiza@eclat.com` e `admin@eclat.com`) estão no README, então qualquer visitante pode entrar e mexer nos dados. Para um portfólio isso é o esperado.
