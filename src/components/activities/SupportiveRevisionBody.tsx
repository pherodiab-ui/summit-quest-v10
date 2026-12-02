import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import type { SupportiveQuestion } from '../../types/supportive';
import { Button } from '../ui/Button';
import { SupportiveAudioControl } from './worlds/shared/SupportiveAudioControl';

export interface SupportiveRevisionBodyProps {
  question: SupportiveQuestion;
  value: string;
  onChange: (nextVal: string) => void;
  disabled?: boolean;
  ttsEnabled?: boolean;
  ttsRate?: number;
}

export const SupportiveRevisionBody: React.FC<SupportiveRevisionBodyProps> = ({
  question,
  value,
  onChange,
  disabled = false,
  ttsRate = 1.0,
}) => {
  const isMemoryQuestion = question.answerFormat === 'memory-recall';
  const [memoryPhase, setMemoryPhase] = useState<'present' | 'recall'>(
    value.trim().length > 0 ? 'recall' : 'present'
  );
  const [presentationMode, setPresentationMode] = useState<'single-pass' | 'repeated'>('single-pass');
  const [lineFocusMode, setLineFocusMode] = useState(false);
  const [focusedSentenceIdx, setFocusedSentenceIdx] = useState(0);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);

  useEffect(() => {
    setMemoryPhase(value.trim().length > 0 ? 'recall' : 'present');
    setPresentationMode('single-pass');
    setLineFocusMode(false);
    setFocusedSentenceIdx(0);
    setActiveLeftId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  const initialSequenceIds = (): string[] => {
    if (value) return value.split('|').filter(Boolean);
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
    if (disabled) return;
    const current = new Set(value ? value.split('|').filter(Boolean) : []);
    if (current.has(val)) {
      current.delete(val);
    } else {
      current.add(val);
    }
    onChange(Array.from(current).join('|'));
  };

  const toggleCoord = (row: number, col: number) => {
    if (disabled) return;
    const token = `${row},${col}`;
    const current = new Set(value ? value.split('|').filter(Boolean) : []);
    if (current.has(token)) {
      current.delete(token);
    } else {
      current.add(token);
    }
    onChange(Array.from(current).join('|'));
  };

  const handleMoveSeq = (index: number, delta: -1 | 1) => {
    if (disabled) return;
    const list = [...selectedSeqIds];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;
    onChange(list.join('|'));
  };

  const handleToggleDagStep = (nodeId: string) => {
    if (disabled) return;
    const list = [...selectedSeqIds];
    const idx = list.indexOf(nodeId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(nodeId);
    }
    onChange(list.join('|'));
  };

  const getPairMap = (): Map<string, string> => {
    const map = new Map<string, string>();
    for (const part of (value || '').split('|').filter(Boolean)) {
      const [l, r] = part.split('=>');
      if (l && r) map.set(l, r);
    }
    return map;
  };

  const handlePairRightClick = (rightVal: string) => {
    if (disabled || !activeLeftId) return;
    const map = getPairMap();
    map.set(activeLeftId, rightVal);
    onChange(
      Array.from(map.entries())
        .map(([l, r]) => `${l}=>${r}`)
        .join('|')
    );
    setActiveLeftId(null);
  };

  const pairMap = getPairMap();

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium text-[var(--accent-primary)]">
        {question.educationalObjective}
      </p>

      {question.activeRuleLabel ? (
        <div
          role="region"
          aria-label="Current Active Sorting Rule"
          className="rounded-xl border-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-4 py-3"
        >
          <p className="text-xs font-semibold text-[var(--accent-primary)]">Active Rule Notice</p>
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {question.activeRuleLabel}
          </p>
        </div>
      ) : null}

      {question.passageRef ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                {question.passageRef.title}
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLineFocusMode((v) => !v)}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>{lineFocusMode ? 'Show Full Text' : 'Line Focus'}</span>
            </Button>
          </div>

          <SupportiveAudioControl
            text={question.passageRef.paragraphs.join(' ')}
            defaultRate={ttsRate}
            label="Listen to Passage (Optional)"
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

      {question.worldId === 'sound-island' && question.speakableText ? (
        <SupportiveAudioControl
          text={question.speakableText}
          defaultRate={ttsRate}
          label="Hear Word / Sound Clue"
          visualFallbackText={
            question.pronunciationMetadata
              ? `Syllables: ${question.pronunciationMetadata.syllables.join(' · ')} · Rhyme family: ${
                  question.pronunciationMetadata.rhymeGroup
                }${
                  question.pronunciationMetadata.dialectNote
                    ? ` (${question.pronunciationMetadata.dialectNote})`
                    : ''
                }`
              : undefined
          }
        />
      ) : null}

      {question.pronunciationMetadata?.dialectNote ? (
        <p className="text-xs italic text-[var(--text-muted)]">
          Pronunciation note: {question.pronunciationMetadata.dialectNote}
        </p>
      ) : null}

      {question.contextSentence ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-base text-[var(--text-primary)]">
          {question.contextSentence}
        </div>
      ) : null}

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

          <Button type="button" variant="primary" onClick={() => setMemoryPhase('recall')}>
            I Am Ready · Start Recall
          </Button>
        </div>
      ) : null}

      {!isMemoryQuestion || memoryPhase === 'recall' ? (
        <div className="space-y-4">
          {isMemoryQuestion ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Step 2 · Recall Phase ({presentationMode === 'single-pass' ? 'Single presentation' : 'Repeated review'})
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPresentationMode('repeated');
                  setMemoryPhase('present');
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Review Observation Again</span>
              </Button>
            </div>
          ) : null}

          {(question.answerFormat === 'multiple-choice' ||
            question.answerFormat === 'text-evidence' ||
            (isMemoryQuestion &&
              question.validationMethod !== 'multi-select-set' &&
              question.choices &&
              question.choices.length > 0)) &&
          question.choices ? (
            <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={question.prompt}>
              {question.choices.map((choice) => {
                const selected = value.toLowerCase() === choice.value.toLowerCase();
                return (
                  <button
                    key={choice.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={disabled}
                    onClick={() => onChange(choice.value)}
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

          {(question.answerFormat === 'multi-select' ||
            (isMemoryQuestion &&
              question.validationMethod === 'multi-select-set' &&
              question.choices &&
              question.choices.length > 0)) &&
          question.choices ? (
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Select all matching options">
              {question.choices.map((choice) => {
                const selectedSet = new Set(value ? value.split('|') : []);
                const selected = selectedSet.has(choice.value);
                return (
                  <button
                    key={choice.value}
                    type="button"
                    aria-pressed={selected}
                    disabled={disabled}
                    onClick={() => toggleMultiSelectValue(choice.value)}
                    className={`min-h-[44px] flex items-center justify-between gap-2 text-left rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>{choice.label}</span>
                    {selected ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {question.answerFormat === 'typed-input' ? (
            <div className="space-y-2 max-w-md">
              <label
                htmlFor={`rev-sup-input-${question.id}`}
                className="block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Type your answer:
                <input
                  id={`rev-sup-input-${question.id}`}
                  type="text"
                  disabled={disabled}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Enter your spelling or word..."
                  className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                />
              </label>
            </div>
          ) : null}

          {question.answerFormat === 'word-construction' && question.tileBank ? (
            <div className="space-y-3">
              <div className="min-h-[52px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-wrap items-center gap-2">
                {(value ? value.split('|') : []).length === 0 ? (
                  <span className="text-xs text-[var(--text-muted)]">
                    Select tiles below in order to build the word or sound sequence.
                  </span>
                ) : (
                  value.split('|').map((tile, idx) => (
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
                    disabled={disabled}
                    onClick={() => {
                      const parts = value ? value.split('|') : [];
                      onChange([...parts, tile].join('|'));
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
                  disabled={disabled}
                  onClick={() => {
                    const parts = value ? value.split('|') : [];
                    parts.pop();
                    onChange(parts.join('|'));
                  }}
                >
                  Undo Tile
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onChange('')}
                >
                  Clear
                </Button>
              </div>
            </div>
          ) : null}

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
                        disabled={disabled || idx === 0}
                        onClick={() => handleMoveSeq(idx, -1)}
                        aria-label={`Move ${item.text} up`}
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={disabled || idx === selectedSeqIds.length - 1}
                        onClick={() => handleMoveSeq(idx, 1)}
                        aria-label={`Move ${item.text} down`}
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {question.answerFormat === 'task-dag-plan' && question.dependencyNodes ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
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
                      disabled={disabled}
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
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Your Planned Sequence ({selectedSeqIds.length}/{question.dependencyNodes.length})
                </p>
                {selectedSeqIds.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-xs text-[var(--text-muted)]">
                    Select tasks on the left to add them to your plan. Multiple valid orders are
                    accepted whenever all dependencies are satisfied.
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
                            disabled={disabled || idx === 0}
                            onClick={() => handleMoveSeq(idx, -1)}
                            aria-label={`Move step ${idx + 1} earlier`}
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={disabled || idx === selectedSeqIds.length - 1}
                            onClick={() => handleMoveSeq(idx, 1)}
                            aria-label={`Move step ${idx + 1} later`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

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
                    const selected = (value ? value.split('|') : []).includes(token);
                    return (
                      <button
                        key={token}
                        type="button"
                        aria-pressed={selected}
                        disabled={disabled}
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
                {value
                  ? value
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
                      disabled={disabled}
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
                      disabled={disabled || !activeLeftId}
                      onClick={() => handlePairRightClick(rightLabel)}
                      className="w-full min-h-[44px] text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm hover:border-[var(--accent-primary)] disabled:opacity-60 cursor-pointer"
                    >
                      {rightLabel}
                    </button>
                  ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
