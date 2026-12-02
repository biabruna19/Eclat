<h1 align="center">Éclat Joias</h1>

<h3 align="center">
  <a href="https://biabruna19.github.io/Eclat/">Ver a loja → biabruna19.github.io/Eclat</a>
</h3>

<p align="center">
  <img src="docs/inicio.webp" width="90%" alt="Página inicial da Éclat Joias">
</p>

## Sobre

E-commerce de uma joalheria fictícia, com colares, brincos, anéis, relógios e braceletes em prata 925 e ouro 18k. Cada categoria tem duas coleções com nomes franceses, inspiradas na Riviera.

A loja funciona do começo ao fim: dá para escolher as joias, montar a sacola, criar uma conta, finalizar a compra e acompanhar o pedido. Há também um painel administrativo para cuidar do estoque e dos pedidos.

## Visual

O layout segue o estilo das joalherias de luxo: logo à esquerda, abas das categorias no meio e ícones à direita; a lupa abre um painel de busca com os mais buscados e sugestões com foto enquanto você digita, menu em letras pequenas com um menu grande que mostra as coleções, muito espaço vazio, botões retos e traços finos em dourado. Todas as páginas usam o mesmo cabeçalho, rodapé e estilo de título. Cada joia tem uma foto própria (nenhuma se repete), recortada no mesmo formato e com o mesmo tom quente, e a descrição de cada peça foi escrita a partir da foto. Cada cartão tem visualização rápida, e a página do produto mostra uma barra de compra fixa ao rolar.

## O que dá para fazer

**Na loja**
- Navegar pelas coleções, filtrar por ouro ou prata, ordenar por preço e esconder o que está esgotado.
- Montar um conjunto (colar, brinco e anel da mesma linha) com 10% de desconto na página inicial.
- Buscar joias pelo nome, material ou pedra. A busca funciona com ou sem acento.
- Ver qualquer joia numa visualização rápida, sem sair da lista.
- Ver cada joia na sua página, com zoom na foto, parcelamento, preço no Pix, aviso de "últimas unidades" e cálculo de frete pelo CEP.
- Escolher o tamanho do anel (aro 12 a 24), com um guia e uma calculadora: você mede um anel que já tem e o site diz o seu aro.
- Personalizar anéis e braceletes com gravação de até 12 caracteres, em letra clássica ou cursiva, vendo a prévia antes de comprar.
- Salvar favoritos e montar a sacola. A sacola lateral abre a cada joia adicionada e mostra quanto falta para o frete grátis.
- Usar cupons de desconto (na demonstração: `ECLAT10`, `BEMVINDA15` e `FRETEGRATIS`).
- Finalizar a compra:
  - o endereço é preenchido pelo CEP;
  - escolha entre entrega padrão ou expressa;
  - pagamento por Pix, cartão (com validação do número) ou boleto.
  - embalagem de presente com cartão e mensagem, com a opção de esconder os preços.
- Criar conta, editar os dados e acompanhar os pedidos com a linha do tempo de cada um.

**No painel administrativo**
- Resumo de vendas, pedidos a preparar, vendas por categoria e estoque baixo.
- Estoque de cada categoria: ajustar a quantidade, editar, adicionar produto com foto e remover.
- Pedidos: buscar, filtrar por status, ver os detalhes e mudar o status. A mudança aparece na hora em "Minha conta" da cliente.

<p align="center">
  <img src="docs/produto.webp" width="62%" alt="Página de produto">
  <img src="docs/celular.webp" width="26%" alt="Loja no celular">
</p>

<p align="center">
  <img src="docs/painel.webp" width="90%" alt="Painel administrativo">
</p>

## Como testar

- **Cliente:** entre com `luiza@eclat.com` e a senha `123456`, ou crie uma conta nova.
- **Administrador:** clique em "Acesso administrador", no rodapé, e entre com `admin@eclat.com` e a senha `eclat2025`.
- No painel, "Restaurar dados de exemplo" volta tudo ao estado inicial.

A loja roda em modo demonstração: nenhuma compra é real, e a sacola, as contas, os pedidos e o estoque ficam salvos só no navegador de quem está testando.

## Tecnologias

HTML, CSS e JavaScript, sem frameworks. Os dados ficam no `localStorage`, e o endereço vem da API pública do ViaCEP.

A primeira versão foi feita com PHP e MySQL. Por isso ela não rodava no GitHub Pages, e o banco de dados nem estava no repositório: o estoque aparecia vazio e o carrinho dependia da sessão do PHP. Nesta versão a loja foi refeita para funcionar só no navegador, mantendo a identidade visual (as cores, as fontes Playfair Display e Poppins e a logo).

Também mudou:
- os produtos estavam repetidos em 11 arquivos e agora ficam num catálogo só;
- as fotos dos braceletes não apareciam por causa de uma diferença entre maiúscula e minúscula no nome da pasta;
- as imagens foram convertidas para WebP: de 58 MB para menos de 4 MB.

## API (back-end)

A pasta [`api/`](api/) tem o back-end da loja: uma API REST em **Node.js, TypeScript, Express e PostgreSQL (Prisma)**, com login por JWT, pedidos com baixa de estoque em transação, painel administrativo, 40 testes automatizados, documentação Swagger e Docker.

Ela segue as mesmas regras do site (cupons, desconto no Pix, gravação, frete por região e fluxo de status), mas calculadas no servidor, onde ninguém consegue alterar o preço pelo navegador.

```bash
cd api
docker compose up --build
# API em http://localhost:3333 e documentação em http://localhost:3333/docs
```

Veja o [README da API](api/README.md) e o [guia que explica cada parte](api/GUIA.md).

### API publicada

A API está no ar no Render, e **a loja do GitHub Pages já usa ela**: produtos, estoque, contas, favoritos, pedidos e painel administrativo vêm do banco de dados.

- API: https://eclat-api-zlqb.onrender.com
- Documentação interativa (Swagger): https://eclat-api-zlqb.onrender.com/docs

O servidor gratuito "dorme" depois de 15 minutos sem uso e leva cerca de 1 minuto para ligar. Se ele demorar, a primeira página abre em modo demonstração e avisa; as próximas já usam a API. Para usar só o modo demonstração no navegador, abra com `?api=off` (e `?api=padrao` para voltar).

### Ligando o site à API no computador

Com a API rodando localmente, abra o site com `?api=` e o endereço dela:

```
http://localhost:8000/index.html?api=http://localhost:3333
```

O endereço fica salvo no navegador. Sem `?api=`, o site no computador funciona em modo demonstração.

## Rodando no computador

```bash
git clone https://github.com/biabruna19/Eclat.git
cd Eclat
python3 -m http.server 8000
```

Depois é só abrir `http://localhost:8000` no navegador.

## Organização

```
index.html           início
colecao.html         coleções, categorias e busca
produto.html         página de cada joia
sacola.html          sacola, cupom e frete
checkout.html        endereço, entrega, pagamento e confirmação
entrar.html          login e cadastro
conta.html           pedidos e dados da cliente
favoritos.html       favoritos
sobre.html           nossa história
servicos.html        gravação, presente, guia de tamanhos e atendimento
admin/               painel, estoque e pedidos
js/catalogo.js       os 118 produtos e as 10 coleções
js/loja.js           sacola, favoritos, contas, pedidos, topo e rodapé
js/paginas/          o script de cada página
css/                 estilos da loja e do painel
imagens/             fotos em WebP
api/                 back-end: Node, TypeScript, Express e PostgreSQL
```

## Desenvolvido por

**Beatriz Oliveira**<br>
[GitHub](https://github.com/biabruna19) · [LinkedIn](https://www.linkedin.com/in/beatriz-oliveira-759867294/) · [E-mail](mailto:biabruna.1901@gmail.com)

Algumas fotos de ambientação vêm do [Pexels](https://www.pexels.com/license/), de uso livre: [joias sobre seda](https://www.pexels.com/photo/8105116/), [colares sobre tecido](https://www.pexels.com/photo/6624862/), [argolas e pérolas](https://www.pexels.com/photo/9649265/), [retrato com brincos dourados](https://www.pexels.com/photo/7615245/), [joalheiro](https://www.pexels.com/photo/6263143/), [ateliê](https://www.pexels.com/photo/4354620/) e [consultoria](https://www.pexels.com/photo/7167029/).

As fotos das joias também são do Pexels (a maior parte das peças douradas é de uma sessão da fotógrafa Melike B). Logotipos de marcas reais que apareciam em alguns relógios foram apagados, porque a Éclat é uma marca fictícia. Fotos usadas, pelo número no Pexels: [125779](https://www.pexels.com/photo/125779/), [128206](https://www.pexels.com/photo/128206/), [179909](https://www.pexels.com/photo/179909/), [190581](https://www.pexels.com/photo/190581/), [266621](https://www.pexels.com/photo/266621/), [945868](https://www.pexels.com/photo/945868/), [1120275](https://www.pexels.com/photo/1120275/), [1136590](https://www.pexels.com/photo/1136590/), [1162519](https://www.pexels.com/photo/1162519/), [1191536](https://www.pexels.com/photo/1191536/), [1228514](https://www.pexels.com/photo/1228514/), [1228517](https://www.pexels.com/photo/1228517/), [1453008](https://www.pexels.com/photo/1453008/), [1697214](https://www.pexels.com/photo/1697214/), [1697220](https://www.pexels.com/photo/1697220/), [1721937](https://www.pexels.com/photo/1721937/), [2799535](https://www.pexels.com/photo/2799535/), [2922718](https://www.pexels.com/photo/2922718/), [3214241](https://www.pexels.com/photo/3214241/), [3766113](https://www.pexels.com/photo/3766113/), [5199798](https://www.pexels.com/photo/5199798/), [5370640](https://www.pexels.com/photo/5370640/), [5370641](https://www.pexels.com/photo/5370641/), [5370642](https://www.pexels.com/photo/5370642/), [5370643](https://www.pexels.com/photo/5370643/), [5370644](https://www.pexels.com/photo/5370644/), [5370646](https://www.pexels.com/photo/5370646/), [5370647](https://www.pexels.com/photo/5370647/), [5370650](https://www.pexels.com/photo/5370650/), [5370653](https://www.pexels.com/photo/5370653/), [5370656](https://www.pexels.com/photo/5370656/), [5370657](https://www.pexels.com/photo/5370657/), [5475580](https://www.pexels.com/photo/5475580/), [6779258](https://www.pexels.com/photo/6779258/), [6813126](https://www.pexels.com/photo/6813126/), [6927690](https://www.pexels.com/photo/6927690/), [7222952](https://www.pexels.com/photo/7222952/), [9430435](https://www.pexels.com/photo/9430435/), [9987798](https://www.pexels.com/photo/9987798/), [10030284](https://www.pexels.com/photo/10030284/), [10030285](https://www.pexels.com/photo/10030285/), [11365012](https://www.pexels.com/photo/11365012/), [12026044](https://www.pexels.com/photo/12026044/), [12026051](https://www.pexels.com/photo/12026051/), [12144963](https://www.pexels.com/photo/12144963/), [12144990](https://www.pexels.com/photo/12144990/), [12194237](https://www.pexels.com/photo/12194237/), [12194240](https://www.pexels.com/photo/12194240/), [12194263](https://www.pexels.com/photo/12194263/), [12194265](https://www.pexels.com/photo/12194265/), [12194298](https://www.pexels.com/photo/12194298/), [12194300](https://www.pexels.com/photo/12194300/), [12194308](https://www.pexels.com/photo/12194308/), [12194315](https://www.pexels.com/photo/12194315/), [12194316](https://www.pexels.com/photo/12194316/), [12194317](https://www.pexels.com/photo/12194317/), [12194322](https://www.pexels.com/photo/12194322/), [12194324](https://www.pexels.com/photo/12194324/), [12194337](https://www.pexels.com/photo/12194337/), [12194339](https://www.pexels.com/photo/12194339/), [12194342](https://www.pexels.com/photo/12194342/), [12194343](https://www.pexels.com/photo/12194343/), [12194345](https://www.pexels.com/photo/12194345/), [12194348](https://www.pexels.com/photo/12194348/), [12194352](https://www.pexels.com/photo/12194352/), [12194354](https://www.pexels.com/photo/12194354/), [12194360](https://www.pexels.com/photo/12194360/), [12194361](https://www.pexels.com/photo/12194361/), [12194363](https://www.pexels.com/photo/12194363/), [12194365](https://www.pexels.com/photo/12194365/), [12194366](https://www.pexels.com/photo/12194366/), [12194367](https://www.pexels.com/photo/12194367/), [12194368](https://www.pexels.com/photo/12194368/), [12194372](https://www.pexels.com/photo/12194372/), [12194373](https://www.pexels.com/photo/12194373/), [12194374](https://www.pexels.com/photo/12194374/), [12194375](https://www.pexels.com/photo/12194375/), [12194376](https://www.pexels.com/photo/12194376/), [12194379](https://www.pexels.com/photo/12194379/), [12194381](https://www.pexels.com/photo/12194381/), [12194383](https://www.pexels.com/photo/12194383/), [12194385](https://www.pexels.com/photo/12194385/), [12194387](https://www.pexels.com/photo/12194387/), [12320902](https://www.pexels.com/photo/12320902/), [12504259](https://www.pexels.com/photo/12504259/), [13292666](https://www.pexels.com/photo/13292666/), [13325931](https://www.pexels.com/photo/13325931/), [15684101](https://www.pexels.com/photo/15684101/), [15684102](https://www.pexels.com/photo/15684102/), [15684103](https://www.pexels.com/photo/15684103/), [15684108](https://www.pexels.com/photo/15684108/), [15684119](https://www.pexels.com/photo/15684119/), [15684120](https://www.pexels.com/photo/15684120/), [15684121](https://www.pexels.com/photo/15684121/), [15684122](https://www.pexels.com/photo/15684122/), [15684123](https://www.pexels.com/photo/15684123/), [15684124](https://www.pexels.com/photo/15684124/), [15684125](https://www.pexels.com/photo/15684125/), [15684126](https://www.pexels.com/photo/15684126/), [15684127](https://www.pexels.com/photo/15684127/), [15684138](https://www.pexels.com/photo/15684138/), [16056781](https://www.pexels.com/photo/16056781/), [16109317](https://www.pexels.com/photo/16109317/), [16124722](https://www.pexels.com/photo/16124722/), [16124724](https://www.pexels.com/photo/16124724/), [16124739](https://www.pexels.com/photo/16124739/), [16274920](https://www.pexels.com/photo/16274920/), [16304539](https://www.pexels.com/photo/16304539/), [16304551](https://www.pexels.com/photo/16304551/), [16304561](https://www.pexels.com/photo/16304561/), [17261921](https://www.pexels.com/photo/17261921/), [18136803](https://www.pexels.com/photo/18136803/), [18364115](https://www.pexels.com/photo/18364115/), [19810841](https://www.pexels.com/photo/19810841/), [20118030](https://www.pexels.com/photo/20118030/), [23495721](https://www.pexels.com/photo/23495721/), [33706506](https://www.pexels.com/photo/33706506/), [39070291](https://www.pexels.com/photo/39070291/).

---

A Éclat Joias é uma marca fictícia, criada para este projeto de portfólio.
