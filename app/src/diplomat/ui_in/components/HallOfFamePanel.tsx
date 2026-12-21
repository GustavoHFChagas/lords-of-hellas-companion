import { useMemo, useRef, useState } from 'react';
import type { HeroId, HeroSpec } from '../../../models/entities';
import type { HistoryModeId, MatchHistoryEntry, MatchHistoryOutcome } from '../../../models/matchHistory';
import type { RulesetId } from '../../../models/ruleset';
import {
  createAndAppendHistoryEntry,
  deleteHistoryEntry,
  exportFullAppBackupJson,
  getHistoryStats,
  importFullAppBackupJson,
} from '../../../controllers/historyController';
import { HeroCrest } from './HellasArtwork';
import {
  Database,
  Download,
  Flame,
  Plus,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';

interface HallOfFamePanelProps {
  readonly entries: readonly MatchHistoryEntry[];
  readonly heroes: readonly HeroSpec[];
  readonly onCommitEntries: (next: readonly MatchHistoryEntry[]) => void;
  readonly onBackupRestored: () => Promise<void>;
}

const MODE_LABELS: Record<HistoryModeId, string> = {
  'agon-archons': 'AGÔN (Arcontes)',
  competitive: 'Competitivo Base',
  'competitive-up32': 'Competitivo UP 3.2',
  'persian-invasion': 'Persian Invasion (Solo)',
  'kronos-extinction': 'Kronos A.I. Extinction',
  'steelheart-automa': 'Automa 1.1',
};

const VICTORY_PRESETS = [
  '2 Lands (Warlord of Hellas)',
  '5 Templos (Favored of the Gods)',
  '3 Monstros (Monster Slayer)',
  'King of Kings (3 Turnos)',
  'Campanha / Ato Concluído',
  'Kronos Derrotado / 4 Lands',
] as const;

export function HallOfFamePanel({
  entries,
  heroes,
  onCommitEntries,
  onBackupRestored,
}: HallOfFamePanelProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [modeFilter, setModeFilter] = useState<'all' | HistoryModeId>('all');

  const [formMode, setFormMode] = useState<HistoryModeId>('agon-archons');
  const [formRuleset, setFormRuleset] = useState<RulesetId>('official');
  const [formHero, setFormHero] = useState<HeroId>('leonidas');
  const [formOutcome, setFormOutcome] = useState<MatchHistoryOutcome>('victory');
  const [formVictoryCond, setFormVictoryCond] = useState<string>(VICTORY_PRESETS[0]);
  const [formRounds, setFormRounds] = useState<number>(6);
  const [formOpponents, setFormOpponents] = useState<string>('Hegemon + Caçador');
  const [formNotes, setFormNotes] = useState<string>('');

  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => getHistoryStats(entries), [entries]);
  const visibleEntries = useMemo(
    () => (modeFilter === 'all' ? entries : entries.filter((e) => e.modeId === modeFilter)),
    [entries, modeFilter],
  );

  const handleSaveEntry = () => {
    const next = createAndAppendHistoryEntry(entries, {
      modeId: formMode,
      ruleset: formRuleset,
      heroId: formHero,
      outcome: formOutcome,
      victoryCondition: formVictoryCond,
      rounds: formRounds,
      opponentsSummary: formOpponents,
      notes: formNotes,
    });
    onCommitEntries(next);
    setFormNotes('');
    setShowAddForm(false);
  };

  const handleExportFullBackup = async () => {
    try {
      setBackupError(null);
      const json = await exportFullAppBackupJson();
      const dateStr = new Date().toISOString().slice(0, 10);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lords-of-hellas-backup-completo-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupStatus('Backup completo exportado com sucesso (todas as sessões + Hall of Fame)!');
    } catch (err) {
      setBackupError(err instanceof Error ? err.message : 'Falha ao exportar backup.');
    }
  };

  const handleImportFullBackup = async (file: File) => {
    try {
      setBackupError(null);
      setBackupStatus(null);
      const text = await file.text();
      const count = await importFullAppBackupJson(text);
      await onBackupRestored();
      setBackupStatus(`✓ Backup restaurado com sucesso! ${count} sessão(ões) sincronizada(s) no IndexedDB.`);
    } catch (err) {
      setBackupError(err instanceof Error ? err.message : 'Falha ao restaurar backup JSON.');
    }
  };

  return (
    <div className="space-y-4">
      {/* KPIs do Hall of Fame */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="hellas-panel rounded-2xl border border-[#D4A14A]/45 p-4 text-center">
          <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-stone-400">
            Partidas Registradas
          </p>
          <p className="mt-1 font-hud text-4xl font-bold text-[#F0CC7B]">{stats.totalMatches}</p>
        </div>
        <div className="hellas-panel rounded-2xl border border-emerald-400/40 p-4 text-center">
          <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-stone-400">
            Aproveitamento
          </p>
          <p className="mt-1 font-hud text-4xl font-bold text-emerald-300">{stats.winRatePct}%</p>
          <p className="text-[11px] text-stone-400">
            {stats.victories}V · {stats.defeats}D
          </p>
        </div>
        <div className="hellas-panel rounded-2xl border border-orange-400/40 p-4 text-center">
          <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-stone-400">
            Melhor Sequência
          </p>
          <p className="mt-1 inline-flex items-center gap-1 font-hud text-4xl font-bold text-orange-300">
            <Flame className="h-6 w-6" />
            {stats.bestWinStreak}
          </p>
        </div>
        <div className="hellas-panel flex flex-col items-center justify-center rounded-2xl border border-cyan-400/40 p-4 text-center">
          <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-stone-400">
            Herói Favorito
          </p>
          {stats.favoriteHeroId ? (
            <div className="mt-1.5 flex items-center gap-2">
              <HeroCrest heroId={stats.favoriteHeroId} />
              <span className="font-display text-2xl font-bold uppercase text-cyan-200">
                {stats.favoriteHeroId}
              </span>
            </div>
          ) : (
            <p className="mt-2 text-xs text-stone-500">—</p>
          )}
        </div>
      </div>

      {/* Ação Principal: Registrar Partida + Backup Geral */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="hellas-panel flex flex-col justify-between space-y-3 rounded-2xl border border-[#D4A14A]/45 p-4 text-xs">
          <div>
            <h3 className="flex items-center gap-1.5 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              <Trophy className="h-5 w-5" />
              Registrar Nova Partida no Hall of Fame
            </h3>
            <p className="mt-0.5 text-stone-300">
              Acompanhe suas vitórias e derrotas por Herói, Modo de Jogo e Doutrinas enfrentadas —
              salvo 100% offline em IndexedDB.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="hellas-btn-gold inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl font-display text-lg font-bold uppercase"
          >
            <Plus className="h-5 w-5" />
            {showAddForm ? 'Fechar Formulário' : 'Registrar Resultado de Partida'}
          </button>
        </section>

        {/* Backup Geral Unificado */}
        <section className="hellas-panel flex flex-col justify-between space-y-3 rounded-2xl border border-cyan-400/45 p-4 text-xs">
          <div>
            <h3 className="flex items-center gap-1.5 font-display text-2xl font-bold uppercase text-cyan-200">
              <Database className="h-5 w-5" />
              Backup Geral Offline (Celular ↔ Tablet ↔ PC)
            </h3>
            <p className="mt-0.5 text-stone-300">
              Exporte ou restaure <strong>TODAS</strong> as sessões ativas (Competitivo, Campanha
              Persa, Kronos, AGÔN, Crônicas e Hall of Fame) em um único arquivo <code>.json</code>.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleExportFullBackup()}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#F0CC7B]/60 bg-amber-950/45 px-3 font-display text-base font-bold uppercase text-[#F0CC7B] hover:bg-amber-900/50"
            >
              <Download className="h-4 w-4" />
              Exportar Tudo
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-950/45 px-3 font-display text-base font-bold uppercase text-cyan-100 hover:bg-cyan-900/50"
            >
              <Upload className="h-4 w-4" />
              Restaurar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportFullBackup(f);
              }}
            />
          </div>
          {backupStatus && (
            <p className="rounded-lg border border-emerald-400/50 bg-emerald-950/40 px-3 py-1.5 font-semibold text-emerald-200">
              <ShieldCheck className="mr-1 inline h-4 w-4" />
              {backupStatus}
            </p>
          )}
          {backupError && (
            <p className="rounded-lg border border-rose-500/50 bg-rose-950/45 px-3 py-1.5 font-semibold text-rose-200">
              {backupError}
            </p>
          )}
        </section>
      </div>

      {/* Formulário de Registro */}
      {showAddForm && (
        <section className="hellas-panel space-y-3 rounded-2xl border border-[#F0CC7B]/60 p-4 text-xs">
          <h4 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
            Detalhes da Partida
          </h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Modo de Jogo</span>
              <select
                value={formMode}
                onChange={(e) => setFormMode(e.target.value as HistoryModeId)}
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              >
                {(Object.keys(MODE_LABELS) as HistoryModeId[]).map((id) => (
                  <option key={id} value={id}>
                    {MODE_LABELS[id]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Seu Herói</span>
              <select
                value={formHero}
                onChange={(e) => setFormHero(e.target.value as HeroId)}
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              >
                {heroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Resultado</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setFormOutcome('victory')}
                  className={`min-h-[38px] rounded-lg border font-bold ${
                    formOutcome === 'victory'
                      ? 'border-emerald-400 bg-emerald-600 text-white'
                      : 'border-stone-700 bg-[#0d1014] text-stone-300'
                  }`}
                >
                  ★ Vitória
                </button>
                <button
                  type="button"
                  onClick={() => setFormOutcome('defeat')}
                  className={`min-h-[38px] rounded-lg border font-bold ${
                    formOutcome === 'defeat'
                      ? 'border-rose-400 bg-rose-600 text-white'
                      : 'border-stone-700 bg-[#0d1014] text-stone-300'
                  }`}
                >
                  ⚔ Derrota
                </button>
              </div>
            </div>

            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Condição de Vitória</span>
              <select
                value={formVictoryCond}
                onChange={(e) => setFormVictoryCond(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              >
                {VICTORY_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Ruleset &amp; Rodadas</span>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={formRuleset}
                  onChange={(e) => setFormRuleset(e.target.value as RulesetId)}
                  className="min-h-[38px] rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                >
                  <option value="official">Official</option>
                  <option value="up-3.2">UP 3.2</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={formRounds}
                  onChange={(e) => setFormRounds(Math.max(1, Number(e.target.value) || 1))}
                  className="min-h-[38px] rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                  title="Número de rodadas"
                />
              </div>
            </label>

            <label className="space-y-1">
              <span className="font-bold uppercase text-stone-300">Rivais / Doutrinas</span>
              <input
                type="text"
                value={formOpponents}
                onChange={(e) => setFormOpponents(e.target.value)}
                placeholder="Ex.: Espartano + Oráculo, ou Mesa 4p"
                className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-bold uppercase text-stone-300">Notas da Partida (opcional)</span>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Momento épico, virada de Húbris, combo de cartas..."
              className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 text-white"
            />
          </label>

          <button
            type="button"
            onClick={handleSaveEntry}
            className="hellas-btn-gold min-h-[44px] w-full rounded-xl font-display text-lg font-bold uppercase"
          >
            Salvar no Hall of Fame
          </button>
        </section>
      )}

      {/* Desempenho por Herói e por Modo */}
      {stats.totalMatches > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="hellas-panel space-y-2.5 rounded-2xl p-4 text-xs">
            <h4 className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
              Ranking por Herói
            </h4>
            <div className="space-y-1.5">
              {stats.byHero.map((h) => (
                <div
                  key={h.heroId}
                  className="flex items-center justify-between rounded-xl border border-stone-800 bg-[#0d1014] px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <HeroCrest heroId={h.heroId} />
                    <span className="font-display text-lg font-bold uppercase text-white">
                      {h.heroId}
                    </span>
                  </div>
                  <span className="font-hud text-sm font-bold text-emerald-300">
                    {h.wins}/{h.played} ({h.winRatePct}%)
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="hellas-panel space-y-2.5 rounded-2xl p-4 text-xs">
            <h4 className="font-display text-xl font-bold uppercase text-cyan-200">
              Aproveitamento por Modo
            </h4>
            <div className="space-y-1.5">
              {stats.byMode.map((m) => (
                <div
                  key={m.modeId}
                  className="flex items-center justify-between rounded-xl border border-stone-800 bg-[#0d1014] px-3 py-2"
                >
                  <span className="font-semibold text-stone-100">{MODE_LABELS[m.modeId]}</span>
                  <span className="font-hud text-sm font-bold text-[#F0CC7B]">
                    {m.wins}/{m.played} ({m.winRatePct}%)
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Histórico Cronológico */}
      <section className="hellas-panel space-y-3 rounded-2xl p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
            Histórico de Partidas ({visibleEntries.length})
          </h4>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setModeFilter('all')}
              className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                modeFilter === 'all'
                  ? 'hellas-btn-gold'
                  : 'border-stone-700 bg-[#0d1014] text-stone-300'
              }`}
            >
              Todos
            </button>
            {(Object.keys(MODE_LABELS) as HistoryModeId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setModeFilter(id)}
                className={`rounded-lg border px-2 py-1 text-[11px] font-bold ${
                  modeFilter === id
                    ? 'hellas-btn-gold'
                    : 'border-stone-700 bg-[#0d1014] text-stone-300'
                }`}
              >
                {MODE_LABELS[id]}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <p className="rounded-xl border border-stone-800 bg-[#0d1014] p-4 text-center text-stone-400">
            Nenhuma partida registrada ainda neste filtro. Clique em &ldquo;Registrar Resultado de
            Partida&rdquo; após sua próxima sessão na mesa!
          </p>
        ) : (
          <div className="space-y-2">
            {visibleEntries.map((entry) => (
              <article
                key={entry.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  entry.outcome === 'victory'
                    ? 'border-emerald-500/40 bg-emerald-950/15'
                    : 'border-rose-500/35 bg-rose-950/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HeroCrest heroId={entry.heroId} />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 font-hud text-[10px] font-bold uppercase ${
                          entry.outcome === 'victory'
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-rose-500/25 text-rose-200'
                        }`}
                      >
                        {entry.outcome === 'victory' ? '★ Vitória' : '⚔ Derrota'}
                      </span>
                      <span className="font-display text-lg font-bold uppercase text-white">
                        {MODE_LABELS[entry.modeId]}
                      </span>
                      <span className="text-[10px] uppercase text-stone-400">
                        · {entry.ruleset} · {entry.rounds} rodadas ·{' '}
                        {entry.playedAtIso.slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-stone-200">
                      <strong>{entry.victoryCondition}</strong> · vs {entry.opponentsSummary}
                    </p>
                    {entry.notes && <p className="mt-0.5 italic text-stone-400">{entry.notes}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onCommitEntries(deleteHistoryEntry(entries, entry.id))}
                  className="rounded-lg border border-stone-700 bg-[#0d1014] p-2 text-stone-400 hover:border-rose-500 hover:text-rose-300"
                  title="Remover registro"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
