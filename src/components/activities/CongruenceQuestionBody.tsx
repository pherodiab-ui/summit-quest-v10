import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import {
  applyRigidTransform,
  getTriangleSideAngleMetrics,
} from '../../algorithms/congruenceMath';
import {
  CongruenceQuestion,
  RigidTransformSpec,
  TriangleVertices,
} from '../../types';
import { Button } from '../ui/Button';
import { RangeSlider } from '../ui/RangeSlider';
import { SvgCongruenceDiagram } from './SvgCongruenceDiagram';

export interface CongruenceQuestionBodyProps {
  question: CongruenceQuestion;
  value: string;
  onChange: (nextRaw: string) => void;
}

export const CongruenceQuestionBody: React.FC<CongruenceQuestionBodyProps> = ({
  question,
  value,
  onChange,
}) => {
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('c');

  if (question.inputMode === 'superposition-align' && question.superpositionConfig) {
    let t: RigidTransformSpec = { dx: 0, dy: 0, rotationDeg: 0, reflectX: false };
    try {
      if (value) t = JSON.parse(value) as RigidTransformSpec;
    } catch {
      // ignore parse fallback
    }
    const transformed = applyRigidTransform(question.superpositionConfig.initialMovableVertices, t);
    const target = question.superpositionConfig.targetVertices;
    const poly = (v: TriangleVertices) => `${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`;

    const emit = (nextT: RigidTransformSpec) => onChange(JSON.stringify(nextT));

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
          <svg viewBox="0 0 360 250" className="w-full h-auto max-h-[250px] mx-auto">
            <polygon
              points={poly(target)}
              fill="rgba(99,102,241,0.1)"
              stroke="#4338ca"
              strokeWidth={2.5}
              strokeDasharray="6 4"
            />
            <text x={target.a.x - 10} y={target.a.y + 12} className="fill-indigo-700 text-xs font-bold">A</text>
            <text x={target.b.x + 8} y={target.b.y + 12} className="fill-indigo-700 text-xs font-bold">B</text>
            <text x={target.c.x - 6} y={target.c.y - 8} className="fill-indigo-700 text-xs font-bold">C</text>

            <polygon
              points={poly(transformed)}
              fill="rgba(16,185,129,0.22)"
              stroke="#047857"
              strokeWidth={2.5}
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RangeSlider
            id={`${question.id}-dx`}
            label="Translate X"
            min={-150}
            max={150}
            step={5}
            value={t.dx}
            valueLabel={`${t.dx} px`}
            onChange={(dx) => emit({ ...t, dx })}
          />
          <RangeSlider
            id={`${question.id}-dy`}
            label="Translate Y"
            min={-100}
            max={100}
            step={5}
            value={t.dy}
            valueLabel={`${t.dy} px`}
            onChange={(dy) => emit({ ...t, dy })}
          />
          <RangeSlider
            id={`${question.id}-rot`}
            label="Rotation"
            min={-180}
            max={180}
            step={5}
            value={t.rotationDeg}
            valueLabel={`${t.rotationDeg}°`}
            onChange={(rotationDeg) => emit({ ...t, rotationDeg })}
          />
          <div className="flex flex-wrap items-end gap-2">
            <Button
              variant={t.reflectX ? 'primary' : 'secondary'}
              onClick={() => emit({ ...t, reflectX: !t.reflectX })}
            >
              {t.reflectX ? 'Mirror Flip: ON' : 'Mirror Flip: OFF'}
            </Button>
            <Button
              variant="ghost"
              onClick={() => emit({ dx: 0, dy: 0, rotationDeg: 0, reflectX: false })}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (question.inputMode === 'triangle-replica' && question.replicaConfig) {
    let verts = question.replicaConfig.initialMovableVertices;
    try {
      if (value) verts = JSON.parse(value) as TriangleVertices;
    } catch {
      // use initial
    }
    const refM = getTriangleSideAngleMetrics(question.replicaConfig.referenceVertices);
    const curM = getTriangleSideAngleMetrics(verts);
    const ref = question.replicaConfig.referenceVertices;
    const poly = (v: TriangleVertices) => `${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`;

    const nudge = (dx: number, dy: number) => {
      const next: TriangleVertices = {
        ...verts,
        [selectedVertex]: {
          x: Math.max(25, Math.min(255, verts[selectedVertex].x + dx)),
          y: Math.max(25, Math.min(225, verts[selectedVertex].y + dy)),
        },
      };
      onChange(JSON.stringify(next));
    };

    const refSorted = [...refM.sides].map((s) => (s / 25).toFixed(1)).sort().join(' · ');
    const curSorted = [...curM.sides].map((s) => (s / 25).toFixed(1)).sort().join(' · ');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              Reference △ABC (Sorted sides: {refSorted} u)
            </p>
            <svg viewBox="0 0 280 240" className="w-full h-auto max-h-[210px]">
              <polygon points={poly(ref)} fill="rgba(99,102,241,0.12)" stroke="#4338ca" strokeWidth={2.5} />
              <text x={ref.a.x - 10} y={ref.a.y + 12} className="fill-indigo-800 text-xs font-bold">A</text>
              <text x={ref.b.x + 8} y={ref.b.y + 12} className="fill-indigo-800 text-xs font-bold">B</text>
              <text x={ref.c.x} y={ref.c.y - 10} textAnchor="middle" className="fill-indigo-800 text-xs font-bold">C</text>
            </svg>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-1">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              Your Replica △PQR (Sorted sides: {curSorted} u)
            </p>
            <svg viewBox="0 0 280 240" className="w-full h-auto max-h-[210px]">
              <polygon points={poly(verts)} fill="rgba(16,185,129,0.18)" stroke="#047857" strokeWidth={2.5} />
              {(['a', 'b', 'c'] as const).map((k, i) => {
                const pt = verts[k];
                const lbl = ['P', 'Q', 'R'][i];
                const isSel = selectedVertex === k;
                return (
                  <g key={k} onClick={() => setSelectedVertex(k)} className="cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSel ? 9 : 6}
                      fill={isSel ? '#0f766e' : '#ffffff'}
                      stroke="#0f766e"
                      strokeWidth={2}
                    />
                    <text x={pt.x + 10} y={pt.y - 8} className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
                      {lbl}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Active Vertex:</span>
            {(['a', 'b', 'c'] as const).map((k, idx) => (
              <button
                key={k}
                type="button"
                onClick={() => setSelectedVertex(k)}
                className={`min-h-[40px] min-w-[40px] rounded-lg border px-3 text-xs font-bold cursor-pointer ${
                  selectedVertex === k
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {['P', 'Q', 'R'][idx]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => nudge(-5, 0)} aria-label="Move vertex left">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => nudge(0, -5)} aria-label="Move vertex up">
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => nudge(0, 5)} aria-label="Move vertex down">
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => nudge(5, 0)} aria-label="Move vertex right">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange(JSON.stringify(question.replicaConfig!.initialMovableVertices))}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SvgCongruenceDiagram spec={question.diagram} />

      {question.inputMode === 'numeric' ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter number..."
            className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base text-[var(--text-primary)]"
            aria-label="Numeric answer"
          />
          {question.unitSuffix ? (
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              {question.unitSuffix}
            </span>
          ) : null}
        </div>
      ) : null}

      {question.inputMode === 'correspondence-match' ? (
        <div className="space-y-3">
          {question.choices && question.choices.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {question.choices.map((ch) => (
                <button
                  key={ch.value}
                  type="button"
                  onClick={() => onChange(ch.value)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-semibold cursor-pointer ${
                    value.toUpperCase() === ch.value.toUpperCase()
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
          ) : (
            <input
              type="text"
              maxLength={8}
              value={value}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              placeholder="Type 3 vertex letters (e.g., PQR)"
              className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base font-mono-tabular uppercase text-[var(--text-primary)]"
              aria-label="Target triangle vertex order"
            />
          )}
        </div>
      ) : null}

      {question.inputMode === 'multi-select-criteria' ? (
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
