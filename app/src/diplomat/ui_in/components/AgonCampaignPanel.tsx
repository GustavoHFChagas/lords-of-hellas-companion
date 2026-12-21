import { useMemo, useRef, useState } from 'react';
import type { HeroId } from '../../../models/entities';
import type { RulesetId } from '../../../models/ruleset';
import type { AgonDifficulty, AgonState } from '../../../models/agon';
import type {
  AgonCampaignLength,
  AgonCampaignSetupConfig,
  AgonCampaignState,
  AgonVictoryMethod,
} from '../../../models/agonCampaign';
import {
  AGON_DOCTRINES,
  AGON_HERO_SIGNATURES,
  projectAgonMapViewModel,
} from '../../../controllers/agonController';
import {
  AGON_CAMPAIGN_RELICS,
  AGON_NEMESIS_TRAITS,
  dispatchAgonCampaignAction,
  exportAgonCampaignJson,
  getAgonCampaignScore,
  getDecreeForAct,
  getEffectiveActDifficulty,
  importAgonCampaignJson,
  startNewAgonCampaign,
} from '../../../controllers/agonCampaignController';
import { HeroCrest } from './HellasArtwork';
import {
  Crown,
  Dices,
  Download,
  Flame,
  MapPin,
  Play,
  RotateCcw,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Upload,
} from 'lucide-react';

interface AgonCampaignPanelProps {
  readonly campaign: AgonCampaignState | null;
  readonly activeMatch: AgonState;
  readonly onCommitCampaign: (next: AgonCampaignState) => void;
  readonly onLaunchActMatch: (campaign: AgonCampaignState) => void;
}

const VICTORY_METHOD_OPTIONS: readonly {
  id: AgonVictoryMethod;
  label: string;
  scarPreview: string;
}[] = [
  { id: 'lands', label: '2 Lands (Warlord)', scarPreview: 'Bastião Dourado (Fortificada)' },
  { id: 'temples', label: '5 Templos (Favored)', scarPreview: 'Santuário Consagrado (+Templo)' },
  { id: 'monsters', label: '3 Monstros (Slayer)', scarPreview: 'Covil de Sangue (+Monstro)' },
  { id: 'king-of-kings', label: 'King of Kings (3t)', scarPreview: 'Pedestal Divino (Monumento +1)' },
];

export function AgonCampaignPanel({
  campaign,
  activeMatch,
  onCommitCampaign,
  onLaunchActMatch,
}: AgonCampaignPanelProps) {
  const [showNewForm, setShowNewForm] = useState<boolean>(!campaign);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Setup de Nova Crônica
  const [cfgTitle, setCfgTitle] = useState<string>('Crônicas de Hellas');
  const [cfgHero, setCfgHero] = useState<HeroId>('leonidas');
  const [cfgLength, setCfgLength] = useState<AgonCampaignLength>(3);
  const [cfgDiff, setCfgDiff] = useState<AgonDifficulty>(activeMatch.difficulty);
  const [cfgRuleset, setCfgRuleset] = useState<RulesetId>(activeMatch.ruleset);
  const [cfgArchons, setCfgArchons] = useState<2 | 3>(2);
  const [cfgAtlantis, setCfgAtlantis] = useState<boolean>(activeMatch.useAtlantisMap);
  const [cfgTroy, setCfgTroy] = useState<boolean>(activeMatch.useTroyMap);

  // Registro de Resultado do Ato Atual
  const [resWinner, setResWinner] = useState<'player' | 'archon'>('player');
  const [resArchonId, setResArchonId] = useState<string>(campaign?.nemesisRoster[0]?.id ?? '');
  const [resMethod, setResMethod] = useState<AgonVictoryMethod>('lands');
  const [resScarRegion, setResScarRegion] = useState<string>('attica');

  const mapVm = useMemo(() => projectAgonMapViewModel(activeMatch), [activeMatch]);
  const score = useMemo(() => (campaign ? getAgonCampaignScore(campaign) : null), [campaign]);
  const decree = useMemo(
    () => (campaign ? getDecreeForAct(campaign.length, campaign.currentAct) : null),
    [campaign],
  );

  const handleCreateCampaign = () => {
    const config: AgonCampaignSetupConfig = {
      title: cfgTitle,
      playerHeroId: cfgHero,
      length: cfgLength,
      baseDifficulty: cfgDiff,
      ruleset: cfgRuleset,
      archonsPerAct: cfgArchons,
      useAtlantisMap: cfgAtlantis,
      useTroyMap: cfgTroy,
    };
    const fresh = startNewAgonCampaign(config);
    onCommitCampaign(fresh);
    setResArchonId(fresh.nemesisRoster[0]?.id ?? '');
    setShowNewForm(false);
  };

  const handleExport = () => {
    if (!campaign) return;
    const json = exportAgonCampaignJson(campaign);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lords-of-hellas-agon-chronicle-${campaign.campaignId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (file: File) => {
    try {
      setImportError(null);
      const text = await file.text();
      const loaded = importAgonCampaignJson(text);
      onCommitCampaign(loaded);
      setShowNewForm(false);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Falha ao importar Crônica.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho da Crônica */}
      <div className="hellas-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4A14A]/50 p-4">
        <div>
          <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Modo Campanha Solo do AGÔN · Sistema Nemesis, Relíquias &amp; Cicatrizes no Mapa
          </p>
          <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B] sm:text-3xl">
            {campaign ? campaign.title : 'Crônicas dos Arcontes (3 ou 5 Atos)'}
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {campaign && (
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4A14A]/50 bg-[#0d1014] px-2.5 text-xs font-semibold text-[#F0CC7B]"
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-xs font-semibold text-stone-200"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar
          </button>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-950/60 px-3 text-xs font-bold text-amber-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {campaign ? 'Nova Crônica' : 'Criar Crônica'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImport(f);
            }}
          />
        </div>
      </div>

      {importError && (
        <div className="rounded-xl border border-rose-500/60 bg-rose-950/50 p-3 text-xs text-rose-100">
          {importError}
        </div>
      )}

      {/* Formulário de Criação de Nova Crônica */}
      {showNewForm && (
        <section className="hellas-panel space-y-4 rounded-2xl border border-cyan-400/50 p-4 text-xs">
          <div>
            <h4 className="font-display text-2xl font-bold uppercase text-cyan-200">
              Forjar Nova Crônica dos Arcontes
            </h4>
            <p className="text-stone-300">
              Jogue uma saga interligada de <strong>3 ou 5 Atos</strong>: suas vitórias concedem{' '}
              <strong>Relíquias permanentes</strong>, suas derrotas fazem Arcontes{' '}
              <strong>Ascenderem como Nemesis</strong> e cada Ato deixa uma{' '}
              <strong>Cicatriz permanente no Mapa Real</strong>!
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Nome da Crônica</span>
              <input
                type="text"
                value={cfgTitle}
                onChange={(e) => setCfgTitle(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              />
            </label>

            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Seu Herói da Campanha</span>
              <select
                value={cfgHero}
                onChange={(e) => setCfgHero(e.target.value as HeroId)}
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              >
                {AGON_HERO_SIGNATURES.map((h) => (
                  <option key={h.heroId} value={h.heroId}>
                    {h.heroName} ({h.startingBonus})
                  </option>
                ))}
              </select>
            </label>

            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Extensão da Saga</p>
              <div className="grid grid-cols-2 gap-1.5">
                {([3, 5] as const).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setCfgLength(len)}
                    className={`min-h-[38px] rounded-lg border font-bold ${
                      cfgLength === len
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {len === 3 ? '3 Atos (Curta)' : '5 Atos (Épica)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Dificuldade Base</p>
              <div className="grid grid-cols-2 gap-1">
                {(['iniciado', 'estrategos', 'arconte', 'olimpiano'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCfgDiff(d)}
                    className={`min-h-[34px] rounded-lg border font-bold uppercase ${
                      cfgDiff === d
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Arcontes por Ato</p>
              <div className="grid grid-cols-2 gap-1.5">
                {([2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCfgArchons(n)}
                    className={`min-h-[38px] rounded-lg border font-bold ${
                      cfgArchons === n
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {n} Arcontes
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Ruleset Base</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(['official', 'up-3.2'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCfgRuleset(r)}
                    className={`min-h-[38px] rounded-lg border font-bold uppercase ${
                      cfgRuleset === r
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-700 bg-[#0d1014] px-3 py-2 text-stone-200">
              <input
                type="checkbox"
                checked={cfgAtlantis}
                onChange={(e) => setCfgAtlantis(e.target.checked)}
              />
              Mapa <strong>Atlantis</strong> (+3 Regiões)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-700 bg-[#0d1014] px-3 py-2 text-stone-200">
              <input
                type="checkbox"
                checked={cfgTroy}
                onChange={(e) => setCfgTroy(e.target.checked)}
              />
              Mapa <strong>Troy / Troad</strong> (+4 Regiões)
            </label>
          </div>

          <button
            type="button"
            onClick={handleCreateCampaign}
            className="hellas-btn-gold min-h-[46px] w-full rounded-xl font-display text-xl font-bold uppercase"
          >
            Iniciar Crônica ({cfgLength} Atos · {cfgHero.toUpperCase()})
          </button>
        </section>
      )}

      {/* Conteúdo da Crônica Ativa */}
      {campaign && score && decree && (
        <div className="space-y-4">
          {/* Linha do Tempo dos Atos */}
          <div className="hellas-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
            <div className="flex items-center gap-2.5">
              <HeroCrest heroId={campaign.playerHeroId} />
              <div>
                <p className="font-hud text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  Herói da Saga · {campaign.playerHeroId.toUpperCase()} · {campaign.ruleset.toUpperCase()}
                </p>
                <p className="font-display text-xl font-bold uppercase text-white">
                  Placar da Crônica: <span className="text-emerald-300">{score.playerWins}V</span> –{' '}
                  <span className="text-rose-300">{score.archonWins}D</span> ·{' '}
                  <span className="text-[#F0CC7B]">{score.totalGlory} Glória</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: campaign.length }, (_, i) => {
                const actNum = i + 1;
                const rec = campaign.actHistory.find((r) => r.actNumber === actNum);
                const isCurrent = !campaign.completed && campaign.currentAct === actNum;
                return (
                  <span
                    key={`act-pill-${actNum}`}
                    className={`rounded-lg border px-2.5 py-1 font-hud text-xs font-bold uppercase ${
                      rec
                        ? rec.winner === 'player'
                          ? 'border-emerald-400/60 bg-emerald-950/60 text-emerald-200'
                          : 'border-rose-400/60 bg-rose-950/60 text-rose-200'
                        : isCurrent
                          ? 'border-[#F0CC7B] bg-amber-950/60 text-[#F0CC7B]'
                          : 'border-stone-800 bg-[#0d1014] text-stone-500'
                    }`}
                  >
                    Ato {actNum}{' '}
                    {rec ? (rec.winner === 'player' ? '★' : '⚔') : isCurrent ? '⚡' : ''}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Tela de Conclusão Épica da Crônica */}
          {campaign.completed && (
            <section className="loh-ability-box space-y-3 rounded-2xl border-[#F0CC7B] p-5 text-center shadow-2xl">
              <Trophy className="mx-auto h-12 w-12 text-[#F0CC7B]" />
              <p className="font-hud text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                Crônica Encerrada · {campaign.length} Atos Completos
              </p>
              <h4 className="font-display text-3xl font-bold uppercase text-[#F0CC7B] sm:text-4xl">
                {score.title}
              </h4>
              <p className="mx-auto max-w-xl text-xs text-stone-200">{score.verdict}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-1 font-hud text-sm">
                <span className="rounded-xl border border-[#F0CC7B]/50 bg-amber-950/40 px-4 py-2 font-bold text-[#F0CC7B]">
                  Glória Final: {score.totalGlory}
                </span>
                <span className="rounded-xl border border-emerald-400/50 bg-emerald-950/40 px-4 py-2 font-bold text-emerald-200">
                  Vitórias: {score.playerWins}/{campaign.length}
                </span>
                <span className="rounded-xl border border-cyan-400/50 bg-cyan-950/40 px-4 py-2 font-bold text-cyan-200">
                  Relíquias: {campaign.unlockedRelicIds.length}
                </span>
              </div>
            </section>
          )}

          {/* Escolha de Relíquia Pendente após Vitória */}
          {campaign.pendingRelicChoices.length > 0 && (
            <section className="loh-ability-box space-y-3 rounded-2xl border-emerald-400/75 p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#F0CC7B]" />
                <h4 className="font-display text-2xl font-bold uppercase text-emerald-200">
                  Recompensa de Vitória — Escolha 1 Relíquia Helênica Permanente!
                </h4>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {campaign.pendingRelicChoices.map((rid) => {
                  const relic = AGON_CAMPAIGN_RELICS.find((r) => r.id === rid);
                  if (!relic) return null;
                  return (
                    <button
                      key={relic.id}
                      type="button"
                      onClick={() =>
                        onCommitCampaign(
                          dispatchAgonCampaignAction(campaign, {
                            type: 'CLAIM_RELIC',
                            relicId: relic.id,
                          }),
                        )
                      }
                      className="rounded-xl border border-[#F0CC7B]/60 bg-[#12161d] p-3.5 text-left transition hover:-translate-y-0.5 hover:border-emerald-400"
                    >
                      <p className="font-hud text-[10px] font-bold uppercase tracking-widest text-amber-300">
                        Bênção de {relic.godOrigin}
                      </p>
                      <p className="font-display text-xl font-bold uppercase text-white">
                        {relic.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-200">{relic.effect}</p>
                      <span className="mt-2.5 inline-block rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-200">
                        Reivindicar Relíquia →
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Ato Atual + Decreto + Lançar Partida & Registrar Resultado */}
          {!campaign.completed && (
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="hellas-panel flex flex-col justify-between space-y-3 rounded-2xl border border-amber-400/50 p-4 text-xs">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-hud text-[11px] font-bold uppercase tracking-widest text-amber-300">
                      <ScrollText className="h-4 w-4" />
                      Ato {campaign.currentAct} de {campaign.length}
                    </span>
                    <span className="rounded-full border border-cyan-400/50 bg-cyan-950/50 px-2.5 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-200">
                      Dificuldade: {getEffectiveActDifficulty(campaign).toUpperCase()}
                    </span>
                  </div>
                  <h4 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                    {decree.title}
                  </h4>
                  <p className="italic text-stone-300">&ldquo;{decree.epigraph}&rdquo;</p>
                  <div className="rounded-xl border border-amber-500/45 bg-amber-950/25 p-3 text-amber-100">
                    <strong>{decree.tableRule}</strong>
                    <p className="mt-1 text-[11px] text-amber-200/80">{decree.bonusDifficultyNote}</p>
                  </div>
                  {campaign.vengeanceTokens > 0 && (
                    <div className="rounded-xl border border-cyan-400/50 bg-cyan-950/35 p-2.5 text-cyan-100">
                      <Flame className="mr-1 inline h-4 w-4 text-cyan-300" />
                      <strong>Voto de Vingança ({campaign.vengeanceTokens}):</strong> comece este
                      Ato com +{campaign.vengeanceTokens} Combat Card(s) extra(s) na mão inicial!
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    disabled={campaign.pendingRelicChoices.length > 0}
                    onClick={() => onLaunchActMatch(campaign)}
                    className="hellas-btn-gold inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl px-4 font-display text-lg font-bold uppercase disabled:opacity-45"
                  >
                    <Play className="h-5 w-5" />
                    Jogar Ato {campaign.currentAct} no AGÔN
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCommitCampaign(
                        dispatchAgonCampaignAction(campaign, { type: 'REROLL_NEXT_ACT_ROSTER' }),
                      )
                    }
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-stone-700 bg-[#0d1014] px-3 text-xs font-bold text-stone-200 hover:border-cyan-400"
                    title="Sortear novos desafiantes para slots sem vitórias (preserva Nemesis)"
                  >
                    <Dices className="h-4 w-4" />
                    Novos Rivais
                  </button>
                </div>
              </section>

              {/* Registrar Resultado do Ato */}
              <section className="hellas-panel space-y-3 rounded-2xl border border-cyan-400/40 p-4 text-xs">
                <h4 className="flex items-center gap-1.5 font-display text-2xl font-bold uppercase text-cyan-200">
                  <Crown className="h-5 w-5 text-[#F0CC7B]" />
                  Encerrar &amp; Registrar Ato {campaign.currentAct}
                </h4>
                <p className="text-stone-300">
                  Ao concluir a partida na mesa, registre o desfecho para gravar a{' '}
                  <strong>Cicatriz no Mapa</strong>, desbloquear <strong>Relíquias</strong> ou{' '}
                  <strong>Ascender um Nemesis</strong>:
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setResWinner('player')}
                    className={`min-h-[40px] rounded-xl border font-bold ${
                      resWinner === 'player'
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    ★ Vitória Sua ({campaign.playerHeroId.toUpperCase()})
                  </button>
                  <button
                    type="button"
                    onClick={() => setResWinner('archon')}
                    className={`min-h-[40px] rounded-xl border font-bold ${
                      resWinner === 'archon'
                        ? 'border-rose-400 bg-rose-600 text-white'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    ⚔ Vitória de um Arconte
                  </button>
                </div>

                {resWinner === 'archon' && (
                  <label className="block space-y-1">
                    <span className="font-bold uppercase text-rose-200">
                      Qual Arconte Venceu (vai Ascender como Nemesis)?
                    </span>
                    <select
                      value={resArchonId || campaign.nemesisRoster[0]?.id || ''}
                      onChange={(e) => setResArchonId(e.target.value)}
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
                    >
                      {campaign.nemesisRoster.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.heroId.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="font-bold uppercase text-stone-300">Condição de Vitória</span>
                    <select
                      value={resMethod}
                      onChange={(e) => setResMethod(e.target.value as AgonVictoryMethod)}
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                    >
                      {VICTORY_METHOD_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-bold uppercase text-stone-300">
                      Região da Cicatriz Permanente
                    </span>
                    <select
                      value={resScarRegion}
                      onChange={(e) => setResScarRegion(e.target.value)}
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                    >
                      {mapVm.activeRegions.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <p className="rounded-lg border border-stone-800 bg-[#0c1015] px-3 py-1.5 text-[11px] text-amber-200">
                  <MapPin className="mr-1 inline h-3.5 w-3.5" />
                  Cicatriz gerada:{' '}
                  <strong>
                    {VICTORY_METHOD_OPTIONS.find((o) => o.id === resMethod)?.scarPreview}
                  </strong>
                </p>

                <button
                  type="button"
                  disabled={campaign.pendingRelicChoices.length > 0}
                  onClick={() =>
                    onCommitCampaign(
                      dispatchAgonCampaignAction(campaign, {
                        type: 'RECORD_ACT_RESULT',
                        winner: resWinner,
                        winningArchonId:
                          resWinner === 'archon'
                            ? resArchonId || campaign.nemesisRoster[0]?.id || null
                            : null,
                        victoryMethod: resMethod,
                        roundsPlayed: activeMatch.roundNumber,
                        scarRegionId: resScarRegion,
                      }),
                    )
                  }
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 font-display text-lg font-bold uppercase text-white disabled:opacity-45"
                >
                  <Swords className="h-4 w-4" />
                  Registrar Desfecho do Ato {campaign.currentAct}
                </button>
              </section>
            </div>
          )}

          {/* Elenco Nemesis dos Arcontes */}
          <section className="hellas-panel space-y-3 rounded-2xl p-4">
            <h4 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              Arcontes da Crônica (Sistema Nemesis)
            </h4>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {campaign.nemesisRoster.map((archon) => {
                const doc = AGON_DOCTRINES.find((d) => d.id === archon.doctrineId);
                return (
                  <article
                    key={archon.id}
                    className={`rounded-xl border p-3 text-xs ${
                      archon.victories > 0
                        ? 'border-rose-400/65 bg-rose-950/25'
                        : 'border-stone-800 bg-[#0d1014]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <HeroCrest heroId={archon.heroId} />
                      <div>
                        <p className="font-hud text-[10px] font-bold uppercase text-amber-300">
                          {doc?.name ?? archon.doctrineId} · {archon.victories}V / {archon.defeats}D
                        </p>
                        <p className="font-display text-xl font-bold uppercase text-white">
                          {archon.name} ({archon.heroId.toUpperCase()})
                        </p>
                      </div>
                    </div>
                    {archon.traitIds.length > 0 ? (
                      <div className="mt-2 space-y-1.5">
                        {archon.traitIds.map((tid) => {
                          const trait = AGON_NEMESIS_TRAITS.find((t) => t.id === tid);
                          if (!trait) return null;
                          return (
                            <div
                              key={tid}
                              className="rounded-lg border border-rose-500/45 bg-rose-950/50 p-2 text-[11px] text-rose-100"
                            >
                              <strong className="uppercase text-rose-200">
                                ★ NEMESIS · {trait.title}:
                              </strong>{' '}
                              {trait.bonusRule}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2 text-[11px] text-stone-400">
                        Sem Ascensão ainda. Se vencer um Ato, ganha um Trait Nemesis permanente!
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* Relíquias Desbloqueadas & Cicatrizes Permanentes no Mapa */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="hellas-panel space-y-2.5 rounded-2xl p-4 text-xs">
              <h4 className="flex items-center gap-1.5 font-display text-xl font-bold uppercase text-emerald-300">
                <Shield className="h-4 w-4" />
                Relíquias Helênicas Ativas ({campaign.unlockedRelicIds.length})
              </h4>
              {campaign.unlockedRelicIds.length === 0 ? (
                <p className="text-stone-400">
                  Vença um Ato para escolher sua primeira Relíquia permanente.
                </p>
              ) : (
                <div className="space-y-2">
                  {campaign.unlockedRelicIds.map((rid) => {
                    const relic = AGON_CAMPAIGN_RELICS.find((r) => r.id === rid);
                    if (!relic) return null;
                    return (
                      <div
                        key={rid}
                        className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2.5"
                      >
                        <p className="font-display text-base font-bold uppercase text-[#F0CC7B]">
                          {relic.name} ({relic.godOrigin})
                        </p>
                        <p className="text-stone-200">{relic.effect}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="hellas-panel space-y-2.5 rounded-2xl p-4 text-xs">
              <h4 className="flex items-center gap-1.5 font-display text-xl font-bold uppercase text-amber-300">
                <MapPin className="h-4 w-4" />
                Cicatrizes Permanentes no Mapa ({campaign.mapScars.length})
              </h4>
              {campaign.mapScars.length === 0 ? (
                <p className="text-stone-400">
                  Cada Ato concluído deixa uma marca histórica aplicada automaticamente ao Mapa Real
                  dos Atos seguintes.
                </p>
              ) : (
                <div className="space-y-2">
                  {campaign.mapScars.map((scar) => (
                    <div
                      key={scar.id}
                      className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-2.5"
                    >
                      <p className="font-display text-base font-bold uppercase text-white">
                        Ato {scar.actNumber} · Região: {scar.regionId}
                      </p>
                      <p className="text-stone-200">{scar.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
