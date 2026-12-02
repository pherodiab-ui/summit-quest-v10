import React, { lazy, Suspense, useEffect, useState } from 'react';
import { CheckCircle2, Layers } from 'lucide-react';
import { StageQuestionWrapper } from '../../algorithms/adaptiveQuestionSelector';
import {
  evaluateTriangleInequality,
  validateTrianglePropertyStepAnswer,
} from '../../algorithms/trianglePropertiesMath';
import { EXPLORE_DEFAULT_TRIANGLE } from '../../constants/triangleClassificationContent';
import type {
  CircleDraft,
  ConstructionSegment,
  Point2D,
  SpecialLineKind,
  TrianglePropertyQuestion,
  TriangleVertices,
} from '../../types';
import { Button } from '../ui/Button';

const CenterConstructionWorkspace = lazy(() =>
  import('./CenterConstructionWorkspace').then((m) => ({ default: m.CenterConstructionWorkspace }))
);
const CongruenceQuestionBody = lazy(() =>
  import('./CongruenceQuestionBody').then((m) => ({ default: m.CongruenceQuestionBody }))
);
const ProofQuestionBody = lazy(() =>
  import('./ProofQuestionBody').then((m) => ({ default: m.ProofQuestionBody }))
);
const ProtractorOverlay = lazy(() =>
  import('./ProtractorOverlay').then((m) => ({ default: m.ProtractorOverlay }))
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
const SpecialLinesConstructionWorkspace = lazy(() =>
  import('./SpecialLinesConstructionWorkspace').then((m) => ({
    default: m.SpecialLinesConstructionWorkspace,
  }))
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
const SupportiveRevisionBody = lazy(() =>
  import('./SupportiveRevisionBody').then((m) => ({ default: m.SupportiveRevisionBody }))
);
const TriangleConstructionWorkbench = lazy(() =>
  import('./TriangleConstructionWorkbench').then((m) => ({
    default: m.TriangleConstructionWorkbench,
  }))
);

const RevisionRendererFallback: React.FC = () => (
  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-xs text-[var(--text-secondary)]">
    Loading visual workspace...
  </div>
);

export interface RevisionQuestionRendererProps {
  wrapper: StageQuestionWrapper;
  value: string;
  onChange: (nextVal: string) => void;
  onSubmit?: (overrideVal?: string) => void;
  reducedMotion?: boolean;
  disabled?: boolean;
  ttsEnabled?: boolean;
  ttsRate?: number;
}

interface PuzzleStepDraft {
  property: string;
  answer: string;
  verified: boolean;
  feedback?: { isCorrect: boolean; title: string; body: string };
}

function buildInitialSpecialLineState(vertices: TriangleVertices, tool: SpecialLineKind) {
  return {
    vertices,
    segments: [] as ConstructionSegment[],
    draftSegment: {
      p1: { ...vertices.a },
      p2: {
        x: Math.round(((vertices.b.x + vertices.c.x) / 2) * 10) / 10,
        y: Math.round(((vertices.b.y + vertices.c.y) / 2) * 10) / 10,
      },
      tool,
    },
  };
}

export const RevisionQuestionRenderer: React.FC<RevisionQuestionRendererProps> = ({
  wrapper,
  value,
  onChange,
  onSubmit,
  reducedMotion = false,
  disabled = false,
  ttsEnabled = false,
  ttsRate = 1.0,
}) => {
  const qId = wrapper.question.id;

  // Stage 3 multi-step local draft
  const [puzzleSteps, setPuzzleSteps] = useState<Record<string, PuzzleStepDraft>>({});

  // Stage 4/5 special line construction local draft
  const [slDraft, setSlDraft] = useState<{
    vertices: TriangleVertices;
    segments: ConstructionSegment[];
    draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
  } | null>(null);

  // Stage 6 center construction local draft
  const [centerDraft, setCenterDraft] = useState<{
    vertices: TriangleVertices;
    segments: ConstructionSegment[];
    draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
    placedPoint: Point2D | null;
    circle: CircleDraft | null;
  } | null>(null);

  // Re-initialize per-question workspace drafts when question changes
  useEffect(() => {
    setPuzzleSteps({});

    if (
      !('worldId' in wrapper) &&
      (wrapper.stageNumber === 4 || wrapper.stageNumber === 5) &&
      wrapper.question.inputMode === 'special-line-construct' &&
      wrapper.question.constructionTask
    ) {
      const task = wrapper.question.constructionTask;
      const tool: SpecialLineKind = task.requirements[0]?.kind ?? 'altitude';
      const init = buildInitialSpecialLineState(task.initialVertices, tool);
      setSlDraft(init);
      if (!value) {
        onChange(
          JSON.stringify({
            vertices: init.vertices,
            segments: [
              {
                id: 'draft-single',
                p1: init.draftSegment.p1,
                p2: init.draftSegment.p2,
                tool: init.draftSegment.tool,
              },
            ],
          })
        );
      }
    } else {
      setSlDraft(null);
    }

    if (
      !('worldId' in wrapper) &&
      wrapper.stageNumber === 6 &&
      wrapper.question.inputMode === 'center-construct' &&
      wrapper.question.constructionTask
    ) {
      const task = wrapper.question.constructionTask;
      const tool: SpecialLineKind = task.requiredLines?.[0]?.kind ?? 'median';
      const init = {
        ...buildInitialSpecialLineState(task.initialVertices, tool),
        placedPoint: null as Point2D | null,
        circle: null as CircleDraft | null,
      };
      setCenterDraft(init);
      if (!value) {
        onChange(
          JSON.stringify({
            vertices: init.vertices,
            segments: [],
            placedPoint: null,
            circle: null,
          })
        );
      }
    } else {
      setCenterDraft(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qId]);

  // Cross-world supportive questions (Sound Island, Word Forest, Memory Valley, Story Kingdom, Focus City)
  if ('worldId' in wrapper) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <SupportiveRevisionBody
          question={wrapper.question}
          value={value}
          onChange={onChange}
          disabled={disabled}
          ttsEnabled={ttsEnabled}
          ttsRate={ttsRate}
        />
      </Suspense>
    );
  }

  // Stage 7: Congruence
  if (wrapper.stageNumber === 7) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <CongruenceQuestionBody question={wrapper.question} value={value} onChange={onChange} />
      </Suspense>
    );
  }

  // Stage 8: Similarity
  if (wrapper.stageNumber === 8) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <SimilarityQuestionBody question={wrapper.question} value={value} onChange={onChange} />
      </Suspense>
    );
  }

  // Stage 9: Pythagorean
  if (wrapper.stageNumber === 9) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <PythagoreanQuestionBody
          question={wrapper.question}
          value={value}
          onChange={onChange}
          reducedMotion={reducedMotion}
        />
      </Suspense>
    );
  }

  // Stage 10: Quadrilaterals
  if (wrapper.stageNumber === 10) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <QuadrilateralQuestionBody question={wrapper.question} value={value} onChange={onChange} />
      </Suspense>
    );
  }

  // Stage 11: Proofs
  if (wrapper.stageNumber === 11) {
    return (
      <Suspense fallback={<RevisionRendererFallback />}>
        <ProofQuestionBody
          question={wrapper.question}
          currentAnswer={value}
          onChangeAnswer={onChange}
          onSubmitAnswer={onSubmit}
          disabled={disabled}
        />
      </Suspense>
    );
  }

  // Stage 1: Geometry Foundations
  if (wrapper.stageNumber === 1) {
    const q = wrapper.question;
    if (q.inputMode === 'protractor-measure' || q.inputMode === 'protractor-construct') {
      const parsedDeg = Number(value);
      const constructedDeg =
        q.inputMode === 'protractor-construct'
          ? Number.isFinite(parsedDeg) && parsedDeg > 0
            ? parsedDeg
            : 45
          : 0;
      return (
        <div className="space-y-4">
          <Suspense fallback={<RevisionRendererFallback />}>
            <ProtractorOverlay
              mode={q.inputMode}
              targetDeg={Number(q.correctValue)}
              constructedDeg={constructedDeg}
              onChangeConstructedDeg={(deg) => onChange(String(deg))}
            />
          </Suspense>
          {q.inputMode === 'protractor-measure' ? (
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor={`rev-input-${q.id}`}
                className="text-sm font-medium text-[var(--text-secondary)]"
              >
                Measured Angle (degrees):
              </label>
              <input
                id={`rev-input-${q.id}`}
                type="text"
                inputMode="numeric"
                disabled={disabled}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSubmit) onSubmit();
                }}
                placeholder="e.g. 55"
                className="min-h-[44px] w-36 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
              />
            </div>
          ) : null}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <Suspense fallback={<RevisionRendererFallback />}>
          <SvgGeometryDiagram spec={q.diagram} />
        </Suspense>
        {q.inputMode === 'multiple-choice' && q.choices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={q.prompt}>
            {q.choices.map((choice) => {
              const selected = value === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => onChange(choice.value)}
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
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`rev-input-${q.id}`}
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              Answer (degrees):
            </label>
            <input
              id={`rev-input-${q.id}`}
              type="text"
              inputMode="numeric"
              disabled={disabled}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSubmit) onSubmit();
              }}
              placeholder="e.g. 60"
              className="min-h-[44px] w-36 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        )}
      </div>
    );
  }

  // Stage 2: Triangle Classification
  if (wrapper.stageNumber === 2) {
    const q = wrapper.question;
    let parsedVertices: TriangleVertices = q.vertices ?? EXPLORE_DEFAULT_TRIANGLE;
    if (q.inputMode === 'triangle-construct' && value) {
      try {
        const parsed = JSON.parse(value) as TriangleVertices;
        if (parsed?.a && parsed?.b && parsed?.c) parsedVertices = parsed;
      } catch {
        // fallback to default
      }
    }

    return (
      <div className="space-y-4">
        {q.evidenceNotes && q.evidenceNotes.length > 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Given Evidence
            </p>
            <ul className="space-y-1 text-sm text-[var(--text-primary)] list-disc pl-5">
              {q.evidenceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {q.inputMode === 'triangle-construct' && q.constructionTarget ? (
          <Suspense fallback={<RevisionRendererFallback />}>
            <TriangleConstructionWorkbench
              vertices={parsedVertices}
              initialVertices={q.vertices ?? EXPLORE_DEFAULT_TRIANGLE}
              targetMission={q.constructionTarget}
              onChangeVertices={(nextVerts) => onChange(JSON.stringify(nextVerts))}
            />
          </Suspense>
        ) : (
          <>
            {q.vertices ? (
              <div className="max-w-md">
                <Suspense fallback={<RevisionRendererFallback />}>
                  <SvgTriangleDiagram vertices={q.vertices} options={q.diagramOptions} />
                </Suspense>
              </div>
            ) : null}

            {q.choices ? (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                role="radiogroup"
                aria-label={q.prompt}
              >
                {q.choices.map((choice) => {
                  const selected = value === choice.value;
                  return (
                    <button
                      key={choice.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      disabled={disabled}
                      onClick={() => onChange(choice.value)}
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
            ) : null}
          </>
        )}
      </div>
    );
  }

  // Stage 3: Triangle Properties
  if (wrapper.stageNumber === 3) {
    const q = wrapper.question;

    // Parse side-lengths-build payload
    const sideConstraints = q.sideBuildConstraints;
    let sideBuild = {
      a: sideConstraints?.fixedA ?? 5,
      b: sideConstraints?.fixedB ?? 6,
      c: 7,
    };
    if (q.inputMode === 'side-lengths-build' && value) {
      try {
        const parsed = JSON.parse(value) as { a?: number; b?: number; c?: number };
        if (typeof parsed.a === 'number' && typeof parsed.b === 'number' && typeof parsed.c === 'number') {
          sideBuild = { a: parsed.a, b: parsed.b, c: parsed.c };
        }
      } catch {
        // fallback to default
      }
    }

    let selectedIntegers: number[] = [];
    if (q.inputMode === 'multi-select-integers' && value) {
      try {
        const arr = JSON.parse(value);
        if (Array.isArray(arr)) selectedIntegers = arr.map((n) => Number(n)).filter(Number.isFinite);
      } catch {
        selectedIntegers = [];
      }
    }

    const handleVerifyPuzzleStep = (question: TrianglePropertyQuestion, sIdx: number) => {
      const steps = question.steps ?? [];
      const step = steps[sIdx];
      if (!step) return;
      const draft = puzzleSteps[step.id] ?? { property: '', answer: '', verified: false };
      const res = validateTrianglePropertyStepAnswer(step, draft.property, draft.answer);
      const nextMap: Record<string, PuzzleStepDraft> = {
        ...puzzleSteps,
        [step.id]: {
          ...draft,
          verified: res.isCorrect,
          feedback: {
            isCorrect: res.isCorrect,
            title: res.feedbackTitle,
            body: res.feedbackBody,
          },
        },
      };
      setPuzzleSteps(nextMap);

      const allDone = steps.every((s) =>
        s.id === step.id ? res.isCorrect : nextMap[s.id]?.verified === true
      );
      if (allDone) {
        const payload = JSON.stringify({ allStepsCorrect: true });
        onChange(payload);
        if (onSubmit) onSubmit(payload);
      }
    };

    return (
      <div className="space-y-4">
        {q.inputMode === 'side-lengths-build' && sideConstraints ? (
          (() => {
            const evalRes = evaluateTriangleInequality(sideBuild.a, sideBuild.b, sideBuild.c);
            const unit = sideConstraints.unitLabel ? ` ${sideConstraints.unitLabel}` : '';
            const updateSides = (patch: Partial<typeof sideBuild>) => {
              onChange(JSON.stringify({ ...sideBuild, ...patch }));
            };
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6">
                  <Suspense fallback={<RevisionRendererFallback />}>
                    <SvgTrianglePropertyDiagram
                      spec={{
                        kind: 'triangle-sides',
                        sideAB: sideBuild.a,
                        sideBC: sideBuild.c,
                        sideCA: sideBuild.b,
                        unitLabel: sideConstraints.unitLabel,
                        labels: {
                          ab: `a = ${sideBuild.a}${unit}`,
                          ca: `b = ${sideBuild.b}${unit}`,
                          bc: `c = ${sideBuild.c}${unit}`,
                        },
                      }}
                    />
                  </Suspense>
                </div>
                <div className="lg:col-span-6 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Inequality Check
                    </span>
                    <span
                      className={`font-mono-tabular font-bold ${
                        evalRes.valid
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {evalRes.status.toUpperCase()}
                    </span>
                  </div>
                  {(
                    [
                      {
                        key: 'a' as const,
                        label: `Side a${sideConstraints.fixedA !== undefined ? ' (Fixed)' : ''}`,
                        val: sideBuild.a,
                        locked: sideConstraints.fixedA !== undefined,
                      },
                      {
                        key: 'b' as const,
                        label: `Side b${sideConstraints.fixedB !== undefined ? ' (Fixed)' : ''}`,
                        val: sideBuild.b,
                        locked: sideConstraints.fixedB !== undefined,
                      },
                      { key: 'c' as const, label: 'Side c', val: sideBuild.c, locked: false },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {item.label}:{' '}
                          <span className="font-mono-tabular text-[var(--accent-primary)]">
                            {item.val}
                            {unit}
                          </span>
                        </span>
                        {!item.locked ? (
                          <div className="flex gap-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Decrease ${item.label}`}
                              onClick={() =>
                                updateSides({
                                  [item.key]: Math.max(
                                    sideConstraints.minSide,
                                    item.val - sideConstraints.step
                                  ),
                                })
                              }
                            >
                              -{sideConstraints.step}
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              aria-label={`Increase ${item.label}`}
                              onClick={() =>
                                updateSides({
                                  [item.key]: Math.min(
                                    sideConstraints.maxSide,
                                    item.val + sideConstraints.step
                                  ),
                                })
                              }
                            >
                              +{sideConstraints.step}
                            </Button>
                          </div>
                        ) : null}
                      </div>
                      {!item.locked ? (
                        <input
                          type="range"
                          min={sideConstraints.minSide}
                          max={sideConstraints.maxSide}
                          step={sideConstraints.step}
                          value={item.val}
                          aria-label={item.label}
                          onChange={(e) => updateSides({ [item.key]: Number(e.target.value) })}
                          className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()
        ) : (
          <div className="max-w-md">
            <Suspense fallback={<RevisionRendererFallback />}>
              <SvgTrianglePropertyDiagram spec={q.diagram} />
            </Suspense>
          </div>
        )}

        {q.inputMode === 'multiple-choice' && q.choices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={q.prompt}>
            {q.choices.map((choice) => {
              const selected = value === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => onChange(choice.value)}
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
        ) : null}

        {q.inputMode === 'numeric' || q.inputMode === 'interval' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`rev-prop-input-${q.id}`}
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              {q.inputMode === 'interval'
                ? 'Strict Inequality Range (e.g. 3 < c < 13):'
                : `Your Answer${q.unitSuffix ? ` (${q.unitSuffix.trim()})` : ''}:`}
            </label>
            <input
              id={`rev-prop-input-${q.id}`}
              type="text"
              inputMode={q.inputMode === 'numeric' ? 'decimal' : 'text'}
              disabled={disabled}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSubmit) onSubmit();
              }}
              placeholder={q.inputMode === 'interval' ? '3 < c < 13' : `e.g. ${q.correctValue}`}
              className="min-h-[44px] w-48 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        ) : null}

        {q.inputMode === 'multi-select-integers' && q.integerOptions ? (
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Integer choices">
            {q.integerOptions.map((num) => {
              const checked = selectedIntegers.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={disabled}
                  onClick={() => {
                    const next = checked
                      ? selectedIntegers.filter((n) => n !== num)
                      : [...selectedIntegers, num].sort((u, v) => u - v);
                    onChange(JSON.stringify(next));
                  }}
                  className={`min-h-[44px] min-w-[56px] rounded-xl border px-4 py-2 font-mono-tabular text-sm font-bold transition-colors cursor-pointer ${
                    checked
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        ) : null}

        {q.inputMode === 'multi-step' && q.steps ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Guided Multi-Step Reasoning</span>
            </div>
            {q.steps.map((step, sIdx) => {
              const draft = puzzleSteps[step.id] ?? { property: '', answer: '', verified: false };
              const prevDone = sIdx === 0 || puzzleSteps[q.steps![sIdx - 1].id]?.verified === true;
              const patchStep = (patch: Partial<PuzzleStepDraft>) =>
                setPuzzleSteps((prev) => ({
                  ...prev,
                  [step.id]: {
                    ...(prev[step.id] ?? { property: '', answer: '', verified: false }),
                    ...patch,
                  },
                }));

              return (
                <div
                  key={step.id}
                  className={`rounded-xl border p-4 space-y-3 ${
                    draft.verified
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--text-primary)]">{step.prompt}</p>
                    {draft.verified ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                  {!prevDone ? (
                    <p className="text-xs text-[var(--text-secondary)]">
                      Verify Step {sIdx} above to unlock this step.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={step.prompt}>
                        {step.propertyChoices.map((pc) => {
                          const sel = draft.property === pc.value;
                          return (
                            <button
                              key={pc.value}
                              type="button"
                              role="radio"
                              aria-checked={sel}
                              onClick={() => patchStep({ property: pc.value })}
                              className={`min-h-[40px] rounded-lg border px-3 py-2 text-left text-xs font-medium cursor-pointer ${
                                sel
                                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                              }`}
                            >
                              {pc.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2 pt-1">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {step.answerPrompt}
                        </p>
                        {step.inputMode === 'multiple-choice' && step.choices ? (
                          <div className="flex flex-wrap gap-2">
                            {step.choices.map((sc) => {
                              const sel = draft.answer === sc.value;
                              return (
                                <button
                                  key={sc.value}
                                  type="button"
                                  onClick={() => patchStep({ answer: sc.value })}
                                  className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                                    sel
                                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                  }`}
                                >
                                  {sc.label}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <input
                            type="text"
                            inputMode={step.inputMode === 'numeric' ? 'decimal' : 'text'}
                            value={draft.answer}
                            aria-label={step.answerPrompt}
                            placeholder={step.inputMode === 'interval' ? '4 < c < 14' : 'Value'}
                            onChange={(e) => patchStep({ answer: e.target.value })}
                            className="min-h-[40px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono-tabular text-sm text-[var(--text-primary)]"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleVerifyPuzzleStep(q, sIdx)}
                        >
                          Verify Step {sIdx + 1}
                        </Button>
                        {draft.feedback ? (
                          <span
                            className={`text-xs font-medium ${
                              draft.feedback.isCorrect
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {draft.feedback.title}: {draft.feedback.body}
                          </span>
                        ) : null}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }

  // Stage 4 & 5: Special Lines (Altitudes, Medians, Bisectors)
  if (wrapper.stageNumber === 4 || wrapper.stageNumber === 5) {
    const q = wrapper.question;
    let selectedMulti: string[] = [];
    if (q.inputMode === 'multi-select-classifications' && value) {
      try {
        const arr = JSON.parse(value);
        if (Array.isArray(arr)) selectedMulti = arr.map(String);
      } catch {
        selectedMulti = [];
      }
    }

    const emitSpecialLines = (next: {
      vertices: TriangleVertices;
      segments: ConstructionSegment[];
      draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
    }) => {
      setSlDraft(next);
      const segs =
        q.constructionTask?.mode === 'single'
          ? next.segments.length > 0
            ? next.segments
            : [
                {
                  id: 'draft-single',
                  p1: next.draftSegment.p1,
                  p2: next.draftSegment.p2,
                  tool: next.draftSegment.tool,
                },
              ]
          : next.segments;
      onChange(JSON.stringify({ vertices: next.vertices, segments: segs }));
    };

    return (
      <div className="space-y-4">
        <Suspense fallback={<RevisionRendererFallback />}>
          {q.inputMode === 'special-line-construct' && q.constructionTask && slDraft ? (
            <SpecialLinesConstructionWorkspace
              task={q.constructionTask}
              vertices={slDraft.vertices}
              segments={slDraft.segments}
              draftSegment={slDraft.draftSegment}
              onChangeSegments={(segments) => emitSpecialLines({ ...slDraft, segments })}
              onChangeDraft={(draftSegment) => emitSpecialLines({ ...slDraft, draftSegment })}
            />
          ) : (
            <div className="max-w-lg">
              <SvgSpecialLinesDiagram spec={q.diagram} />
            </div>
          )}
        </Suspense>

        {q.inputMode === 'multiple-choice' && q.choices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={q.prompt}>
            {q.choices.map((choice) => {
              const selected = value === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  onClick={() => onChange(choice.value)}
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
        ) : null}

        {q.inputMode === 'multi-select-classifications' && q.choices ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="Select classifications">
            {q.choices.map((choice) => {
              const checked = selectedMulti.includes(choice.value);
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  disabled={disabled}
                  onClick={() => {
                    const next =
                      choice.value === 'none'
                        ? checked
                          ? []
                          : ['none']
                        : checked
                        ? selectedMulti.filter((v) => v !== choice.value && v !== 'none')
                        : [...selectedMulti.filter((v) => v !== 'none'), choice.value];
                    onChange(JSON.stringify(next));
                  }}
                  className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    checked
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {q.inputMode === 'numeric' ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`rev-sl-input-${q.id}`}
              className="text-sm font-medium text-[var(--text-secondary)]"
            >
              Your Answer{q.unitSuffix ? ` (${q.unitSuffix.trim()})` : ''}:
            </label>
            <input
              id={`rev-sl-input-${q.id}`}
              type="text"
              inputMode="decimal"
              disabled={disabled}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSubmit) onSubmit();
              }}
              placeholder="Enter number"
              className="min-h-[44px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
            />
          </div>
        ) : null}
      </div>
    );
  }

  // Stage 6: Triangle Centers
  const q6 = wrapper.question;
  let selectedCenters: string[] = [];
  if (q6.inputMode === 'multi-select-centers' && value) {
    try {
      const arr = JSON.parse(value);
      if (Array.isArray(arr)) selectedCenters = arr.map(String);
    } catch {
      selectedCenters = [];
    }
  }

  const centerTask = q6.inputMode === 'center-construct' ? q6.constructionTask : undefined;
  const emitCenterState = (next: NonNullable<typeof centerDraft>) => {
    setCenterDraft(next);
    const reqLines = centerTask?.requiredLines ?? [];
    const segs =
      reqLines.length === 1 && next.segments.length === 0
        ? [
            {
              id: 'draft-single',
              p1: next.draftSegment.p1,
              p2: next.draftSegment.p2,
              tool: next.draftSegment.tool,
            },
          ]
        : next.segments;
    onChange(
      JSON.stringify({
        vertices: next.vertices,
        segments: segs,
        placedPoint: next.placedPoint,
        circle: next.circle,
      })
    );
  };

  return (
    <div className="space-y-4">
      <Suspense fallback={<RevisionRendererFallback />}>
        {q6.inputMode === 'center-construct' && q6.constructionTask && centerDraft ? (
          <CenterConstructionWorkspace
            task={q6.constructionTask}
            vertices={centerDraft.vertices}
            segments={centerDraft.segments}
            draftSegment={centerDraft.draftSegment}
            placedPoint={centerDraft.placedPoint}
            circle={centerDraft.circle}
            onChangeSegments={(segments) => emitCenterState({ ...centerDraft, segments })}
            onChangeDraft={(draftSegment) => emitCenterState({ ...centerDraft, draftSegment })}
            onChangePlacedPoint={(placedPoint) => emitCenterState({ ...centerDraft, placedPoint })}
            onChangeCircle={(circle) => emitCenterState({ ...centerDraft, circle })}
            onResetAll={() => {
              const tool: SpecialLineKind = centerTask?.requiredLines?.[0]?.kind ?? 'median';
              emitCenterState({
                ...buildInitialSpecialLineState(centerTask!.initialVertices, tool),
                placedPoint: null,
                circle: null,
              });
            }}
          />
        ) : (
          <div className="max-w-lg">
            <SvgTriangleCentersDiagram spec={q6.diagram} />
          </div>
        )}
      </Suspense>

      {q6.inputMode === 'multiple-choice' && q6.choices ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label={q6.prompt}>
          {q6.choices.map((choice) => {
            const selected = value === choice.value;
            return (
              <button
                key={choice.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onChange(choice.value)}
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
      ) : null}

      {q6.inputMode === 'multi-select-centers' && q6.choices ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="Select centers">
          {q6.choices.map((choice) => {
            const checked = selectedCenters.includes(choice.value);
            return (
              <button
                key={choice.value}
                type="button"
                role="checkbox"
                aria-checked={checked}
                disabled={disabled}
                onClick={() => {
                  const next = checked
                    ? selectedCenters.filter((v) => v !== choice.value)
                    : [...selectedCenters, choice.value];
                  onChange(JSON.stringify(next));
                }}
                className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  checked
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {q6.inputMode === 'numeric' ? (
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor={`rev-sc-input-${q6.id}`}
            className="text-sm font-medium text-[var(--text-secondary)]"
          >
            Your Answer{q6.unitSuffix ? ` (${q6.unitSuffix.trim()})` : ''}:
          </label>
          <input
            id={`rev-sc-input-${q6.id}`}
            type="text"
            inputMode="decimal"
            disabled={disabled}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onSubmit) onSubmit();
            }}
            placeholder="Enter number"
            className="min-h-[44px] w-44 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-base text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          />
        </div>
      ) : null}
    </div>
  );
};
