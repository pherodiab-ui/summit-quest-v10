import React, { useState } from 'react';
import { FlaskConical, RotateCcw, X } from 'lucide-react';
import { calculateLevelProgress } from '../../algorithms/progression';
import {
  CompletionExecutionOptions,
  EngineStateBundle,
  processActivityCompletion,
} from '../../algorithms/rewardEngine';
import {
  createInitialQuestsForProfile,
  createInitialSkillMasteryForProfile,
} from '../../constants/quests';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
} from '../../storage/studentRepository';
import {
  AccessibilitySettings,
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
} from '../../types';
import { Button } from '../ui/Button';
import { RewardFeedbackModal } from '../ui/RewardFeedbackModal';

export interface DevProgressionHarnessProps {
  settings: AccessibilitySettings;
}

const SANDBOX_PROFILE_ID = 'dev-sandbox-fictional-student';

function createSandboxBundle(): EngineStateBundle {
  const nodeProgress: EngineStateBundle['workspace']['nodeProgress'] = {};
  for (const row of createDefaultNodeProgress(SANDBOX_PROFILE_ID)) {
    nodeProgress[row.nodeId] = row;
  }
  const achievements: EngineStateBundle['workspace']['achievements'] = {};
  for (const row of createDefaultAchievements(SANDBOX_PROFILE_ID)) {
    achievements[row.achievementId] = row;
  }

  return {
    workspace: {
      profile: createDefaultProfile({
        id: SANDBOX_PROFILE_ID,
        displayName: 'Sandbox Explorer (Fictional)',
        gradeLevel: 8,
        learningPreference: 'standard',
      }),
      nodeProgress,
      achievements,
      revisionQueue: createDefaultRevisionQueue(SANDBOX_PROFILE_ID),
      skillMastery: createInitialSkillMasteryForProfile(SANDBOX_PROFILE_ID),
      quests: createInitialQuestsForProfile(SANDBOX_PROFILE_ID),
      learningHistory: [],
    },
    processedCompletions: [],
  };
}

export const DevProgressionHarness: React.FC<DevProgressionHarnessProps> = ({ settings }) => {
  if (!import.meta.env.DEV || import.meta.env.PROD || import.meta.env.MODE !== 'development') {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [bundle, setBundle] = useState<EngineStateBundle>(() => createSandboxBundle());
  const [seq, setSeq] = useState(1);
  const [lastEvent, setLastEvent] = useState<ActivityCompletionEvent | null>(null);
  const [lastOutcome, setLastOutcome] = useState<ActivityCompletionOutcome | null>(null);
  const [previewModalOutcome, setPreviewModalOutcome] =
    useState<ActivityCompletionOutcome | null>(null);

  const runSimulatedEvent = (
    partial: Omit<
      ActivityCompletionEvent,
      'completionEventId' | 'profileId' | 'completedAt'
    >,
    options?: CompletionExecutionOptions,
    overrideEventId?: string
  ) => {
    const eventId = overrideEventId ?? `dev-evt-${seq}`;
    if (!overrideEventId) {
      setSeq((prev) => prev + 1);
    }

    const event: ActivityCompletionEvent = {
      ...partial,
      completionEventId: eventId,
      profileId: SANDBOX_PROFILE_ID,
      completedAt: new Date().toISOString(),
    };

    const result = processActivityCompletion(bundle, event, options);
    setBundle(result.nextState);
    setLastEvent(event);
    setLastOutcome(result.outcome);
  };

  const resetSandbox = () => {
    setBundle(createSandboxBundle());
    setSeq(1);
    setLastEvent(null);
    setLastOutcome(null);
    setPreviewModalOutcome(null);
  };

  const { profile, nodeProgress, achievements } = bundle.workspace;
  const levelInfo = calculateLevelProgress(profile.xp);
  const unlockedAchCount = Object.values(achievements).filter((a) => a.unlockedAt !== null).length;
  const stage1Status = nodeProgress['mm-01-angles']?.status ?? 'locked';
  const stage2Status = nodeProgress['mm-02-triangle-classification']?.status ?? 'locked';

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40">
        {!isOpen ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsOpen(true)}
            aria-label="Open development progression testing sandbox"
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            <span>Dev Progression Sandbox</span>
          </Button>
        ) : (
          <div
            role="region"
            aria-label="Development progression testing interface"
            className="w-[min(94vw,430px)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  Dev Progression Sandbox
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={resetSandbox}
                  aria-label="Reset fictional sandbox state"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close development sandbox"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-4 space-y-4 text-xs">
              <p className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-amber-900 dark:text-amber-200">
                DEV-ONLY SANDBOX: Runs exclusively in React memory on an isolated fictional profile.
                Never writes to IndexedDB or alters real student profiles.
              </p>

              {/* Fictional Profile Snapshot */}
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
                <div>
                  <span className="text-[var(--text-muted)]">Level &amp; Rank</span>
                  <p className="font-semibold text-[var(--text-primary)]">
                    L{levelInfo.level} · {levelInfo.rankTitle}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Balances</span>
                  <p className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                    {profile.xp} XP · {profile.coins} Coins · {profile.stars}★
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Stages 1 / 2</span>
                  <p className="font-medium text-[var(--text-primary)]">
                    {stage1Status} / {stage2Status}
                  </p>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Achievements / Events</span>
                  <p className="font-mono-tabular font-medium text-[var(--text-primary)]">
                    {unlockedAchCount} unlocked · {bundle.processedCompletions.length} events
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="grid grid-cols-1 gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  onClick={() =>
                    runSimulatedEvent(
                      {
                        worldId: 'math-mountain',
                        levelId: 'mm-01-angles',
                        activityId: 'mm-01-angles',
                        conceptId: 'missing-angles',
                        activityType: 'lesson',
                        difficulty: 1,
                        correctAnswers: 9,
                        incorrectAnswers: 1,
                        attempts: 1,
                        status: 'completed',
                      },
                      { completesLevel: true }
                    )
                  }
                >
                  <span>Complete Stage 1 Lesson (+Level Unlock)</span>
                </Button>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runSimulatedEvent({
                        worldId: 'math-mountain',
                        levelId: 'mm-01-angles',
                        activityId: `mm-01-angles-set-${seq}`,
                        conceptId: 'missing-angles',
                        activityType: 'geometry-problem',
                        difficulty: 2,
                        correctAnswers: 8,
                        incorrectAnswers: 2,
                        attempts: 1,
                        status: 'completed',
                      })
                    }
                  >
                    <span>+8 Missing Angles</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runSimulatedEvent({
                        worldId: 'math-mountain',
                        levelId: 'mm-02-triangle-classification',
                        activityId: `mm-02-tri-${seq}`,
                        conceptId: 'triangle-classification',
                        activityType: 'geometry-problem',
                        difficulty: 2,
                        correctAnswers: 10,
                        incorrectAnswers: 0,
                        attempts: 1,
                        status: 'completed',
                      })
                    }
                  >
                    <span>+10 Triangles (Stage 2)</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runSimulatedEvent({
                        worldId: 'math-mountain',
                        levelId: 'mm-01-angles',
                        activityId: `mm-01-const-${seq}`,
                        conceptId: 'missing-angles',
                        activityType: 'geometric-construction',
                        difficulty: 3,
                        correctAnswers: 5,
                        incorrectAnswers: 0,
                        attempts: 1,
                        status: 'completed',
                      })
                    }
                  >
                    <span>Construction (+75 XP)</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runSimulatedEvent({
                        worldId: 'math-mountain',
                        levelId: 'mm-01-angles',
                        activityId: `mm-01-proof-${seq}`,
                        conceptId: 'missing-angles',
                        activityType: 'mathematical-proof',
                        difficulty: 4,
                        correctAnswers: 4,
                        incorrectAnswers: 0,
                        attempts: 1,
                        status: 'completed',
                      })
                    }
                  >
                    <span>Proof (+100 XP)</span>
                  </Button>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      runSimulatedEvent({
                        worldId: 'math-mountain',
                        levelId: 'mm-01-angles',
                        activityId: `mm-01-rev-${seq}`,
                        conceptId: 'missing-angles',
                        activityType: 'targeted-revision',
                        difficulty: 2,
                        correctAnswers: 9,
                        incorrectAnswers: 1,
                        attempts: 1,
                        status: 'completed',
                      })
                    }
                  >
                    <span>Targeted Revision</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!lastEvent}
                    onClick={() => {
                      if (!lastEvent) return;
                      runSimulatedEvent(
                        {
                          worldId: lastEvent.worldId,
                          levelId: lastEvent.levelId,
                          activityId: lastEvent.activityId,
                          conceptId: lastEvent.conceptId,
                          activityType: lastEvent.activityType,
                          difficulty: lastEvent.difficulty,
                          correctAnswers: lastEvent.correctAnswers,
                          incorrectAnswers: lastEvent.incorrectAnswers,
                          attempts: lastEvent.attempts,
                          status: lastEvent.status,
                        },
                        undefined,
                        lastEvent.completionEventId
                      );
                    }}
                  >
                    <span>Replay Duplicate Event</span>
                  </Button>
                </div>
              </div>

              {/* Outcome Readout */}
              {lastOutcome ? (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {lastOutcome.ok
                        ? `Accepted: +${lastOutcome.rewards.xpEarned} XP, +${lastOutcome.rewards.coinsEarned} Coins`
                        : lastOutcome.duplicateEvent
                        ? 'Blocked Duplicate Event'
                        : 'Rejected by Guard'}
                    </span>
                    {lastOutcome.ok ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewModalOutcome(lastOutcome)}
                      >
                        <span>Open Modal</span>
                      </Button>
                    ) : null}
                  </div>
                  {lastOutcome.error ? (
                    <p className="text-red-700 dark:text-red-300">{lastOutcome.error}</p>
                  ) : null}
                  {lastOutcome.notes.map((note, idx) => (
                    <p key={idx} className="text-[var(--text-secondary)]">
                      {note}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <RewardFeedbackModal
        outcome={previewModalOutcome}
        reducedMotion={settings.reducedMotion}
        calmFocusMode={settings.calmFocusMode}
        onClose={() => setPreviewModalOutcome(null)}
      />
    </>
  );
};
