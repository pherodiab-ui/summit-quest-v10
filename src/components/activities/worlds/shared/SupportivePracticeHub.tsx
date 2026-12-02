import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gamepad2 } from 'lucide-react';
import type { ActivitySessionRecord, ConceptAttemptMeta, DifficultyTier } from '../../../../types';
import type { SupportiveMiniGameId, SupportiveQuestion } from '../../../../types/supportive';
import { Button } from '../../../ui/Button';
import { Card } from '../../../ui/Card';
import { ExpandableSection } from '../../../ui/ExpandableSection';
import { StageRouterProps } from '../../stageRegistry';
import { DifficultySelectorBar } from '../../DifficultySelectorBar';
import { SupportiveQuestionCard } from './SupportiveQuestionCard';

export interface MiniGameDescriptor {
  id: SupportiveMiniGameId;
  title: string;
  subtitle: string;
  recommendedForLevelIds: string[];
}

export interface SupportivePracticeHubProps {
  routerProps: StageRouterProps;
  prefix: string;
  worldLabel: string;
  miniGames: MiniGameDescriptor[];
  generateQuestions: (
    miniGameId: SupportiveMiniGameId,
    difficulty: DifficultyTier,
    seed: number
  ) => SupportiveQuestion[];
  onContinueToChallenge: () => void;
}

export const SupportivePracticeHub: React.FC<SupportivePracticeHubProps> = ({
  routerProps,
  prefix,
  worldLabel,
  miniGames,
  generateQuestions,
  onContinueToChallenge,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    ttsEnabled,
    ttsRate,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onRecordConceptAttempt,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);

  const defaultGame =
    miniGames.find((g) => g.recommendedForLevelIds.includes(levelId)) ?? miniGames[0];

  const [selectedGameId, setSelectedGameId] = useState<SupportiveMiniGameId>(defaultGame.id);
  const [difficulty, setDifficulty] = useState<DifficultyTier>('beginner');
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [pauseMsg, setPauseMsg] = useState<string | null>(null);
  const [completedMessage, setCompletedMessage] = useState<string | null>(null);

  const activityId = `${prefix}-${selectedGameId}`;
  const existing = activitySessions[activityId];

  const sessionSeed = useMemo(() => {
    if (existing?.customState && typeof existing.customState.seed === 'number') {
      return existing.customState.seed;
    }
    let hash = 17;
    for (let i = 0; i < activityId.length; i += 1) {
      hash = (hash * 31 + activityId.charCodeAt(i)) % 100000;
    }
    return hash + 101;
  }, [activityId, existing?.customState]);

  const questions = useMemo(
    () => generateQuestions(selectedGameId, difficulty, sessionSeed),
    [generateQuestions, selectedGameId, difficulty, sessionSeed]
  );

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>(
    () => existing?.selectedAnswers ?? {}
  );
  const [resultsByStep, setResultsByStep] = useState<Record<string, boolean>>(
    () => existing?.resultsByStep ?? {}
  );
  const [hintsUsed, setHintsUsed] = useState<Record<string, number>>(
    () => existing?.hintTiersUsed ?? {}
  );
  const [attemptsByStep, setAttemptsByStep] = useState<Record<string, number>>(
    () => existing?.attemptsByStep ?? {}
  );
  const [memoryPhases, setMemoryPhases] = useState<
    Record<string, { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }>
  >(() =>
    ((existing?.customState?.memoryPhases as Record<
      string,
      { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }
    >) ?? {})
  );

  const handleSelectGame = (gameId: SupportiveMiniGameId) => {
    const targetSession = activitySessions[`${prefix}-${gameId}`];
    setSelectedGameId(gameId);
    setDifficulty(targetSession?.difficulty ?? 'beginner');
    setQuestionIdx(
      targetSession && targetSession.currentStepIndex < 5 ? targetSession.currentStepIndex : 0
    );
    setSelectedAnswers(targetSession?.selectedAnswers ?? {});
    setResultsByStep(targetSession?.resultsByStep ?? {});
    setHintsUsed(targetSession?.hintTiersUsed ?? {});
    setAttemptsByStep(targetSession?.attemptsByStep ?? {});
    setMemoryPhases(
      ((targetSession?.customState?.memoryPhases as Record<
        string,
        { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }
      >) ?? {})
    );
    setPauseMsg(null);
    setCompletedMessage(null);
  };

  const currentQuestion = questions[questionIdx] ?? questions[0];
  if (!currentQuestion) return null;

  const buildSession = (
    status: ActivitySessionRecord['status'],
    nextIdx: number,
    nextAnswers: Record<string, string>,
    nextResults: Record<string, boolean>,
    nextHints: Record<string, number>,
    nextAttempts: Record<string, number>,
    nextMemPhases: Record<string, { phase: 'present' | 'recall'; mode: 'single-pass' | 'repeated' }>
  ): ActivitySessionRecord => {
    const nowIso = new Date().toISOString();
    return {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'practice',
      currentStepIndex: nextIdx,
      totalSteps: questions.length,
      difficulty,
      questionIds: questions.map((q) => q.id),
      selectedAnswers: nextAnswers,
      resultsByStep: nextResults,
      hintTiersUsed: nextHints,
      attemptsByStep: nextAttempts,
      customState: {
        seed: sessionSeed,
        memoryPhases: nextMemPhases,
      },
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-exercise',
      status,
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
  };

  const handleAnswer = async (
    answer: string,
    isCorrect: boolean,
    meta: ConceptAttemptMeta
  ) => {
    const qid = currentQuestion.id;
    const nextAnswers = { ...selectedAnswers, [qid]: answer };
    const nextResults = { ...resultsByStep, [qid]: isCorrect };
    const nextHints = { ...hintsUsed, [qid]: meta.hintsUsed ?? 0 };
    const nextAttempts = { ...attemptsByStep, [qid]: meta.attempts ?? 1 };

    setSelectedAnswers(nextAnswers);
    setResultsByStep(nextResults);
    setHintsUsed(nextHints);
    setAttemptsByStep(nextAttempts);

    await onSaveSession(
      buildSession(
        'in_progress',
        questionIdx,
        nextAnswers,
        nextResults,
        nextHints,
        nextAttempts,
        memoryPhases
      )
    );

    await onRecordConceptAttempt(
      currentQuestion.primaryConceptId,
      worldId,
      levelId,
      difficulty,
      isCorrect,
      {
        ...meta,
        eventId: `${activityId}::${qid}::${meta.attempts ?? 1}`,
        activityId,
        activityType: 'supportive-exercise',
      }
    );
  };

  const handleMemoryStateChange = async (
    phase: 'present' | 'recall',
    mode: 'single-pass' | 'repeated'
  ) => {
    const nextMem = { ...memoryPhases, [currentQuestion.id]: { phase, mode } };
    setMemoryPhases(nextMem);
    await onSaveSession(
      buildSession(
        'in_progress',
        questionIdx,
        selectedAnswers,
        resultsByStep,
        hintsUsed,
        attemptsByStep,
        nextMem
      )
    );
  };

  const handlePause = async () => {
    await onSaveSession(
      buildSession(
        'paused',
        questionIdx,
        selectedAnswers,
        resultsByStep,
        hintsUsed,
        attemptsByStep,
        memoryPhases
      )
    );
    setPauseMsg('Practice mini-game paused and saved cleanly.');
  };

  const handleFinishGame = async () => {
    const correctCount = questions.filter((q) => resultsByStep[q.id]).length;
    const incorrectCount = questions.filter((q) => resultsByStep[q.id] === false).length;
    if (correctCount + incorrectCount === 0) {
      setCompletedMessage(
        'Answer at least one exercise in this mini-game before marking it complete.'
      );
      return;
    }
    const session = buildSession(
      'completed',
      questions.length - 1,
      selectedAnswers,
      resultsByStep,
      hintsUsed,
      attemptsByStep,
      memoryPhases
    );
    await onSaveSession(session);
    const outcome = await onCompleteActivity(
      {
        completionEventId: session.completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: currentQuestion.primaryConceptId,
        activityType: 'supportive-exercise',
        difficulty: difficulty === 'advanced' ? 5 : difficulty === 'intermediate' ? 3 : 1,
        correctAnswers: correctCount,
        incorrectAnswers: incorrectCount,
        attempts: Object.values(attemptsByStep).reduce((acc, v) => acc + v, 0) || 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      },
      { completesLevel: false }
    );
    if (!outcome.ok) {
      setCompletedMessage(outcome.error ?? 'Could not record completion right now.');
      return;
    }
    setCompletedMessage(
      `Mini-game complete! ${correctCount} / ${questions.length} solved. Switch mini-games anytime or proceed to the Stage Challenge.`
    );
  };

  const activeMem = memoryPhases[currentQuestion.id];

  const worldAccentBorder: Record<string, string> = {
    'sound-island': 'border-t-[3px] border-t-[var(--world-sound)]',
    'word-forest': 'border-t-[3px] border-t-[var(--world-word)]',
    'memory-valley': 'border-t-[3px] border-t-[var(--world-memory)]',
    'story-kingdom': 'border-t-[3px] border-t-[var(--world-story)]',
    'focus-city': 'border-t-[3px] border-t-[var(--world-focus)]',
  };

  const activeGame = miniGames.find((g) => g.id === selectedGameId) ?? miniGames[0];

  const renderGameGrid = () => (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {miniGames.map((game) => {
        const isSelected = game.id === selectedGameId;
        const isStageFocus = game.recommendedForLevelIds.includes(levelId);
        const gSession = activitySessions[`${prefix}-${game.id}`];
        return (
          <button
            key={game.id}
            type="button"
            onClick={() => handleSelectGame(game.id)}
            className={`min-h-[56px] text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              isSelected
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {game.title}
              </span>
              {gSession?.status === 'completed' ? (
                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                  Done
                </span>
              ) : isStageFocus ? (
                <span className="text-[10px] font-semibold text-[var(--accent-primary)]">
                  Stage Focus
                </span>
              ) : null}
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5 line-clamp-1">
              {game.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Mini-Game Selector */}
      {fullAdventure ? (
        <Card padding="md" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gamepad2 className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {worldLabel} Practice Mini-Games ({miniGames.length} Interactive Games)
              </h2>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              Every mini-game offers Beginner, Intermediate, and Advanced tiers.
            </span>
          </div>
          {renderGameGrid()}
        </Card>
      ) : (
        <ExpandableSection
          title={`Switch Mini-Game (${miniGames.length} available)`}
          summary={`Current: ${activeGame?.title ?? selectedGameId}`}
          defaultOpen={false}
          reducedMotion={reducedMotion}
        >
          {renderGameGrid()}
        </ExpandableSection>
      )}

      <DifficultySelectorBar
        difficulty={difficulty}
        onChangeDifficulty={(tier) => {
          setDifficulty(tier);
          setQuestionIdx(0);
          setCompletedMessage(null);
        }}
        stepLabel={`${miniGames.find((g) => g.id === selectedGameId)?.title ?? selectedGameId} · Item ${
          questionIdx + 1
        } / ${questions.length}`}
        onPauseAndSave={handlePause}
        pauseStatusMessage={pauseMsg}
      />

      <Card
        variant="learning"
        padding="lg"
        className={`space-y-5 ${worldAccentBorder[worldId] ?? ''}`}
      >
        <SupportiveQuestionCard
          question={currentQuestion}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
          savedAnswer={selectedAnswers[currentQuestion.id] ?? ''}
          savedCorrect={resultsByStep[currentQuestion.id]}
          savedHints={hintsUsed[currentQuestion.id] ?? 0}
          savedAttempts={attemptsByStep[currentQuestion.id] ?? 0}
          initialMemoryPhase={activeMem?.phase ?? 'present'}
          initialMemoryMode={activeMem?.mode ?? 'single-pass'}
          onMemoryStateChange={handleMemoryStateChange}
          onSubmitAnswer={handleAnswer}
        />

        {completedMessage ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-sm text-[var(--text-primary)]"
          >
            {completedMessage}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={questionIdx === 0}
            onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {questionIdx < questions.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setQuestionIdx((i) => Math.min(questions.length - 1, i + 1))}
              >
                <span>Next Exercise</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" variant="primary" size="sm" onClick={handleFinishGame}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Complete Mini-Game</span>
              </Button>
            )}
            <Button type="button" variant="secondary" size="sm" onClick={onContinueToChallenge}>
              <span>Go to Stage Challenge</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
