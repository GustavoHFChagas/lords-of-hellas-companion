import type { FaqEntry, TeachingChapter } from '../../models/entities';

export const MULTI_FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    id: 'faq-kok-first',
    category: 'victory',
    question: 'King of Kings vale apenas para o primeiro Monumento completo?',
    answer:
      'Sim! Conta apenas para o Monumento que foi completado PRIMEIRO. A Monument Activation Card permanece sempre com o jogador que construiu o nível 5. Após a contagem regressiva de 3 turnos, o primeiro jogador a controlar aquela Região vence imediatamente.',
    sourceRef: 'Multi-FAQ v1.0 — Victory Conditions',
  },
  {
    id: 'faq-kok-build-monument',
    category: 'victory',
    question: 'Se eu usar Build Monument (sem Used Action Token), ainda removo token da Monument Activation Card?',
    answer: 'Sim! O dono da Monument Activation Card sempre remove 1 token ao fim do seu turno, mesmo ao executar Build Monument.',
    sourceRef: 'Multi-FAQ v1.0 — Victory Conditions',
  },
  {
    id: 'faq-control-neutral',
    category: 'general',
    question: 'Como funciona o controle de uma Região Neutra vs Região de outro jogador?',
    answer:
      'Região Neutra exige Hoplites >= Population Strength (Heróis NÃO contam como população e Army Strength só vale em Batalha) ou Ação Especial Usurp. Após controlada por alguém, a Population Strength é ignorada: basta 1 Hoplite para tomar uma Região inimiga sem defensores.',
    sourceRef: 'Multi-FAQ v1.0 — Map & Regions',
  },
  {
    id: 'faq-setup-monster',
    category: 'general',
    question: 'No Setup posso começar com meu Herói e 2 Hoplites em uma Região com Monstro ou Quest?',
    answer: 'Sim, qualquer Região pode ser escolhida no Setup, inclusive com Monstro ou Quest.',
    sourceRef: 'Multi-FAQ v1.0 — Starting the Game',
  },
  {
    id: 'faq-fortify-limit',
    category: 'actions',
    question: 'Quantos Hoplites podem ficar Fortificados em cada Cidade?',
    answer: 'Apenas 1 Hoplite por Cidade (e 1 em Sparta). Não é possível mover e fortificar na mesma Regular Action de Hoplite Movement — use March ou Prayer to Hermes + Hoplite Movement.',
    sourceRef: 'Multi-FAQ v1.0 — Regular Actions',
  },
  {
    id: 'faq-athena-fortify',
    category: 'monuments',
    question: 'Um Hoplite recrutado pela Oração de Athena pode já entrar Fortificado?',
    answer: 'Sim! Prayer to Athena segue as regras normais de Recrutamento, podendo entrar Fortificado em uma Cidade controlada por você.',
    sourceRef: 'Multi-FAQ v1.0 — Regular Actions',
  },
  {
    id: 'faq-empty-special',
    category: 'actions',
    question: 'Posso executar uma Special Action "vazia" (ex.: Usurp sem Glory Token ou Build Temple sem Shrine)?',
    answer: 'Não. Toda Special Action exige cumprir seus pré-requisitos mínimos para poder ser escolhida.',
    sourceRef: 'Multi-FAQ v1.0 — Special Actions',
  },
  {
    id: 'faq-helena-recruit',
    category: 'heroes',
    question: 'Hoplites inimigos podem ser Recrutados na Região onde Helena está?',
    answer:
      'Sim, desde que não haja bloqueio normal de recrutamento. A habilidade da Helena bloqueia apenas MOVIMENTO (Hoplite Movement, March ou Hermes), não Recrutamento.',
    sourceRef: 'Multi-FAQ v1.0 — Special Actions',
  },
  {
    id: 'faq-prepare-enemy',
    category: 'actions',
    question: 'Posso usar Prepare para recrutar Hoplites em uma Região com Hoplites inimigos e iniciar Batalha?',
    answer: 'Não é permitido recrutar em Regiões com presença de Hoplites inimigos. Se a Região for controlada pelo inimigo mas estiver vazia de Hoplites, você pode recrutar via Prepare.',
    sourceRef: 'Multi-FAQ v1.0 — Special Actions',
  },
  {
    id: 'faq-battle-order',
    category: 'combat',
    question: 'Quem joga a primeira Combat Card na Batalha e qual o limite de Casualty Symbols?',
    answer:
      'O Defensor joga primeiro, alternando com o Atacante até ambos passarem em sequência. O total de Casualty Symbols das cartas jogadas por um jogador NUNCA pode exceder o número de Hoplites que ele possui naquela Batalha.',
    sourceRef: 'Rulebook & Multi-FAQ v1.0 — Battle',
  },
  {
    id: 'faq-leonidas-errata',
    category: 'heroes',
    question: 'Errata de Leonidas: +1 por carta ou +1 por CADA Casualty Symbol?',
    answer:
      'Versão final revisada (impressa no punchboard retail): suas Combat Cards ganham +1 Strength para CADA Casualty Symbol impresso nelas (ex.: Charge com 2 caveiras ganha +2 de Força = 6 total!).',
    sourceRef: 'Leonidas Retail Punchboard Errata',
  },
  {
    id: 'faq-hunt-reshuffle',
    category: 'hunt',
    question: 'Quando o baralho de Monster Attack Cards é reembaralhado?',
    answer: 'Sempre que acabar durante uma Hunt (ou conforme instrução do manual), reembaralhe o descarte imediatamente para continuar a compra das 2 cartas de ataque do Monstro.',
    sourceRef: 'Multi-FAQ v1.0 — Hunt',
  },
  {
    id: 'faq-phalanx',
    category: 'combat',
    question: 'A carta Phalanx (Falange) conta Hoplites de ambos os lados na Batalha?',
    answer:
      'No texto oficial da 1ª tiragem conta todos os Hoplites na Batalha (errata/UP 3.2 ajusta para contar apenas seus próprios Hoplites — confira a convenção da sua mesa!).',
    sourceRef: 'Multi-FAQ v1.0 & UP 3.2',
  },
  {
    id: 'faq-monument-priests-cap',
    category: 'monuments',
    question: 'Quantos Priests podem estar rezando em um mesmo Monumento?',
    answer:
      'No máximo 2 Priests por Monumento simultaneamente. Quando alguém usa Build Monument, todos os Priests nos Monumentos retornam à reserva (e jogadores ganham 1 Priest por Região com Templo controlada até o limite).',
    sourceRef: 'Rulebook — Prayer & Build Monument',
  },
];

export const TEACHING_CHAPTERS: readonly TeachingChapter[] = [
  {
    step: 1,
    title: 'Visão Geral & As 4 Condições de Vitória',
    durationMin: 2,
    summary: 'Lords of Hellas é uma corrida assimétrica onde a partida termina IMEDIATAMENTE quando alguém atingir 1 das 4 vitórias.',
    bulletPoints: [
      'Controlar 2 Lands completas (3 Lands em 2p; Blue Land não conta em 3p oficial).',
      'Controlar 5 Regiões com Templos (inclui The Factory em Atlantis).',
      'Derrotar 3 Monstros em Caçadas (Hunt).',
      'King of Kings: controlar a Região do 1º Monumento completo após contagem de 3 turnos.',
    ],
    tableTip: 'Mostre os 4 cantos do tabuleiro para que todos sintam a tensão simultânea desde o Turno 1.',
  },
  {
    step: 2,
    title: 'Setup Rápido & Draft de Heróis',
    durationMin: 2,
    summary: 'Cada jogador escolhe Herói e posição inicial em ordem anti-horária; o último a escolher joga o 1º turno.',
    bulletPoints: [
      'Compre 7 Eventos iniciais para popular Monstros e Quests no mapa.',
      'Separe 6 Templos (2–3p) ou 8 Templos (4–6p) no Track de Templos.',
      'Posicione Herói + 2 Hoplites iniciais e aplique o Starting Bonus da Cartela de Herói.',
    ],
    tableTip: 'Explique que não é proibido começar em Região com Monstro ou Quest — é risco vs recompensa!',
  },
  {
    step: 3,
    title: 'Regiões, Controle & Fortificação',
    durationMin: 2,
    summary: 'Controle de Região Neutra depende de Population Strength; contra jogadores, basta 1 Hoplite em Região vazia.',
    bulletPoints: [
      'Population Strength só é usada para tomar Regiões Neutras (Heróis não contam).',
      'Região controlada com Cidade/Sparta permite Fortificar 1 Hoplite (+1 DEF ou +2 em Sparta).',
      'Controlar a Região de um Monumento concede o God’s Artifact daquele Deus.',
    ],
    tableTip: 'Use um Control Token na mesa para demonstrar que você mantém o controle mesmo se seus Hoplites saírem.',
  },
  {
    step: 4,
    title: 'Estrutura do Turno: Regular Actions',
    durationMin: 2,
    summary: 'No início do turno, você PODE fazer qualquer quantidade de Regular Actions (1x cada, em qualquer ordem no Oficial).',
    bulletPoints: [
      'Use Artifacts: vire seus Artefatos carregados para aplicar o efeito.',
      'Prayer: envie 1 Priest do pool para um Monumento com vaga (máx. 2) e pegue atributo + poder do nível.',
      'Hero Movement: mova seu Herói até Speed Regiões (ignora Hoplites/Monstros).',
      'Hoplite Movement: mova até Leadership Hoplites (1 passo cada, ou fortifique 1).',
    ],
    tableTip: 'Deixe claro que Regular Actions são opcionais, mas a Special Action seguinte é obrigatória.',
  },
  {
    step: 5,
    title: 'As 7 Special Actions & Used Action Tokens',
    durationMin: 3,
    summary: 'Execute exatamente 1 Special Action disponível e marque com Used Action Token — ela fica travada até um Build Monument.',
    bulletPoints: [
      'Recruit (em todas as suas Cidades/Sparta) e March (move 1 exército inteiro + entra em Batalha).',
      'Build Temple (em Shrine controlado → ganha 1 Priest; slots vermelhos disparam Blessing Draft).',
      'Prepare (recruta Hoplite no Herói, cura Injury ou compra Combat Card) e Usurp (gasta Glory Token p/ tomar Região).',
      'Hunt (caça Monstro na Região do Herói) e Build Monument (reseta TODOS os tokens e Artefatos!).',
    ],
    tableTip: 'A tensão de quando apertar Build Monument é o relógio oculto do jogo!',
  },
  {
    step: 6,
    title: 'Batalhas & Cartas de Combate',
    durationMin: 2,
    summary: 'Batalhas alternam cartas secretas com limite rígido de baixas — sem dados!',
    bulletPoints: [
      'Defensor joga 1ª carta; alterna até ambos passarem consecutivamente.',
      'Soma de Casualty Symbols jogados NUNCA pode ultrapassar seus Hoplites na Batalha.',
      'Força Total = Hoplites + Fortificação + Cartas + Bônus de Herói/Artefato/Bênção.',
      'Ambos perdem Hoplites = seus Casualty Symbols; perdedor perde +1 Hoplite extra e recua.',
    ],
    tableTip: 'Destaque o poder do Leonidas (+1 Força por cada caveira nas cartas) se ele estiver na mesa!',
  },
  {
    step: 7,
    title: 'Caçadas a Monstros (Hunt) & Quests',
    durationMin: 2,
    summary: 'Caçar Monstros usa seu atributo Strength para comprar cartas extras na mão durante a luta.',
    bulletPoints: [
      'Compre cartas = Strength (sem limite de mão durante a Caçada).',
      'Cause Wounds combinando símbolos de armas ou combos (2 Espadas/Maças, 3 Arcos/Tochas).',
      'O jogador à sua esquerda saca 2 Monster Attack Cards e escolhe 1 para o Monstro usar.',
      'Ao matar o Monstro, ganhe a bandeja (1/3 para vitória), o Monster Artifact e o Glory Token da Land!',
    ],
    tableTip: 'Lembre que o Herói morre/volta à base se acumular 3 Injuries (ou reseta conforme o manual).',
  },
  {
    step: 8,
    title: 'Reset do Build Monument & Eventos',
    durationMin: 1,
    summary: 'Quando alguém constrói um Monumento, toda a mesa reseta e o mundo reage.',
    bulletPoints: [
      'Monumento sobe 1 nível (nível 5 dispara a Monument Activation Card de 3 turnos!).',
      'Todos recolhem Used Action Tokens, desviram Artefatos e recebem Priests pelos Templos.',
      'Fase dos Monstros (rolar Monster Die) + comprar próxima Event Card (novo Monstro ou Quest).',
    ],
    tableTip: 'A partir daqui todos estão prontos — use o App como guia turno a turno!',
  },
];
