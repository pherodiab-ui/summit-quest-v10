import React, { lazy, Suspense } from 'react';
import { UnifiedBossRound } from '../../constants/bossContent';

const CongruenceQuestionBody = lazy(() =>
  import('./CongruenceQuestionBody').then((m) => ({ default: m.CongruenceQuestionBody }))
);
const ProofQuestionBody = lazy(() =>
  import('./ProofQuestionBody').then((m) => ({ default: m.ProofQuestionBody }))
);
const PythagoreanQuestionBody = lazy(() =>
  import('./PythagoreanQuestionBody').then((m) => ({ default: m.PythagoreanQuestionBody }))
);
const QuadrilateralQuestionBody = lazy(() =>
  import('./QuadrilateralQuestionBody').then((m) => ({ default: m.QuadrilateralQuestionBody }))
);
const SimilarityQuestionBody = lazy(() =>
  import('./SimilarityQuestionBody').then((m) => ({ default: m.SimilarityQuestionBody }))
);
const SvgGeometryDiagram = lazy(() =>
  import('./SvgGeometryDiagram').then((m) => ({ default: m.SvgGeometryDiagram }))
);
const SvgSpecialLinesDiagram = lazy(() =>
  import('./SvgSpecialLinesDiagram').then((m) => ({ default: m.SvgSpecialLinesDiagram }))
);
const SvgTriangleCentersDiagram = lazy(() =>
  import('./SvgTriangleCentersDiagram').then((m) => ({ default: m.SvgTriangleCentersDiagram }))
);
const SvgTriangleDiagram = lazy(() =>
  import('./SvgTriangleDiagram').then((m) => ({ default: m.SvgTriangleDiagram }))
);
const SvgTrianglePropertyDiagram = lazy(() =>
  import('./SvgTrianglePropertyDiagram').then((m) => ({ default: m.SvgTrianglePropertyDiagram }))
);

export interface UnifiedBossRoundBodyProps {
  round: UnifiedBossRound;
  currentAnswer: string;
  onChangeAnswer: (next: string) => void;
  onSubmitAnswer?: (overrideAnswer?: string) => void;
  reducedMotion?: boolean;
}

const StageRoundFallback: React.FC = () => (
  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-secondary)]">
    Loading encounter diagram...
  </div>
);

export const UnifiedBossRoundBody: React.FC<UnifiedBossRoundBodyProps> = ({
  round,
  currentAnswer,
  onChangeAnswer,
  onSubmitAnswer,
  reducedMotion = false,
}) => {
  switch (round.kind) {
    case 'stage-07':
      return (
        <Suspense fallback={<StageRoundFallback />}>
          <CongruenceQuestionBody
            question={round.question}
            value={currentAnswer}
            onChange={onChangeAnswer}
          />
        </Suspense>
      );
    case 'stage-08':
      return (
        <Suspense fallback={<StageRoundFallback />}>
          <SimilarityQuestionBody
            question={round.question}
            value={currentAnswer}
            onChange={onChangeAnswer}
          />
        </Suspense>
      );
    case 'stage-09':
      return (
        <Suspense fallback={<StageRoundFallback />}>
          <PythagoreanQuestionBody
            question={round.question}
            value={currentAnswer}
            onChange={onChangeAnswer}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      );
    case 'stage-10':
      return (
        <Suspense fallback={<StageRoundFallback />}>
          <QuadrilateralQuestionBody
            question={round.question}
            value={currentAnswer}
            onChange={onChangeAnswer}
          />
        </Suspense>
      );
    case 'stage-11':
      return (
        <Suspense fallback={<StageRoundFallback />}>
          <ProofQuestionBody
            question={round.question}
            currentAnswer={currentAnswer}
            onChangeAnswer={onChangeAnswer}
            onSubmitAnswer={onSubmitAnswer}
          />
        </Suspense>
      );
  }

  // Stages 01-06 standard multiple-choice / numeric rounds
  const q = round.question;
  const choices = 'choices' in q ? q.choices : undefined;
  const inputMode = q.inputMode;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
        <Suspense fallback={<StageRoundFallback />}>
          {round.kind === 'stage-01' ? (
            <SvgGeometryDiagram spec={round.question.diagram} />
          ) : null}
          {round.kind === 'stage-02' && round.question.vertices ? (
            <SvgTriangleDiagram
              vertices={round.question.vertices}
              options={round.question.diagramOptions}
            />
          ) : null}
          {round.kind === 'stage-03' ? (
            <SvgTrianglePropertyDiagram spec={round.question.diagram} />
          ) : null}
          {round.kind === 'stage-04-05' ? (
            <SvgSpecialLinesDiagram spec={round.question.diagram} />
          ) : null}
          {round.kind === 'stage-06' ? (
            <SvgTriangleCentersDiagram spec={round.question.diagram} />
          ) : null}
        </Suspense>
      </div>

      <div className="lg:col-span-7 space-y-3">
        {inputMode === 'numeric' ? (
          <label className="block space-y-1.5 text-sm font-medium text-[var(--text-primary)]">
            <span>Enter your numeric answer</span>
            <input
              type="text"
              inputMode="decimal"
              value={currentAnswer}
              onChange={(e) => onChangeAnswer(e.target.value)}
              placeholder="Type a number..."
              className="w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono-tabular text-base text-[var(--text-primary)]"
            />
          </label>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {(choices ?? []).map((choice) => {
              const selected = currentAnswer === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => onChangeAnswer(choice.value)}
                  className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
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
        )}
      </div>
    </div>
  );
};
