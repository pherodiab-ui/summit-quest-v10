import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, CheckCircle2, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { validateSupportiveAnswer } from '../../../../algorithms/supportiveValidator';
import { isSpeechSynthesisSupported } from '../../../../utils/tts';
import type { ConceptAttemptMeta } from '../../../../types/adaptive';
import type { SupportiveQuestion } from '../../../../types/supportive';
import { Button } from '../../../ui/Button';
import { ReadAloudButton } from '../../../ui/ReadAloudButton';
import { HintFeedbackPanel } from '../../HintFeedbackPanel';
import { SupportiveAudioControl } from './SupportiveAudioControl';

export interface SupportiveQuestionCardProps {
  question: SupportiveQuestion;
  ttsEnabled: boolean;
  ttsRate: number;
  savedAnswer?: string;
  savedCorrect?: boolean;
  savedHints?: number;
  savedAttempts?: number;
  savedWorkedViewed?: boolean;
  initialMemoryPhase?: 'present' | 'recall';
  initialMemoryMode?: 'single-pass' | 'repeated';
  onMemoryStateChange?: (phase: 'present' | 'recall', mode: 'single-pass' | 'repeated') => void;
  onSubmitAnswer: (
    answer: string,
    isCorrect: boolean,
    meta: ConceptAttemptMeta
  ) => void;
}

export const SupportiveQuestionCard: React.FC<SupportiveQuestionCardProps> = ({
  question,
  ttsEnabled,
  ttsRate,
  savedAnswer = '',
  savedCorrect,
  savedHints = 0,
  savedAttempts = 0,
  savedWorkedViewed = false,
  initialMemoryPhase = 'present',
  initialMemoryMode = 'single-pass',
  onMemoryStateChange,
  onSubmitAnswer,
}) => {
  const [answer, setAnswer] = useState<string>(savedAnswer);
  const [hintsRevealed, setHintsRevealed] = useState<number>(savedHints);
  const [attempts, setAttempts] = useState<number>(savedAttempts);
  const [firstAttemptCorrect, setFirstAttemptCorrect] = useState<boolean | undefined>(
    savedAttempts > 0 ? savedCorrect : undefined
  );
  const [showWorkedSolution, setShowWorkedSolution] = useState<boolean>(savedWorkedViewed);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    title: string;
    body: string;
    workedSolution?: string;
  } | null>(() => {
    if (savedCorrect === undefined) return null;
    return {
      isCorrect: savedCorrect,
      title: savedCorrect ? 'Well reasoned!' : 'Let us refine this together',
      body: savedCorrect ? question.feedbackCorrect : question.feedbackRetry,
      workedSolution: question.workedSolution,
    };
  });

  // Assistance tracking (non-penalty)
  const [readingSupportUsed, setReadingSupportUsed] = useState(false);
  const [isVisualFallbackForAudio, setIsVisualFallbackForAudio] = useState(
    question.worldId === 'sound-island' && !isSpeechSynthesisSupported()
  );

  // Memory recall 2-phase state (untimed, student-paced)
  const [memoryPhase, setMemoryPhase] = useState<'present' | 'recall'>(
    savedCorrect !== undefined ? 'recall' : initialMemoryPhase
  );
  const [presentationMode, setPresentationMode] = useState<'single-pass' | 'repeated'>(
    initialMemoryMode
  );

  // Story Kingdom reading supports
  const [lineFocusMode, setLineFocusMode] = useState(false);
  const [focusedSentenceIdx, setFocusedSentenceIdx] = useState(0);
  const [reflectionNote, setReflectionNote] = useState('');

  // Pair matching active left item
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);

  useEffect(() => {
    setAnswer(savedAnswer);
    setHintsRevealed(savedHints);
    setAttempts(savedAttempts);
    setFirstAttemptCorrect(savedAttempts > 0 ? savedCorrect : undefined);
    setShowWorkedSolution(savedWorkedViewed);
    setActiveLeftId(null);
    setMemoryPhase(savedCorrect !== undefined ? 'recall' : initialMemoryPhase);
    setPresentationMode(initialMemoryMode);
    if (savedCorrect !== undefined) {
      setFeedback({
        isCorrect: savedCorrect,
        title: savedCorrect ? 'Well reasoned!' : 'Let us refine this together',
        body: savedCorrect ? question.feedbackCorrect : question.feedbackRetry,
        workedSolution: question.workedSolution,
      });
    } else {
      setFeedback(null);
    }
  }, [question.id]);

  // Sequence / DAG helpers
  const initialSequenceIds = (): string[] => {
    if (answer) return answer.split('|').filter(Boolean);
    if (question.answerFormat === 'task-dag-plan' && question.dependencyNodes) {
      return [];
    }
    if (question.answerFormat === 'ordering' && question.orderedItems) {
      return question.orderedItems.map((i) => i.id);
    }
    return [];
  };

  const selectedSeqIds = initialSequenceIds();

  const toggleMultiSelectValue = (val: string) => {
    const current = new Set(answer ? answer.split('|').filter(Boolean) : []);
    if (current.has(val)) {
      current.delete(val);
    } else {
      current.add(val);
    }
    setAnswer(Array.from(current).join('|'));
  };

  const toggleCoord = (row: number, col: number) => {
    const token = `${row},${col}`;
    const current = new Set(answer ? answer.split('|').filter(Boolean) : []);
    if (current.has(token)) {
      current.delete(token);
    } else {
      current.add(token);
    }
    setAnswer(Array.from(current).join('|'));
  };

  const handleMoveSeq = (index: number, delta: -1 | 1) => {
    const list = [...selectedSeqIds];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    setAnswer(list.join('|'));
  };

  const handleToggleDagStep = (nodeId: string) => {
    const list = [...selectedSeqIds];
    const idx = list.indexOf(nodeId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(nodeId);
    }
    setAnswer(list.join('|'));
  };

  const handlePairRightClick = (rightVal: string) => {
    if (!activeLeftId) return;
    const map = new Map<string, string>();
    for (const part of (answer || '').split('|').filter(Boolean)) {
      const [l, r] = part.split('=>');
      if (l && r) map.set(l, r);
    }
    map.set(activeLeftId, rightVal);
    setAnswer(
      Array.from(map.entries())
        .map(([l, r]) => `${l}=>${r}`)
        .join('|')
    );
    setActiveLeftId(null);
  };

  const getPairMap = (): Map<string, string> => {
    const map = new Map<string, string>();
    for (const part of (answer || '').split('|').filter(Boolean)) {
      const [l, r] = part.split('=>');
      if (l && r) map.set(l, r);
    }
    return map;
  };

  const handleStartRecall = () => {
    setMemoryPhase('recall');
    onMemoryStateChange?.('recall', presentationMode);
  };

  const handleReviewStimulusAgain = () => {
    setPresentationMode('repeated');
    setMemoryPhase('present');
    onMemoryStateChange?.('present', 'repeated');
  };

  const handleCheck = () => {
    const validation = validateSupportiveAnswer(question, answer);
    const nextAttempts = attempts + 1;
    const nextFirstCorrect =
      firstAttemptCorrect !== undefined ? firstAttemptCorrect : validation.isCorrect;

    setAttempts(nextAttempts);
    setFirstAttemptCorrect(nextFirstCorrect);

    setFeedback({
      isCorrect: validation.isCorrect,
      title: validation.isCorrect ? 'Well reasoned!' : 'Not quite yet — take another look',
      body: validation.feedback,
      workedSolution: question.workedSolution,
    });

    const assistanceType = showWorkedSolution
      ? 'worked-solution'
      : hintsRevealed > 0
      ? 'hints'
      : isVisualFallbackForAudio
      ? 'visual-fallback'
      : readingSupportUsed
      ? 'tts'
      : 'none';

    onSubmitAnswer(validation.normalizedAnswer || answer, validation.isCorrect, {
      questionId: question.id,
      activityType: question.miniGameId === 'world-boss' ? 'boss-battle' : 'supportive-exercise',
      domain: question.domain,
      hintsUsed: hintsRevealed,
      attempts: nextAttempts,
      firstAttemptCorrect: nextFirstCorrect,
      viewedWorkedSolution: showWorkedSolution,
      submittedValue: validation.normalizedAnswer || answer,
      detectedMisconceptionIds: validation.detectedMisconceptionIds,
      assistanceType,
      readingSupportUsed,
      isVisualFallbackForAudio,
      presentationMode: question.worldId === 'memory-valley' ? presentationMode : undefined,
      seed: question.seed,
    });
  };

  const pairMap = getPairMap();
  const isMemoryQuestion = question.answerFormat === 'memory-recall';

  return (
    <div className="space-y-5">
      {/* Objective & Rule Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
          {question.educationalObjective}
        </span>
        <ReadAloudButton
          text={`${question.prompt}${question.contextSentence ? `. Sentence: ${question.contextSentence}` : ''}`}
          enabled={ttsEnabled}
          rate={ttsRate}
          label="Read Prompt"
        />
      </div>

      {question.activeRuleLabel ? (
        <div
          role="region"
          aria-label="Current Active Sorting Rule"
          className="rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-3"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            Active Rule Notice
          </p>
          <p className="text-sm font-semibold text-[var(--text-primary)]">{question.activeRuleLabel}</p>
        </div>
      ) : null}

      {/* Story Kingdom Side-by-Side Passage Viewer */}
      {question.passageRef ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {question.passageRef.title}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setLineFocusMode((v) => !v)}
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>{lineFocusMode ? 'Show Full Text' : 'Line Focus'}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setReadingSupportUsed(true)}
              >
                <span>Mark Audio Reading Support</span>
              </Button>
            </div>
          </div>

          <SupportiveAudioControl
            text={question.passageRef.paragraphs.join(' ')}
            defaultRate={ttsRate}
            label="Listen to Passage (Optional)"
            onPlaybackChange={({ usedTts }) => {
              if (usedTts) setReadingSupportUsed(true);
            }}
          />

          <div className="space-y-3 text-sm leading-relaxed text-[var(--text-primary)] max-w-prose">
            {question.passageRef.paragraphs.map((para, pIdx) => {
              const isDimmed = lineFocusMode && pIdx !== focusedSentenceIdx;
              return (
                <p
                  key={pIdx}
                  onClick={() => lineFocusMode && setFocusedSentenceIdx(pIdx)}
                  className={`rounded-lg p-2 transition-opacity ${
                    lineFocusMode ? 'cursor-pointer' : ''
                  } ${
                    lineFocusMode && pIdx === focusedSentenceIdx
                      ? 'bg-[var(--bg-surface)] ring-2 ring-[var(--accent-primary)]'
                      : isDimmed
                      ? 'opacity-45'
                      : ''
                  }`}
                >
                  {para}
                </p>
              );
            })}
            {lineFocusMode && question.passageRef.paragraphs.length > 1 ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setFocusedSentenceIdx((i) => Math.max(0, i - 1))}
                  disabled={focusedSentenceIdx === 0}
                >
                  Previous Paragraph
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setFocusedSentenceIdx((i) =>
                      Math.min(question.passageRef!.paragraphs.length - 1, i + 1)
                    )
                  }
                  disabled={focusedSentenceIdx >= question.passageRef.paragraphs.length - 1}
                >
                  Next Paragraph
                </Button>
              </div>
            ) : null}
          </div>

          {question.passageRef.vocabularyNotes && question.passageRef.vocabularyNotes.length > 0 ? (
            <details className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              <summary className="cursor-pointer font-semibold text-[var(--text-primary)]">
                Vocabulary Explanations ({question.passageRef.vocabularyNotes.length})
              </summary>
              <ul className="mt-2 space-y-1 text-[var(--text-secondary)]">
                {question.passageRef.vocabularyNotes.map((v) => (
                  <li key={v.term}>
                    <span className="font-semibold text-[var(--text-primary)]">{v.term}:</span>{' '}
                    {v.definition}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}

      {/* Sound Island Audio Control */}
      {question.worldId === 'sound-island' && question.speakableText ? (
        <SupportiveAudioControl
          text={question.speakableText}
          defaultRate={ttsRate}
          label="Hear Word / Sound Clue"
          visualFallbackText={
            question.pronunciationMetadata
              ? `Syllables: ${question.pronunciationMetadata.syllables.join(' · ')} | Rhyme family: ${
                  question.pronunciationMetadata.rhymeGroup
                }${
                  question.pronunciationMetadata.dialectNote
                    ? ` (${question.pronunciationMetadata.dialectNote})`
                    : ''
                }`
              : undefined
          }
          onPlaybackChange={({ isVisualFallback }) => {
            setIsVisualFallbackForAudio(isVisualFallback);
          }}
        />
      ) : null}

      {/* Pronunciation Dialect Note */}
      {question.pronunciationMetadata?.dialectNote ? (
        <p className="text-xs italic text-[var(--text-muted)]">
          Pronunciation note: {question.pronunciationMetadata.dialectNote}
        </p>
      ) : null}

      {/* Context Sentence */}
      {question.contextSentence ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-base text-[var(--text-primary)]">
          {question.contextSentence}
        </div>
      ) : null}

      {/* Prompt */}
      <h3 className="text-base font-semibold text-[var(--text-primary)]">{question.prompt}</h3>

      {/* Memory Valley 2-Phase Presentation / Recall */}
      {isMemoryQuestion && memoryPhase === 'present' ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Step 1 · Study the Information at Your Own Pace
            </p>
            <span className="text-xs text-[var(--text-muted)]">
              No timer · Mode: {presentationMode === 'single-pass' ? 'First Observation' : 'Guided Review'}
            </span>
          </div>

          {question.gridSpec ? (
            <div
              className="grid gap-2 max-w-xs"
              style={{ gridTemplateColumns: `repeat(${question.gridSpec.cols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: question.gridSpec.rows }).map((_, r) =>
                Array.from({ length: question.gridSpec!.cols }).map((__, c) => {
                  const target = question.gridSpec!.targetCells.find(
                    (cell) => cell.row === r && cell.col === c
                  );
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`min-h-[48px] flex items-center justify-center rounded-lg border text-xs font-semibold p-2 ${
                        target
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                    >
                      {target ? `${target.label} (R${r + 1},C${c + 1})` : `R${r + 1},C${c + 1}`}
                    </div>
                  );
                })
              )}
            </div>
          ) : null}

          {question.stimulusItems && question.stimulusItems.length > 0 ? (
            <ul className="grid gap-2 sm:grid-cols-2">
              {question.stimulusItems.map((item, idx) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm"
                >
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)] mr-2">
                    #{idx + 1}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                  {item.sublabel ? (
                    <span className="ml-2 text-xs text-[var(--text-muted)]">({item.sublabel})</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}

          <Button type="button" variant="primary" onClick={handleStartRecall}>
            I Am Ready · Start Recall
          </Button>
        </div>
      ) : null}

      {/* Recall Phase / Standard Answer Inputs */}
      {(!isMemoryQuestion || memoryPhase === 'recall') ? (
        <div className="space-y-4">
          {isMemoryQuestion ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Step 2 · Recall Phase ({presentationMode === 'single-pass' ? 'Single presentation' : 'Repeated review'})
              </p>
              <Button type="button" variant="ghost" size="sm" onClick={handleReviewStimulusAgain}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Review Observation Again</span>
              </Button>
            </div>
          ) : null}

          {/* Multiple Choice & Text-Evidence Choices */}
          {(question.answerFormat === 'multiple-choice' ||
            question.answerFormat === 'text-evidence' ||
            (isMemoryQuestion &&
              question.validationMethod !== 'multi-select-set' &&
              question.choices &&
              question.choices.length > 0)) &&
          question.choices ? (
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Answer choices">
              {question.choices.map((choice) => {
                const selected = answer.toLowerCase() === choice.value.toLowerCase();
                return (
                  <button
                    key={choice.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswer(choice.value)}
                    className={`min-h-[44px] text-left rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)] ring-1 ring-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{choice.label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Multi-select */}
          {(question.answerFormat === 'multi-select' ||
            (isMemoryQuestion &&
              question.validationMethod === 'multi-select-set' &&
              question.choices &&
              question.choices.length > 0)) &&
          question.choices ? (
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Select all matching options">
              {question.choices.map((choice) => {
                const selectedSet = new Set(answer ? answer.split('|') : []);
                const selected = selectedSet.has(choice.value);
                return (
                  <button
                    key={choice.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleMultiSelectValue(choice.value)}
                    className={`min-h-[44px] flex items-center justify-between gap-2 text-left rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>{choice.label}</span>
                    {selected ? <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Typed Input */}
          {question.answerFormat === 'typed-input' ? (
            <div className="space-y-2 max-w-md">
              <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                Type your answer:
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Enter your spelling or word..."
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </label>
            </div>
          ) : null}

          {/* Word / Sound Tile Construction (keyboard & tap accessible, zero drag needed) */}
          {question.answerFormat === 'word-construction' && question.tileBank ? (
            <div className="space-y-3">
              <div className="min-h-[52px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-wrap items-center gap-2">
                {(answer ? answer.split('|') : []).length === 0 ? (
                  <span className="text-xs text-[var(--text-muted)]">
                    Select tiles below in order to build the word or sound sequence.
                  </span>
                ) : (
                  answer.split('|').map((tile, idx) => (
                    <span
                      key={`${tile}-${idx}`}
                      className="rounded-lg border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--accent-primary)]"
                    >
                      {tile}
                    </span>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {question.tileBank.map((tile, idx) => (
                  <button
                    key={`${tile}-${idx}`}
                    type="button"
                    onClick={() => {
                      const parts = answer ? answer.split('|') : [];
                      setAnswer([...parts, tile].join('|'));
                    }}
                    className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    {tile}
                  </button>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const parts = answer ? answer.split('|') : [];
                    parts.pop();
                    setAnswer(parts.join('|'));
                  }}
                >
                  Undo Tile
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setAnswer('')}>
                  Clear
                </Button>
              </div>
            </div>
          ) : null}

          {/* Ordering (Memory Sequences / Story Events) */}
          {(question.answerFormat === 'ordering' ||
            (isMemoryQuestion && question.orderedItems && question.orderedItems.length > 0)) &&
          question.orderedItems ? (
            <div className="space-y-2">
              {selectedSeqIds.map((itemId, idx) => {
                const item = question.orderedItems!.find((o) => o.id === itemId);
                if (!item) return null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                  >
                    <span className="text-sm text-[var(--text-primary)]">
                      <span className="font-mono-tabular font-semibold text-[var(--accent-primary)] mr-2">
                        {idx + 1}.
                      </span>
                      {item.text}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={idx === 0}
                        onClick={() => handleMoveSeq(idx, -1)}
                        aria-label={`Move ${item.text} up`}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={idx === selectedSeqIds.length - 1}
                        onClick={() => handleMoveSeq(idx, 1)}
                        aria-label={`Move ${item.text} down`}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {/* Task DAG Plan (Focus City multi-valid topological plans) */}
          {question.answerFormat === 'task-dag-plan' && question.dependencyNodes ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Available Tasks &amp; Dependencies
                </p>
                {question.dependencyNodes.map((node) => {
                  const inPlan = selectedSeqIds.includes(node.id);
                  const depLabels = node.dependsOn
                    .map((d) => question.dependencyNodes!.find((n) => n.id === d)?.label ?? d)
                    .join(', ');
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleToggleDagStep(node.id)}
                      className={`w-full min-h-[44px] text-left rounded-xl border p-3 text-sm transition-colors cursor-pointer ${
                        inPlan
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <p className="font-medium text-[var(--text-primary)]">
                        {inPlan ? '✓ ' : '+ '}
                        {node.label}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {node.dependsOn.length > 0
                          ? `Requires first: ${depLabels}`
                          : 'No prerequisite (can start early)'}
                        {node.deadlineNote ? ` · ${node.deadlineNote}` : ''}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Your Planned Sequence ({selectedSeqIds.length}/{question.dependencyNodes.length})
                </p>
                {selectedSeqIds.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-xs text-[var(--text-muted)]">
                    Select tasks on the left to add them to your plan. Multiple valid orders are accepted whenever all dependencies are satisfied.
                  </p>
                ) : (
                  selectedSeqIds.map((nodeId, idx) => {
                    const node = question.dependencyNodes!.find((n) => n.id === nodeId);
                    if (!node) return null;
                    return (
                      <div
                        key={nodeId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2 text-sm"
                      >
                        <span>
                          <span className="font-mono-tabular font-semibold mr-2">{idx + 1}.</span>
                          {node.label}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={idx === 0}
                            onClick={() => handleMoveSeq(idx, -1)}
                            aria-label={`Move step ${idx + 1} earlier`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={idx === selectedSeqIds.length - 1}
                            onClick={() => handleMoveSeq(idx, 1)}
                            aria-label={`Move step ${idx + 1} later`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

          {/* Spatial Grid Recall (Accessible row/col cells) */}
          {(question.answerFormat === 'spatial-grid' ||
            (isMemoryQuestion && question.gridSpec && !question.choices?.length)) &&
          question.gridSpec ? (
            <div className="space-y-2">
              <div
                className="grid gap-2 max-w-xs"
                style={{ gridTemplateColumns: `repeat(${question.gridSpec.cols}, minmax(0, 1fr))` }}
                role="group"
                aria-label="Spatial recall grid"
              >
                {Array.from({ length: question.gridSpec.rows }).map((_, r) =>
                  Array.from({ length: question.gridSpec!.cols }).map((__, c) => {
                    const token = `${r},${c}`;
                    const selected = (answer ? answer.split('|') : []).includes(token);
                    return (
                      <button
                        key={token}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleCoord(r, c)}
                        className={`min-h-[48px] rounded-xl border text-xs font-mono-tabular font-semibold cursor-pointer ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        R{r + 1}·C{c + 1} {selected ? '★' : ''}
                      </button>
                    );
                  })
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Selected coordinates:{' '}
                {answer
                  ? answer
                      .split('|')
                      .map((tok) => {
                        const [r, c] = tok.split(',');
                        return `Row ${Number(r) + 1} Col ${Number(c) + 1}`;
                      })
                      .join(', ')
                  : 'None yet'}
              </p>
            </div>
          ) : null}

          {/* Pair Matching (Keyboard click-to-pair) */}
          {(question.answerFormat === 'matching' ||
            (isMemoryQuestion && question.matchingPairs && question.matchingPairs.length > 0)) &&
          question.matchingPairs ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  1. Select an item on the left:
                </p>
                {question.matchingPairs.map((pair) => {
                  const matchedRight = pairMap.get(pair.id);
                  const isActive = activeLeftId === pair.id;
                  return (
                    <button
                      key={pair.id}
                      type="button"
                      onClick={() => setActiveLeftId(pair.id)}
                      className={`w-full min-h-[44px] text-left rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer ${
                        isActive
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      <span>{pair.left}</span>
                      {matchedRight ? (
                        <span className="block text-xs text-[var(--accent-primary)] mt-0.5">
                          Paired with: {matchedRight}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  2. Choose its match on the right:
                </p>
                {question.matchingPairs
                  .map((p) => p.right)
                  .sort()
                  .map((rightLabel) => (
                    <button
                      key={rightLabel}
                      type="button"
                      disabled={!activeLeftId}
                      onClick={() => handlePairRightClick(rightLabel)}
                      className="w-full min-h-[44px] text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm hover:border-[var(--accent-primary)] disabled:opacity-60 cursor-pointer"
                    >
                      {rightLabel}
                    </button>
                  ))}
              </div>
            </div>
          ) : null}

          {/* Optional ungraded personal reflection box for Story Kingdom */}
          {question.worldId === 'story-kingdom' ? (
            <details className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs">
              <summary className="cursor-pointer font-semibold text-[var(--text-secondary)]">
                Optional Personal Reading Note (Ungraded — saved only while viewing)
              </summary>
              <textarea
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
                rows={2}
                placeholder="Jot down the clue or thought in your own words (never graded)..."
                className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-xs text-[var(--text-primary)]"
              />
            </details>
          ) : null}

          {/* Submit Check */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button type="button" variant="primary" onClick={handleCheck} disabled={!answer.trim()}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Check Answer</span>
            </Button>
          </div>

          <HintFeedbackPanel
            hints={question.hints}
            hintsRevealed={hintsRevealed}
            onRevealNextHint={() => setHintsRevealed((h) => Math.min(3, h + 1))}
            feedback={feedback}
            showWorkedSolution={showWorkedSolution}
            onToggleWorkedSolution={() => setShowWorkedSolution((v) => !v)}
            ttsEnabled={ttsEnabled}
            ttsRate={ttsRate}
          />
        </div>
      ) : null}
    </div>
  );
};
