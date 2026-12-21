import type {
  ModePhysicalSetupSpec,
  PhysicalSetupContext,
  PhysicalSetupModeId,
} from '../../models/setupChecklist';

export function buildPhysicalSetupSpec(
  modeId: PhysicalSetupModeId,
  ctx: PhysicalSetupContext = {},
): ModePhysicalSetupSpec {
  switch (modeId) {
    case 'agon-archons': {
      const archons = ctx.agonArchonCount ?? 2;
      const ruleset = ctx.agonRuleset ?? 'official';
      const diff = ctx.agonDifficulty ?? 'estrategos';
      const maps = [
        'Base (19 Regiões)',
        ...(ctx.useAtlantisMap ? ['+ Atlantis (3 Regiões)'] : []),
        ...(ctx.useTroyMap ? ['+ Troy/Troad (4 Regiões)'] : []),
      ].join(' ');
      const extraHoplites =
        diff === 'olimpiano' ? '+2 Hoplites extras' : diff === 'arconte' ? '+1 Hoplite extra' : 'sem bônus extra';

      return {
        modeId,
        title: 'Setup Físico — AGÔN: A Guerra dos Arcontes',
        boardSide: `Lado Competitivo Padrão · ${maps}`,
        estimatedMinutes: '5 min',
        steps: [
          {
            id: 'agon-s1',
            category: 'board',
            title: 'Abrir o Tabuleiro Competitivo Padrão',
            detail: `Posicione o mapa competitivo (${maps}) e coloque os 3 Monumentos iniciais (Zeus em Thessaly, Athena em Attica, Hermes em Acarnania) no nível ${ruleset === 'up-3.2' ? 'Base (0 peças — UP 3.2 vai até Nível 3)' : '1 (Oficial vai até Nível 5)'}.`,
          },
          {
            id: 'agon-s2',
            category: 'minis',
            title: `Separar sua Cor (Azul) + ${archons} Cor(es) de Arcontes`,
            detail: `Coloque seu Herói e Hoplites iniciais conforme o setup de ${archons + 1} jogadores. Para cada um dos ${archons} Arcontes, posicione a miniatura do Herói escolhido + Hoplites iniciais (${extraHoplites} na dificuldade ${diff.toUpperCase()}).`,
          },
          {
            id: 'agon-s3',
            category: 'cards',
            title: 'Separar Baralhos na Mesa (Oráculo & Mãos Ocultas são 100% Digitais!)',
            detail:
              ruleset === 'up-3.2'
                ? 'Prepare seu deck de Combat Cards (UP 3.2: remova 21 Blessings e 4 Neutral Artifacts; atributos começam em 2). Você NÃO precisa imprimir o Oráculo de Guerra nem separar pilhas físicas para as mãos dos Arcontes — o app gerencia tudo!'
                : 'Prepare seu deck de Combat Cards, Blessings, Neutral Artifacts e Events/Quests padrão. O Oráculo de Guerra (18 cartas) e as Mãos Ocultas reais dos Arcontes rodam 100% no app.',
            highlightNote: 'Dica: deixe o app aberto no Mapa Real ou em Arcontes & Duelos ao lado do tabuleiro.',
          },
          {
            id: 'agon-s4',
            category: 'minis',
            title: 'Posicionar Monstros Iniciais & Quests',
            detail: 'Revele os primeiros Monstros e Quests na mesa física e marque-os no Mapa Real do app para habilitar a Mira Tática e o Auto-Húbris.',
          },
          {
            id: 'agon-s5',
            category: 'tokens',
            title: 'Confirmar Regra de Reset & Auto-Húbris',
            detail: 'Sempre que VOCÊ fizer Build Monument na mesa, clique em "Eu fiz Build Monument" no app para resetar os tokens dos Arcontes. Atualize controle de Regiões/Templos no Mapa Real para o Auto-Húbris disparar sozinho!',
          },
        ],
      };
    }

    case 'persian-invasion':
      return {
        modeId,
        title: 'Setup Físico — Campanha Solo Oficial (Persian Invasion)',
        boardSide: 'VERSO do Tabuleiro Base (Mapa da Invasão Persa)',
        estimatedMinutes: '6 min',
        steps: [
          {
            id: 'per-s1',
            category: 'board',
            title: 'Virar o Tabuleiro para o Lado Solo (Persian Invasion)',
            detail: 'Use o verso do tabuleiro base onde aparecem o Xerxes Board, a trilha da Vanguarda Persa e as atitudes de População das Lands.',
          },
          {
            id: 'per-s2',
            category: 'minis',
            title: 'Montar Achilles & Tokens de 3 Cores (Azul, Amarelo, Verde)',
            detail: 'Pegue a ficha de Achilles (Herói da campanha), seus Hoplites, tokens Azuis (Leais), Amarelos (Neutros/Mercenários) e Verdes (Persas).',
          },
          {
            id: 'per-s3',
            category: 'tokens',
            title: 'Separar Relógio de 24 Action Tokens & Espiões',
            detail: 'Os 24 Action Tokens marcam o relógio da campanha (também rastreados no app com Undo/Redo). Deixe os tokens de Espião (Spy) junto ao Command Track de Xerxes.',
          },
          {
            id: 'per-s4',
            category: 'cards',
            title: 'Baralho de Combate & Scripts Digitais (48 Scripts)',
            detail: 'Monte seu baralho de Combat Cards e Monstros. Todos os 48 Scripts do Campaign Book (Prólogo, Ato I, Aftermath e Ato II) + Solo Monster Die já estão embutidos no app.',
            highlightNote: 'Atenção: não use regras do UP 3.2 na Campanha Persa — ela foi desenhada para as regras oficiais.',
          },
        ],
      };

    case 'kronos-extinction': {
      const kDiff = ctx.kronosDifficulty ?? 'easy';
      const kPlayers = ctx.kronosPlayerCount ?? 1;
      const startReg = kDiff === 'hard' ? 'Corinthia' : kDiff === 'moderate' ? 'Attica' : 'Laconia';
      return {
        modeId,
        title: 'Setup Físico — Kronos A.I. Extinction v3.0',
        boardSide: 'Lado Competitivo Padrão (19 Regiões)',
        estimatedMinutes: '5 min',
        steps: [
          {
            id: 'kro-s1',
            category: 'board',
            title: 'Abrir o Tabuleiro Padrão + 3 Monumentos Base',
            detail: 'Coloque Zeus, Athena e Hermes em suas Regiões padrão no Nível 1. Os Heróis vencem controlando 4 Lands completas ou matando Kronos no Ato 2.',
          },
          {
            id: 'kro-s2',
            category: 'minis',
            title: `Posicionar Kronos em ${startReg} (${kDiff.toUpperCase()})`,
            detail: `Coloque a miniatura de Kronos em ${startReg}. Separe ${kPlayers === 1 ? '2 Heróis (Solo controlando 2 Heróis)' : `${kPlayers} Heróis (${kPlayers}P Co-op)`} com setup padrão.`,
          },
          {
            id: 'kro-s3',
            category: 'minis',
            title: 'Posicionar Monstros Iniciais (Might = nº de Monstros)',
            detail: 'Coloque os Monstros iniciais no mapa e confirme o número exato no app — o Might de Kronos (1–5) escala automaticamente com os Monstros vivos.',
          },
          {
            id: 'kro-s4',
            category: 'cards',
            title: 'Baralho Ato 1 (19 cartas) & Matriz Ato 2 100% no App',
            detail: 'Você só precisa dos baralhos físicos dos jogadores (Combat Cards, Blessings, Artifacts). O Deck de 19 cartas do Ato 1, as 3 Correntes e a Matriz do Ato 2 rodam direto na tela.',
            highlightNote: 'Dica: quando 3 Correntes quebrarem (2/4 Templos destruídos ou Anger 3/5), Kronos entra automaticamente no Ato 2 (Unchained)!',
          },
        ],
      };
    }

    case 'steelheart-automa':
      return {
        modeId,
        title: `Setup Físico — Unofficial Automa 1.1 (${ctx.automaHeroName ?? 'Herói'})`,
        boardSide: 'Lado Competitivo Padrão · REQUER Unofficial Patch 3.2',
        estimatedMinutes: '7 min',
        steps: [
          {
            id: 'aut-s1',
            category: 'cards',
            title: 'Aplicar Remoções Obrigatórias do UP 3.2 + Automa 1.1',
            detail: 'Remova do jogo: 21 Blessings (3 por Deus), 4 Neutral Artifacts (Feme\'s Trumpet, Dragon Teeth, Palladium, Orpheus\' Lyre) e as Combat Cards "Bluff" e "Attrition".',
            highlightNote: 'Incompatível com Hades Active e Atlas! Use outros Deuses em Messenia.',
          },
          {
            id: 'aut-s2',
            category: 'board',
            title: 'Montar Tabuleiro UP 3.2 (Base + 3 Níveis de Monumento)',
            detail: 'Todos os atributos do seu Herói começam em 2. Build Monument começa marcado com Used Action Token. Separe o Monster Die (o Automa 1.1 usa o dado!).',
          },
          {
            id: 'aut-s3',
            category: 'minis',
            title: 'Sortear Região Inicial do Automa & Posicionar Peças',
            detail: 'Clique em "Região Inicial" no app para sortear onde o Automa começa. Posicione o Herói do Automa + Hoplites iniciais (o Automa USA seu Starting Bonus oficial).',
          },
          {
            id: 'aut-s4',
            category: 'tokens',
            title: 'Operar Turnos com Planning Scores (0–7)',
            detail: 'A cada turno do Automa, marque os inputs rápidos do tabuleiro no app para calcular o Top-3 de Ações e rolar a decisão — se falhar 3x seguidas em Hunt/Usurp, o app aplica Hero Realignment automaticamente!',
          },
        ],
      };
  }
}
