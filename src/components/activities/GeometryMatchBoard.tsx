import React, { useMemo, useState } from 'react';
import { CheckCircle2, Link2, RotateCcw } from 'lucide-react';
import { GEOMETRY_MATCH_PAIRS } from '../../constants/geometryFoundationsContent';
import { DifficultyTier, GeometryMatchPair, WorldId } from '../../types';
import { Button } from '../ui/Button';
import { ReadAloudButton } from '../ui/ReadAloudButton';

export interface GeometryMatchBoardProps {
  difficulty: DifficultyTier;
  worldId: WorldId;
  levelId: string;
  matchedIds: string[];
  ttsEnabled: boolean;
  ttsRate: number;
  onMatchSuccess: (pair: GeometryMatchPair) => Promise<void>;
  onResetBoard: () => void;
  onCompleteBoard: (correctCount: number, mistakeCount: number) => Promise<void>;
  isCompletedSession: boolean;
}

export const GeometryMatchBoard: React.FC<GeometryMatchBoardProps> = ({
  difficulty,
  matchedIds,
  ttsEnabled,
  ttsRate,
  onMatchSuccess,
  onResetBoard,
  onCompleteBoard,
  isCompletedSession,
}) => {
  const pairs = useMemo(
    () => GEOMETRY_MATCH_PAIRS.filter((p) => p.difficulty === difficulty),
    [difficulty]
  );

  // Deterministic non-matching order for right-hand definition cards
  const shuffledRightCards = useMemo(() => {
    const copy = [...pairs];
    if (copy.length >= 4) {
      return [copy[2], copy[0], copy[3], copy[1]];
    }
    return copy.reverse();
  }, [pairs]);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const attemptPair = async (leftId: string, rightId: string) => {
    const target = pairs.find((p) => p.id === leftId);
    if (!target) return;

    if (leftId === rightId) {
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setFeedbackMsg(`Matched! "${target.leftLabel}" — ${target.rightLabel}.`);
      await onMatchSuccess(target);
    } else {
      setMistakes((m) => m + 1);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setFeedbackMsg('Not a match yet — compare the symbol tag and try another pair (zero penalty).');
    }
  };

  const handleChooseLeft = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedLeftId(id);
    if (selectedRightId) {
      void attemptPair(id, selectedRightId);
    }
  };

  const handleChooseRight = (id: string) => {
    if (matchedIds.includes(id)) return;
    setSelectedRightId(id);
    if (selectedLeftId) {
      void attemptPair(selectedLeftId, id);
    }
  };

  const allMatched = pairs.length > 0 && pairs.every((p) => matchedIds.includes(p.id));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[var(--text-primary)]">
            Geometry Term &amp; Property Match ({difficulty})
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Select one geometric term on the left and its matching property on the right.
          </p>
        </div>
        <ReadAloudButton
          text="Geometry Match. Select one term card on the left, then select its matching property description on the right."
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Instructions"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2.5" role="group" aria-label="Geometry terms">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            1. Terms &amp; Symbols
          </p>
          {pairs.map((pair) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedLeftId === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={matched}
                onClick={() => handleChooseLeft(pair.id)}
                className={`w-full min-h-[56px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                  matched
                    ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                    : selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] cursor-pointer'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer'
                }`}
              >
                <span className="font-semibold text-sm">{pair.leftLabel}</span>
                <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                  {pair.symbolTag}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5" role="group" aria-label="Geometry properties">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            2. Properties &amp; Definitions
          </p>
          {shuffledRightCards.map((pair) => {
            const matched = matchedIds.includes(pair.id);
            const selected = selectedRightId === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={matched}
                onClick={() => handleChooseRight(pair.id)}
                className={`w-full min-h-[56px] rounded-xl border px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                  matched
                    ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200'
                    : selected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] cursor-pointer'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer'
                }`}
              >
                <span className="text-sm">{pair.rightLabel}</span>
                {matched ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <Link2 className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {feedbackMsg ? (
        <p role="status" className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)]">
          {feedbackMsg}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
        <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
          Matched {pairs.filter((p) => matchedIds.includes(p.id)).length} / {pairs.length} pairs
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onResetBoard}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Board</span>
          </Button>
          {allMatched && !isCompletedSession ? (
            <Button
              variant="primary"
              disabled={isSubmitting}
              onClick={async () => {
                setIsSubmitting(true);
                try {
                  await onCompleteBoard(pairs.length, mistakes);
                } finally {
                  setIsSubmitting(false);
                }
              }}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? 'Saving...' : 'Complete Geometry Match & Claim Rewards'}</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
