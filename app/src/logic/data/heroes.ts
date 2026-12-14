import type { HeroSpec } from '../../models/entities';

export const HERO_CATALOG: readonly HeroSpec[] = [
  {
    id: 'achilles',
    name: 'Achilles',
    ptBrName: 'Aquiles',
    source: 'base',
    specialAbility:
      'Adicione a Speed ou Strength de Aquiles (o que for menor) à Força do seu Exército em Batalha no mesmo Território que ele.',
    startingBonus: 'Aquiles inicia o jogo com Speed 2.',
    initialStatBoost: { speed: 1 },
  },
  {
    id: 'heracles',
    name: 'Heracles',
    ptBrName: 'Hércules',
    source: 'base',
    specialAbility:
      'No início do seu turno, você pode descartar 1 Glory Token para comprar 2 Neutral Artifacts. Escolha 1 e embaralhe o outro de volta.',
    startingBonus: 'Hércules começa com Strength 2.',
    initialStatBoost: { strength: 1 },
  },
  {
    id: 'perseus',
    name: 'Perseus',
    ptBrName: 'Perseu',
    source: 'base',
    specialAbility:
      'Após usar a Ação Especial Prepare, coloque Perseu em qualquer Região do Mapa (não pode iniciar uma Quest desta forma).',
    startingBonus: 'Comece o jogo com o Glory Token da cor do seu Território inicial.',
  },
  {
    id: 'helena',
    name: 'Helena',
    ptBrName: 'Helena',
    source: 'base',
    specialAbility:
      'Hoplites inimigos não podem entrar na Região onde Helena estiver, a menos que o Herói inimigo também esteja na mesma Região.',
    startingBonus: 'Compre 3 Neutral Artifacts e comece com 1 deles. Embaralhe os outros de volta.',
  },
  {
    id: 'leonidas',
    name: 'Leonidas',
    ptBrName: 'Leônidas',
    source: 'stretch-goal',
    specialAbility:
      'During Battle, your Combat Cards gain +1 Strength per each Casualty Symbol on them.',
    startingBonus: 'Leonidas starts with 2 Combat Cards.',
    errataNote:
      '1ª tiragem/protótipo KS indicava apenas +1 por carta com símbolo de baixa. Adotada a versão retail revisada (+1 por cada Casualty Symbol).',
    up32Note:
      'No Unofficial Patch 3.2, Starting Bonus é ignorado e todos os atributos começam em 2.',
  },
  {
    id: 'odysseus',
    name: 'Odysseus',
    ptBrName: 'Odisseu',
    source: 'dark-ages',
    specialAbility:
      'Quando Odysseus está em uma Região com City/Sparta, a Population Strength dessa Região é reduzida em 1 para você.',
    startingBonus:
      'No início da partida, Odysseus pode ser posicionado em uma Região diferente dos seus Hoplites iniciais.',
    up32Note: 'No UP 3.2, o bônus também vale em ações de Usurp.',
  },
  {
    id: 'cleito',
    name: 'Cleito',
    ptBrName: 'Cleito',
    source: 'dark-ages',
    specialAbility:
      'Em vez de executar a Regular Action Hero Movement, você pode curar 1 Injury em Cleito.',
    startingBonus: 'Cleito começa com 1 Priest no seu Priest Pool.',
  },
  {
    id: 'cassandra',
    name: 'Cassandra',
    ptBrName: 'Cassandra',
    source: 'kronos',
    specialAbility:
      'Após qualquer Blessing Draft, compre 1 Blessing Card adicional. Você pode trocá-la pela carta pega no Draft ou descartá-la.',
    startingBonus:
      'Cassandra começa com 1 Hoplite e coloca um Control Token na sua Região inicial independentemente da Population Strength.',
    up32Note: 'No UP 3.2, troca entre face-up e não ativa se escolher Priest.',
  },
  {
    id: 'hector',
    name: 'Hector',
    ptBrName: 'Heitor',
    source: 'troy',
    specialAbility: 'Seus Hoplites Fortificados recebem +1 Army Strength adicional em Batalha.',
    startingBonus: 'Hector começa com Leadership 2.',
    initialStatBoost: { leadership: 1 },
  },
];
