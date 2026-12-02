import React from 'react';
import { PythagoreanQuestion } from '../../types';
import { Button } from '../ui/Button';
import { SvgPythagoreanDiagram } from './SvgPythagoreanDiagram';

export interface PythagoreanQuestionBodyProps {
  question: PythagoreanQuestion;
  value: string;
  onChange: (nextValue: string) => void;
  reducedMotion?: boolean;
}

export const PythagoreanQuestionBody: React.FC<PythagoreanQuestionBodyProps> = ({
  question,
  value,
  onChange,
  reducedMotion = false,
}) => {
  const selectedList = value
    ? value
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean)
    : [];

  let reasoningStepMap: Record<string, string> = {};
  if (question.inputMode === 'reasoning-steps' && value) {
    try {
      reasoningStepMap = JSON.parse(value) as Record<string, string>;
    } catch {
      reasoningStepMap = {};
    }
  }

  return (
    <div className="space-y-4">
      <SvgPythagoreanDiagram spec={question.diagram} reducedMotion={reducedMotion} />

      {question.inputMode === 'numeric-or-radical' ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={question.requireExactRadical ? 'e.g., 6√2 or 6sqrt(2)' : 'Enter number or radical...'}
              className="w-full max-w-xs min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-base font-mono text-[var(--text-primary)]"
              aria-label="Numerical or radical answer"
            />
            {question.unitSuffix ? (
              <span className="text-sm font-semibold text-[var(--text-secondary)]">
                {question.unitSuffix}
              </span>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onChange(`${value}√`)}
            >
              Insert √
            </Button>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {question.requireExactRadical
              ? 'Exact simplified radical expected (examples: 6√2, 5sqrt(3), or √72).'
              : 'Supports whole numbers, decimals, fractions (3/2), or radicals (6√2 / sqrt(72)).'}
          </p>
        </div>
      ) : null}

      {question.inputMode === 'multi-select-triples' ? (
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
                  const picked = reasoningStepMap[step.id] === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        const next = { ...reasoningStepMap, [step.id]: c.value };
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

      {question.inputMode === 'multiple-choice' || question.inputMode === 'converse-classify' ? (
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
