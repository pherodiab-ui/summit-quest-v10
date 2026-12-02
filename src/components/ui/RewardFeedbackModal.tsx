import React, { useEffect, useRef } from 'react';
import { Award, CheckCircle2, Coins, Sparkles, Star, Unlock, X } from 'lucide-react';
import { SHOP_ITEMS } from '../../constants/shopItems';
import { WORLDS } from '../../constants/worlds';
import { ActivityCompletionOutcome } from '../../types';
import { Button } from './Button';
import { ExpandableSection } from './ExpandableSection';
import { SummitLogo } from './SummitLogo';

export interface RewardFeedbackModalProps {
  outcome: ActivityCompletionOutcome | null;
  reducedMotion: boolean;
  calmFocusMode: boolean;
  isFullAdventure?: boolean;
  onClose: () => void;
}

function getLevelTitleById(levelId: string): string {
  for (const world of WORLDS) {
    const found = world.nodes.find((node) => node.id === levelId);
    if (found) return found.title;
  }
  return levelId;
}

export const RewardFeedbackModal: React.FC<RewardFeedbackModalProps> = ({
  outcome,
  reducedMotion,
  calmFocusMode,
  isFullAdventure = false,
  onClose,
}) => {
  const continueButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogContainerRef = useRef<HTMLDivElement | null>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!outcome || !outcome.ok) return;
    previousActiveRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    continueButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogContainerRef.current) {
        const focusable = Array.from(
          dialogContainerRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousActiveRef.current && previousActiveRef.current.isConnected) {
        previousActiveRef.current.focus();
      }
      previousActiveRef.current = null;
    };
  }, [outcome, onClose]);

  if (!outcome || !outcome.ok) return null;

  const { rewards, leveledUp, previousLevel, newLevel, newRankTitle } = outcome;
  const transitionClass = reducedMotion ? '' : 'transition-opacity duration-150 ease-out';

  const milestoneCount = outcome.unlockedMilestones?.length ?? 0;
  const evolutionCount = outcome.companionEvolutions?.length ?? 0;
  const cosmeticCount = outcome.newlyUnlockedCosmetics?.length ?? 0;

  const summaryHighlights: string[] = [];
  if (outcome.unlockedNextLevelIds.length > 0) {
    summaryHighlights.push(
      `${outcome.unlockedNextLevelIds.length} new ${
        outcome.unlockedNextLevelIds.length === 1 ? 'stage' : 'stages'
      } unlocked`
    );
  }
  if (outcome.newlyUnlockedAchievements.length > 0) {
    summaryHighlights.push(
      `${outcome.newlyUnlockedAchievements.length} ${
        outcome.newlyUnlockedAchievements.length === 1 ? 'achievement' : 'achievements'
      }`
    );
  }
  if (outcome.completedQuests.length > 0) {
    summaryHighlights.push(
      `${outcome.completedQuests.length} ${
        outcome.completedQuests.length === 1 ? 'quest' : 'quests'
      } completed`
    );
  }
  if (milestoneCount > 0) {
    summaryHighlights.push(
      `${milestoneCount} ${milestoneCount === 1 ? 'milestone' : 'milestones'}`
    );
  }
  if (evolutionCount > 0) {
    summaryHighlights.push(
      `${evolutionCount} companion ${evolutionCount === 1 ? 'evolution' : 'evolutions'}`
    );
  }
  if (cosmeticCount > 0) {
    summaryHighlights.push(
      `${cosmeticCount} new ${cosmeticCount === 1 ? 'cosmetic' : 'cosmetics'}`
    );
  }

  const hasBreakdown = !calmFocusMode && rewards.grants.length > 0;
  const hasDetails =
    hasBreakdown || summaryHighlights.length > 0 || outcome.notes.length > 0;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 ${transitionClass}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-feedback-title"
    >
      <div
        ref={dialogContainerRef}
        className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl overflow-hidden"
      >
        <div
          className={`flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-4 ${
            calmFocusMode ? 'bg-[var(--bg-surface)]' : 'sq-adventure-surface'
          }`}
        >
          <div className="flex items-start gap-3">
            {!calmFocusMode ? <SummitLogo size="md" className="mt-0.5" /> : null}
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
                {leveledUp ? 'Expedition Rank Up' : 'Expedition Log Updated'}
              </p>
              <h2
                id="reward-feedback-title"
                className="text-xl font-bold text-[var(--text-primary)]"
              >
                {leveledUp
                  ? `Reached Level ${newLevel}: ${newRankTitle}`
                  : 'Progress Recorded'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reward summary"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-5">
          {/* Level-up notification strip */}
          {leveledUp ? (
            <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)] p-4 flex items-center gap-3">
              {!calmFocusMode ? (
                <Sparkles
                  className="h-5 w-5 shrink-0 text-[var(--accent-primary)]"
                  aria-hidden="true"
                />
              ) : null}
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Level {previousLevel} → Level {newLevel} · {newRankTitle}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Your explorer rank and XP progress bar updated automatically.
                </p>
              </div>
            </div>
          ) : null}

          {/* Core Reward Totals */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-3">
              <p className="text-xs text-[var(--text-muted)]">XP Earned</p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--accent-primary)]">
                +{rewards.xpEarned}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-3">
              <p className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Coins className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Coins</span>
              </p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                +{rewards.coinsEarned}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-3">
              <p className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Star className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
                <span>Stars</span>
              </p>
              <p className="mt-1 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                +{rewards.starsEarned}
              </p>
            </div>
          </div>

          {/* Consolidated highlight line in Calm Adventure */}
          {summaryHighlights.length > 0 ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
              <span className="font-semibold">Highlights: </span>
              <span>{summaryHighlights.join(' · ')}</span>
            </div>
          ) : null}

          {/* Itemized Breakdown & Unlocks (progressive disclosure in Calm Adventure) */}
          {hasDetails ? (
            <ExpandableSection
              title="View reward breakdown & unlocks"
              summary={
                summaryHighlights.length > 0
                  ? `${summaryHighlights.length} unlock updates`
                  : `${rewards.grants.length} reward items`
              }
              defaultOpen={isFullAdventure && !calmFocusMode}
              reducedMotion={reducedMotion}
            >
              <div className="space-y-4">
                {hasBreakdown ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Reward Breakdown
                    </h3>
                    <ul className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
                      {rewards.grants.map((grant, idx) => (
                        <li
                          key={`${grant.source}-${idx}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                        >
                          <span className="font-medium text-[var(--text-primary)]">{grant.label}</span>
                          <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
                            +{grant.xp} XP · +{grant.coins} Coins
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Newly Unlocked Achievements */}
                {outcome.newlyUnlockedAchievements.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Achievements Unlocked
                    </h3>
                    <div className="space-y-2">
                      {outcome.newlyUnlockedAchievements.map((ach) => (
                        <div
                          key={ach.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <Award
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="text-sm font-semibold text-[var(--text-primary)]">
                                {ach.title}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">{ach.description}</p>
                            </div>
                          </div>
                          <span className="font-mono-tabular shrink-0 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                            +{ach.xpBonus} XP · +{ach.coinBonus} Coins
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Unlocked Educational Levels */}
                {outcome.unlockedNextLevelIds.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Next Curriculum Stages Unlocked
                    </h3>
                    <ul className="space-y-1.5">
                      {outcome.unlockedNextLevelIds.map((id) => (
                        <li
                          key={id}
                          className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-[var(--text-primary)]"
                        >
                          <Unlock className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                          <span>{getLevelTitleById(id)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {/* Completed Quests */}
                {outcome.completedQuests.length > 0 ? (
                  <div className="space-y-1.5">
                    {outcome.completedQuests.map((quest) => (
                      <div
                        key={quest.compositeId}
                        className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                      >
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-700 dark:text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>
                          Quest Completed: {quest.title}{' '}
                          {quest.claimedAt ? '(Auto-Granted)' : '(Ready to Claim in Quests)'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Adventure Milestones Unlocked */}
                {outcome.unlockedMilestones && outcome.unlockedMilestones.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Adventure Milestones Unlocked
                    </h3>
                    <div className="space-y-1.5">
                      {outcome.unlockedMilestones.map((ms) => (
                        <div
                          key={ms.id}
                          className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 px-3 py-2 text-xs"
                        >
                          <p className="font-semibold text-[var(--text-primary)]">{ms.name}</p>
                          <p className="text-[var(--text-secondary)]">{ms.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Companion Evolutions Unlocked */}
                {outcome.companionEvolutions && outcome.companionEvolutions.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Companion Evolution Unlocked
                    </h3>
                    <div className="space-y-1.5">
                      {outcome.companionEvolutions.map((evo) => (
                        <div
                          key={`${evo.companionId}-${evo.form}`}
                          className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 px-3 py-2 text-xs"
                        >
                          <p className="font-semibold text-[var(--text-primary)]">
                            {evo.companionName} evolved to {evo.formTitle} (Form {evo.form})
                          </p>
                          <p className="text-[var(--text-secondary)]">{evo.requirementSummary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Newly Unlocked Milestone Cosmetics */}
                {outcome.newlyUnlockedCosmetics && outcome.newlyUnlockedCosmetics.length > 0 ? (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      New Cosmetics Added to Collection
                    </h3>
                    {outcome.newlyUnlockedCosmetics.map((cosId) => {
                      const cosName = SHOP_ITEMS.find((s) => s.id === cosId)?.name ?? cosId;
                      return (
                        <div
                          key={cosId}
                          className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                          <span>{cosName}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {/* Integrity / Status Notes */}
                {outcome.notes.length > 0 ? (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] space-y-1">
                    {outcome.notes.map((note, idx) => (
                      <p key={idx}>{note}</p>
                    ))}
                  </div>
                ) : null}
              </div>
            </ExpandableSection>
          ) : null}
        </div>

        <div className="flex justify-end border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-6 py-4">
          <Button ref={continueButtonRef} variant="primary" size="md" onClick={onClose}>
            <span>Continue</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
