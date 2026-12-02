import React from 'react';
import { CheckCircle2, HelpCircle, Lightbulb, Sparkles } from 'lucide-react';
import { HintLadder } from '../../types';
import { Button } from '../ui/Button';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export interface HintFeedbackPanelProps {
  hints: HintLadder;
  hintsRevealed: number;
  onRevealNextHint: () => void;
  feedback?: {
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null;
  showWorkedSolution: boolean;
  onToggleWorkedSolution?: () => void;
  ttsEnabled: boolean;
  ttsRate: number;
}

export const HintFeedbackPanel: React.FC<HintFeedbackPanelProps> = ({
  hints,
  hintsRevealed,
  onRevealNextHint,
  feedback,
  showWorkedSolution,
  onToggleWorkedSolution,
  ttsEnabled,
  ttsRate,
}) => {
  const hintTierLabels = [
    'Hint 1 · Concept Cue',
    'Hint 2 · Angle Property',
    'Hint 3 · Step-by-Step Guide',
  ];

  const activeHints = hints.slice(0, Math.min(3, Math.max(0, hintsRevealed)));
  const canRevealMore = hintsRevealed < 3;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={onRevealNextHint}
          disabled={!canRevealMore}
        >
          <Lightbulb className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
          <span>
            {hintsRevealed === 0
              ? 'Show Hint 1 (No Penalty)'
              : canRevealMore
              ? `Show Hint ${hintsRevealed + 1}`
              : 'All 3 Hints Visible'}
          </span>
        </Button>

        {feedback && !feedback.isCorrect && onToggleWorkedSolution ? (
          <Button variant="ghost" size="sm" onClick={onToggleWorkedSolution}>
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span>{showWorkedSolution ? 'Hide Worked Step' : 'Show Worked Step'}</span>
          </Button>
        ) : null}

        <span className="text-xs text-[var(--text-muted)]">
          Hints and retries never deduct XP, coins, or stars.
        </span>
      </div>

      {activeHints.length > 0 ? (
        <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Guided Hint Support ({activeHints.length} / 3)
            </p>
            <ReadAloudButton
              text={activeHints.join('. ')}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Hints"
            />
          </div>
          <ol className="space-y-2 text-sm text-[var(--text-primary)]">
            {activeHints.map((hint, idx) => (
              <li key={idx} className="space-y-0.5">
                <p className="text-xs font-semibold text-[var(--accent-primary)]">
                  {hintTierLabels[idx]}
                </p>
                <p className="text-[var(--text-secondary)]">{hint}</p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {feedback ? (
        <div
          role="status"
          className={`rounded-xl border p-4 space-y-2 ${
            feedback.isCorrect
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
              : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 font-semibold text-sm text-[var(--text-primary)]">
              {feedback.isCorrect ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              )}
              <span>{feedback.title}</span>
            </div>
            <ReadAloudButton
              text={`${feedback.title}. ${feedback.body}${
                showWorkedSolution && feedback.workedSolution ? `. ${feedback.workedSolution}` : ''
              }`}
              enabled={ttsEnabled}
              rate={ttsRate}
              label="Read Feedback"
            />
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{feedback.body}</p>
          {(feedback.isCorrect || showWorkedSolution) && feedback.workedSolution ? (
            <p className="text-xs font-mono-tabular font-medium text-[var(--text-primary)] pt-1">
              Worked solution: {feedback.workedSolution}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
