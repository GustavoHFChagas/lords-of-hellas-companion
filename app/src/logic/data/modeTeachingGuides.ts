import type { ModeTeachingGuide } from '../../models/teaching';

/**
 * Roteiros Interativos de Teaching Mode para TODOS os 6 Modos do Ecossistema Lords of Hellas
 * (Com destaque especial e exemplo prático de 1º turno para AGÔN: A Guerra dos Arcontes!)
 */
export const ALL_MODE_TEACHING_GUIDES: readonly ModeTeachingGuide[] = [
  /* ======================================================================== */
  /* 1. AGÔN: A GUERRA DOS ARCONTES (MODO SOLO AUTORAL — FRENTE 3)            */
  /* ======================================================================== */
  {
    modeId: 'agon-archons',
    title: 'AGÔN: A Guerra dos Arcontes',
    badge: 'Destaque · Novo Solo',
    estimatedTime: '6–8 min para ensinar',
    boardUsed: 'Tabuleiro Competitivo Padrão (19 Regiões Base, ou +Atlantis/Troy = 26)',
    summary:
      'Aprenda do zero a jogar contra 1 a 4 Arcontes rivais com Doutrinas únicas, Mão Oculta real de Combat Cards, Alerta de Húbris e todas as 4 Condições de Vitória originais intactas!',
    steps: [
      {
        id: 'agon-t1',
        stepNumber: 1,
        title: 'O Conceito & Qual Tabuleiro Usar',
        durationLabel: '1 min',
        coreIdea:
          'AGÔN recria uma mesa viva de 3–4 jogadores em solo usando o TABULEIRO COMPETITIVO NORMAL (não o verso da campanha persa!).',
        tableSteps: [
          'Abra o tabuleiro competitivo padrão (19 Regiões Base para Você + 2 ou 3 Arcontes; opcionalmente adicione Atlantis e/ou Troy para até 26 Regiões).',
          'Valem TODAS as 4 vitórias oficiais para Você e para cada Arconte: 2 Lands completas (3 Lands se jogar 1v1), 5 Templos (4 se 1v1), 3 Monstros abatidos OU King of Kings (3 turnos após ativar o 1º Monumento).',
          'Os Arcontes também lutam ENTRE SI! Você não enfrenta um relógio passivo — você explora brechas numa guerra civil mítica.',
        ],
        commonMistake:
          'Não vire o tabuleiro para o lado da Campanha Persa! AGÔN usa a frente competitiva normal com Monumentos, Templos, Eventos, Quests, Artefatos e Bênçãos reais.',
      },
      {
        id: 'agon-t2',
        stepNumber: 2,
        title: 'Setup em 3 Minutos (Sem Imprimir Nada se Usar o App!)',
        durationLabel: '1 min',
        coreIdea:
          'Cada Arconte usa um tabuleiro físico de Herói + Exército normal, enquanto o App substitui 100% do Baralho Oráculo de Guerra (18 cartas) e da Mão Oculta.',
        tableSteps: [
          'No painel "Nova Guerra" de AGÔN, escolha a Dificuldade (comece em Estrategos), o Ruleset (Oficial ou UP 3.2) e de 1 a 4 Arcontes — ou clique em "🎲 Sortear Elenco" para máxima variabilidade entre as 10 Doutrinas e 9 Heróis!',
          'Na mesa, separe para cada Arconte: 1 cor de exército (15 Hoplites, 4 Priests, 15 Control Tokens), a miniatura do Herói e o tabuleiro dele com atributos em 1 (ou 2 no UP 3.2).',
          'Posicionamento inicial: coloque primeiro cada Arconte (Herói + 2 Hoplites numa Land vazia, na Cidade de menor População — se Pop = 2, já coloca Control Token!). Depois posicione o SEU Herói + 2 Hoplites onde preferir e jogue o 1º turno.',
        ],
        commonMistake:
          'Você NÃO precisa distribuir cartas físicas para a mão dos Arcontes se estiver usando o App — o App já gerencia a Mão Oculta real de cada Arconte (inclusive o bônus de 2 cartas de Leonidas!).',
      },
      {
        id: 'agon-t3',
        stepNumber: 3,
        title: 'Como Funciona o Turno do Arconte (4 Fases em 30s)',
        durationLabel: '1,5 min',
        coreIdea:
          'Após o seu turno, clique em "Virar Oráculo de Guerra" no Arconte da vez. A carta revelada guia 4 fases rápidas:',
        tableSteps: [
          'FASE 1 — Artefatos, Assinatura & Oração: aplique o Pulso do Olimpo da carta (ignorado na dificuldade Iniciado) e a Assinatura de 1 linha do Herói. Se o Arconte tiver Priest no Pool, envie 1 ao 1º Monumento livre na Ordem da Doutrina e resolva o poder.',
          'FASE 2 — Alerta de Húbris: cheque se alguém (você ou outro Arconte) está a 1 passo de vencer (King of Kings ativo, 4 Templos, 2ª Land faltando 1 Região, ou 2 Monstros c/ monstro ferido). Se sim, acione o Alerta de Húbris no App — os Arcontes abandonam seu plano e vão atacar a Região Crítica!',
          'FASE 3 — Movimento (Herói + Hoplites): mova o Herói rumo ao Alvo (Hunt/Usurp/Quest/Assinatura). Mova até Leadership Hoplites na ordem: (A) Captura Segura sem batalha (Hoplitas ≥ Pop) → (B) Ataque Viável (se Diretriz = OFENSIVA ou Húbris) → (C) Aproximação/Fortificação.',
          'FASE 4 — Ação Especial: o App já converte automaticamente o Selo da carta pela Doutrina em Ação Principal → Ação de Reserva → Build Monument (quando atingir o gatilho de ações usadas).',
        ],
        commonMistake:
          'Não precisa ficar lendo tabelas durante o turno: clique no botão "Mapa" ao lado do Arconte para ver na hora o banner com a Ação + Diretriz + Alvo da Doutrina direto sobre o tabuleiro!',
      },
      {
        id: 'agon-t4',
        stepNumber: 4,
        title: 'Exemplo Prático: 1º Turno Completo na Mesa',
        durationLabel: '1,5 min',
        coreIdea:
          'Veja exatamente como flui um turno real do Arconte I (Leonidas — Doutrina O Hegemon):',
        tableSteps: [
          'Você termina seu 1º turno e toca em "Virar Oráculo de Guerra" no Arconte I.',
          'Sai a carta #05 "Hegemonia Helênica" (Selo DOMINION · Diretriz EXPANSÃO · Postura Disciplinado · Pulso: —). O App traduz automaticamente DOMINION para Hegemon → RECRUIT!',
          'Fase 1: Leonidas ainda não tem Priests nem Artefatos. Fase 2: Ninguém perto de vencer (sem Húbris).',
          'Fase 3 (Movimento): Diretriz é EXPANSÃO → Leonidas move seus 2 Hoplites livres para a Região vizinha Neutra de menor População na mesma Land (se Pop 2, já conquista e coloca Control Token!).',
          'Fase 4 (Ação Especial): Executa RECRUIT nas Cidades que controla (recrutando +2 Hoplites). Pronto! Turno resolvido em 25 segundos — passa para o Arconte II.',
        ],
        practicalExample:
          'E se no turno seguinte sair ARES (OFENSIVA · Fúria) e o Alvo for sua Região com 2 Hoplites? Leonidas invade e abre o Duelo Tático com a Mão Oculta!',
        commonMistake:
          'Se um Arconte ficar com 0 Hoplites no mapa na Fase 3, aplique a regra anti-travamento: ele recruta 2 Hoplites na Região do Herói e encerra o movimento.',
      },
      {
        id: 'agon-t5',
        stepNumber: 5,
        title: 'Duelo Tático (Você vs Arconte) & Choque de Arcontes (10s)',
        durationLabel: '1 min',
        coreIdea:
          'O combate preserva 100% da tensão de blefe, limite de baixas e do poder brutal de Leonidas!',
        tableSteps: [
          'Contra Você: abra o painel "Duelo Tático" na aba Arcontes. Informe os Hoplites do Arconte, sua Força atual e a dele. Na vez do Arconte jogar carta, clique em "Vez do Arconte (Jogar ou Passar?)".',
          'O App consulta a Postura da carta ativa (Cauteloso +1, Disciplinado +2, Fúria +3, Blefe máx. 2 cartas), checa se as caveiras da carta do topo cabem nos Hoplites dele (se exceder, ele PASSA!), soma +1/Casualty se for Leonidas e revela a carta real!',
          'Ao final, ambos perdem os Hoplites das caveiras reais jogadas + 1 baixa extra para o perdedor (que recua).',
          'Arconte vs Arconte: não perca tempo! Use o painel "Choque de Arcontes (10s)" — 1 clique vira 1 carta real de cada Arconte e dá o vencedor e as baixas na hora!',
        ],
        commonMistake:
          'Esquecer de clicar em "Reset" no painel de Duelo Tático entre uma batalha e outra (para zerar o contador de cartas/baixas daquela batalha).',
      },
      {
        id: 'agon-t6',
        stepNumber: 6,
        title: 'Caçada (Hunt), Ecos de Poder & Bússola de Desempate',
        durationLabel: '1 min',
        coreIdea:
          'Regras enxutas para nunca pausar a partida em dúvida de interpretação:',
        tableSteps: [
          'Caçada do Arconte: ele compra Strength cartas (+1 em Arconte/Olimpiano), revela tudo e marca todos os ferimentos/combos possíveis. Se matar: sofre 1 Injury só se o Monstro tinha 6+ Wounds (0 se Heracles Str≥4). Se sobreviver: 1 Injury (≥2 ferimentos) ou 2 Injuries (0–1 ferimento).',
          'Ecos de Poder (Artefatos & Bênçãos dos Arcontes): Artefatos de Deuses mantêm efeito real (Owl +1 Carta, Thunder 1 Ferimento/Injury, Boots teleporta). Demais cartas viram 3 Selos: Guerra (+1 Força), Caça (+1 Ferimento) ou Domínio (-1 Pop Neutra ou +1 Hoplite no Recruit).',
          'Bússola de Desempate (sempre determinística): 1º Menor População/Defensores → 2º Quem está mais perto de vencer (empate: Você) → 3º Sentido horário a partir do Norte (Red → Yellow → Blue → Gray → Orange → Purple → Brown), esquerda para direita.',
        ],
        commonMistake:
          'Quando VOCÊ fizer Build Monument na mesa, lembre de tocar no botão "Eu fiz Build Monument" no topo de AGÔN para resetar os tokens de todos os Arcontes (e dar +1 carta na dificuldade Olimpiano)!',
      },
      {
        id: 'agon-t7',
        stepNumber: 7,
        title: 'Variabilidade Máxima: 10 Doutrinas, UP 3.2 & Expansões',
        durationLabel: '1 min',
        coreIdea:
          'Nenhuma partida de AGÔN parece igual à outra graças às 10 Doutrinas × 9 Heróis × 18 Cartas do Oráculo:',
        tableSteps: [
          'Combine Doutrinas contrastantes na mesma mesa: ex. O Arquiteto (corre para King of Kings em 2 ações) + O Caçador (caça todos os Monstros) + O Espartano (guerra de atrito constante)!',
          'Quer jogar com Unofficial Patch 3.2? Basta alternar o Ruleset para UP 3.2 em "Nova Guerra" (Atributos=2, Base+3 Monumentos + Activate Monument, Usurp por Strength).',
          'Expansões suportadas 100%: Poseidon/Portos, Atlantis/Talos, Hades Active (Resurrection/Awakening nos Portões!), Hephaestus/Orichalkum, Apollo/Musas, Atlas e Troy.',
        ],
        commonMistake:
          'Jogar sempre com os mesmos 2 Arcontes: use o botão "🎲 Sortear Combinação Aleatória" antes de cada partida para descobrir novos confrontos!',
      },
      {
        id: 'agon-t8',
        stepNumber: 8,
        title: 'Crônicas dos Arcontes (Modo Campanha de 3 ou 5 Atos)',
        durationLabel: '2 min',
        coreIdea:
          'Conecte várias partidas de AGÔN numa saga persistente com Relíquias Helênicas, Sistema Nemesis e Cicatrizes permanentes no Mapa Real:',
        tableSteps: [
          'Abra a aba "Crônicas (Campanha)" dentro do AGÔN e escolha seu Herói, extensão (3 Atos Curta ou 5 Atos Épica), dificuldade e número de Arcontes.',
          'Cada Ato possui um Decreto do Olimpo próprio (regra temática da partida). Clique em "Jogar Ato X no AGÔN" para criar a partida já aplicando no Mapa Real todas as Cicatrizes herdadas dos Atos anteriores.',
          'Ao terminar o Ato, volte em "Crônicas" e registre o resultado: se você vencer, escolhe 1 de 3 Relíquias permanentes (Égide de Atena, Lança de Aquiles, Coroa de Delfos...); se um Arconte vencer, ele ASCENDE como Nemesis ganhando um Trait permanente e você recebe +1 Voto de Vingança (+1 Combat Card no próximo Ato).',
          'Cada Ato grava 1 Cicatriz permanente no Mapa (Bastião Dourado, Santuário Consagrado, Covil de Sangue ou Pedestal Divino) e, no Ato Final, a dificuldade escala +1 degrau para decidir seu Título e Glória Final!',
        ],
        practicalExample:
          'Se o Arconte Hierofante venceu o Ato I por Templos em Attica, ele retorna no Ato II como "Flagelo dos Templos" e Attica já inicia o mapa do Ato II com um Santuário Consagrado!',
        commonMistake:
          'Esquecer de clicar em "Reivindicar Relíquia" após registrar uma vitória — o botão do próximo Ato fica protegido até você escolher sua Relíquia permanente.',
      },
    ],
  },

  /* ======================================================================== */
  /* 2. COMPETITIVO BASE (2–6 JOGADORES)                                      */
  /* ======================================================================== */
  {
    modeId: 'competitive',
    title: 'Competitivo & Player Aid (2–6p)',
    badge: 'Modo Base',
    estimatedTime: '12–15 min para ensinar',
    boardUsed: 'Tabuleiro Competitivo (19 Base / +Atlantis 5p / +Troy 6p)',
    summary:
      'Roteiro clássico estruturado para ensinar novos jogadores na mesa antes da primeira partida competitiva.',
    steps: [
      {
        id: 'comp-t1',
        stepNumber: 1,
        title: 'A Premissa & As 4 Condições de Vitória',
        durationLabel: '2 min',
        coreIdea:
          'Lords of Hellas é uma corrida assimétrica: a partida termina IMEDIATAMENTE assim que alguém cumpre 1 das 4 vitórias.',
        tableSteps: [
          'Warlord of Hellas: controlar 2 Lands completas (3 Lands em 2p; em 3p oficial, a Land Azul NÃO conta!).',
          'Favored of the Gods: controlar 5 Regiões com Templos (The Factory em Atlantis conta como Templo).',
          'Monster Slayer: abater 3 Monstros míticos.',
          'King of Kings: quando o 1º Monumento atinge Nível 5, começa uma contagem de 3 turnos — quem controlar aquela Região ao fim do 3º turno vence (desativada em 2p oficial).',
        ],
        commonMistake:
          'Esquecer que em 3 jogadores oficiais a Blue Land (Ática) não conta para 2 Lands.',
      },
      {
        id: 'comp-t2',
        stepNumber: 2,
        title: 'Estrutura do Turno (Regular Actions → 1 Special Action)',
        durationLabel: '3 min',
        coreIdea:
          'Primeiro faça quantas Regular Actions quiser (em qualquer ordem no Base); depois faça OBRIGATORIAMENTE 1 Special Action.',
        tableSteps: [
          '4 Regular Actions opcionais: Use Artifacts, Prayer (envia 1 Priest a um Monumento livre p/ subir Atributo + ganhar poder divino), Hero Movement (até Speed) e Hoplite Movement (até Leadership Hoplites movem 1 passo).',
          '7 Special Actions (marque com Used Action Token após usar — não pode repetir até alguém fazer Build Monument): Recruit, March, Build Temple, Prepare, Usurp, Hunt e Build Monument.',
          'Build Monument é o "reset" global: sobe 1 nível de um Monumento, devolve Priests (e dá novos Priests por Templo), devolve todos os Used Action Tokens, recarrega Artefatos e dispara Monster Phase + Event Phase.',
        ],
        commonMistake:
          'Achar que Prayer devolve o Priest no fim do turno: Priests ficam travados no Monumento até alguém executar Build Monument.',
      },
      {
        id: 'comp-t3',
        stepNumber: 3,
        title: 'Controle de Região, Fortificação & Batalha',
        durationLabel: '3 min',
        coreIdea:
          'Conquiste Regiões Neutras igualando a População com Hoplites; se houver inimigo, acontece Batalha carta-a-carta!',
        tableSteps: [
          'Defensor joga a 1ª Combat Card, depois alternam até ambos passarem. Empates sempre favorecem o Defensor!',
          'Regra de Ouro das Caveiras: o total de Casualty Symbols das suas cartas NUNCA pode exceder o número de Hoplites que você tem na Batalha.',
          'Fortificação: custa 1 movimento inteiro em Cidade (+1 Força) ou Esparta (+2 Força). Leonidas soma +1 Força por CADA Casualty Symbol nas cartas!',
          'Baixas: ambos perdem os Hoplites das próprias caveiras; o perdedor perde +1 Hoplite extra e recua.',
        ],
        commonMistake:
          'Jogar uma carta com 2 caveiras tendo apenas 1 Hoplite na Batalha — isso é jogada ilegal pela regra oficial!',
      },
      {
        id: 'comp-t4',
        stepNumber: 4,
        title: 'Caçada a Monstros (Hunt), Quests & Blessings',
        durationLabel: '3 min',
        coreIdea:
          'Caçar Monstros dá Priests, Artefatos Neutros, Artefato de Monstro, Glory Token e 1/3 da vitória Slayer!',
        tableSteps: [
          'Na Hunt, compre Combat Cards = Strength do Herói (sem limite de mão durante a Hunt).',
          'Herói ataca 1º usando armas correspondentes ou combos (2 Espadas/Maças ou 3 Arcos/Tochas = 1 ferimento qualquer). Se causar 0 ferimentos na rodada, a Hunt fracassa na hora.',
          'Contra-ataque: oponente à esquerda saca 2 Monster Attack Cards e escolhe 1. Se sofrer o 4º Injury, a Hunt encerra imediatamente (mantendo 3 Injuries).',
          'Slots vermelhos no Track de Templos disparam Blessing Draft imediato!',
        ],
        commonMistake:
          'Pegar múltiplas recompensas de ferimento numa mesma Hunt no modo Oficial (no Oficial você escolhe no máximo 1 recompensa de slot por Hunt!).',
      },
    ],
  },

  /* ======================================================================== */
  /* 3. UNOFFICIAL PATCH 3.2 (@STEELHE4RT)                                    */
  /* ======================================================================== */
  {
    modeId: 'competitive-up32',
    title: 'Unofficial Patch 3.2 (@STEELHE4RT)',
    badge: 'Patch Competitivo',
    estimatedTime: '5 min (para quem já sabe o Base)',
    boardUsed: 'Tabuleiro Competitivo (19 / 22 / 26 Regiões)',
    summary:
      'Guia rápido focado nas mudanças cirúrgicas do UP 3.2 (inspirado em Lords of Ragnarok) — usando os decks digitais embutidos no App!',
    steps: [
      {
        id: 'up32-t1',
        stepNumber: 1,
        title: 'O que Guardar na Caixa & O que o App Substitui',
        durationLabel: '1 min',
        coreIdea:
          'Você NÃO precisa imprimir o UP Events Deck nem o UP Quests Deck — a aba "Decks UP 3.2" dentro da partida faz tudo!',
        tableSteps: [
          'Guarde na caixa: o Events Deck original, o Monster Die, os 4 Neutral Artifacts removidos e os 3 Blessings removidos de cada Deus (lista completa na aba "Cartas Removidas").',
          'Abra 2 cartas Face-Up ao lado do Combat Deck e do Neutral Artifacts Deck (repostas no fim do turno e renováveis no Build Monument).',
          'Separe os Blessings em decks individuais por Deus com 2 cartas Face-Up (1 em 2p). Limite de 2 Blessings por jogador; cartas não escolhidas no Draft viram Exaustas (+1 Combat Card para quem pegá-las depois!).',
        ],
        commonMistake:
          'Esquecer de abrir as 2 cartas Face-Up de Combat e Artifacts — se você escolher sacar do deck fechado, não pode mais pegar das Face-Up naquela compra.',
      },
      {
        id: 'up32-t2',
        stepNumber: 2,
        title: 'Atributos Começam em 2 & Novos Poderes Secundários',
        durationLabel: '1 min',
        coreIdea:
          'Draft de 2 Heróis (escolhe 1), Starting Bonus ignorado, todos os Atributos começam em 2 e ganham funções cruciais:',
        tableSteps: [
          'Leadership = limite de Combat Cards que você pode jogar em Batalha (Troy soma +1 sobre seu Leadership).',
          'Strength = permite usar Usurp SEM Glory Token se Strength ≥ População (ou Hoplites inimigos) e não houver Herói inimigo lá.',
          'Speed = limita quantas Cidades você recruta no Recruit E agora também vale para movimento de Hoplites! (Speed base ≥ 4 = Mounted Hero).',
        ],
        commonMistake:
          'Aplicar o Starting Bonus impresso no tabuleiro do Herói — no UP 3.2 apenas o Automa usa Starting Bonus!',
      },
      {
        id: 'up32-t3',
        stepNumber: 3,
        title: 'Ordem Fixa, Monumentos Base+3 & Activate Monument',
        durationLabel: '1,5 min',
        coreIdea:
          'Ritmo mais tático e sem vitórias acidentais por King of Kings:',
        tableSteps: [
          'Regular Actions têm ordem FIXA: 1. Use Artifacts → 2. Prayer → 3. Hero Movement → 4. Hoplite Movement.',
          'Build Monument começa marcado com 1 Used Action Token (sua 1ª Special Action da rodada tira o token dali) e exige ≥1 outra ação usada.',
          'Monumentos têm Base + 3 Níveis (1ª construção põe 2 peças) e NÃO ativam sozinhos no nível 3 — existe a nova ação Activate Monument! (Monumentos em Messenia já começam completos e ativos.)',
          'Vitórias ajustadas: em 3p a Blue Land CONTA; em 2p apenas 4 Templos vencem e King of Kings volta a valer (se ninguém controlar o Monumento no fim, vence quem ativou!).',
        ],
        commonMistake:
          'Achar que construir o 3º nível do Monumento dispara King of Kings automaticamente: agora exige uma ação dedicada "Activate Monument"!',
      },
      {
        id: 'up32-t4',
        stepNumber: 4,
        title: 'Monstros em Níveis I/II/III & Caçada Invertida',
        durationLabel: '1,5 min',
        coreIdea:
          'Adeus aleatoriedade do Monster Die: eventos determinísticos e Caçadas mais letais e recompensadoras!',
        tableSteps: [
          'Na Fase de Eventos, saque 1 carta na aba "Decks UP 3.2": ela faz PLACE (coloca Monstro do Nível indicado) e ACTIVATE (ativa os outros 2 níveis em prioridade estrita: Region Attack > Stomp > Move).',
          'Na Hunt, o MONSTRO ATACA PRIMEIRO e o Herói ataca depois! Recompensas de slots são INSTANTÂNEAS e ILIMITADAS.',
          'Use seus Control Tokens como marcadores de ferimento: se outro jogador tiver 4+ Control Tokens no Monstro quando ele morrer, esse jogador leva a bandeja (conta p/ vitória de 3 Monstros!).',
        ],
        commonMistake:
          'Atacar antes do Monstro na Caçada ou usar marcadores genéricos em vez de Control Tokens.',
      },
    ],
  },

  /* ======================================================================== */
  /* 4. SOLO OFICIAL — CAMPANHA PERSA (PERSIAN INVASION)                      */
  /* ======================================================================== */
  {
    modeId: 'persian-invasion',
    title: 'Solo Oficial: Persian Invasion',
    badge: 'Campanha 2 Atos',
    estimatedTime: '6 min para ensinar',
    boardUsed: 'VERSO do Tabuleiro Base (Setas de Monstros + Tracks de Atitude)',
    summary:
      'Campanha narrativa oficial em 2 Atos com Achilles defendendo a Grécia contra a Vanguarda e o Império de Xerxes.',
    steps: [
      {
        id: 'pers-t1',
        stepNumber: 1,
        title: 'Setup do Verso do Tabuleiro & Prólogo (5 Tokens)',
        durationLabel: '1,5 min',
        coreIdea:
          'Você joga com Achilles (Speed 2) no verso do mapa, com os 3 Monumentos já no Nível 5 e 6 Templos disponíveis.',
        tableSteps: [
          'Coloque o Oráculo de Delfos em Phocis, 2 Hoplites Persas (verdes) em Chalkidiki, Token Azul + Achilles + 2 Hoplites Azuis em Laconia e Token Amarelo em Messenia. Compre 1 Combat Card (FAQ).',
          'Toque em "Sortear 5 Tokens do Prólogo" no App: ele sorteia automaticamente 2 Monstros (Tabela A) e 3 Quests (Tabela B), somando +1 Hoplite Persa se houver duplicatas e removendo esses 5 tokens para sempre (restam 19/24!).',
        ],
        commonMistake:
          'Devolver os 5 tokens do Prólogo à pilha: eles são removidos permanentemente da partida!',
      },
      {
        id: 'pers-t2',
        stepNumber: 2,
        title: '3 Cores de Exército & Population Attitude',
        durationLabel: '1,5 min',
        coreIdea:
          'Azuis são seus espartanos leais; Amarelos são aliados voláteis; Verdes são os Persas (cada Hoplite verde vale 2 Força!).',
        tableSteps: [
          'Conquistar Região em Land não-Loyal dá Control Token Amarelo; só Lands Loyal dão Token Azul (e permitem Usurp — exceto Red Land, que nunca pode ser usurpada).',
          'Hostile dá +2 Pop e +2 Força Persa; Wary dá +1/+1. Se cair abaixo de Hostile, remova TODOS os seus tokens amarelos daquela Land.',
          'Regra do FAQ: apenas Espiões no Ato II rebaixam Azul→Amarelo! Para subir Amarelo→Azul, ganhe o Glory Token da Land pela 2ª vez.',
        ],
        commonMistake:
          'Esquecer que cada Hoplite verde conta como 2 de Força em batalhas e controle de população.',
      },
      {
        id: 'pers-t3',
        stepNumber: 3,
        title: 'Relógio de 24 Tokens, Scripts & Pass',
        durationLabel: '1,5 min',
        coreIdea:
          'Não existe Build Monument! Em seu lugar entra a ação Pass (limpa tokens e recarrega Artefatos, mas Priests ficam presos até o Ato II).',
        tableSteps: [
          'Cada Special Action (ou Pass) clicada no App consome permanentemente 1 dos 24 tokens e abre o Script correspondente do Ato atual.',
          'No Ato I, Mobilization = 4 faz a Vanguarda marchar: Chalkidiki → Macedonia → Thessaly → Locris → Phocis (se chegar em Phocis, destrói o Oráculo!).',
          'O Ato I termina quando: Vanguarda chega a 0 Hoplites, OU Invasion = 10, OU Vanguarda chega a Phocis. Siga o Wizard de 10 passos do Act I Aftermath — o App aplica todas as Failed Quests automaticamente!',
        ],
        commonMistake:
          'Remover Priests dos Monumentos ao usar Pass (pelo Solo FAQ, Priests só saem na preparação do Ato II!).',
      },
      {
        id: 'pers-t4',
        stepNumber: 4,
        title: 'Ato II: Xerxes Chega, Espiões & Vitória/Derrota',
        durationLabel: '1,5 min',
        coreIdea:
          'No Ato II, seu Victory Counter azul começa na casa do Invasion Track — leve-o a 0 ou expulse todos os Persas para vencer!',
        tableSteps: [
          'Mobilization Wave: cada Região Verde gera 1 Hoplite Persa em cada Região adjacente não-persa e dispara batalhas em ordem numérica.',
          'Spying Phase: Espiões rebaixam Azul→Amarelo, removem Amarelo (recuando seu exército) ou colocam Token Verde em Regiões neutras. Seu Herói pode gastar 1 Hero Movement inteiro na Região do Espião para devolvê-lo ao Command Track.',
          'Derrota imediata em qualquer Ato se algum Monumento chegar a 0 níveis, se os Persas controlarem 2 Lands completas ou se colocarem o 13º Token Verde (11 no mapa + 2 nos tracks).',
        ],
        commonMistake:
          'Esquecer as erratas de cartas no Solo: Flank Attack conta Persas como ceil(Invasion/2) e Tactical Maneuver usa o Command Track (1 + Espiões no mapa).',
      },
    ],
  },

  /* ======================================================================== */
  /* 5. KRONOS A.I. EXTINCTION v3.0 (SOLO / CO-OP)                            */
  /* ======================================================================== */
  {
    modeId: 'kronos-extinction',
    title: 'Kronos A.I. Extinction v3.0',
    badge: 'Solo 2H / Co-op',
    estimatedTime: '5 min para ensinar',
    boardUsed: 'Verso do Tabuleiro (Modo Kronos Rebellion)',
    summary:
      'Transforma a expansão Kronos (1 vs muitos) num boss-battler cooperativo para 1 jogador (2 Heróis) ou 2–3 jogadores contra o Titã autônomo!',
    steps: [
      {
        id: 'kro-t1',
        stepNumber: 1,
        title: 'O que Muda em Relação à Expansão Kronos Oficial',
        durationLabel: '1 min',
        coreIdea:
          'Sem Anger Points e sem mão de cartas para Kronos — o App automatiza tudo via Stats dinâmicos e Act 1 Deck!',
        tableSteps: [
          'Condição de vitória territorial dos Heróis sobe de 3 para 4 Lands (além de matar Kronos ou limpar todos os Monstros após Closure of the Tartar Door).',
          'Stats de Kronos são calculados automaticamente pelo estado da mesa: MIGHT = Monstros no mapa (cap 5), ANGER = nível do Monumento mais alto (ou +1/Build no modo Harder), AUTHORITY = Lands Hostis.',
          'Regra de Ouro — "Human Chooses": sempre que houver empate de alvo ou distância para Kronos/Monstros, o jogador humano escolhe no melhor interesse dos Heróis.',
        ],
        commonMistake:
          'Tentar contabilizar Anger Points ou aumentar Might/Authority ao destruir Templos — na variante Extinction isso não existe!',
      },
      {
        id: 'kro-t2',
        stepNumber: 2,
        title: 'Turno 1 Especial → Loop do Ato 1 (19 Cartas)',
        durationLabel: '1,5 min',
        coreIdea:
          'Kronos joga o 1º turno do jogo e depois age uma vez após o turno de CADA Herói!',
        tableSteps: [
          'Turno 1: saque Kronos Orders até revelar 2 Monstros distintos e posicione por prioridade (Regiões diferentes sem Kronos > Templo sem Hoplites > Templo > Com Hoplites) + Monster Terror bônus.',
          'Turnos seguintes (Ato 1): dispare Correntes quebradas ativas (exceto Gift of Gaia que sempre cura Kronos se ferido) e clique no App para sacar 1 carta do Act 1 Deck (9 Destroy Temple, 5 Monster Terror, 5 Kronos Orders).',
          'Correntes quebram automaticamente no App quando Templos destruídos atingem 2, 4, 6 OU Anger atinge 3, 5. Ao quebrar as 3, entra o Ato 2!',
        ],
        commonMistake:
          'Aplicar o poder ativo de Kronos Wrath ou passivos das Broken Chains: em Extinction ignore-os (apenas os Wounds extras e os poderes ativos das 3 Correntes quebradas valem!).',
      },
      {
        id: 'kro-t3',
        stepNumber: 3,
        title: 'Ato 2 (Unchained) & Caçada Especial de 3 Cartas',
        durationLabel: '1,5 min',
        coreIdea:
          'No Ato 2 o Act 1 Deck sai de cena: Kronos anda pelo mapa usando a Matriz Anger × Authority!',
        tableSteps: [
          'Se Might = 1: puxa Kronos Orders para invocar mais Monstros. Senão, o App resolve DM (Destroy Monument) ou T (Terrorize): tenta versão Kronos → versão Monstro → move Kronos/Monstro 1 passo (Monstro faz Region Attack imediato ao entrar!).',
          'Caçada vs Monstro: saque 2 Monster Attack Cards e use sempre a maior.',
          'Caçada vs KRONOS: NÃO soma Might! Saque 3 Monster Attack Cards, some MAIOR + MENOR e aplique o efeito APENAS da maior (use a calculadora no rodapé da tela de Kronos!).',
        ],
        commonMistake:
          'Somar Might ao ataque de Kronos durante a Hunt — no Extinction o cálculo de 3 cartas (maior + menor) substitui o bônus de Might!',
      },
    ],
  },

  /* ======================================================================== */
  /* 6. UNOFFICIAL AUTOMA 1.1 (@STEELHE4RT)                                   */
  /* ======================================================================== */
  {
    modeId: 'steelheart-automa',
    title: 'Unofficial Automa 1.1 (@STEELHE4RT)',
    badge: 'Automa sobre UP 3.2',
    estimatedTime: '6 min para ensinar',
    boardUsed: 'Tabuleiro Competitivo com Unofficial Patch 3.2 (sem Hades Active nem Atlas)',
    summary:
      'Aprenda a pilotar 1 ou mais Automas orientados por Planning Scores (0–7) sem sofrer com as 20 páginas de planilhas — o App calcula tudo!',
    steps: [
      {
        id: 'aut-t1',
        stepNumber: 1,
        title: 'Pré-requisitos & Setup do Automa',
        durationLabel: '1,5 min',
        coreIdea:
          'O Automa 1.1 exige as regras do Unofficial Patch 3.2 e substitui habilidades de Herói pelo Starting Bonus + 3 Hero Priorities.',
        tableSteps: [
          'Remova do jogo as Bênçãos Bluff (Hermes) e Attrition (Hades). Não use Hades Active nem Atlas.',
          'Escolha o Herói do Automa no App e clique em "Região Inicial" — o App consulta a Tabela dos 9 Heróis e sorteia a Região inicial pelo Automa Die.',
          'Automas sempre draftam, posicionam e jogam os primeiros turnos antes dos jogadores humanos. Heracles (Str), Achilles (Spd) e Hector (Ldr) começam com o atributo do bônus em 3.',
        ],
        commonMistake:
          'Aplicar a Habilidade Especial do Herói no Automa — no Automa 1.1 ele usa o Starting Bonus e ignora a habilidade especial.',
      },
      {
        id: 'aut-t2',
        stepNumber: 2,
        title: 'Fluxo de Turno: Prayer → Planning Scores → Automa Die',
        durationLabel: '2 min',
        coreIdea:
          'O App elimina 90% da matemática: basta atualizar os números do Automa e rolar o Automa Die!',
        tableSteps: [
          '1. Prayer: se tiver Priest, envia ao Monumento da maior Hero Priority cujo Atributo ainda esteja abaixo da Priority.',
          '2. Planning Scores: atualize o estado do Automa no App e clique em "Rolar Automa Die". O App calcula os scores 0–7, filtra ações indisponíveis, aplica regra de 7s / Build Monument automático (4 usadas ou <3 ações >0) e mostra Planned Action + Supporting Action!',
          '3. Resolva Hero Movement (guiado pela Supporting Action), Hoplite Movement e a Special Action (ações da linha superior — Prepare/Hunt/Usurp — rodam ANTES do Hoplite Movement!).',
        ],
        commonMistake:
          'Executar Hoplite Movement antes de Prepare/Hunt/Usurp: no Automa 1.1, ações da linha superior sempre ocorrem ANTES de Hoplite Movement.',
      },
      {
        id: 'aut-t3',
        stepNumber: 3,
        title: 'Failed Actions, Hero Realignment & Endgame King of Kings (VP)',
        durationLabel: '1,5 min',
        coreIdea:
          'Quando uma ação falha, o Automa aprende e muda de estratégia; no King of Kings, a vitória vira pontuação VP!',
        tableSteps: [
          'Se a Planned Action não puder ser executada no mapa, clique em "Ação Falhou" no App: quando os Failed Action Markers esgotam, dispara automaticamente o Hero Realignment (ajustando Leadership/Strength/Speed Priority + 1 Combat Card!).',
          'Batalhas e Caçadas do Automa são simplificadas: Artefatos viram +1 ataque/+1 wound livre; Bênçãos viram +1 defesa/-1 Pop Neutra; em Batalha o Automa sempre sofre 1 baixa fixa (salvo se só tiver 1 Hoplite e vencer).',
          'Quando King of Kings termina (3 tokens removidos), use a aba "King of Kings VP" do App: 1VP/Pop + 2VP/Região de Land + 3VP/Templo + 5VP/Glory + 8VP/Monstro (Automa vence empates!).',
        ],
        commonMistake:
          'Declarar vitória direta para quem controla o Monumento ativado no King of Kings — no Automa 1.1 ele dispara a contagem final de Pontos de Vitória (VP)!',
      },
    ],
  },
];
