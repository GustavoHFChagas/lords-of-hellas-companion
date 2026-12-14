import type { MonumentId } from '../../models/entities';
import type { RuleDiffEntry } from '../../models/ruleset';
import type {
  MonsterLevel,
  Up32ActiveGodGuide,
  Up32EventCard,
  Up32QuestCard,
} from '../../models/up32';

/**
 * Classificação oficial de Níveis dos 15 Monstros no Unofficial Patch 3.2 (@STEELHE4RT)
 */
export const UP32_MONSTER_LEVELS: Readonly<Record<string, MonsterLevel>> = {
  chimera: 1,
  cyclops: 1,
  sphinx: 1,
  siren: 1,
  talos: 1,
  minotaur: 2,
  hydra: 2,
  cetus: 2,
  chiron: 2,
  satyr: 2,
  medusa: 3,
  cerberus: 3,
  typhon: 3,
  python: 3,
  arachne: 3,
};

/**
 * 4 Neutral Artifacts removidos no Setup do UP 3.2
 */
export const UP32_REMOVED_ARTIFACTS: readonly string[] = [
  "Feme's Trumpet",
  'Dragon Teeth',
  'Palladium',
  "Orpheus' Lyre",
];

/**
 * 21 Blessings removidos no Setup do UP 3.2 (3 por Deus)
 */
export const UP32_REMOVED_BLESSINGS: Readonly<Record<Exclude<MonumentId, 'atlas'>, readonly string[]>> = {
  athena: ['Always Prepared', 'Local Volunteers', 'Restrictive Maneuver'],
  zeus: ['Armory', 'Local Support', 'Wild Hunt'],
  hermes: ['Exhausted Fight', "Hero's Apprentice", 'Murderous March'],
  poseidon: ['Coalition Leader', 'Rousing Speech', 'Warrior Priests'],
  hades: ['Language of the Dead', 'Lord of Monsters', 'Plague'],
  hephaestus: ["Hephaestus' Award", "Hephaestus' Grant", 'Power Control'],
  apollo: ["Apollo's Grace", 'Favor of Apollo', 'Temple Volunteers'],
};

/**
 * 25 Cartas do UP 3.2 Events Deck (1 por Região, exceto Troy) — Auditadas do LoH_UP_3.2.docx
 * PLACE I -> ACTIVATE II, III | PLACE II -> ACTIVATE I, III | PLACE III -> ACTIVATE I, II
 */
export const UP32_EVENTS_DECK_CATALOG: readonly Up32EventCard[] = [
  // Base (19 regiões)
  { id: 'ev-epirus', regionId: 'epirus', regionName: 'Epirus', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-macedonia', regionId: 'macedonia', regionName: 'Macedonia', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-chalkidiki', regionId: 'chalkidiki', regionName: 'Chalkidiki', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-thessaly', regionId: 'thessaly', regionName: 'Thessaly', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-acarnania', regionId: 'acarnania', regionName: 'Acarnania', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-aetolia', regionId: 'aetolia', regionName: 'Aetolia', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-locris', regionId: 'locris', regionName: 'Locris', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-phocis', regionId: 'phocis', regionName: 'Phocis', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-euboea', regionId: 'euboea', regionName: 'Euboea', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-boeotia', regionId: 'boeotia', regionName: 'Boeotia', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-corinthia', regionId: 'corinthia', regionName: 'Corinthia', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-attica', regionId: 'attica', regionName: 'Attica', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-achaea', regionId: 'achaea', regionName: 'Achaea', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-elis', regionId: 'elis', regionName: 'Elis', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-arcadia', regionId: 'arcadia', regionName: 'Arcadia', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-messenia', regionId: 'messenia', regionName: 'Messenia', module: 'base', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-argolis', regionId: 'argolis', regionName: 'Argolis', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-laconia', regionId: 'laconia', regionName: 'Laconia', module: 'base', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-crete', regionId: 'crete', regionName: 'Crete', module: 'base', placeLevel: 2, activateLevels: [1, 3] },
  // Atlantis (3 regiões)
  { id: 'ev-north-atlantis', regionId: 'north-atlantis', regionName: 'North Atlantis', module: 'atlantis', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-south-atlantis', regionId: 'south-atlantis', regionName: 'South Atlantis', module: 'atlantis', placeLevel: 1, activateLevels: [2, 3] },
  { id: 'ev-inner-circle', regionId: 'inner-circle', regionName: 'Inner Circle', module: 'atlantis', placeLevel: 3, activateLevels: [1, 2] },
  // Troad (3 regiões — Troy não possui carta de Evento no UP 3.2!)
  { id: 'ev-mysia', regionId: 'mysia', regionName: 'Mysia', module: 'troad', placeLevel: 2, activateLevels: [1, 3] },
  { id: 'ev-lesbos', regionId: 'lesbos', regionName: 'Lesbos', module: 'troad', placeLevel: 3, activateLevels: [1, 2] },
  { id: 'ev-ionia', regionId: 'ionia', regionName: 'Ionia', module: 'troad', placeLevel: 1, activateLevels: [2, 3] },
];

/**
 * Baralho separado de Quests do UP 3.2 (com Regiões alternativas para 2-4p)
 */
export const UP32_QUESTS_DECK_CATALOG: readonly Up32QuestCard[] = [
  { id: 'q-golden-fleece', name: 'Expedition for the Golden Fleece', regionId: 'acarnania', source: 'base', summary: 'Requisitos calibrados p/ Atributos iniciais em 2. Concede Glory Token da Land + recompensa da Quest.' },
  { id: 'q-calydonian-hunt', name: 'Calydonian Hunt', regionId: 'aetolia', source: 'base', summary: 'Quest em Aetolia. Recompensa de Glory Token + melhoria de Atributo/Artefato.' },
  { id: 'q-saving-prometheus', name: 'Saving Prometheus', regionId: 'macedonia', source: 'base', summary: 'Quest em Macedonia. Recompensa ajustada ao ritmo UP 3.2.' },
  { id: 'q-cattle-geryon', name: 'Cattle of Geryon', regionId: 'boeotia', source: 'base', summary: 'Quest em Boeotia. Recompensa de Hoplites / Glory.' },
  { id: 'q-stymphalian-birds', name: 'Kill Stymphalian Birds', regionId: 'corinthia', source: 'base', summary: 'Quest em Corinthia. Recompensa de combate / Artefato.' },
  { id: 'q-amazon-queen', name: 'Amazon Queen', regionId: 'chalkidiki', source: 'base', summary: 'Quest em Chalkidiki. Recruta apoio + Glory.' },
  { id: 'q-augean-stables', name: 'Clean Augean Stables', regionId: 'elis', source: 'base', summary: 'Quest em Elis. Concede Priest / Glory.' },
  { id: 'q-aid-to-atlas', name: 'Aid to Atlas', regionId: 'messenia', source: 'base', summary: 'Quest em Messenia (com Atlas Active, fica reservada para cobrir espaços 1–3 do Overload).' },
  { id: 'q-cretan-bull', name: 'Capture Cretan Bull', regionId: 'crete', source: 'base', summary: 'Quest em Crete. Recompensa de Strength / Artefato.' },
  { id: 'q-saving-persephone', name: 'Saving Persephone', regionId: 'inner-circle', altRegionId: 'arcadia', source: 'atlantis', summary: 'Em 5–6p: Inner Circle. Em 2–4p: usa Região alternativa (Arcadia).' },
  { id: 'q-graeae', name: 'Graeae', regionId: 'north-atlantis', altRegionId: 'epirus', source: 'atlantis', summary: 'Em 5–6p: North Atlantis. Em 2–4p: usa Região alternativa (Epirus).' },
  { id: 'q-walls-of-troy', name: 'Walls of Troy', regionId: 'mysia', altRegionId: 'locris', source: 'troad', summary: 'Em 6p: Mysia/Troad. Em 2–5p: usa Região alternativa (Locris).' },
];

/**
 * Diffs Estruturados Oficial (2018) ↔ Unofficial Patch 3.2 (@STEELHE4RT)
 */
export const UP32_RULE_DIFFS: readonly RuleDiffEntry[] = [
  {
    id: 'diff-victory-3p-blue',
    category: 'victory',
    title: 'Warlord of Hellas em 3 Jogadores (Land Azul)',
    officialText: 'Em 3 jogadores, controlar a Land Azul (Attica/Boeotia/Corinthia/Euboea) NÃO conta para a vitória de 2 Lands.',
    up32Text: 'Em 3 jogadores, a Land Azul CONTA normalmente para a condição de 2 Lands.',
  },
  {
    id: 'diff-victory-2p',
    category: 'victory',
    title: 'Vitória em 2 Jogadores (Templos & King of Kings)',
    officialText: 'Exige 5 Templos; King of Kings é ignorada em 2p; há regra especial de ação bônus antes de Build Monument.',
    up32Text: 'Apenas 4 Templos vencem em 2p! King of Kings volta a valer em 2p. As regras especiais de 2p do manual são ignoradas.',
  },
  {
    id: 'diff-victory-kok',
    category: 'victory',
    title: 'King of Kings — Desempate e Ativação',
    officialText: 'Dispara automaticamente ao construir o 5º nível de um Monumento. Exige controlar a Região após 3 turnos.',
    up32Text: 'Monumentos vão até Nível 3 e NÃO ativam sozinhos — é preciso usar a ação Activate Monument. Se ninguém controlar a Região ao fim dos 3 tokens, vence quem ativou!',
  },
  {
    id: 'diff-setup-decks',
    category: 'deck',
    title: 'Separação de Events Deck & Quests Deck + Mercado Face-Up',
    officialText: 'Baralho único de Events mistura Quests e Monstros; compras sempre às cegas; Blessings em baralho único.',
    up32Text: 'Events original sai de jogo. Novo Quests Deck (tam = jogadores + 1, 3 abertas) e UP Events Deck (1 carta/Região com PLACE e ACTIVATE). Combat, Neutral Artifacts e Events têm 2 cartas face-up (repostas no fim do turno e renováveis no Build Monument).',
  },
  {
    id: 'diff-setup-blessings',
    category: 'deck',
    title: 'Blessings Separados por Deus, Exaustão & Limite de 2',
    officialText: 'Baralho único misturado; sem limite de cartas de Blessing; sem bônus por cartas não escolhidas.',
    up32Text: 'Remove 3 Blessings por Deus (21 no total). Decks separados por Deus com 1–2 cartas face-up. Limite máximo de 2 Blessings por jogador (ou pega 1 Priest). Cartas não escolhidas ficam EXAUSTAS (+1 Combat Card para quem pegá-las depois).',
  },
  {
    id: 'diff-setup-artifacts',
    category: 'setup',
    title: 'Neutral Artifacts Removidos & Recarga Alternativa',
    officialText: 'Todos os Neutral Artifacts participam; comprar um artefato sempre dá uma carta.',
    up32Text: "Remove Feme's Trumpet, Dragon Teeth, Palladium e Orpheus' Lyre. Sempre que for ganhar um Neutral Artifact, você pode optar por RECARREGAR 1 Artefato seu em vez de comprar carta.",
  },
  {
    id: 'diff-hero-draft',
    category: 'hero',
    title: 'Draft de Heróis, Atributos Iniciais = 2 & Starting Bonus',
    officialText: 'Escolha livre/sorteio de Herói; Atributos começam em 1; resolve Starting Bonus da ficha.',
    up32Text: 'Draft de 2 Heróis (escolhe 1). Starting Bonus é IGNORADO (só Automa usa). Todos os 3 Atributos começam em 2 e ganham poderes secundários. Build Monument começa marcado com Used Action Token.',
  },
  {
    id: 'diff-hero-leadership',
    category: 'hero',
    title: 'Leadership (Novo Poder Secundário)',
    officialText: 'Limite fixo de 4 Combat Cards em Batalha (5 com Troy).',
    up32Text: 'Seu valor de Leadership define o limite de Combat Cards que você pode jogar em Batalha (Troy soma +1 sobre seu Leadership).',
  },
  {
    id: 'diff-hero-strength',
    category: 'hero',
    title: 'Strength — Usurp sem Glory Token',
    officialText: 'Usurp exige obrigatoriamente possuir o Glory Token da Land.',
    up32Text: 'Você pode usar Usurp SEM Glory Token se Strength ≥ População (ou nº de Hoplites se controlada) e não houver Herói inimigo na Região.',
  },
  {
    id: 'diff-hero-speed',
    category: 'hero',
    title: 'Speed — Hoplite Movement, Recruit & Mounted Heroes',
    officialText: 'Speed vale só para Hero Movement; Hoplites movem 1 Região; Recruit em todas as Cidades controladas.',
    up32Text: 'Speed limita o nº máximo de Cidades no Recruit E também vale para Hoplite Movement (Fortify/Unfortify ainda consome o movimento inteiro). Com Speed base ≥ 4, vira Mounted Hero (move mesmo após Quest).',
  },
  {
    id: 'diff-actions-regular',
    category: 'setup',
    title: 'Ordem Fixa das Regular Actions & Resgate de Hoplites',
    officialText: 'Regular Actions podem ser feitas em qualquer ordem no turno.',
    up32Text: 'Ordem FIXA obrigatória: 1. Use Artifacts → 2. Prayer → 3. Hero Movement → 4. Hoplite Movement. Se começar Hoplite Movement sem nenhum Hoplite no mapa, recruta 2 na Região do Herói e encerra.',
  },
  {
    id: 'diff-actions-special',
    category: 'monument',
    title: 'Build Monument (Base + 3 Níveis) & Activate Monument',
    officialText: '5 níveis (1 peça por ação); ativa automaticamente no nível 5; pode ser usada sem outras ações usadas.',
    up32Text: 'Exige ≥1 outra Special Action usada. Base + 3 Níveis (1ª construção coloca 2 peças). Não ativa sozinho: nova ação Activate Monument em Monumento nível 3 dispara o King of Kings. Monumentos em Messenia já começam completos e Ativos.',
  },
  {
    id: 'diff-actions-hunt',
    category: 'hunt',
    title: 'Hunt Alternativa — Ativar 2 Monstros',
    officialText: 'Hunt serve exclusivamente para caçar um Monstro na Região do seu Herói.',
    up32Text: 'Além de caçar, você pode usar Hunt para ATIVAR até 2 Monstros quaisquer no mapa (efeitos "início da Hunt" ainda podem disparar).',
  },
  {
    id: 'diff-hunt-order',
    category: 'hunt',
    title: 'Caçada (Hunt) — Monstro Ataca 1º & Recompensas Instantâneas',
    officialText: 'Herói ataca 1º, Monstro contra-ataca depois. Máximo 1 recompensa de ferimento por Caçada. Wound markers genéricos.',
    up32Text: 'Monstro ataca PRIMEIRO, Herói ataca depois! Recompensas de Wounds são INSTANTÂNEAS e ILIMITADAS. Wounds são marcados com Control Tokens: se outro jogador tiver 4+ Control Tokens no Monstro abatido, ele leva a bandeja (conta p/ vitória de 3 Monstros!).',
  },
  {
    id: 'diff-monster-activation',
    category: 'hunt',
    title: 'Sem Dado de Monstro — Ativação por Evento (Attack > Stomp > Move)',
    officialText: 'Monster Phase rola o Monster Die para cada Monstro ativo.',
    up32Text: 'Monster Die sai de jogo (só Automa usa). Eventos ativam 2 níveis de Monstro em prioridade estrita: 1º Region Attack (se aplicável) → 2º Stomp (move a vizinha c/ Hoplite e mata 1) → 3º Move.',
  },
  {
    id: 'diff-combat-withdraw',
    category: 'combat',
    title: 'Withdraw & Errata Phalanx',
    officialText: 'Atacante recua para a Região de origem; texto original de Phalanx gera ambiguidade.',
    up32Text: 'Withdraw para QUALQUER Região adjacente controlada (senão Hoplites morrem); Withdraw não conta como movimento. Phalanx: +1 Strength a cada 2 dos SEUS Hoplites.',
  },
  {
    id: 'diff-errata-entities',
    category: 'hero',
    title: 'Erratas de Monstros, Heróis & Troy',
    officialText: 'Chimera pode ir a Messenia; Cetus atinge todos os Portos; Typhon Aitne afeta todo o mapa; Troy dá mão 5 + Recruit em Troad.',
    up32Text: 'Chimera ignora Messenia; Cetus atinge até 3 Portos (nunca Stomp); Typhon Aitne só na Land do Herói; Chiron não substitui Quest e quem o feriu não treina; Odysseus vale em Usurp; Troy dá +1 limite de cartas, 1 Hoplite fortificado auto (+2) e imunidade a Monstros.',
  },
];

/**
 * Guia Completo dos 8 Deuses em Active Mode (Messenia) no UP 3.2
 */
export const UP32_ACTIVE_GODS: readonly Up32ActiveGodGuide[] = [
  {
    godId: 'poseidon',
    name: 'Poseidon (Active)',
    complexity: 'Baixa',
    recommendedPlayers: '5–6 jogadores',
    pairedModules: 'Ports padronizados',
    setupRule: 'Coloque Poseidon completo e já Ativo em Messenia. Ports em Chalkidiki, Acarnania, Boeotia, Messenia, Crete (+ North Atlantis em 5p, + Lesbos em 6p).',
    prayerRule: 'Rezar em Poseidon soma +1 Fleet por Priest colocado (até serem removidos no Build Monument).',
    keyMechanics: [
      'Fleet Token rastreia apenas Ports controlados (0–5); Priests somam temporariamente por cima.',
      'Ports existem em todo jogo 5–6p mesmo sem Poseidon ou Atlas.',
    ],
  },
  {
    godId: 'hades',
    name: 'Hades (Active — Rework Total)',
    complexity: 'Alta',
    recommendedPlayers: '2–3 jogadores',
    pairedModules: 'Underworld Gates & Warriors of Hades',
    setupRule: 'Hades completo e Ativo em Messenia. 5 Hoplites de cada jogador no Underworld. 1 Gate na Região inicial de cada Herói (+ Epirus em 2p, + Messenia em 2–5p). Todos os Gates começam abertos.',
    prayerRule: 'Rezar em Hades soma +1 Raise por Priest colocado (Raise = Gates abertos controlados + Priests em Hades).',
    keyMechanics: [
      'Warriors of Hades NÃO lutam: eles apenas guardam Gates selados.',
      'Resurrection (após Hero Movement): envia Hoplites do Underworld aos 4 slots de Gates abertos (slot com Cadeado exige controle da Região). Se seu Herói estiver lá, Hoplites despertam (Awakening) e expulsam inimigos do Gate.',
      'Selar Gate (em vez de Hero Move): sacrifica 1 Priest. Abrir Gate: usa 1 Monster Artifact ou descarta 2 Combat Cards + 1 Injury.',
      'Monstros consideram todos os Gates abertos sem monstro como adjacentes!',
    ],
  },
  {
    godId: 'hephaestus',
    name: 'Hephaestus (Active)',
    complexity: 'Baixa',
    recommendedPlayers: '2–4 jogadores',
    pairedModules: 'Orichalkum & Constructs + Relics',
    setupRule: 'Hephaestus completo e Ativo em Messenia. Adiciona Orichalkum & Constructs pelas regras originais.',
    prayerRule: 'Permite forjar Relics/Constructs e usar Reforge conforme carta atualizada de Hephaestus.',
    keyMechanics: [
      'Integra Orichalkum & Constructs como módulo exclusivo do Active Mode de Hephaestus.',
    ],
  },
  {
    godId: 'apollo',
    name: 'Apollo (Active)',
    complexity: 'Moderada',
    recommendedPlayers: '4–6 jogadores',
    pairedModules: '9 Muses + Prophecy Cards (Promo)',
    setupRule: 'Apollo completo e Ativo em Messenia. Baralho de Prophecy com 2 cartas face-up (mesma gestão do mercado).',
    prayerRule: 'Interage com Muses e Prophecy Cards.',
    keyMechanics: [
      'Movimento de Musa ocorre durante a Regular Action de Hero Movement.',
      'Prophecy Deck segue a regra de 2 face-up repostas no fim do turno.',
    ],
  },
  {
    godId: 'atlas',
    name: 'Atlas (Hesperides Garden → Overload)',
    complexity: 'Moderada',
    recommendedPlayers: 'Todos (2–6p)',
    pairedModules: 'Ports numerados (face up) + Golden Apples + Aid to Atlas',
    setupRule: 'Atlas em Messenia (lado Hesperides Garden) com 3 + 2×jogadores Golden Apples. Aid to Atlas reservada fora do Quests Deck.',
    prayerRule: 'Envie Hoplites de Messenia ou de um Port controlado para segurar o céu e ganhar Golden Apples no Build Monument.',
    keyMechanics: [
      'Os 2 modos são FUNDIDOS: quando acabam todas as Golden Apples, o tabuleiro vira para Overload (espaço 15) com Aid to Atlas cobrindo 1–3 e 2–3 Combat Cards ao lado.',
      'Golden Apples previnem 1–2 baixas de Hoplites ou curam/previnem 1 Injury.',
      'Quando Overload chega a 0, vence o dono do Atlas Bonus Token (ou todos perdem!).',
    ],
  },
  {
    godId: 'athena',
    name: 'Athena (NOVO Active Mode)',
    complexity: 'Moderada',
    recommendedPlayers: '3–4 jogadores',
    pairedModules: 'Sparta Cards + Army Upgrades',
    setupRule: 'Athena completa e Ativa em Messenia. Adiciona Sparta Cards e Army Upgrades (Upgrade não é mais opção no Blessing Draft).',
    prayerRule: 'Escolha entre Recrutar 3 Hoplites (poder tradicional) OU fazer um Army Upgrade!',
    keyMechanics: [
      'Centraliza toda a progressão de Army Upgrades na oração a Athena.',
    ],
  },
  {
    godId: 'zeus',
    name: 'Zeus (NOVO Active Mode)',
    complexity: 'Baixa',
    recommendedPlayers: 'Todos (2–6p)',
    pairedModules: "Determination Cards + Pandora's Box (Calamity Deck)",
    setupRule: "Zeus completo e Ativo em Messenia. Calamity Deck separado acima das Quests (vazio no início). Pandora's Box Artifact ao lado de Zeus.",
    prayerRule: 'Escolha entre comprar 3 Combat Cards OU ficar IMUNE aos efeitos da Calamity ativa enquanto o Priest estiver em Zeus.',
    keyMechanics: [
      "Ao fim de cada Build Monument, quem construiu pega Pandora's Box e revela a próxima Calamity.",
    ],
  },
  {
    godId: 'hermes',
    name: 'Hermes (NOVO Active Mode)',
    complexity: 'Alta',
    recommendedPlayers: '4–5 jogadores',
    pairedModules: 'Opportunity Cards + Dádivas de Deuses Fora de Jogo',
    setupRule: 'Hermes completo e Ativo em Messenia. Todas as 5 Opportunity Cards face-up acima das Quests.',
    prayerRule: 'Escolha entre mover 1 Exército 3 Regiões OU receber uma dádiva de qualquer Deus FORA de jogo (Upgrade Athena, Artefato de Zeus, construir Port Poseidon, abrir Gate Hades, 2 Orichalkum Hephaestus ou 2 Golden Apples Atlas)!',
    keyMechanics: [
      'Qualquer Herói com Speed ≥ 3 pode resolver e remover 1 Opportunity Card em seu turno.',
      'Priests em Hermes permitem ao Herói viajar através de Underworld Gates abertos.',
    ],
  },
];
