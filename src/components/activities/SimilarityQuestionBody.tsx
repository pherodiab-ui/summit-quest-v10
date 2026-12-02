import React from 'react';
import { RotateCcw } from 'lucide-react';
import { getTriangleSideAngleMetrics } from '../../algorithms/congruenceMath';
import { stretchTriangleNonUniform } from '../../algorithms/similarityMath';
import { SimilarityQuestion } from '../../types';
import { Button } from '../ui/Button';
import { RangeSlider } from '../ui/RangeSlider';
import { SvgSimilarityDiagram } from './SvgSimilarityDiagram';

export interface SimilarityQuestionBodyProps {
  question: SimilarityQuestion;
  value: string;
  onChange: (nextRaw: string) => void;
}

export const SimilarityQuestionBody: React.FC<SimilarityQuestionBodyProps> = ({
  question,
  value,
  onChange,
}) => {
  if (question.inputMode === 'scale-construct' && question.scaleConstructConfig) {
    const cfg = question.scaleConstructConfig;
    let kx = cfg.initialScaleFactor ?? 1.0;
    let ky = cfg.initialScaleFactor ?? 1.0;
    let lockUniform = true;
    try {
      if (value) {
        const parsed = JSON.parse(value) as { kx?: number; ky?: number; lock?: boolean };
        if (typeof parsed.kx === 'number') kx = parsed.kx;
        if (typeof parsed.ky === 'number') ky = parsed.ky;
        if (typeof parsed.lock === 'boolean') lockUniform = parsed.lock;
      }
    } catch {
      // use initial
    }

    const built = stretchTriangleNonUniform(cfg.referenceVertices, kx, ky) ?? cfg.referenceVertices;
    const refM = getTriangleSideAngleMetrics(cfg.referenceVertices);
    const curM = getTriangleSideAngleMetrics(built);
    const poly = (v: typeof cfg.referenceVertices) => `${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`;

    const emit = (nextKx: number, nextKy: number, nextLock: boolean) => {
      const verts = stretchTriangleNonUniform(cfg.referenceVertices, nextKx, nextKy);
      onChange(
        JSON.stringify({
          kx: nextKx,
          ky: nextKy,
          lock: nextLock,
          vertices: verts ?? cfg.referenceVertices,
        })
      );
    };

    const refAngles = refM.angles.map((a) => `${a.toFixed(0)}°`).join(' · ');
    const curAngles = curM.angles.map((a) => `${a.toFixed(0)}°`).join(' · ');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              Reference △ABC (Angles: {refAngles})
            </p>
            <svg viewBox="0 0 280 230" className="w-full h-auto max-h-[200px]">
              <polygon points={poly(cfg.referenceVertices)} fill="rgba(99,102,241,0.14)" stroke="#4338ca" strokeWidth={2.5} />
            </svg>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              Your Built △PQR (Angles: {curAngles})
            </p>
            <svg viewBox="0 0 280 230" className="w-full h-auto max-h-[200px]">
              <polygon
                points={poly(built)}
                fill={Math.abs(kx - ky) > 0.02 ? 'rgba(245,158,11,0.18)' : 'rgba(16,185,129,0.2)'}
                stroke={Math.abs(kx - ky) > 0.02 ? '#b45309' : '#047857'}
                strokeWidth={2.5}
              />
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RangeSlider
            id={`${question.id}-kx`}
            label={lockUniform ? 'Uniform Scale Factor (k)' : 'Horizontal Scale (kx)'}
            min={cfg.minScale ?? 0.4}
            max={cfg.maxScale ?? 2.5}
            step={cfg.stepScale ?? 0.1}
            value={kx}
            valueLabel={`${kx.toFixed(1)}×`}
            onChange={(nextKx) => emit(nextKx, lockUniform ? nextKx : ky, lockUniform)}
          />
          {!lockUniform ? (
            <RangeSlider
              id={`${question.id}-ky`}
              label="Vertical Scale (ky)"
              min={cfg.minScale ?? 0.4}
              max={cfg.maxScale ?? 2.5}
              step={cfg.stepScale ?? 0.1}
              value={ky}
              valueLabel={`${ky.toFixed(1)}×`}
              onChange={(nextKy) => emit(kx, nextKy, lockUniform)}
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cfg.allowNonUniformTrap ? (
            <Button
              variant={lockUniform ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => emit(kx, lockUniform ? ky : kx, !lockUniform)}
            >
              {lockUniform ? 'Unlock Stretch (kx ≠ ky test)' : 'Lock Uniform Scale (kx = ky)'}
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => emit(cfg.initialScaleFactor ?? 1.0, cfg.initialScaleFactor ?? 1.0, true)}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SvgSimilarityDiagram spec={question.diagram} />

      {question.inputMode === 'numeric' ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter number or fraction (e.g., 1.5 or 3/2)..."
            className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
            aria-label="Numeric or ratio answer"
          />
          {question.unitSuffix ? (
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              {question.unitSuffix}
            </span>
          ) : null}
        </div>
      ) : null}

      {question.inputMode === 'multi-select-similarity' ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(() => {
            let selected: string[] = [];
            try {
              if (value) selected = value.startsWith('[') ? (JSON.parse(value) as string[]) : value.split(',');
            } catch {
              selected = [];
            }
            return (question.choices ?? []).map((choice) => {
              const checked = selected.includes(choice.value);
              return (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => {
                    const next = checked
                      ? selected.filter((v) => v !== choice.value)
                      : [...selected, choice.value];
                    onChange(JSON.stringify(next));
                  }}
                  className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium cursor-pointer ${
                    checked
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {checked ? '☑ ' : '☐ '}
                  {choice.label}
                </button>
              );
            });
          })()}
        </div>
      ) : null}

      {question.inputMode === 'reasoning-steps' && question.reasoningSteps ? (
        <div className="space-y-4">
          {(() => {
            let stepMap: Record<string, string> = {};
            try {
              if (value) stepMap = JSON.parse(value) as Record<string, string>;
            } catch {
              stepMap = {};
            }
            return question.reasoningSteps.map((step) => (
              <div
                key={step.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5"
              >
                <p className="text-sm font-semibold text-[var(--text-primary)]">{step.prompt}</p>
                <div className="grid grid-cols-1 gap-2">
                  {step.choices.map((c) => {
                    const picked = stepMap[step.id] === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => {
                          const next = { ...stepMap, [step.id]: c.value };
                          onChange(JSON.stringify(next));
                        }}
                        className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-left text-sm cursor-pointer ${
                          picked
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ));
          })()}
        </div>
      ) : null}

      {question.inputMode === 'multiple-choice' ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(question.choices ?? []).map((choice) => (
            <button
              key={choice.value}
              type="button"
              onClick={() => onChange(choice.value)}
              className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium cursor-pointer ${
                value === choice.value
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              {choice.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
