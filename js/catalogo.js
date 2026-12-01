/*
 * Catálogo da Éclat Joias.
 * Antes os produtos estavam repetidos dentro de cada página PHP (e de novo
 * em favoritos.php); agora ficam todos aqui, num lugar só.
 * O estoque inicial é só para a demonstração: o painel administrativo pode
 * alterar tudo, e as mudanças ficam salvas no navegador.
 */
window.CATALOGO = {
 "categorias": {
  "colares": {
   "nome": "Colares",
   "singular": "Colar",
   "banner": "imagens/colecoes/colares.webp",
   "prata": {
    "nome": "Versailles",
    "descricao": "Prata em sua forma mais pura. Colares que unem sofisticação e simplicidade em perfeita harmonia.",
    "img": "imagens/colecoes/versailles.webp"
   },
   "dourado": {
    "nome": "Étoile Royale",
    "descricao": "O esplendor do ouro e o brilho eterno dos diamantes. Joias inspiradas na majestade e no luxo da realeza francesa.",
    "img": "imagens/colecoes/etoile-royale.webp"
   }
  },
  "brincos": {
   "nome": "Brincos",
   "singular": "Brinco",
   "banner": "imagens/colecoes/brincos.webp",
   "prata": {
    "nome": "Monaco",
    "descricao": "Prata em sua forma mais pura. Brincos que unem sofisticação e simplicidade em perfeita harmonia.",
    "img": "imagens/colecoes/monaco.webp"
   },
   "dourado": {
    "nome": "Claire",
    "descricao": "O esplendor do ouro e o brilho eterno dos diamantes. Joias inspiradas na majestade e no luxo da realeza francesa.",
    "img": "imagens/colecoes/claire.webp"
   }
  },
  "aneis": {
   "nome": "Anéis",
   "singular": "Anel",
   "banner": "imagens/colecoes/aneis.webp",
   "prata": {
    "nome": "Caprice",
    "descricao": "A pureza da prata 925 e o brilho dos cristais. Joias inspiradas no charme atemporal da alta costura.",
    "img": "imagens/colecoes/caprice.webp"
   },
   "dourado": {
    "nome": "Riviera",
    "descricao": "O esplendor do ouro e o brilho eterno dos diamantes. Joias inspiradas na majestade e no luxo da realeza francesa.",
    "img": "imagens/colecoes/riviera.webp"
   }
  },
  "relogios": {
   "nome": "Relógios",
   "singular": "Relógio",
   "banner": "imagens/colecoes/relogios.webp",
   "prata": {
    "nome": "Robuste",
    "descricao": "Relógios com caixa de aço em tons prateados que unem força, precisão e estilo atemporal.",
    "img": "imagens/colecoes/robuste.webp"
   },
   "dourado": {
    "nome": "Délicate",
    "descricao": "Relógios banhados a ouro 18k, que unem a delicadeza de um design fino com a resistência de uma peça eterna.",
    "img": "imagens/colecoes/delicate.webp"
   }
  },
  "braceletes": {
   "nome": "Braceletes",
   "singular": "Bracelete",
   "banner": "imagens/colecoes/braceletes.webp",
   "prata": {
    "nome": "Aurore",
    "descricao": "A pureza da Prata 925 em designs que capturam a beleza da Aurora. Joias que brilham com uma luz suave e atemporal.",
    "img": "imagens/colecoes/aurore.webp"
   },
   "dourado": {
    "nome": "Essence",
    "descricao": "O esplendor do ouro e o brilho eterno dos diamantes. Joias inspiradas na majestade e no luxo da realeza francesa.",
    "img": "imagens/colecoes/essence.webp"
   }
  }
 },
 "produtos": [
  {
   "id": "colares-prata-etoile",
   "nome": "Étoile",
   "descricao": "Pingente retangular de cristal com halo de zircônias, em corrente fina de prata 925.",
   "preco": 899.9,
   "img": "imagens/produtos/colares/etoile.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "colares-prata-coeur",
   "nome": "Coeur",
   "descricao": "Pingente oval de pedra verde-esmeralda com halo de zircônias, em corrente fina de prata 925.",
   "preco": 880.0,
   "img": "imagens/produtos/colares/coeur.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "colares-prata-brillant",
   "nome": "Brillant",
   "descricao": "Pingente redondo de cristal cercado por pétalas de zircônias, como um sol, em prata 925.",
   "preco": 900.0,
   "img": "imagens/produtos/colares/brillant.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 20
  },
  {
   "id": "colares-prata-diamant",
   "nome": "Diamant",
   "descricao": "Corrente grumet de elos médios em prata 925, polida e com brilho espelhado.",
   "preco": 1199.0,
   "img": "imagens/produtos/colares/diamant.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 2
  },
  {
   "id": "colares-prata-mure",
   "nome": "Mûre",
   "descricao": "Fio de pérolas de cultura com fecho em prata 925, apresentado em estojo.",
   "preco": 799.99,
   "img": "imagens/produtos/colares/mure.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 13
  },
  {
   "id": "colares-prata-perles",
   "nome": "Perles",
   "descricao": "Choker de corrente fina em prata 925 com pingente alongado de pérola barroca.",
   "preco": 900.0,
   "img": "imagens/produtos/colares/perles.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 12
  },
  {
   "id": "colares-prata-eblouissant",
   "nome": "Éblouissant",
   "descricao": "Corrente grumet longa em prata 925 escurecida, com detalhe esculpido no fecho.",
   "preco": 899.0,
   "img": "imagens/produtos/colares/eblouissant.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 11
  },
  {
   "id": "colares-prata-charmant",
   "nome": "Charmant",
   "descricao": "Corrente de bolinhas em prata 925 com pingente de cruz lisa.",
   "preco": 699.0,
   "img": "imagens/produtos/colares/charmant.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "colares-prata-precieux",
   "nome": "Précieux",
   "descricao": "Corrente grumet larga em prata 925, de elos achatados e acabamento polido.",
   "preco": 999.0,
   "img": "imagens/produtos/colares/precieux.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 8
  },
  {
   "id": "colares-prata-fleur",
   "nome": "Fleur",
   "descricao": "Pingente de dragão esculpido em prata 925, com corrente de elos e acabamento envelhecido.",
   "preco": 895.0,
   "img": "imagens/produtos/colares/fleur.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "colares-prata-luxe",
   "nome": "Luxe",
   "descricao": "Corrente grumet fina em prata 925 escurecida, com pingente esculpido.",
   "preco": 899.0,
   "img": "imagens/produtos/colares/luxe.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 14
  },
  {
   "id": "colares-prata-ciel",
   "nome": "Ciel",
   "descricao": "Choker grumet de elos grossos e polidos em prata 925.",
   "preco": 499.0,
   "img": "imagens/produtos/colares/ciel.webp",
   "categoria": "colares",
   "linha": "prata",
   "estoque": 3
  },
  {
   "id": "colares-dourado-courant",
   "nome": "Courant",
   "descricao": "Corrente veneziana fina em ouro 18k, delicada para usar sozinha ou em camadas.",
   "preco": 799.0,
   "img": "imagens/produtos/colares/courant.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 8
  },
  {
   "id": "colares-dourado-joie",
   "nome": "Joie",
   "descricao": "Corrente fina de elos torcidos em ouro 18k, com brilho discreto.",
   "preco": 495.0,
   "img": "imagens/produtos/colares/joie.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 0
  },
  {
   "id": "colares-dourado-argent",
   "nome": "Argent",
   "descricao": "Corrente longa e fina em ouro 18k, para usar mais baixa sobre o colo.",
   "preco": 999.0,
   "img": "imagens/produtos/colares/argent.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 19
  },
  {
   "id": "colares-dourado-monde",
   "nome": "Monde",
   "descricao": "Corrente fina em ouro 18k de comprimento médio, ideal para receber pingentes.",
   "preco": 890.99,
   "img": "imagens/produtos/colares/monde.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 10
  },
  {
   "id": "colares-dourado-eclaire",
   "nome": "Éclairé",
   "descricao": "Corrente cordão fina em ouro 18k, com acabamento polido.",
   "preco": 599.99,
   "img": "imagens/produtos/colares/eclaire.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 5
  },
  {
   "id": "colares-dourado-dore",
   "nome": "Doré",
   "descricao": "Corrente de elos achatados em ouro 18k, um pouco mais encorpada.",
   "preco": 900.0,
   "img": "imagens/produtos/colares/dore.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 0
  },
  {
   "id": "colares-dourado-battement",
   "nome": "Battement",
   "descricao": "Corrente espiga trançada em ouro 18k, com caimento leve.",
   "preco": 790.0,
   "img": "imagens/produtos/colares/battement.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 9
  },
  {
   "id": "colares-dourado-univers",
   "nome": "Univers",
   "descricao": "Trio de correntes finas em ouro 18k em três comprimentos, para montar camadas.",
   "preco": 699.0,
   "img": "imagens/produtos/colares/univers.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 20
  },
  {
   "id": "colares-dourado-etoile",
   "nome": "Étoilé",
   "descricao": "Corrente cordão encorpada em ouro 18k, com elos trançados que refletem a luz.",
   "preco": 679.9,
   "img": "imagens/produtos/colares/etoile-dourado.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 0
  },
  {
   "id": "colares-dourado-fantaisie",
   "nome": "Fantaisie",
   "descricao": "Pingente de flor de quatro pétalas em ouro 18k com centro cravejado, em corrente fina.",
   "preco": 889.9,
   "img": "imagens/produtos/colares/fantaisie.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 17
  },
  {
   "id": "colares-dourado-lumiere",
   "nome": "Lumiere",
   "descricao": "Pingente de estrela cravejada de zircônias em ouro 18k, com corrente espiga.",
   "preco": 600.0,
   "img": "imagens/produtos/colares/lumiere.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 13
  },
  {
   "id": "colares-dourado-lune",
   "nome": "Lune",
   "descricao": "Colar de duas voltas em ouro 18k: uma de pérolas barrocas e outra com medalhas cunhadas.",
   "preco": 699.0,
   "img": "imagens/produtos/colares/lune.webp",
   "categoria": "colares",
   "linha": "dourado",
   "estoque": 14
  },
  {
   "id": "brincos-prata-salidou",
   "nome": "Salidou",
   "descricao": "Ponto de luz redondo em prata 925, com pedra azul, preta ou verde.",
   "preco": 299.0,
   "img": "imagens/produtos/brincos/salidou.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 17
  },
  {
   "id": "brincos-prata-gateau-basque",
   "nome": "Gâteau Basque",
   "descricao": "Brinco redondo de cristal com halo duplo de zircônias, em prata 925.",
   "preco": 495.0,
   "img": "imagens/produtos/brincos/gateau-basque.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 8
  },
  {
   "id": "brincos-prata-cugneaux",
   "nome": "Cugneaux",
   "descricao": "Ponto de luz com pedra azul-safira em quatro garras, prata 925 e tarraxa de rosca.",
   "preco": 319.0,
   "img": "imagens/produtos/brincos/cugneaux.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "brincos-prata-tourton",
   "nome": "Tourton",
   "descricao": "Brinco redondo de cristal com halo de zircônias e acabamento espelhado, em prata 925.",
   "preco": 799.0,
   "img": "imagens/produtos/brincos/tourton.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 17
  },
  {
   "id": "brincos-prata-niflettes",
   "nome": "Niflettes",
   "descricao": "Ponto de luz com cristal quadrado em quatro garras, em prata 925.",
   "preco": 299.0,
   "img": "imagens/produtos/brincos/niflettes.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 15
  },
  {
   "id": "brincos-prata-pogne",
   "nome": "Pogne",
   "descricao": "Ponto de luz pequeno de zircônia redonda em prata 925, leve para o dia a dia.",
   "preco": 1199.0,
   "img": "imagens/produtos/brincos/pogne.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 20
  },
  {
   "id": "brincos-prata-fiadone",
   "nome": "Fiadone",
   "descricao": "Brinco pendente com cristal almofadado e halo de zircônias, em prata 925.",
   "preco": 495.0,
   "img": "imagens/produtos/brincos/fiadone.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 2
  },
  {
   "id": "brincos-prata-sable",
   "nome": "Sablé",
   "descricao": "Brinco quadrado com halo de zircônias em prata 925, que combina com colar e pulseira da linha.",
   "preco": 1399.0,
   "img": "imagens/produtos/brincos/sable.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "brincos-prata-rousquille",
   "nome": "Rousquille'",
   "descricao": "Brinco de pérola com contorno de zircônias, em prata 925.",
   "preco": 1399.0,
   "img": "imagens/produtos/brincos/rousquille.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "brincos-prata-pompe-a-huile",
   "nome": "Pompe á huile",
   "descricao": "Brinco clássico de pérola em prata 925, entregue em estojo.",
   "preco": 1799.0,
   "img": "imagens/produtos/brincos/pompe-a-huile.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 16
  },
  {
   "id": "brincos-prata-pets-de-nonne",
   "nome": "Pets de nonne",
   "descricao": "Brinco longo de fio em prata 925 com pequena argola na ponta.",
   "preco": 2199.0,
   "img": "imagens/produtos/brincos/pets-de-nonne.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 2
  },
  {
   "id": "brincos-prata-craquelin",
   "nome": "Craquelin",
   "descricao": "Brinco escultural de folhas em prata 925, que se movimenta ao andar.",
   "preco": 2199.0,
   "img": "imagens/produtos/brincos/craquelin.webp",
   "categoria": "brincos",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "brincos-dourado-montecaos",
   "nome": "Montécaos",
   "descricao": "Argola lisa média em ouro 18k, com fecho de pressão.",
   "preco": 250.0,
   "img": "imagens/produtos/brincos/montecaos.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 0
  },
  {
   "id": "brincos-dourado-pastis",
   "nome": "Pastis",
   "descricao": "Argola lisa encorpada em ouro 18k, de tubo arredondado.",
   "preco": 495.0,
   "img": "imagens/produtos/brincos/pastis.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 19
  },
  {
   "id": "brincos-dourado-bugnes",
   "nome": "Bugnes",
   "descricao": "Argola oval alongada em ouro 18k com fio torcido bicolor.",
   "preco": 360.0,
   "img": "imagens/produtos/brincos/bugnes.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 2
  },
  {
   "id": "brincos-dourado-nougat",
   "nome": "Nougat",
   "descricao": "Argola retangular em ouro 18k com detalhe torcido em ródio branco.",
   "preco": 199.0,
   "img": "imagens/produtos/brincos/nougat.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 7
  },
  {
   "id": "brincos-dourado-bourdaloue",
   "nome": "Bourdaloue",
   "descricao": "Argola de gomos em ouro 18k, com relevo em leque.",
   "preco": 469.0,
   "img": "imagens/produtos/brincos/bourdaloue.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 18
  },
  {
   "id": "brincos-dourado-teurgoule",
   "nome": "Teurgoule",
   "descricao": "Argola pequena em forma de pétala, em ouro 18k texturizado.",
   "preco": 799.0,
   "img": "imagens/produtos/brincos/teurgoule.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 8
  },
  {
   "id": "brincos-dourado-calisson",
   "nome": "Calisson",
   "descricao": "Argola larga de gomos em ouro 18k, inspirada em conchas.",
   "preco": 2199.0,
   "img": "imagens/produtos/brincos/calisson.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 2
  },
  {
   "id": "brincos-dourado-dragee",
   "nome": "Dragée",
   "descricao": "Argola média de gomos em ouro 18k, mais leve e delicada.",
   "preco": 469.0,
   "img": "imagens/produtos/brincos/dragee.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 4
  },
  {
   "id": "brincos-dourado-perouges",
   "nome": "Pérouges",
   "descricao": "Argola com faixa de malha trançada e anéis polidos, em ouro 18k.",
   "preco": 499.0,
   "img": "imagens/produtos/brincos/perouges.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 16
  },
  {
   "id": "brincos-dourado-croquant",
   "nome": "Croquant",
   "descricao": "Meia-argola tripla em ouro 18k, que parece três brincos em um.",
   "preco": 495.0,
   "img": "imagens/produtos/brincos/croquant.webp",
   "categoria": "brincos",
   "linha": "dourado",
   "estoque": 9
  },
  {
   "id": "aneis-prata-agreable",
   "nome": "Agréable",
   "descricao": "Anel liso em prata 925 com coração vazado e ponto de luz no centro.",
   "preco": 299.0,
   "img": "imagens/produtos/aneis/agreable.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "aneis-prata-courageux",
   "nome": "Courageux",
   "descricao": "Aliança lisa em prata 925 com ponto de luz; combina com o solitário da linha.",
   "preco": 495.0,
   "img": "imagens/produtos/aneis/courageux.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 9
  },
  {
   "id": "aneis-prata-energique",
   "nome": "Énergique",
   "descricao": "Anel aberto em prata 925 com coração e zircônias, ajustável ao dedo.",
   "preco": 999.0,
   "img": "imagens/produtos/aneis/energique.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 6
  },
  {
   "id": "aneis-prata-fabuleux",
   "nome": "Fabuleux",
   "descricao": "Solitário clássico de seis garras em prata 925 com zircônia redonda.",
   "preco": 1199.0,
   "img": "imagens/produtos/aneis/fabuleux.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 9
  },
  {
   "id": "aneis-prata-fidele",
   "nome": "Fidèle",
   "descricao": "Anel largo em prata 925 com zircônia central em moldura quadrada.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/fidele.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 6
  },
  {
   "id": "aneis-prata-honnete",
   "nome": "Honnête",
   "descricao": "Anel em prata 925 de faixas frisadas, com uma zircônia no topo.",
   "preco": 1799.0,
   "img": "imagens/produtos/aneis/honnete.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 13
  },
  {
   "id": "aneis-prata-ouvert",
   "nome": "Ouvert",
   "descricao": "Solitário em prata 925 com aro cravejado de pequenas zircônias.",
   "preco": 2199.0,
   "img": "imagens/produtos/aneis/ouvert.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "aneis-prata-passionne",
   "nome": "Passionné",
   "descricao": "Solitário em prata 925 com ombros cravejados.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/passionne.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 3
  },
  {
   "id": "aneis-prata-patient",
   "nome": "Patient",
   "descricao": "Anel tiara em prata 925 cravejado de zircônias, em forma de coroa.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/patient.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 16
  },
  {
   "id": "aneis-prata-polie",
   "nome": "Polie",
   "descricao": "Meia-aliança em prata 925 com duas fileiras de zircônias.",
   "preco": 1799.0,
   "img": "imagens/produtos/aneis/polie.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "aneis-prata-superbe",
   "nome": "Superbe",
   "descricao": "Aliança em prata 925 com arabescos vazados em toda a volta.",
   "preco": 2199.0,
   "img": "imagens/produtos/aneis/superbe.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "aneis-prata-travailleur",
   "nome": "Travailleur",
   "descricao": "Aliança larga em prata 925 com fileira de zircônias quadradas.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/travailleur.webp",
   "categoria": "aneis",
   "linha": "prata",
   "estoque": 11
  },
  {
   "id": "aneis-dourado-bonne",
   "nome": "Bonne",
   "descricao": "Anel aberto em ouro 18k com dois pontos de luz e aro cravejado.",
   "preco": 299.0,
   "img": "imagens/produtos/aneis/bonne.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 9
  },
  {
   "id": "aneis-dourado-calme",
   "nome": "Calme",
   "descricao": "Anel toi et moi em ouro 18k: duas zircônias com halo, uma de cada lado.",
   "preco": 495.0,
   "img": "imagens/produtos/aneis/calme.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 19
  },
  {
   "id": "aneis-dourado-chaleureux",
   "nome": "Chaleureux",
   "descricao": "Anel aberto em ouro 18k com duas pedras redondas em halo e aro trabalhado.",
   "preco": 999.0,
   "img": "imagens/produtos/aneis/chaleureux.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 16
  },
  {
   "id": "aneis-dourado-creatif",
   "nome": "Créatif",
   "descricao": "Aro fino em ouro 18k com fileira de bolinhas, para usar empilhado.",
   "preco": 1199.0,
   "img": "imagens/produtos/aneis/creatif.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 20
  },
  {
   "id": "aneis-dourado-drole",
   "nome": "Drôle",
   "descricao": "Anel delicado em ouro 18k com três pedras retangulares em moldura.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/drole.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 16
  },
  {
   "id": "aneis-dourado-dynamique",
   "nome": "Dynamique",
   "descricao": "Anel fino em ouro 18k com pedras baguete em sequência.",
   "preco": 1799.0,
   "img": "imagens/produtos/aneis/dynamique.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 17
  },
  {
   "id": "aneis-dourado-gentille",
   "nome": "Gentille",
   "descricao": "Anel em ouro 18k com quatro pedras baguete e aro de bolinhas.",
   "preco": 2199.0,
   "img": "imagens/produtos/aneis/gentille.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 17
  },
  {
   "id": "aneis-dourado-heureuse",
   "nome": "Heureuse",
   "descricao": "Anel minimalista em ouro 18k com três baguetes, fino e leve.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/heureuse.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 5
  },
  {
   "id": "aneis-dourado-joyeuse",
   "nome": "Joyeuse",
   "descricao": "Anel em ouro rosé 18k de dois aros: um rendado e outro cravejado.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/joyeuse.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 9
  },
  {
   "id": "aneis-dourado-loyal",
   "nome": "Loyal",
   "descricao": "Aliança reta em ouro 18k com uma zircônia embutida.",
   "preco": 1799.0,
   "img": "imagens/produtos/aneis/loyal.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 19
  },
  {
   "id": "aneis-dourado-serieux",
   "nome": "Sérieux",
   "descricao": "Aliança anatômica em ouro 18k com faixa acetinada e bordas polidas.",
   "preco": 2199.0,
   "img": "imagens/produtos/aneis/serieux.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 20
  },
  {
   "id": "aneis-dourado-sympathique",
   "nome": "Sympathique",
   "descricao": "Aro fino em ouro 18k com textura de cordão, para combinar com anéis de pedra.",
   "preco": 1399.0,
   "img": "imagens/produtos/aneis/sympathique.webp",
   "categoria": "aneis",
   "linha": "dourado",
   "estoque": 14
  },
  {
   "id": "relogios-prata-emerveillement",
   "nome": "Émerveillement",
   "descricao": "Cronógrafo em aço com mostrador branco, calendário e pulseira de couro preto.",
   "preco": 799.0,
   "img": "imagens/produtos/relogios/emerveillement.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "relogios-prata-espoir",
   "nome": "Espoir",
   "descricao": "Cronógrafo de mostrador marfim em aço, com calendário e pulseira de couro marrom.",
   "preco": 1199.0,
   "img": "imagens/produtos/relogios/espoir.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 2
  },
  {
   "id": "relogios-prata-frisson",
   "nome": "Frisson",
   "descricao": "Cronógrafo de mostrador azul-marinho com algarismos romanos e pulseira de aço.",
   "preco": 1490.0,
   "img": "imagens/produtos/relogios/frisson.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 13
  },
  {
   "id": "relogios-prata-ivresse",
   "nome": "Ivresse",
   "descricao": "Relógio de mostrador preto minimalista, caixa e pulseira de elos em aço.",
   "preco": 1899.0,
   "img": "imagens/produtos/relogios/ivresse.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 4
  },
  {
   "id": "relogios-prata-mystere",
   "nome": "Mystère",
   "descricao": "Relógio feminino em aço com mostrador madrepérola e pulseira de malha milanesa.",
   "preco": 650.0,
   "img": "imagens/produtos/relogios/mystere.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 13
  },
  {
   "id": "relogios-prata-nostalgie",
   "nome": "Nostalgie",
   "descricao": "Cronógrafo de mostrador azul com caixa bicolor e pulseira de aço.",
   "preco": 950.0,
   "img": "imagens/produtos/relogios/nostalgie.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 6
  },
  {
   "id": "relogios-prata-passion",
   "nome": "Passion",
   "descricao": "Relógio em aço com mostrador branco e pulseira de elos.",
   "preco": 880.0,
   "img": "imagens/produtos/relogios/passion.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 16
  },
  {
   "id": "relogios-prata-plaisir",
   "nome": "Plaisir",
   "descricao": "Relógio de mostrador azul degradê, vidro de safira e pulseira milanesa.",
   "preco": 1250.0,
   "img": "imagens/produtos/relogios/plaisir.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "relogios-prata-reverie",
   "nome": "Rêverie",
   "descricao": "Relógio delicado de caixa pequena em aço, com pulseira milanesa.",
   "preco": 1050.0,
   "img": "imagens/produtos/relogios/reverie.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 15
  },
  {
   "id": "relogios-prata-serenite",
   "nome": "Sérénité",
   "descricao": "Relógio de bolso em aço com tampa trabalhada e corrente.",
   "preco": 1320.0,
   "img": "imagens/produtos/relogios/serenite.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 2
  },
  {
   "id": "relogios-prata-tendresse",
   "nome": "Tendresse",
   "descricao": "Relógio de mostrador branco limpo, caixa em aço e pulseira de couro preto.",
   "preco": 2999.0,
   "img": "imagens/produtos/relogios/tendresse.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "relogios-prata-tristesse",
   "nome": "Tristesse",
   "descricao": "Relógio fino de mostrador branco com pulseira milanesa em aço.",
   "preco": 780.0,
   "img": "imagens/produtos/relogios/tristesse.webp",
   "categoria": "relogios",
   "linha": "prata",
   "estoque": 12
  },
  {
   "id": "relogios-dourado-admiration",
   "nome": "Admiration",
   "descricao": "Relógio automático de caixa dourada, algarismos romanos e pulseira de couro preto.",
   "preco": 899.0,
   "img": "imagens/produtos/relogios/admiration.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 4
  },
  {
   "id": "relogios-dourado-amour",
   "nome": "Amour",
   "descricao": "Relógio de caixa rosé com mostrador branco e pulseira de couro rosa.",
   "preco": 1050.0,
   "img": "imagens/produtos/relogios/amour.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 14
  },
  {
   "id": "relogios-dourado-charme",
   "nome": "Charme",
   "descricao": "Relógio de caixa rosé, mostrador branco e pulseira de couro rosa-claro.",
   "preco": 1390.0,
   "img": "imagens/produtos/relogios/charme.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 6
  },
  {
   "id": "relogios-dourado-confidence",
   "nome": "Confidence",
   "descricao": "Relógio retangular dourado com pulseira de elos banhada a ouro.",
   "preco": 999.0,
   "img": "imagens/produtos/relogios/confidence.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 7
  },
  {
   "id": "relogios-dourado-douceur",
   "nome": "Douceur",
   "descricao": "Relógio de mostrador amplo, caixa rosé e pulseira de couro rosa.",
   "preco": 1150.0,
   "img": "imagens/produtos/relogios/douceur.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 20
  },
  {
   "id": "relogios-dourado-elegance",
   "nome": "Élégance",
   "descricao": "Cronógrafo dourado com mostrador texturizado, alarme e pulseira de elos.",
   "preco": 1699.0,
   "img": "imagens/produtos/relogios/elegance.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 8
  },
  {
   "id": "relogios-dourado-felicite",
   "nome": "Félicité",
   "descricao": "Relógio de bolso de caixa dourada, com tampa dupla e mostrador romano.",
   "preco": 750.0,
   "img": "imagens/produtos/relogios/felicite.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 12
  },
  {
   "id": "relogios-dourado-grace",
   "nome": "Grace",
   "descricao": "Relógio clássico de caixa dourada, mostrador creme e pulseira de couro preto.",
   "preco": 1450.0,
   "img": "imagens/produtos/relogios/grace.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 12
  },
  {
   "id": "relogios-dourado-joie",
   "nome": "Joie",
   "descricao": "Relógio de caixa dourada com mostrador branco e pulseira de couro nude.",
   "preco": 1099.0,
   "img": "imagens/produtos/relogios/joie.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 9
  },
  {
   "id": "relogios-dourado-legerete",
   "nome": "Légéreté",
   "descricao": "Relógio de caixa octogonal dourada, mostrador preto e pulseira de couro.",
   "preco": 2599.0,
   "img": "imagens/produtos/relogios/legerete.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 20
  },
  {
   "id": "relogios-dourado-relorelogio",
   "nome": "Relorelogio",
   "descricao": "Cronógrafo de caixa larga com algarismo romano e subdiais azuis.",
   "preco": 3199.0,
   "img": "imagens/produtos/relogios/relorelogio.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 17
  },
  {
   "id": "relogios-dourado-volupte",
   "nome": "Volupté",
   "descricao": "Relógio de mostrador preto, caixa rosé e pulseira de couro marrom.",
   "preco": 1599.0,
   "img": "imagens/produtos/relogios/volupte.webp",
   "categoria": "relogios",
   "linha": "dourado",
   "estoque": 11
  },
  {
   "id": "braceletes-prata-amaryllis-declat",
   "nome": "Amaryllis dÉclat",
   "descricao": "Pulseira riviera em prata 925, com zircônias em toda a volta.",
   "preco": 780.0,
   "img": "imagens/produtos/braceletes/amaryllis-declat.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "braceletes-prata-azalee-rose",
   "nome": "Azalée Rose",
   "descricao": "Trio de braceletes finos em prata 925, com olho grego e pingentes.",
   "preco": 450.0,
   "img": "imagens/produtos/braceletes/azalee-rose.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 18
  },
  {
   "id": "braceletes-prata-camomille-douce",
   "nome": "Camomille Douce",
   "descricao": "Pulseira grumet cravejada em prata 925, com fecho de caixa.",
   "preco": 1120.0,
   "img": "imagens/produtos/braceletes/camomille-douce.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "braceletes-prata-coquelicot-lumiere",
   "nome": "Coquelicot Lumière",
   "descricao": "Bracelete aberto em prata 925 com relevo de escamas e detalhe dourado.",
   "preco": 699.0,
   "img": "imagens/produtos/braceletes/coquelicot-lumiere.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 19
  },
  {
   "id": "braceletes-prata-fleur-de-cristal",
   "nome": "Fleur de Cristal",
   "descricao": "Bracelete aberto em prata 925 com duas esferas cravejadas de zircônias.",
   "preco": 945.0,
   "img": "imagens/produtos/braceletes/fleur-de-cristal.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "braceletes-prata-fleur-de-reverie",
   "nome": "Fleur de Rêverie",
   "descricao": "Bracelete rígido em prata 925 envelhecida, com relevo de escamas.",
   "preco": 550.0,
   "img": "imagens/produtos/braceletes/fleur-de-reverie.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 10
  },
  {
   "id": "braceletes-prata-fleur-de-soleil",
   "nome": "Fleur de Soleil",
   "descricao": "Pulseira grumet larga cravejada de zircônias, em prata 925.",
   "preco": 550.0,
   "img": "imagens/produtos/braceletes/fleur-de-soleil.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 14
  },
  {
   "id": "braceletes-prata-fleur-sauvage",
   "nome": "Fleur Sauvage",
   "descricao": "Pulseira tennis fina em prata 925, com zircônias delicadas.",
   "preco": 550.0,
   "img": "imagens/produtos/braceletes/fleur-sauvage.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 16
  },
  {
   "id": "braceletes-prata-gardenia-blanche",
   "nome": "Gardénia Blanche",
   "descricao": "Bracelete rígido em prata 925 com relevo trabalhado e acabamento envelhecido.",
   "preco": 1490.0,
   "img": "imagens/produtos/braceletes/gardenia-blanche.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 4
  },
  {
   "id": "braceletes-prata-iris-doree",
   "nome": "Iris Dorée",
   "descricao": "Pulseira de corrente de elos em prata 925, com fecho delicado.",
   "preco": 999.0,
   "img": "imagens/produtos/braceletes/iris-doree.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 0
  },
  {
   "id": "braceletes-prata-lotus-eternel",
   "nome": "Lotus Éternel",
   "descricao": "Bracelete fino em prata 925 escurecida, discreto para o dia a dia.",
   "preco": 399.0,
   "img": "imagens/produtos/braceletes/lotus-eternel.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 18
  },
  {
   "id": "braceletes-prata-muguet-damour",
   "nome": "Muguet dAmour",
   "descricao": "Pulseira de elos em prata 925 com medalhas vazadas e detalhes rosé.",
   "preco": 720.0,
   "img": "imagens/produtos/braceletes/muguet-damour.webp",
   "categoria": "braceletes",
   "linha": "prata",
   "estoque": 18
  },
  {
   "id": "braceletes-dourado-camelia-parisienne",
   "nome": "Camélia Parisienne",
   "descricao": "Pulseira riviera fina em ouro 18k, com pontos de luz em sequência.",
   "preco": 1890.0,
   "img": "imagens/produtos/braceletes/camelia-parisienne.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 5
  },
  {
   "id": "braceletes-dourado-dahlia-damour",
   "nome": "Dahlia dAmour",
   "descricao": "Pulseira de bolinhas em ouro 18k, com fecho ajustável.",
   "preco": 2550.0,
   "img": "imagens/produtos/braceletes/dahlia-damour.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 2
  },
  {
   "id": "braceletes-dourado-fleur-de-lune",
   "nome": "Fleur de Lune",
   "descricao": "Pulseira de malha trançada larga em ouro 18k, macia no pulso.",
   "preco": 990.0,
   "img": "imagens/produtos/braceletes/fleur-de-lune.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 14
  },
  {
   "id": "braceletes-dourado-jasmin-de-nuit",
   "nome": "Jasmin de Nuit",
   "descricao": "Pulseira de malha em ouro 18k com fecho de argola polida.",
   "preco": 1650.0,
   "img": "imagens/produtos/braceletes/jasmin-de-nuit.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 7
  },
  {
   "id": "braceletes-dourado-lavande-etoilee",
   "nome": "Lavande Étoilée",
   "descricao": "Bracelete rígido fino em ouro 18k com fileira de baguetes.",
   "preco": 2100.0,
   "img": "imagens/produtos/braceletes/lavande-etoilee.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 4
  },
  {
   "id": "braceletes-dourado-lys-blanc",
   "nome": "Lys Blanc",
   "descricao": "Bracelete de malha em ouro 18k com ponto de luz central.",
   "preco": 1450.0,
   "img": "imagens/produtos/braceletes/lys-blanc.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 18
  },
  {
   "id": "braceletes-dourado-magnolia-de-reve",
   "nome": "Magnolia de Rêve",
   "descricao": "Bracelete rígido em ouro 18k com textura de colmeia.",
   "preco": 2900.0,
   "img": "imagens/produtos/braceletes/magnolia-de-reve.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 14
  },
  {
   "id": "braceletes-dourado-pivoine-lumiere",
   "nome": "Pivoine Lumière",
   "descricao": "Bracelete rígido cravejado em ouro 18k, com zircônia em destaque.",
   "preco": 3800.0,
   "img": "imagens/produtos/braceletes/pivoine-lumiere.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 17
  },
  {
   "id": "braceletes-dourado-orchidee",
   "nome": "Orchidée",
   "descricao": "Bracelete aberto em ouro 18k com fileira de zircônias.",
   "preco": 1990.0,
   "img": "imagens/produtos/braceletes/orchidee.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 0
  },
  {
   "id": "braceletes-dourado-rose-d-or",
   "nome": "Rose d Or",
   "descricao": "Bracelete fino bicolor com fileira de pontos de luz.",
   "preco": 2350.0,
   "img": "imagens/produtos/braceletes/rose-d-or.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 13
  },
  {
   "id": "braceletes-dourado-tulipe-argentee",
   "nome": "Tulipe Argentée",
   "descricao": "Pulseira de malha cordão em ouro 18k, leve e flexível.",
   "preco": 1790.0,
   "img": "imagens/produtos/braceletes/tulipe-argentee.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 11
  },
  {
   "id": "braceletes-dourado-violette-douce",
   "nome": "Violette Douce",
   "descricao": "Pulseira de malha em ouro 18k com fecho de boia.",
   "preco": 1599.0,
   "img": "imagens/produtos/braceletes/violette-douce.webp",
   "categoria": "braceletes",
   "linha": "dourado",
   "estoque": 19
  }
 ]
};
