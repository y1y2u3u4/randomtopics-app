import type { LocalePageConfig } from "../types";

export const PT_B: LocalePageConfig[] = [
  {
    path: "/pt/gerador-de-nomes-japoneses",
    enPath: "/japanese-name-generator",
    englishLabel: "Japanese Name Generator",
    // Old metaTitle (rollback, 2026-12-01, 61 chars): "Gerador de Nomes Japoneses: {n} Nomes Japoneses e Significados"
    // Old description (rollback, 2026-12-01, 167 chars): "Gerador de nomes japoneses grátis: {n} nomes completos femininos, masculinos e unissex, com kanji e significado em português. Ideal para RPG, histórias, animes e jogos."
    metaTitle: "Gerador de Nomes Japoneses Grátis: {n} Nomes e Significados",
    description:
      "Gerador de nomes japoneses grátis: {n} nomes femininos, masculinos e unissex com kanji e significado em português. Para RPG, animes e jogos. Sem cadastro.",
    title: "Gerador de nomes japoneses",
    lead: "Sorteie um nome japonês completo, com nome, sobrenome e o significado em português. Serve para criar personagens de RPG, escrever histórias, escolher um nick ou só descobrir como se diz “flor de cerejeira” em japonês.",
    buttonLabel: "Gerar nome japonês",
    sibling: { label: "Nomes japoneses", detail: "Nomes com kanji e significado", emoji: "🎌" },
    groups: [
      {
        id: "femininos",
        label: "Nomes femininos",
        topics: [
          "Sakura Tanaka — Sakura (桜): “flor de cerejeira”, o símbolo da primavera japonesa",
          "Hana Suzuki — Hana (花): “flor”, um nome curto e muito querido",
          "Yui Sato — Yui (結衣): “laço, união”, ligada à ideia de conectar pessoas",
          "Aoi Takahashi — Aoi (葵): nome de uma planta (malva), também lembra o azul-esverdeado",
          "Rin Watanabe — Rin (凛): “digna, firme”, de postura elegante",
          "Himari Ito — Himari (陽葵): “girassol”, quem se vira para o sol",
          "Akari Yamamoto — Akari (明里): “luz”, alguém que ilumina o ambiente",
          "Hinata Nakamura — Hinata (日向): “lugar ensolarado”",
          "Mei Kobayashi — Mei (芽衣): “broto”, o começo de algo que vai crescer",
          "Koharu Kato — Koharu (小春): “pequena primavera”, também o “veranico” de outono",
          "Natsumi Yoshida — Natsumi (夏美): “beleza do verão”",
          "Haruka Yamada — Haruka (遥): “distante, longínqua”, usada também para meninos",
          "Misaki Matsumoto — Misaki (美咲): “flor bonita desabrochando”",
          "Kaede Inoue — Kaede (楓): “bordo”, a árvore das folhas vermelhas do outono",
          "Tsubaki Kimura — Tsubaki (椿): “camélia”, flor que resiste ao inverno",
          "Sayuri Hayashi — Sayuri (小百合): “pequeno lírio”",
          "Hotaru Shimizu — Hotaru (蛍): “vagalume”, luz pequena de noites de verão",
          "Nanami Mori — Nanami (七海): “sete mares”",
          "Shiori Ikeda — Shiori (栞): “marcador de livro”, boa para quem ama ler",
          "Ayame Hashimoto — Ayame (菖蒲): “íris”, flor que também é nome de heroína de época"
        ]
      },
      {
        id: "masculinos",
        label: "Nomes masculinos",
        topics: [
          "Haruto Tanaka — Haruto (陽翔): “voar para o sol”",
          "Ren Suzuki — Ren (蓮): “lótus”, flor que nasce no lodo e fica pura",
          "Sora Sato — Sora (空): “céu”, curto e muito popular entre os meninos de hoje",
          "Minato Takahashi — Minato (湊): “porto”, lugar onde os barcos chegam",
          "Kaito Watanabe — Kaito (海斗): “mar” e “constelação”, quem navega pelas estrelas",
          "Riku Ito — Riku (陸): “terra firme”",
          "Daichi Yamamoto — Daichi (大地): “grande terra”, firme como o chão",
          "Takeshi Nakamura — Takeshi (武): “guerreiro, marcial”",
          "Kenji Kobayashi — Kenji (健二): “segundo filho saudável”",
          "Satoshi Kato — Satoshi (聡): “sábio, perspicaz”",
          "Taiga Yoshida — Taiga (大河): “grande rio”",
          "Yamato Yamada — Yamato (大和): nome antigo do Japão, ligado à ideia de “grande harmonia”",
          "Naoki Matsumoto — Naoki (直樹): “árvore honesta”",
          "Isamu Inoue — Isamu (勇): “coragem”",
          "Ryu Kimura — Ryu (龍): “dragão”, símbolo de força e sorte",
          "Asahi Hayashi — Asahi (朝日): “sol da manhã”",
          "Hibiki Shimizu — Hibiki (響): “eco, ressoar”",
          "Eiji Mori — Eiji (栄治): “prosperidade e governo”, um nome clássico",
          "Shun Ikeda — Shun (俊): “talento, genialidade”",
          "Hajime Hashimoto — Hajime (始): “começo”, quem abre caminho"
        ]
      },
      {
        id: "unissex",
        label: "Nomes unissex",
        topics: [
          "Yuki Ishikawa — Yuki (雪): “neve”, serve para meninas e meninos",
          "Akira Ogawa — Akira (明): “brilhante, claro”",
          "Hikaru Fujita — Hikaru (光): “luz”, também o nome de heróis de mangá",
          "Makoto Okada — Makoto (誠): “sinceridade, verdade”",
          "Kaoru Hasegawa — Kaoru (薫): “fragrância”, perfume suave de flores",
          "Tsubasa Murakami — Tsubasa (翼): “asa”",
          "Nagisa Kondo — Nagisa (渚): “beira da praia”",
          "Haru Saito — Haru (春): “primavera”",
          "Izumi Takeda — Izumi (泉): “fonte, nascente de água”",
          "Michi Sasaki — Michi (道): “caminho”, a trilha que cada um escolhe",
          "Ritsu Maeda — Ritsu (律): “ritmo, disciplina”, bem a cara de músico",
          "Sou Endo — Sou (蒼): “azul-esverdeado profundo”"
        ]
      },
      {
        id: "sobrenomes",
        label: "Sobrenomes e clãs",
        topics: [
          "Sobrenome Tanaka (田中) — “no meio do arrozal”, um dos mais comuns do Japão",
          "Sobrenome Suzuki (鈴木) — “árvore do sino”, também muito frequente",
          "Sobrenome Yamamoto (山本) — “pé da montanha”",
          "Sobrenome Kobayashi (小林) — “pequena floresta”",
          "Sobrenome Shimizu (清水) — “água limpa e pura”",
          "Sobrenome Ogawa (小川) — “riacho”",
          "Sobrenome Fujita (藤田) — “campo de glicínias”",
          "Sobrenome Watanabe (渡辺) — “travessia à beira do rio”",
          "Sobrenome Mori (森) — “bosque”, curto e fácil de lembrar",
          "Clã Minamoto (源) — família guerreira que fundou o xogunato de Kamakura",
          "Clã Tokugawa (徳川) — “rio da virtude”, família dos xoguns que governou por mais de 250 anos",
          "Clã Fujiwara (藤原) — “planície das glicínias”, a poderosa família da corte de Heian",
          "Clã Hattori (服部) — nome ligado aos famosos ninjas da região de Iga",
          "Clã Date (伊達) — senhores de Sendai, conhecidos pelo estilo ousado"
        ]
      },
      {
        id: "personagens",
        label: "Personagens para RPG e histórias",
        topics: [
          "Kurogane Ryuji — espadachim errante com nome de “aço negro”, de passado misterioso",
          "Shirayuki Himeka — sacerdotisa de santuário, “neve branca”, que fala com espíritos",
          "Tsukikage Rei — assassina silenciosa; Tsukikage significa “sombra da lua”",
          "Hoshino Kaito — jovem navegador estelar, cujo sobrenome quer dizer “campo de estrelas”",
          "Amakusa Daichi — monge guerreiro que carrega um sino de bronze rachado",
          "Kitsune Mio — raposa mística que assume forma humana (kitsune é “raposa”)",
          "Ookami Genzo — ronin solitário cujo sobrenome significa “lobo”",
          "Sakurai Yuna — aprendiz de ferreiro que sonha em forjar a espada perfeita",
          "Kageyama Shin — ninja de aldeia escondida; Kageyama é “montanha das sombras”",
          "Akatsuki Hikari — capitã de navio ao amanhecer, com nome que lembra “aurora” e “luz”",
          "Yamabuki Tsubaki — curandeira de ervas, em homenagem à flor amarela yamabuki",
          "Raiden Kouta — samurai que dizem ter nascido durante uma tempestade de raios"
        ]
      }
    ],
    howTo: [
      "Clique em “Gerar nome japonês” e veja o nome completo, com kanji e significado em português.",
      "Se quiser outro estilo, escolha uma categoria: femininos, masculinos, unissex, sobrenomes ou personagens.",
      "No Japão o sobrenome vem primeiro (Tanaka Haruto), mas aqui mostramos na ordem ocidental, nome e depois sobrenome. Troque a ordem se quiser um efeito mais autêntico.",
      "Copie o nome e use no seu RPG, fanfic, nick de jogo ou projeto de escrita."
    ],
    faq: [
      {
        question: "Como funciona o gerador de nomes japoneses?",
        answer:
          "Ele sorteia um nome completo de uma lista feita à mão, com kanji e o significado em português. Dá para escolher a categoria (feminino, masculino, unissex, sobrenomes ou personagens) e gerar quantas vezes quiser, sem cadastro."
      },
      {
        question: "Qual é a ordem correta: nome ou sobrenome primeiro?",
        answer:
          "No Japão o sobrenome vem antes do nome, como em Tanaka Haruto. Em textos em português costuma-se usar a ordem ocidental, Haruto Tanaka. Para uma história ambientada no Japão, a ordem japonesa passa mais autenticidade."
      },
      {
        question: "Os significados dos nomes japoneses são sempre os mesmos?",
        answer:
          "Não. O mesmo som pode ser escrito com kanjis diferentes e ter outros significados; Haruto, por exemplo, tem várias grafias. Os significados aqui seguem uma escrita comum, e se for registrar o nome de verdade vale confirmar o kanji com um falante nativo."
      },
      {
        question: "Posso usar esses nomes em RPG, jogos e histórias?",
        answer:
          "Pode, sem pedir licença. Os nomes são comuns e de uso livre, então servem para Dungeons & Dragons, fanfics, mangás e nick de jogo. A categoria de personagens traz ideias com um toque de história para ajudar a criar a ficha."
      },
      {
        question: "Existem nomes japoneses que servem para menino e menina?",
        answer:
          "Sim, como Yuki, Akira, Hikaru, Makoto e Kaoru. Eles aparecem na categoria unissex. O gênero costuma ser entendido pelo kanji escolhido e pelo contexto, então vale combinar com um sobrenome que dê o clima que você quer."
      }
    ]
  },
  {
    path: "/pt/temas-para-toastmasters",
    enPath: "/topics/toastmasters-table-topics",
    englishLabel: "Toastmasters Table Topics",
    metaTitle: "{n} Temas para Toastmasters e Table Topics em Português",
    description:
      "Temas para Toastmasters e Table Topics em português: {n} perguntas para treinar improviso em 1 a 2 minutos, com cronômetro grátis. Pessoais, hipotéticas, trabalho e mais.",
    title: "Temas para Toastmasters",
    lead: "Sorteie um tema de Table Topics e fale de improviso por até um minuto, com cronômetro na tela. Serve para clubes de Toastmasters, aulas de oratória, ensaio de entrevistas e para qualquer pessoa que queira perder o medo de falar em público.",
    buttonLabel: "Sortear tema",
    mode: "timer",
    sibling: { label: "Temas para Toastmasters", detail: "Improviso com cronômetro", emoji: "🎤" },
    groups: [
      {
        id: "pessoais",
        label: "Pessoais",
        topics: [
          "Qual foi o melhor conselho que você já recebeu e quem te deu?",
          "Conte uma vez em que você ficou com muita vergonha e hoje acha graça.",
          "Qual lugar da sua infância você gostaria de visitar de novo?",
          "Que tradição da sua família você quer passar adiante?",
          "Descreva o melhor dia das suas últimas férias.",
          "Qual foi o professor que mais marcou sua vida e por quê?",
          "Que hábito pequeno melhorou seu dia a dia?",
          "Fale sobre uma comida que traz memórias de casa.",
          "Quando foi a última vez que você saiu da zona de conforto?",
          "Se pudesse mandar uma mensagem para você aos 15 anos, o que diria?",
          "Qual foi a melhor surpresa que você já recebeu?",
          "Que música define a sua fase atual?"
        ]
      },
      {
        id: "hipoteticas",
        label: "Hipotéticas",
        topics: [
          "Se você pudesse jantar com qualquer pessoa, viva ou não, quem seria?",
          "Você ganha um dia livre e sem dinheiro para gastar. Como aproveita?",
          "Imagine que você é prefeito da sua cidade por uma semana. O que muda primeiro?",
          "Se pudesse aprender uma habilidade na hora, qual escolheria?",
          "Se o celular parasse de funcionar por um mês, como seria sua rotina?",
          "Você pode morar em qualquer país por um ano. Qual escolhe e por quê?",
          "Se pudesse voltar no tempo e assistir a um acontecimento, qual seria?",
          "Imagine que você abriu um negócio amanhã. O que vende?",
          "Se tivesse que viver em um filme ou série, qual escolheria?",
          "Se os animais pudessem falar, qual daria a melhor entrevista?",
          "Você ganha um superpoder útil apenas na vida de escritório. Qual é?",
          "Se pudesse mudar uma regra da sua escola ou faculdade, qual seria?"
        ]
      },
      {
        id: "objetos",
        label: "Objetos e imagens",
        topics: [
          "Fale por um minuto sobre o objeto mais antigo que você tem em casa.",
          "Escolha um item da sua mochila ou bolsa e conte a história dele.",
          "Qual é a utilidade de um guarda-chuva além de proteger da chuva?",
          "Venda uma caneca como se fosse o produto mais incrível do mundo.",
          "Descreva uma chave e o que ela poderia abrir, de verdade ou de mentira.",
          "O que um relógio de parede pensa o dia inteiro?",
          "Fale sobre o que existe dentro da sua geladeira agora.",
          "Se o seu travesseiro pudesse falar, o que contaria?",
          "Defenda a importância de um simples clipe de papel.",
          "Escolha uma cor e explique o que ela representa para você.",
          "O que uma bicicleta ensina sobre persistência?",
          "Descreva o tênis mais confortável que você já teve."
        ]
      },
      {
        id: "trabalho",
        label: "Trabalho e liderança",
        topics: [
          "O que faz uma boa reunião de equipe?",
          "Como você dá um feedback difícil sem magoar ninguém?",
          "Qual qualidade você mais procura em um líder?",
          "Conte um erro no trabalho do qual você aprendeu muito.",
          "Como você organiza seu dia quando tudo parece urgente?",
          "Você acha que o trabalho remoto veio para ficar? Defenda seu ponto.",
          "Como receber bem um colega novo na equipe?",
          "O que você diria numa apresentação de dois minutos sobre o seu cargo?",
          "Como lidar com um prazo apertado sem perder a qualidade?",
          "Qual a melhor forma de agradecer a um colega?",
          "Dê uma dica para quem vai fazer a primeira entrevista de emprego.",
          "O que significa trabalhar em equipe na prática?"
        ]
      },
      {
        id: "opiniao",
        label: "Opinião e debate leve",
        topics: [
          "Livro ou filme: qual conta melhor uma história?",
          "Comer pizza com garfo e faca: certo ou exagero?",
          "As crianças de hoje têm mais ou menos infância do que a nossa geração?",
          "Vale a pena madrugar ou é melhor ser notívago?",
          "Redes sociais aproximam ou afastam as pessoas?",
          "O que é mais importante na amizade: confiança ou diversão?",
          "Aprender um segundo idioma deveria ser obrigatório na escola?",
          "Churrasco ou feijoada: qual deveria ser o prato oficial do fim de semana?",
          "É melhor viajar sozinho ou acompanhado?",
          "Dinheiro traz felicidade? Fale com exemplos reais.",
          "Torcer por um time é só diversão ou faz parte da identidade?",
          "Qual invenção você acha que mudou mais o mundo?"
        ]
      },
      {
        id: "criativos",
        label: "Criativos e divertidos",
        topics: [
          "Invente o slogan de uma padaria que só abre à meia-noite.",
          "Narre uma partida de futebol entre dois gatos.",
          "Crie uma desculpa original para chegar atrasado.",
          "Apresente um novo feriado nacional e explique como é comemorado.",
          "Conte a história de um super-herói que só tem o poder de achar chaves perdidas.",
          "Faça um discurso de agradecimento por ter ganhado um prêmio imaginário.",
          "Descreva como seria um restaurante em que todos os pratos têm nome de planeta.",
          "Dê três motivos para um pato ser o melhor animal de estimação."
        ]
      }
    ],
    howTo: [
      "Clique em “Sortear tema” para receber uma pergunta de Table Topics.",
      "Leia com calma, respire e pense no ponto principal em poucos segundos.",
      "Inicie o cronômetro de 1 minuto e fale de improviso até o tempo acabar.",
      "Tente dar uma estrutura simples: começo, uma história ou exemplo, e uma frase final de fechamento."
    ],
    faq: [
      {
        question: "O que são Table Topics no Toastmasters?",
        answer:
          "É a parte da reunião em que cada pessoa recebe uma pergunta de surpresa e responde de improviso, em geral entre 1 e 2 minutos. O objetivo é treinar raciocínio rápido, clareza e confiança. Esta página sorteia temas para você praticar em casa."
      },
      {
        question: "Quanto tempo devo falar em cada tema?",
        answer:
          "O padrão nos clubes é de 1 a 2 minutos, e o cronômetro desta página usa 1 minuto. Se está começando, tente falar o minuto inteiro sem pausas longas; quando ficar fácil, estique para dois."
      },
      {
        question: "Como respondo um tema sem me enrolar?",
        answer:
          "Use uma estrutura curta: responda direto na primeira frase, depois conte um exemplo pessoal e termine retomando a ideia principal. Evite começar com “ahn” ou pedir desculpas, e pode fazer uma pausa de dois segundos para pensar."
      },
      {
        question: "Posso usar esses temas fora do Toastmasters?",
        answer:
          "Pode. Eles funcionam em aulas de oratória, seminários, treinamentos de equipe, grupos de estudo de inglês ou português e ensaio de entrevista de emprego. Quem coordena pode sortear o tema e passar a vez para o próximo da roda."
      },
      {
        question: "Como treinar improviso sozinho?",
        answer:
          "Sorteie um tema, ligue o cronômetro e grave sua resposta no celular. Depois ouça para notar vícios de linguagem como “tipo” e “né”, ritmo e começo e fim. Repetir um tema por dia já faz diferença em poucas semanas."
      }
    ]
  },
  {
    path: "/pt/o-que-comer-hoje",
    enPath: "/random-food-generator",
    englishLabel: "Random Food Generator",
    metaTitle: "O Que Comer Hoje? Sorteador de Comida com {n} Ideias",
    description:
      "Não sabe o que comer hoje? Sorteie uma entre {n} ideias de comida para café da manhã, almoço, jantar, lanche, sobremesa e delivery. Grátis e rápido, sem cadastro.",
    title: "O que comer hoje?",
    lead: "Cansou de ouvir “tanto faz” na hora de decidir a refeição? Sorteie uma das {n} ideias, de prato feito a delivery, e acabe com a indecisão do almoço ou do jantar em um clique.",
    buttonLabel: "Sortear comida",
    sibling: { label: "O que comer hoje", detail: "Sorteador de comida", emoji: "🍽️" },
    groups: [
      {
        id: "cafe",
        label: "Café da manhã",
        topics: [
          "Pão na chapa com café com leite — clássico de padaria",
          "Tapioca de queijo coalho com manteiga — leve e rápida",
          "Cuscuz com ovo mexido e café — força nordestina",
          "Pão de queijo quentinho com café coado",
          "Mingau de aveia com banana e canela",
          "Ovos mexidos com torrada e suco de laranja",
          "Iogurte com granola e frutas picadas",
          "Misto quente com um copo de vitamina",
          "Bolo de fubá com café fresquinho",
          "Panqueca americana com mel ou geleia"
        ]
      },
      {
        id: "almoco",
        label: "Almoço",
        topics: [
          "Arroz, feijão, bife e batata frita — o feijão com arroz que nunca erra",
          "Feijoada completa com couve, farofa e laranja",
          "Frango assado com purê de batata",
          "Strogonoff de frango com arroz e batata palha",
          "Macarrão ao molho de tomate com carne moída",
          "Escondidinho de carne seca com macaxeira",
          "Moqueca de peixe com arroz e pirão",
          "Lasanha à bolonhesa com salada verde",
          "Virado à paulista com ovo e couve refogada",
          "Parmegiana de frango com arroz e batata",
          "Carne de panela com mandioca cozida",
          "Omelete recheado com salada e arroz — almoço leve"
        ]
      },
      {
        id: "jantar",
        label: "Jantar",
        topics: [
          "Sopa de legumes com pão — perfeita em dia frio",
          "Caldo verde com rodelas de calabresa",
          "Pizza caseira de frigideira com queijo e tomate",
          "Omelete de queijo com salada de tomate",
          "Sanduíche natural de frango desfiado",
          "Macarrão alho e óleo, pronto em 15 minutos",
          "Arroz carreteiro com carne seca",
          "Frango grelhado com legumes salteados",
          "Crepe salgado de presunto e queijo",
          "Canja de galinha quentinha",
          "Quiche de legumes com salada",
          "Tapioca recheada de carne de sol"
        ]
      },
      {
        id: "lanche",
        label: "Lanche",
        topics: [
          "Coxinha com refrigerante — o lanche de boteco",
          "Pão de queijo com requeijão",
          "Pastel de feira com caldo de cana",
          "Cachorro-quente prensado com purê",
          "Açaí com banana e granola",
          "Salada de frutas com um pouco de mel",
          "Pipoca doce ou salgada para o filme",
          "Bolinho de chuva com café",
          "Sanduíche de queijo quente com tomate",
          "Biscoito de polvilho com um copo de leite gelado"
        ]
      },
      {
        id: "sobremesa",
        label: "Sobremesa",
        topics: [
          "Brigadeiro de panela na colher",
          "Pudim de leite condensado bem cremoso",
          "Mousse de maracujá gelada",
          "Romeu e Julieta: queijo com goiabada",
          "Pavê de chocolate com bolacha",
          "Beijinho e cajuzinho para dividir",
          "Bolo de cenoura com cobertura de chocolate",
          "Sorvete de creme com calda de morango",
          "Banana caramelada com canela",
          "Paçoca amassada com sorvete"
        ]
      },
      {
        id: "delivery",
        label: "Delivery e fast food",
        topics: [
          "Hambúrguer artesanal com batata rústica",
          "Combo de sushi para dividir",
          "Pizza de calabresa com borda recheada",
          "Marmitex de prato feito do restaurante da esquina",
          "Esfirras e kibes de restaurante árabe",
          "Yakisoba grande para duas pessoas",
          "Frango frito com purê e refrigerante",
          "Açaí de 500 ml com complementos à vontade",
          "Pastel e caldo de cana no fim de feira",
          "Pizza doce de brigadeiro para fechar a noite"
        ]
      },
      {
        id: "mundo",
        label: "Comidas do mundo",
        topics: [
          "Tacos de carne com guacamole — México",
          "Ramen com ovo mole — Japão",
          "Risoto de cogumelos — Itália",
          "Pad thai com camarão — Tailândia",
          "Falafel no pão sírio com homus — Oriente Médio",
          "Curry de grão-de-bico com arroz basmati — Índia",
          "Bibimbap de legumes e ovo — Coreia",
          "Paella de frutos do mar — Espanha",
          "Bacalhau à Gomes de Sá — Portugal",
          "Empanadas argentinas de carne"
        ]
      }
    ],
    howTo: [
      "Escolha uma categoria, como almoço, jantar, lanche, sobremesa ou delivery, ou deixe em “todas”.",
      "Clique em “Sortear comida” para receber uma ideia na hora.",
      "Se não gostar do resultado, sorteie de novo. Vale mesmo combinar duas sugestões!",
      "Já se decidiu? Veja se tem os ingredientes em casa ou peça pelo aplicativo."
    ],
    faq: [
      {
        question: "Como decidir o que comer hoje sem perder tempo?",
        answer:
          "O truque é sortear em vez de pensar. Clique no botão, dê uma chance ao resultado e só troque se faltar ingrediente ou se não for o dia. A decisão sai em segundos e evita aquela rodada de “não sei, e você?”."
      },
      {
        question: "Posso usar o sorteador para almoço e jantar?",
        answer:
          "Pode. Há categorias de almoço e jantar, além de café da manhã, lanche, sobremesa, delivery e comidas do mundo. Escolha a refeição antes de sortear para receber ideias que combinam com o momento."
      },
      {
        question: "As sugestões servem para quem cozinha pouco?",
        answer:
          "Sim, muitas ideias são simples, como macarrão alho e óleo, omelete, tapioca e sanduíche natural. Nas opções de delivery você não precisa cozinhar nada. Sorteie até aparecer algo que caiba no seu tempo e no orçamento."
      },
      {
        question: "Tem opções para dividir com a família ou os amigos?",
        answer:
          "Tem. Pizza, sushi para dividir, feijoada, lasanha e yakisoba rendem bem para várias pessoas. Um bom jeito de evitar briga é deixar o botão decidir e cada um escolher só o acompanhamento."
      },
      {
        question: "As ideias levam em conta a comida brasileira?",
        answer:
          "Sim, a lista é pensada para o cotidiano no Brasil, com pratos como feijoada, moqueca, cuscuz, pão de queijo e brigadeiro, além de comidas de outros países para quando bater a vontade de variar."
      }
    ]
  },
  {
    path: "/pt/pergunta-do-dia-engracada",
    enPath: "/funny-question-of-the-day",
    englishLabel: "Funny Question of the Day",
    metaTitle: "Pergunta do Dia Engraçada: {n} Perguntas para o Grupo",
    description:
      "Pergunta do dia engraçada para grupo do WhatsApp, turma, trabalho e amigos: {n} perguntas leves e divertidas para sortear e puxar assunto. Grátis, sem cadastro.",
    title: "Pergunta do dia engraçada",
    lead: "Sorteie uma pergunta do dia engraçada para acordar o grupo do WhatsApp, animar a turma ou começar a reunião com uma risada. Todas são leves, sem polêmica e funcionam para amigos, colegas e família.",
    buttonLabel: "Sortear pergunta",
    sibling: { label: "Pergunta do dia engraçada", detail: "Para grupos e amigos", emoji: "😂" },
    groups: [
      {
        id: "dia-a-dia",
        label: "Dia a dia",
        topics: [
          "Qual foi o maior mico que você já pagou em público?",
          "Que mentira inocente você conta toda semana?",
          "Qual é o seu talento mais inútil?",
          "Se sua vida fosse um programa de TV, qual seria o nome?",
          "Qual é a coisa mais estranha que você já comeu?",
          "Qual foi a última coisa que você pesquisou no Google de que se envergonha?",
          "Em que situação você já fingiu que entendeu a piada?",
          "Que frase de mãe você jura que nunca ia repetir e já repetiu?",
          "Qual foi o pior corte de cabelo da sua vida?",
          "Qual é a sua desculpa favorita para não sair de casa?",
          "Qual foi o presente mais esquisito que você já ganhou?",
          "Você é do time que atrasa 10 minutos ou do que chega cedo demais?"
        ]
      },
      {
        id: "whatsapp",
        label: "Grupo do WhatsApp",
        topics: [
          "Qual é o seu sticker de WhatsApp mais usado e o que ele diz sobre você?",
          "Quem do grupo manda áudio de 5 minutos e como você reage?",
          "Qual foi a vez que você mandou mensagem para a pessoa errada?",
          "Qual é a sua mensagem de bom dia ideal: figurinha com flor ou áudio cantando?",
          "Quantas mensagens não lidas você tem agora? Fale a verdade.",
          "Qual é o seu emoji que ninguém entende?",
          "Se o grupo fosse um filme, qual seria o gênero?",
          "Qual foi o assunto mais aleatório que já rolou aqui?",
          "Que nome você daria para este grupo se pudesse trocar hoje?",
          "Qual celebridade seria a melhor administradora deste grupo?",
          "Você é de ver a mensagem e responder depois ou de esquecer de vez?"
        ]
      },
      {
        id: "trabalho",
        label: "Trabalho e reunião",
        topics: [
          "Qual é a sua frase de reunião que significa “não sei o que dizer”?",
          "Se o café do escritório fosse uma pessoa, como ele seria?",
          "Qual foi o e-mail mais constrangedor que você mandou sem querer?",
          "Quantas abas do navegador você tem abertas agora?",
          "Qual é a sua desculpa mais criativa para uma reunião que podia ser um e-mail?",
          "Que profissão alternativa você escolheria se pudesse largar tudo?",
          "Qual é o melhor sentimento: sexta às 17h ou férias começando?",
          "Que ruído do escritório mais te tira do sério?",
          "Qual colega seria o melhor ator de novela e por quê?",
          "Se pudesse trocar de cargo com alguém por um dia, quem escolheria?"
        ]
      },
      {
        id: "escola",
        label: "Escola e turma",
        topics: [
          "Qual desculpa para não ter feito a lição você já usou?",
          "Qual matéria você jura que nunca usou na vida?",
          "Qual era o seu lanche da cantina favorito?",
          "Qual professor você imita melhor?",
          "Quem sempre pedia cola e quem era o fornecedor oficial?",
          "Qual é a lembrança mais engraçada de uma excursão da escola?",
          "Qual era a música que tocava em toda festa junina?",
          "Qual foi a prova mais difícil, em que você só rezou?",
          "Qual era o apelido mais criativo da turma?",
          "Se a escola tivesse um novo uniforme, como ele seria?"
        ]
      },
      {
        id: "absurdas",
        label: "Hipóteses absurdas",
        topics: [
          "Se você pudesse transformar em animal qualquer pessoa do grupo por um dia, quem seria e qual animal?",
          "Se você fosse invisível por uma hora, qual seria a sua primeira travessura?",
          "Você prefere enfrentar um pato do tamanho de um cavalo ou cem cavalos do tamanho de um pato?",
          "Se pudesse ter um pet exótico sem trabalho nenhum, qual seria?",
          "Se a sua vida tivesse uma trilha sonora, qual música tocaria quando você entra no ambiente?",
          "Se fosse obrigado a cantar em todos os lugares por um dia, qual música escolheria?",
          "Qual superpoder seria o mais inútil na prática?",
          "Se pudesse inventar um feriado, qual seria o nome e como comemoraria?",
          "Se os cachorros pudessem votar, quem ganharia as eleições?",
          "Se o seu último pensamento da noite aparecesse em letreiro, qual seria?"
        ]
      },
      {
        id: "comida",
        label: "Comida e hábitos",
        topics: [
          "Abacaxi na pizza: sim ou não?",
          "Você come bolacha recheada abrindo, mordendo ou molhando no leite?",
          "Qual é o seu pedido de lanche que você sempre repete?",
          "Qual é a sua comida de madrugada na geladeira?",
          "Você deixa o farelo de pão de queijo sobrar ou faz questão de limpar o prato?",
          "Qual é o seu pior hábito na cozinha?",
          "Que comida você só come escondido para ninguém pedir?",
          "Qual é a sua combinação esquisita de comida que você ama?"
        ]
      }
    ],
    howTo: [
      "Clique em “Sortear pergunta” e leia a pergunta do dia.",
      "Copie e cole no grupo do WhatsApp, no canal do Discord ou diga em voz alta na reunião.",
      "Peça para cada pessoa responder em uma frase e se divertir com as respostas dos outros.",
      "Se a pergunta não combinar com o grupo, sorteie outra ou escolha uma categoria específica."
    ],
    faq: [
      {
        question: "Como usar a pergunta do dia no grupo do WhatsApp?",
        answer:
          "Sorteie uma pergunta, copie e envie no grupo sempre no mesmo horário, como às 9h. Marcar uma pessoa para responder primeiro ajuda a puxar a conversa. Com o tempo, o grupo cria o hábito e o clima fica mais leve."
      },
      {
        question: "Essas perguntas servem para o trabalho e a escola?",
        answer:
          "Sim. Há categorias para trabalho e para escola, com perguntas leves que quebram o gelo no início da reunião ou da aula. Todas evitam política, religião e assuntos pessoais pesados, para não constranger ninguém."
      },
      {
        question: "Como incentivar o pessoal a responder?",
        answer:
          "Comece respondendo você mesmo, com um exemplo engraçado. Assim os outros perdem a vergonha. Também funciona fazer enquete, pedir um áudio curto ou uma figurinha como resposta, para quem tem preguiça de escrever."
      },
      {
        question: "Quantas perguntas posso sortear por dia?",
        answer:
          "Quantas quiser. O ideal para grupos é uma por dia, para não encher o saco de ninguém. Em encontros presenciais ou festas, você pode sortear várias em sequência e transformar em jogo."
      },
      {
        question: "Existe uma pergunta do dia para quem está sem ideia?",
        answer:
          "Com certeza. Se bater o branco, sorteie sem filtro de categoria. Cada clique traz uma pergunta nova, e você pode voltar aqui todo dia para pegar mais uma."
      }
    ]
  },
  {
    path: "/pt/quem-e-mais-provavel",
    enPath: "/most-likely-to",
    englishLabel: "Most Likely To",
    metaTitle: "Quem É Mais Provável: {n} Perguntas para o Jogo (2026)",
    description:
      "Jogo quem é mais provável de: {n} perguntas engraçadas para amigos, casal, trabalho e escola. Sorteie uma e aponte todo mundo ao mesmo tempo. Grátis e sem baixar nada.",
    title: "Quem é mais provável",
    lead: "Sorteie uma pergunta de “quem é mais provável de…”, conte até três e aponte o dedo ao mesmo tempo. É um jogo para rodas de amigos, festas, viagens e grupos de trabalho, sem nada para baixar.",
    buttonLabel: "Sortear pergunta",
    sibling: { label: "Quem é mais provável", detail: "Jogo para a turma", emoji: "👉" },
    groups: [
      {
        id: "engracadas",
        label: "Engraçadas",
        topics: [
          "Quem é mais provável de rir no meio de um velório?",
          "Quem é mais provável de tropeçar na própria perna em público?",
          "Quem é mais provável de ficar famoso por um vídeo ridículo na internet?",
          "Quem é mais provável de dormir no cinema?",
          "Quem é mais provável de se perder dentro de um shopping?",
          "Quem é mais provável de comprar algo inútil só porque estava em promoção?",
          "Quem é mais provável de cantar alto no ônibus com fone no ouvido?",
          "Quem é mais provável de falar com o cachorro como se fosse uma pessoa?",
          "Quem é mais provável de chorar em comercial de TV?",
          "Quem é mais provável de esquecer onde deixou o celular enquanto fala nele?",
          "Quem é mais provável de brigar com a máquina de autoatendimento?",
          "Quem é mais provável de ser pego dançando sozinho em casa?"
        ]
      },
      {
        id: "amigos",
        label: "Entre amigos",
        topics: [
          "Quem é mais provável de chegar atrasado ao próprio aniversário?",
          "Quem é mais provável de organizar uma viagem e esquecer a data?",
          "Quem é mais provável de mandar áudio de cinco minutos?",
          "Quem é mais provável de virar amigo do garçom em uma noite?",
          "Quem é mais provável de segurar o cabelo de um amigo em um momento difícil?",
          "Quem é mais provável de guardar um segredo até o túmulo?",
          "Quem é mais provável de ser a primeira pessoa a ter filhos?",
          "Quem é mais provável de mudar de cidade por impulso?",
          "Quem é mais provável de pedir carona e ainda reclamar do trânsito?",
          "Quem é mais provável de responder “vou ver” e nunca aparecer?",
          "Quem é mais provável de ficar rico?",
          "Quem é mais provável de chorar na formatura dos outros?"
        ]
      },
      {
        id: "casal",
        label: "Casal e relacionamentos",
        topics: [
          "Quem é mais provável de esquecer o aniversário de namoro?",
          "Quem é mais provável de pedir desculpas primeiro depois de uma briga?",
          "Quem é mais provável de falar “eu te amo” primeiro?",
          "Quem é mais provável de roubar a coberta?",
          "Quem é mais provável de planejar uma viagem surpresa?",
          "Quem é mais provável de fazer o jantar quando o outro está cansado?",
          "Quem é mais provável de postar uma foto do casal sem avisar?",
          "Quem é mais provável de chorar assistindo a um filme romântico?",
          "Quem é mais provável de gastar uma fortuna em um presente?",
          "Quem é mais provável de demorar duas horas para ficar pronto?",
          "Quem é mais provável de roncar mais alto?",
          "Quem é mais provável de pedir pizza quando era para ter feito comida em casa?"
        ]
      },
      {
        id: "trabalho",
        label: "Trabalho e escola",
        topics: [
          "Quem é mais provável de chegar cedo na reunião e ficar esperando?",
          "Quem é mais provável de virar chefe antes dos 30?",
          "Quem é mais provável de dizer “era só para ontem” sem ironia?",
          "Quem é mais provável de pedir café a cada meia hora?",
          "Quem é mais provável de esquecer de ligar a câmera e o microfone na call?",
          "Quem é mais provável de deixar a lição para a última hora?",
          "Quem é mais provável de ganhar o prêmio de funcionário do mês?",
          "Quem é mais provável de responder e-mail às 23h?",
          "Quem é mais provável de levar o bolo de aniversário para a equipe?",
          "Quem é mais provável de virar professor ou professora?",
          "Quem é mais provável de trabalhar de pijama quando está em home office?",
          "Quem é mais provável de organizar o amigo secreto da turma?"
        ]
      },
      {
        id: "ousadas",
        label: "Ousadas (sem passar do limite)",
        topics: [
          "Quem é mais provável de pular de paraquedas?",
          "Quem é mais provável de cantar no karaokê sem vergonha nenhuma?",
          "Quem é mais provável de entrar em uma loja e provar uma fantasia de verdade?",
          "Quem é mais provável de viajar sozinho para outro país?",
          "Quem é mais provável de ir a um show de rock e voltar sem voz?",
          "Quem é mais provável de comer a pimenta mais forte do prato?",
          "Quem é mais provável de aceitar um desafio de dança na rua?",
          "Quem é mais provável de largar tudo para morar na praia?",
          "Quem é mais provável de falar com um famoso se o encontrasse no aeroporto?",
          "Quem é mais provável de fazer um discurso improvisado em um casamento?",
          "Quem é mais provável de entrar em um reality show?",
          "Quem é mais provável de pedir o telefone do garçom?"
        ]
      }
    ],
    howTo: [
      "Reúna a turma e clique em “Sortear pergunta” para ler a primeira pergunta.",
      "Contem até três e todo mundo aponta ao mesmo tempo para a pessoa que acha mais provável.",
      "Quem receber mais votos ganha um ponto (ou uma prenda leve) e a roda segue para a próxima.",
      "Para jogar à distância, use uma chamada de vídeo e conte “1, 2, 3, já!” antes de apontar."
    ],
    faq: [
      {
        question: "Como jogar quem é mais provável?",
        answer:
          "Alguém lê a pergunta, todos contam até três e apontam ao mesmo tempo para quem acham que é mais provável. Quem receber mais dedos explica a história por trás do voto ou paga uma prenda leve. Jogue até todo mundo se divertir."
      },
      {
        question: "Quantas pessoas precisam para jogar?",
        answer:
          "O ideal é de 3 a 12 pessoas. Em dupla também funciona, mas as perguntas do jogo “quem é mais provável” ficam melhores com um grupo maior. Para grupos grandes, divida em dois times."
      },
      {
        question: "Dá para jogar por videochamada ou no WhatsApp?",
        answer:
          "Dá. Na chamada de vídeo, conte até três e aponte para a câmera. No WhatsApp, cada um responde com o nome da pessoa escolhida ao mesmo tempo, depois que alguém manda um “já!”."
      },
      {
        question: "As perguntas são adequadas para todas as idades?",
        answer:
          "Sim, todas são limpas e feitas para brincar sem constranger. A categoria ousadas fala de coragem e aventura, nada impróprio. Se o grupo tiver pessoas mais tímidas, prefira as engraçadas e as de amigos."
      },
      {
        question: "Como evitar que alguém se sinta mal com os votos?",
        answer:
          "Combine antes que é brincadeira e deixe quem foi apontado contar a história por trás do voto. Pule a pergunta se ficar pesada. O objetivo é rir junto, nunca expor ninguém."
      }
    ]
  },
  {
    path: "/pt/temas-para-discurso-de-5-minutos",
    enPath: "/5-minute-speech-topics",
    englishLabel: "5-Minute Speech Topics",
    metaTitle: "{n} Temas para Discurso de 5 Minutos e Seminário (2026)",
    description:
      "Temas para discurso de 5 minutos, seminário e apresentação oral: {n} ideias com sugestão de ângulo, de persuasivo a humor. Sorteie um e comece a preparar sua fala.",
    title: "Temas para discurso de 5 minutos",
    lead: "Escolha ou sorteie um tema para discurso de 5 minutos, seminário ou apresentação oral, já com um ângulo sugerido para começar. Serve para escola, faculdade, trabalho e clubes de oratória.",
    buttonLabel: "Sortear tema",
    sibling: { label: "Temas para discurso de 5 minutos", detail: "Com ângulo sugerido", emoji: "🗣️" },
    groups: [
      {
        id: "persuasivo",
        label: "Persuasivo",
        topics: [
          "Celulares na sala de aula: ângulo — defender o uso em atividades dirigidas, com regras claras",
          "O voto aos 16 anos: ângulo — argumentar que o jovem já tem maturidade para participar",
          "A importância da leitura: ângulo — mostrar como um livro por mês muda a escrita e o foco",
          "Aula de educação financeira desde cedo: ângulo — o que faltou na sua escola",
          "Adote em vez de comprar: ângulo — convencer o público a adotar um animal de abrigo",
          "Menos plástico no dia a dia: ângulo — três trocas simples que qualquer um faz",
          "Esporte na escola é prioridade: ângulo — saúde, disciplina e convivência",
          "Voluntariado muda quem ajuda: ângulo — contar um caso real de ONG local",
          "Menos tela, mais rua: ângulo — resgatar brincadeiras que ficaram para trás",
          "Dormir bem é produtividade: ângulo — por que dormir é parte do estudo e do trabalho"
        ]
      },
      {
        id: "informativo",
        label: "Informativo",
        topics: [
          "Como funciona o sistema solar: ângulo — comparar planetas com objetos do dia a dia",
          "A história do futebol no Brasil: ângulo — do jogo de elite à paixão nacional",
          "Como a internet chegou até aqui: ângulo — da conexão discada ao 5G",
          "A origem do samba: ângulo — raízes, escolas e a cultura de rua",
          "O ciclo da água: ângulo — explicar com a cena de uma chuva de verão",
          "Inteligência artificial para iniciantes: ângulo — o que faz e o que não faz",
          "Como as abelhas fazem mel: ângulo — o trabalho em equipe da colmeia",
          "Os biomas brasileiros: ângulo — escolher um bioma e mostrar por que ele importa",
          "Como funciona o dinheiro digital e o Pix: ângulo — o que mudou na vida do brasileiro",
          "Da semente ao café: ângulo — a jornada do grão até a sua xícara"
        ]
      },
      {
        id: "pessoal",
        label: "Pessoal e inspirador",
        topics: [
          "Uma lição que aprendi errando: ângulo — contar o erro, o que mudou e o que ficou",
          "A pessoa que mais me inspirou: ângulo — três atitudes dela que adoto",
          "O dia em que perdi o medo: ângulo — uma pequena coragem que virou hábito",
          "Minha cidade, meu orgulho: ângulo — um lugar, um cheiro e uma história",
          "O que meus avós me ensinaram: ângulo — receitas, ditados e valores",
          "Um objeto que guardo com carinho: ângulo — a memória que ele carrega",
          "Meu primeiro emprego: ângulo — o que aprendi além do salário",
          "Uma viagem que mudou meu olhar: ângulo — o contraste entre o esperado e o real",
          "Como superei uma fase difícil: ângulo — passos práticos e quem ajudou",
          "Um sonho que ainda quero realizar: ângulo — o primeiro passo que já dei"
        ]
      },
      {
        id: "humor",
        label: "Humor",
        topics: [
          "A arte de ficar na fila do banco: ângulo — manual de sobrevivência com humor",
          "Como dizer “estou chegando” e ainda estar no banho: ângulo — estudo científico bem-humorado",
          "O drama do grupo da família no WhatsApp: ângulo — tipos de tios e tias",
          "Por que todo mundo começa a dieta na segunda: ângulo — as desculpas mais criativas",
          "Os desafios de montar um móvel sem manual: ângulo — história de uma briga com a chave de fenda",
          "O que seu cachorro pensa de você: ângulo — a voz do cachorro como narrador",
          "Como sobreviver ao trânsito de segunda-feira: ângulo — guia dos motoristas",
          "A vida secreta do controle remoto: ângulo — onde ele se esconde e por quê",
          "Como perder o ônibus de maneiras criativas: ângulo — as 5 desculpas mais usadas",
          "Meu relacionamento complicado com o despertador: ângulo — diário de uma briga matinal"
        ]
      },
      {
        id: "escola",
        label: "Escola e universidade",
        topics: [
          "Como estudar para o ENEM sem enlouquecer: ângulo — cronograma de revisão e descanso",
          "Para que serve a escola? ângulo — o que ela ensina além das matérias",
          "A importância da educação ambiental: ângulo — um projeto que sua escola pode fazer",
          "Bullying e empatia: ângulo — o que cada pessoa pode fazer para mudar o ambiente",
          "A profissão dos meus sonhos: ângulo — um dia na vida e o caminho para chegar lá",
          "Vestibular ainda faz sentido? ângulo — prós e contras de cada forma de ingresso",
          "Tecnologia na educação: ângulo — ferramentas que ajudam e as que atrapalham",
          "Mulheres na ciência: ângulo — contar a história de uma cientista brasileira",
          "Fake news e pensamento crítico: ângulo — como checar uma notícia em três passos",
          "Grêmio estudantil: ângulo — por que participar da vida da escola importa"
        ]
      }
    ],
    howTo: [
      "Sorteie um tema ou escolha por categoria: persuasivo, informativo, pessoal, humor ou escola.",
      "Leia o ângulo sugerido e adapte para sua realidade, com exemplos que você conhece.",
      "Monte a estrutura: abertura de 30 segundos, três pontos de cerca de um minuto cada e fechamento forte.",
      "Treine em voz alta com cronômetro até chegar perto de 5 minutos, sem correr."
    ],
    faq: [
      {
        question: "Quantas palavras tem um discurso de 5 minutos?",
        answer:
          "Em média, de 600 a 750 palavras, considerando um ritmo calmo com pausas. Se você usa slides, escreva menos, porque o público também precisa de tempo para ler. O melhor teste é cronometrar a fala em voz alta."
      },
      {
        question: "Como escolher um bom tema para seminário ou apresentação oral?",
        answer:
          "Escolha um assunto que você consiga explicar com exemplos próprios e que interesse à turma. Os temas aqui trazem um ângulo pronto, que ajuda a não ficar genérico. Se o professor definir o assunto, use o ângulo só como inspiração."
      },
      {
        question: "Como começar um discurso sem ficar nervoso?",
        answer:
          "Comece com uma pergunta, uma história curta ou um dado surpreendente, em vez de “bom dia, meu tema é…”. Respire fundo antes de falar e decore bem só a primeira frase. Depois que você engata, o corpo se acalma."
      },
      {
        question: "Qual a estrutura ideal para 5 minutos?",
        answer:
          "Uma abertura que prenda a atenção, de três pontos principais com um exemplo cada, e um fechamento que retome a ideia central. Evite colocar mais de três pontos, porque 5 minutos passam depressa."
      },
      {
        question: "Posso usar os temas para trabalhos do ENEM e vestibular?",
        answer:
          "Os temas funcionam como treino de argumentação oral e também como ponto de partida para redação. Para o ENEM, procure transformar o ângulo em uma tese com dois argumentos e uma proposta de intervenção."
      }
    ]
  },
  {
    path: "/pt/gerador-de-personagens-aleatorios",
    enPath: "/random-character-generator",
    englishLabel: "Random Character Generator",
    metaTitle: "Gerador de Personagens Aleatórios: {n} Ideias para RPG",
    description:
      "Gerador de personagens aleatórios para RPG, histórias e fanfics: {n} personagens prontos com profissão, personalidade, segredo e defeito. Fantasia, ficção científica e mais.",
    title: "Gerador de personagens aleatórios",
    lead: "Sorteie um personagem completo em uma linha, com nome, ocupação, jeito de ser e um segredo ou defeito para dar vida à cena. Serve para mestres de RPG, escritores, roteiristas e quem está sem ideias para uma história.",
    buttonLabel: "Gerar personagem",
    sibling: { label: "Personagens aleatórios", detail: "Para RPG e histórias", emoji: "🧙" },
    groups: [
      {
        id: "fantasia",
        label: "Fantasia",
        topics: [
          "Thalia Vento-Claro, arqueira élfica, orgulhosa e leal; segredo: nunca acertou um tiro à noite",
          "Brom Pedrafria, anão ferreiro, mal-humorado e generoso; defeito: não perdoa quem rouba a forja",
          "Lysandra, maga de aldeia, curiosa e distraída; segredo: o grimório é falsificado",
          "Orik Sombrio, ladino halfling, charmoso e mentiroso; quer pagar uma dívida com o rei dos ladrões",
          "Irmã Mirela, clériga viajante, serena e teimosa; carrega uma relíquia que ela não sabe usar",
          "Gorak, meio-orc cozinheiro, tímido e forte; defeito: chora quando perde uma receita",
          "Nimue das Marés, bardo de porto, sedutora e ágil; sabe uma canção que provoca tempestade",
          "Edmund de Ferrugem, cavaleiro idoso, honrado e cansado; segredo: tem medo de cavalos",
          "Kyra, caçadora de monstros, fria e prática; só aceita contratos que envolvam dragões",
          "Fenn, druida mirim, falante e gentil; conversa com corvos que lhe contam fofocas",
          "Zeraphine, feiticeira exilada, elegante e vingativa; deseja recuperar o nome da família",
          "Tobias Ninho-de-Pardal, mensageiro, veloz e medroso; entregou uma carta que nunca devia ter lido"
        ]
      },
      {
        id: "ficcao-cientifica",
        label: "Ficção científica",
        topics: [
          "Capitã Aiko Reyes, piloto de carga, sarcástica e leal; segredo: a nave tem uma IA que ela escondeu da empresa",
          "Dr. Soren Vale, xenobiólogo, curioso e imprudente; defeito: toca em tudo o que não conhece",
          "Nox-7, androide mecânico, calmo e literal; quer aprender a contar piadas",
          "Mara Quinn, hacker de estação orbital, rápida e paranoica; dormiu pouco nos últimos seis meses",
          "Tenente Bruno Aragão, fuzileiro espacial, bondoso e desastrado; carrega uma foto de um planeta que não existe mais",
          "Yuna K-3, médica de colônia, serena e exausta; escondeu a origem de uma doença",
          "Lex Okoro, mercenário de asteroides, bem-humorado e interesseiro; é leal a quem paga melhor",
          "Pip, engenheira mirim, genial e teimosa; construiu um robô que fala com as paredes",
          "Comandante Elara Voss, líder de comboio, firme e reservada; seu irmão sumiu em um salto espacial",
          "Kaz, contrabandista de cristais, esperto e jogador; deve favores a três facções"
        ]
      },
      {
        id: "moderno",
        label: "Moderno e Brasil",
        topics: [
          "Dona Neide, 63 anos, dona de uma banca de jornal em São Paulo, fofoqueira e carinhosa; sabe de tudo sobre o bairro",
          "Rafael, 19, entregador de moto, esforçado e brincalhão; sonha em abrir uma lanchonete",
          "Luana, 28, professora de história, curiosa e impaciente; guarda um diário de viagem de 12 países",
          "Seu Zé do Pastel, 54, feirante, simpático e teimoso; nunca revelou a receita da massa",
          "Camila, 22, estudante de medicina, perfeccionista e ansiosa; esconde que adora desenhar mangá",
          "Tio Beto, 47, motorista de ônibus, calmo e filosófico; conhece todas as histórias da linha 405",
          "Marina, 31, jornalista freelancer, cética e criativa; investiga uma fraude que ninguém quer ver",
          "Gabriel, 35, personal trainer, bonachão e desorganizado; vive perdendo as chaves do carro",
          "Valéria, 40, gerente de loja, autoritária e generosa; paga o almoço da equipe todo mês",
          "Júlio, 16, gamer de Fortaleza, tímido e esperto; sonha em jogar profissionalmente",
          "Dona Odete, 71, cozinheira de pensão, durona e carinhosa; guarda uma carta de amor de 1972",
          "Thiago, 27, DJ de festa de rua, extrovertido e distraído; esquece sempre o pen drive"
        ]
      },
      {
        id: "misterio",
        label: "Terror e mistério",
        topics: [
          "Detetive Helena Braga, ex-policial, observadora e solitária; segue o caso de um desaparecimento antigo",
          "Padre Anselmo, 58, pároco de cidade pequena, sereno e angustiado; esconde uma confissão que o assombra",
          "Otávio Mendes, caseiro de uma mansão, calado e atento; ouve passos no andar de cima toda noite",
          "Clara Dourado, médium de fachada, esperta e cética; um dia, um espírito respondeu de verdade",
          "Inspetor Lima, 49, esgotado e bem-humorado; só trabalha à noite e dorme de dia",
          "Mirtes, bibliotecária da cidade, gentil e misteriosa; guarda um livro trancado que ninguém pode abrir",
          "Davi, 17, youtuber de lugares assombrados, corajoso e imprudente; filma o que não devia",
          "Professora Elisa, linguista, metódica e reservada; decifra mensagens em um idioma morto",
          "Zeca Faroeste, guia de trilhas no sertão, curioso e supersticioso; viu uma luz que se move sozinha",
          "Irene, 36, perita criminal, fria e perfeccionista; descobre que a prova principal foi adulterada"
        ]
      },
      {
        id: "aventura",
        label: "Aventura e histórico",
        topics: [
          "Capitão Bartolomeu, pirata aposentado, exagerado e saudosista; só conta histórias que nunca aconteceram",
          "Ana Luíza, exploradora do século XIX, determinada e curiosa; procura uma cidade perdida na Amazônia",
          "Dom Rodrigo, nobre falido, elegante e jogador; vive de aparências e de favores",
          "Chico Lampião, cangaceiro arrependido, valente e leal; quer deixar o passado para trás",
          "Madalena, parteira de vilarejo, sábia e discreta; conhece todos os segredos das famílias",
          "Tibério, gladiador liberto, forte e melancólico; ensina jovens a lutar sem violência",
          "Isabela, espiã da corte, sedutora e fria; guarda um mapa de túneis secretos",
          "Kenzo, ronin viajante, justo e solitário; sempre cumpre uma promessa feita a um desconhecido",
          "Frei Bento, monge copista, sábio e distraído; copiou uma página que não deveria existir",
          "Rosa dos Ventos, aviadora dos anos 1930, ousada e solitária; vive tentando bater um recorde impossível"
        ]
      },
      {
        id: "dia-a-dia",
        label: "Escola e vida comum",
        topics: [
          "Bia, 15, representante de turma, organizada e mandona; esconde que tem medo de falar em público",
          "Pedro, 17, o palhaço da turma, engraçado e inseguro; usa humor para disfarçar as notas ruins",
          "Professor Cláudio, 45, de matemática, rígido e bondoso; escreve poemas escondido",
          "Letícia, 16, nova na escola, observadora e tímida; vem de uma cidade do interior",
          "Dona Marta, inspetora, durona e protetora; conhece o nome de todos os alunos",
          "Matheus, 18, atleta de vôlei, disciplinado e competitivo; sofre de nervosismo antes de jogar",
          "Sofia, 14, líder do clube de leitura, sonhadora e teimosa; escreve uma fanfic sob pseudônimo",
          "Seu Raimundo, porteiro, atento e brincalhão; sabe quem chega atrasado todo dia",
          "Isadora, 19, caloura de faculdade, animada e perdida; tenta decidir entre dois cursos",
          "Henrique, 21, estagiário, esforçado e desastrado; derrubou café no computador do chefe no primeiro dia"
        ]
      }
    ],
    howTo: [
      "Escolha o gênero da sua história (fantasia, ficção científica, moderno, mistério, aventura ou escola) e clique em “Gerar personagem”.",
      "Leia a ideia como uma semente: nome, ocupação, personalidade e um segredo ou defeito.",
      "Mude o que quiser, como idade, gênero e origem, para encaixar na sua mesa de RPG ou no seu enredo.",
      "Sorteie vários personagens e combine-os: o segredo de um pode ser o objetivo de outro."
    ],
    faq: [
      {
        question: "O que o gerador de personagens aleatórios cria?",
        answer:
          "Cada resultado traz um personagem em uma linha, com nome, ocupação, traços de personalidade e um segredo, defeito ou desejo. É o suficiente para começar uma cena, preencher uma ficha de RPG ou desbloquear a escrita."
      },
      {
        question: "Posso usar os personagens em RPG de mesa e em D&D?",
        answer:
          "Sim, são ideias livres. Mestres usam para criar NPCs na hora, e jogadores aproveitam como ponto de partida para a história do personagem. Basta definir classe, raça e atributos conforme o seu sistema."
      },
      {
        question: "Como transformar a ideia em um personagem de verdade?",
        answer:
          "Pegue o segredo ou o defeito e pergunte “por quê?”. Depois defina o que o personagem quer, o que o impede de conseguir e o que ele faria para chegar lá. Esse conflito dá vida e rumo à história."
      },
      {
        question: "Existem personagens brasileiros e do dia a dia?",
        answer:
          "Existem. A categoria moderno e Brasil traz feirantes, entregadores, professores e motoristas de ônibus, com referências locais. Dá para usar em histórias contemporâneas, contos, roteiros e até em RPG ambientado no Brasil."
      },
      {
        question: "Posso usar os personagens em livros, fanfics e roteiros?",
        answer:
          "Pode. As ideias são livres para inspirar. Mude nomes e detalhes para deixar o personagem seu e evite copiar de personagens já famosos. Quando travar, sorteie outro e misture traços de dois ou três."
      }
    ]
  }
];
