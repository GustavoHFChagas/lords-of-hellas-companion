import { useMemo, useState } from 'react';
import type { TeachingModeId } from '../../../models/teaching';
import {
  getTeachingGuideByMode,
  listAllTeachingGuides,
} from '../../../controllers/teachingController';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';

interface ModeTeachingPanelProps {
  /** Se informado e `allowSwitchMode` for false, foca diretamente nesse modo */
  readonly initialModeId?: TeachingModeId;
  readonly allowSwitchMode?: boolean;
}

export function ModeTeachingPanel({
  initialModeId = 'agon-archons',
  allowSwitchMode = true,
}: ModeTeachingPanelProps) {
  const allGuides = useMemo(() => listAllTeachingGuides(), []);
  const [selectedMode, setSelectedMode] = useState<TeachingModeId>(initialModeId);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const guide = useMemo(() => getTeachingGuideByMode(selectedMode), [selectedMode]);
  const safeIndex = Math.min(stepIndex, Math.max(0, guide.steps.length - 1));
  const currentStep = guide.steps[safeIndex];

  const handleSelectMode = (modeId: TeachingModeId) => {
    setSelectedMode(modeId);
    setStepIndex(0);
  };

  const toggleCompleted = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const modeDoneCount = guide.steps.filter((s) => completedIds.includes(s.id)).length;
  const progressPct = Math.round((modeDoneCount / Math.max(1, guide.steps.length)) * 100);

  return (
    <div className="space-y-4">
      {/* Seletor de Modo (quando aberto no Compêndio) */}
      {allowSwitchMode && (
        <div className="hellas-panel space-y-2.5 rounded-2xl p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 font-display text-xl font-bold uppercase text-[#F0CC7B]">
              <GraduationCap className="h-5 w-5 text-cyan-300" />
              Teaching Mode Interativo — Todos os 6 Modos
            </p>
            <span className="font-hud text-[11px] uppercase tracking-wider text-stone-400">
              Escolha o modo para aprender passo a passo
            </span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {allGuides.map((g) => (
              <button
                key={g.modeId}
                type="button"
                onClick={() => handleSelectMode(g.modeId)}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  selectedMode === g.modeId
                    ? 'border-[#F0CC7B] bg-amber-950/40 text-amber-50'
                    : 'border-stone-800 bg-[#0d1014] text-stone-300 hover:border-stone-600'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-base font-bold uppercase text-[#FAF2E1]">
                    {g.title}
                  </span>
                  <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-cyan-200">
                    {g.steps.length} passos
                  </span>
                </div>
                <p className="text-[10px] text-stone-400">
                  {g.badge} · {g.estimatedTime}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Cabeçalho do Guia Ativo + Barra de Progresso */}
      <div className="hellas-panel space-y-3 rounded-2xl border border-cyan-400/40 p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              Teaching Mode · {guide.badge} · {guide.estimatedTime}
            </p>
            <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B] sm:text-3xl">
              {guide.title}
            </h3>
            <p className="mt-1 text-xs text-stone-200">{guide.summary}</p>
          </div>
          <span className="rounded-xl border border-emerald-400/45 bg-emerald-950/35 px-3 py-1.5 font-hud text-sm font-bold text-emerald-200">
            {modeDoneCount}/{guide.steps.length} ({progressPct}%)
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-stone-800 bg-[#0d1014] px-3 py-1.5 text-xs text-amber-200">
          <MapIcon className="h-4 w-4 shrink-0 text-[#F0CC7B]" />
          <span>
            <strong>Tabuleiro usado:</strong> {guide.boardUsed}
          </span>
        </div>

        {/* Barra de progresso visual */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-900">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-[#F0CC7B] to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Pílulas de passos */}
        <div className="flex flex-wrap gap-1.5">
          {guide.steps.map((s, idx) => {
            const done = completedIds.includes(s.id);
            const active = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-bold transition ${
                  active
                    ? 'hellas-btn-gold'
                    : done
                      ? 'border-emerald-500/50 bg-emerald-950/35 text-emerald-200'
                      : 'border-stone-700 bg-[#0d1014] text-stone-300 hover:border-[#F0CC7B]/50'
                }`}
              >
                {done ? '✓ ' : `${s.stepNumber}. `}
                {s.title.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Passo Ativo Detalhado */}
      {currentStep && (
        <article className="loh-ability-box space-y-3 rounded-2xl border-[#F0CC7B]/60 p-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2.5">
            <div>
              <p className="font-hud text-xs font-bold uppercase tracking-widest text-cyan-300">
                Passo {currentStep.stepNumber} de {guide.steps.length} · {currentStep.durationLabel}
              </p>
              <h4 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                {currentStep.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => toggleCompleted(currentStep.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
                completedIds.includes(currentStep.id)
                  ? 'bg-emerald-400 text-[#0a140f]'
                  : 'border border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {completedIds.includes(currentStep.id) ? 'Passo Concluído!' : 'Marcar como Entendido'}
            </button>
          </div>

          <p className="text-sm font-semibold text-white">{currentStep.coreIdea}</p>

          <ul className="space-y-2 text-xs leading-relaxed text-stone-200">
            {currentStep.tableSteps.map((line) => (
              <li
                key={line}
                className="rounded-lg border border-stone-800/80 bg-[#0c1015]/80 px-3 py-2"
              >
                ▸ {line}
              </li>
            ))}
          </ul>

          {currentStep.practicalExample && (
            <div className="rounded-xl border border-cyan-400/45 bg-cyan-950/25 p-3 text-xs text-cyan-100">
              <Sparkles className="mr-1.5 inline h-4 w-4 text-cyan-300" />
              <strong>Na Prática:</strong> {currentStep.practicalExample}
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-amber-500/45 bg-amber-950/30 p-3 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <span>
              <strong>Erro Comum de 1ª Partida:</strong> {currentStep.commonMistake}
            </span>
          </div>

          {/* Navegação Anterior / Próximo */}
          <div className="flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-stone-700 bg-[#0d1014] px-3.5 text-xs font-bold text-stone-200 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </button>
            <button
              type="button"
              onClick={() => {
                if (!completedIds.includes(currentStep.id)) {
                  toggleCompleted(currentStep.id);
                }
                if (safeIndex < guide.steps.length - 1) {
                  setStepIndex((i) => i + 1);
                }
              }}
              className="hellas-btn-gold inline-flex min-h-[42px] items-center gap-1 rounded-xl px-4 text-xs font-bold"
            >
              {safeIndex < guide.steps.length - 1 ? 'Entendi → Próximo Passo' : '✓ Concluir Guia'}
              {safeIndex < guide.steps.length - 1 && <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        </article>
      )}
    </div>
  );
}
