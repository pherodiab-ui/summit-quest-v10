import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import {
  ProofBuilderValidationResult,
  ProofQuestion,
  ProofUserStep,
} from '../../types';
import { Button } from '../ui/Button';
import { ProofBuilderWorkspace } from './ProofBuilderWorkspace';
import { SvgProofDiagram } from './SvgProofDiagram';

export interface ProofQuestionBodyProps {
  question: ProofQuestion;
  currentAnswer: string;
  onChangeAnswer: (next: string) => void;
  onSubmitAnswer?: (overrideAnswer?: string) => void;
  disabled?: boolean;
  isFullAdventure?: boolean;
}

export const ProofQuestionBody: React.FC<ProofQuestionBodyProps> = ({
  question,
  currentAnswer,
  onChangeAnswer,
  onSubmitAnswer,
  disabled = false,
  isFullAdventure = false,
}) => {
  if (question.inputMode === 'two-column-builder' && question.proofPuzzle) {
    let parsedInitial: ProofUserStep[] | undefined;
    try {
      if (currentAnswer) {
        const parsed = JSON.parse(currentAnswer);
        if (Array.isArray(parsed)) parsedInitial = parsed;
      }
    } catch {
      parsedInitial = undefined;
    }

    const handleProofCheck = (steps: ProofUserStep[], _validation: ProofBuilderValidationResult) => {
      const serialized = JSON.stringify(steps);
      onChangeAnswer(serialized);
      onSubmitAnswer?.(serialized);
    };

    return (
      <ProofBuilderWorkspace
        key={question.id}
        puzzle={question.proofPuzzle}
        initialSteps={parsedInitial}
        isFullAdventure={isFullAdventure}
        onChangeSteps={(steps) => onChangeAnswer(JSON.stringify(steps))}
        onCheckProof={handleProofCheck}
      />
    );
  }

  if (question.inputMode === 'proof-sequence' && question.sequenceItems) {
    const defaultIds = question.sequenceItems.map((i) => i.id).reverse();
    const activeIds =
      currentAnswer && currentAnswer.split(',').length === question.sequenceItems.length
        ? currentAnswer.split(',')
        : defaultIds;
    const itemMap = new Map(question.sequenceItems.map((i) => [i.id, i]));

    const moveItem = (idx: number, delta: -1 | 1) => {
      const target = idx + delta;
      if (target < 0 || target >= activeIds.length) return;
      const copy = [...activeIds];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      onChangeAnswer(copy.join(','));
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SvgProofDiagram spec={question.diagram} />
          </div>
          <div className="lg:col-span-7 space-y-2.5">
            {question.givens ? (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Given:</strong>{' '}
                {question.givens.map((g) => g.statement).join(' · ')}{' '}
                {question.goalStatement ? (
                  <>
                    · <strong className="text-[var(--accent-primary)]">Prove:</strong>{' '}
                    {question.goalStatement}
                  </>
                ) : null}
              </div>
            ) : null}
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Order Steps From Top (1) to Bottom ({activeIds.length})
            </p>
            <ol className="space-y-2">
              {activeIds.map((id, idx) => {
                const item = itemMap.get(id);
                if (!item) return null;
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                  >
                    <div className="text-sm">
                      <span className="font-mono-tabular font-bold text-[var(--accent-primary)] mr-2">
                        {idx + 1}.
                      </span>
                      <span className="font-medium text-[var(--text-primary)]">{item.statement}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled || idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        aria-label={`Move ${item.statement} up`}
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={disabled || idx === activeIds.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        aria-label={`Move ${item.statement} down`}
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    );
  }

  if (question.inputMode === 'flaw-detective' && question.flawSteps) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SvgProofDiagram spec={question.diagram} />
          </div>
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Select the Flawed Proof Step
            </p>
            {question.flawSteps.map((step) => {
              const selected = currentAnswer === step.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChangeAnswer(step.id)}
                  className={`w-full rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)]">
                      Step {step.stepNumber}: {step.statement}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)]">
                      Reason: {step.reason}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 'multiple-choice' and 'missing-step'
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SvgProofDiagram spec={question.diagram} />
        </div>

        <div className="lg:col-span-7 space-y-3">
          {question.givens ? (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Given:</strong>{' '}
              {question.givens.map((g) => g.statement).join(' · ')}{' '}
              {question.goalStatement ? (
                <>
                  · <strong className="text-[var(--accent-primary)]">Prove:</strong>{' '}
                  {question.goalStatement}
                </>
              ) : null}
            </div>
          ) : null}

          {question.missingStepContext ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Partial Two-Column Proof (Complete Step {question.missingStepContext.targetStepNumber})
              </p>
              {question.missingStepContext.existingSteps.map((s) => (
                <div
                  key={s.stepNumber}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs flex flex-wrap justify-between gap-2"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    Step {s.stepNumber}: {s.statement}
                  </span>
                  <span className="text-[var(--text-secondary)]">{s.reason}</span>
                </div>
              ))}
              {question.missingStepContext.targetStatement ? (
                <p className="text-xs font-semibold text-[var(--accent-primary)] pt-1">
                  Missing Reason for Step {question.missingStepContext.targetStepNumber}:{' '}
                  {question.missingStepContext.targetStatement}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-2">
            {(question.choices ?? []).map((choice) => {
              const selected = currentAnswer === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChangeAnswer(choice.value)}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
