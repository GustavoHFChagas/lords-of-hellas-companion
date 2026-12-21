import { useMemo, useState } from 'react';
import type {
  PhysicalSetupContext,
  PhysicalSetupModeId,
  SetupStepCategory,
} from '../../../models/setupChecklist';
import { getPhysicalSetupSpec } from '../../../controllers/setupChecklistController';
import { CheckCircle2, Circle, ClipboardList, RotateCcw, X } from 'lucide-react';

interface PhysicalSetupChecklistProps {
  readonly modeId: PhysicalSetupModeId;
  readonly context?: PhysicalSetupContext;
  readonly onClose?: () => void;
}

const CATEGORY_BADGE: Record<SetupStepCategory, { readonly label: string; readonly cls: string }> = {
  board: { label: 'Tabuleiro', cls: 'border-amber-400/50 bg-amber-950/60 text-amber-200' },
  minis: { label: 'Miniaturas', cls: 'border-cyan-400/50 bg-cyan-950/60 text-cyan-200' },
  cards: { label: 'Cartas', cls: 'border-purple-400/50 bg-purple-950/60 text-purple-200' },
  tokens: { label: 'Tokens', cls: 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200' },
};

export function PhysicalSetupChecklist({
  modeId,
  context,
  onClose,
}: PhysicalSetupChecklistProps) {
  const spec = useMemo(() => getPhysicalSetupSpec(modeId, context), [modeId, context]);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const toggle = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const doneCount = spec.steps.filter((s) => checkedIds.includes(s.id)).length;
  const pct = Math.round((doneCount / Math.max(1, spec.steps.length)) * 100);
  const allDone = doneCount === spec.steps.length && spec.steps.length > 0;

  return (
    <section className="hellas-panel space-y-3 rounded-2xl border border-emerald-400/50 p-4 text-xs shadow-xl">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 font-hud text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            <ClipboardList className="h-4 w-4" />
            Checklist de Setup Físico · ~{spec.estimatedMinutes}
          </p>
          <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">{spec.title}</h3>
          <p className="text-[11px] text-stone-300">
            <strong>Tabuleiro:</strong> {spec.boardSide}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`rounded-lg border px-2.5 py-1 font-hud text-xs font-bold ${
              allDone
                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                : 'border-stone-700 bg-[#0d1014] text-stone-200'
            }`}
          >
            {doneCount}/{spec.steps.length} ({pct}%)
          </span>
          {checkedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-[11px] text-stone-300 hover:border-amber-400"
              title="Limpar checklist"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-700 bg-[#0d1014] p-1.5 text-stone-400 hover:text-white"
              aria-label="Fechar checklist de setup"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Barra de progresso */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-900">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-[#F0CC7B] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Itens clicáveis */}
      <div className="space-y-2">
        {spec.steps.map((step) => {
          const done = checkedIds.includes(step.id);
          const badge = CATEGORY_BADGE[step.category];
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggle(step.id)}
              className={`flex w-full items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                done
                  ? 'border-emerald-500/45 bg-emerald-950/20 opacity-75'
                  : 'border-stone-800 bg-[#0d1014] hover:border-[#F0CC7B]/50'
              }`}
            >
              {done ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded border px-1.5 py-0.5 font-hud text-[9px] font-bold uppercase ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                  <span
                    className={`font-display text-base font-bold uppercase ${
                      done ? 'text-emerald-200 line-through' : 'text-white'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
                <p className="leading-relaxed text-stone-300">{step.detail}</p>
                {step.highlightNote && (
                  <p className="rounded border border-amber-500/35 bg-amber-950/30 px-2 py-1 text-[11px] text-amber-200">
                    {step.highlightNote}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {allDone && (
        <div className="rounded-xl border border-emerald-400/60 bg-emerald-950/40 px-3 py-2 text-center font-display text-base font-bold uppercase text-emerald-200">
          ✓ Mesa 100% pronta! Pode iniciar o Turno 1!
        </div>
      )}
    </section>
  );
}
