import React from 'react';
import { QuadrilateralQuestion, QuadrilateralVertices } from '../../types';
import { QuadrilateralConstructionWorkbench } from './QuadrilateralConstructionWorkbench';
import { SvgQuadrilateralDiagram } from './SvgQuadrilateralDiagram';

export interface QuadrilateralQuestionBodyProps {
  question: QuadrilateralQuestion;
  value: string;
  onChange: (nextVal: string) => void;
}

export const QuadrilateralQuestionBody: React.FC<QuadrilateralQuestionBodyProps> = ({
  question,
  value,
  onChange,
}) => {
  if (question.inputMode === 'quad-construct' && question.constructConfig) {
    let currentVerts = question.constructConfig.initialVertices;
    try {
      if (value) {
        currentVerts = JSON.parse(value) as QuadrilateralVertices;
      }
    } catch {
      currentVerts = question.constructConfig.initialVertices;
    }

    return (
      <QuadrilateralConstructionWorkbench
        vertices={currentVerts}
        initialVertices={question.constructConfig.initialVertices}
        onChange={(nextVerts) => onChange(JSON.stringify(nextVerts))}
      />
    );
  }

  const selectedList = value
    ? value
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

  let stepMap: Record<string, string> = {};
  if (question.inputMode === 'reasoning-steps' && value) {
    try {
      stepMap = JSON.parse(value) as Record<string, string>;
    } catch {
      stepMap = {};
    }
  }

  return (
    <div className="space-y-4">
      <SvgQuadrilateralDiagram spec={question.diagram} />

      {question.inputMode === 'numeric' ? (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter number..."
            className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base font-mono text-[var(--text-primary)]"
            aria-label="Numerical answer"
          />
          {question.unitSuffix ? (
            <span className="text-sm font-semibold text-[var(--text-secondary)]">
              {question.unitSuffix}
            </span>
          ) : null}
        </div>
      ) : null}

      {question.inputMode === 'multi-select-families' ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(question.choices ?? []).map((choice) => {
            const checked = selectedList.includes(choice.value);
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => {
                  const next = checked
                    ? selectedList.filter((item) => item !== choice.value)
                    : [...selectedList, choice.value];
                  onChange(next.sort().join('|'));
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
          })}
        </div>
      ) : null}

      {question.inputMode === 'reasoning-steps' && question.reasoningSteps ? (
        <div className="space-y-3">
          {question.reasoningSteps.map((step) => (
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
          ))}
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
