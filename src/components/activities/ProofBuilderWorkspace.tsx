import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  Eye,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  PROOF_INFERENCE_RULES,
  findDownstreamDependentSteps,
  removeStepAndRevalidate,
  validateProofConstruction,
} from '../../algorithms/proofEngine';
import {
  ProofBuilderValidationResult,
  ProofInferenceRuleId,
  ProofPuzzleSpec,
  ProofUserStep,
} from '../../types';
import { Button } from '../ui/Button';
import { SvgProofDiagram } from './SvgProofDiagram';

export interface ProofBuilderWorkspaceProps {
  puzzle: ProofPuzzleSpec;
  initialSteps?: ProofUserStep[];
  isFullAdventure?: boolean;
  onChangeSteps: (steps: ProofUserStep[]) => void;
  onCheckProof: (steps: ProofUserStep[], validation: ProofBuilderValidationResult) => void;
}

function createEmptyStep(index: number): ProofUserStep {
  return {
    stepId: `step-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    statement: '',
    ruleId: '',
    premiseIds: [],
  };
}

export const ProofBuilderWorkspace: React.FC<ProofBuilderWorkspaceProps> = ({
  puzzle,
  initialSteps,
  isFullAdventure = false,
  onChangeSteps,
  onCheckProof,
}) => {
  const [steps, setSteps] = useState<ProofUserStep[]>(() =>
    initialSteps && initialSteps.length > 0 ? initialSteps : [createEmptyStep(1)]
  );
  const [undoStack, setUndoStack] = useState<ProofUserStep[][]>([]);
  const [redoStack, setRedoStack] = useState<ProofUserStep[][]>([]);
  const [validation, setValidation] = useState<ProofBuilderValidationResult | null>(null);
  const [downstreamNotice, setDownstreamNotice] = useState<string | null>(null);
  const [inspectingWorked, setInspectingWorked] = useState<boolean>(false);
  const [showTheoremLibrary, setShowTheoremLibrary] = useState<boolean>(false);

  const commitSteps = (next: ProofUserStep[], notice?: string | null) => {
    setUndoStack((prev) => [...prev.slice(-19), steps]);
    setRedoStack([]);
    setSteps(next);
    onChangeSteps(next);
    setDownstreamNotice(notice ?? null);
    if (validation) {
      setValidation(validateProofConstruction(puzzle, next));
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, steps]);
    setSteps(prev);
    onChangeSteps(prev);
    if (validation) setValidation(validateProofConstruction(puzzle, prev));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, steps]);
    setSteps(next);
    onChangeSteps(next);
    if (validation) setValidation(validateProofConstruction(puzzle, next));
  };

  const handleReset = () => {
    const fresh = [createEmptyStep(1)];
    setUndoStack([]);
    setRedoStack([]);
    setSteps(fresh);
    setValidation(null);
    setDownstreamNotice(null);
    onChangeSteps(fresh);
  };

  const handleAddStep = () => {
    commitSteps([...steps, createEmptyStep(steps.length + 1)]);
  };

  const handleUpdateStep = (
    idx: number,
    patch: Partial<Pick<ProofUserStep, 'statement' | 'ruleId' | 'premiseIds'>>
  ) => {
    const target = steps[idx];
    const next = steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    const affected = findDownstreamDependentSteps(next, target.stepId);
    const notice =
      affected.length > 0 && patch.statement !== undefined
        ? `Updated Step ${idx + 1}; re-checking ${affected.length} dependent later step(s).`
        : null;
    commitSteps(next, notice);
  };

  const handleTogglePremise = (idx: number, premiseId: string) => {
    const current = steps[idx].premiseIds;
    const nextPremises = current.includes(premiseId)
      ? current.filter((p) => p !== premiseId)
      : [...current, premiseId];
    handleUpdateStep(idx, { premiseIds: nextPremises });
  };

  const handleRemoveStep = (idx: number) => {
    const stepId = steps[idx].stepId;
    const affected = findDownstreamDependentSteps(steps, stepId);
    const { nextSteps, validation: nextVal } = removeStepAndRevalidate(puzzle, steps, stepId);
    const ensured = nextSteps.length > 0 ? nextSteps : [createEmptyStep(1)];
    setUndoStack((prev) => [...prev.slice(-19), steps]);
    setRedoStack([]);
    setSteps(ensured);
    onChangeSteps(ensured);
    if (validation) setValidation(nextVal);
    setDownstreamNotice(
      affected.length > 0
        ? `Removed Step ${idx + 1} and cleared dangling references in ${affected.length} dependent step(s).`
        : null
    );
  };

  const handleMoveStep = (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= steps.length) return;
    const copy = [...steps];
    const [item] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, item);
    commitSteps(copy, 'Reordered steps—check premise links if any step now appears after a step that cites it.');
  };

  const handleVerifyProof = () => {
    const res = validateProofConstruction(puzzle, steps);
    setValidation(res);
    onCheckProof(steps, res);
  };

  const diagnosticsById = useMemo(() => {
    const map = new Map<string, ProofBuilderValidationResult['stepDiagnostics'][number]>();
    for (const d of validation?.stepDiagnostics ?? []) {
      map.set(d.stepId, d);
    }
    return map;
  }, [validation]);

  return (
    <div className="space-y-5">
      {/* Top Givens + Goal + Diagram Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SvgProofDiagram spec={puzzle.diagram} title={puzzle.title} />
        </div>

        <div className="lg:col-span-7 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Given Hypotheses
            </p>
            <ul className="space-y-1.5">
              {puzzle.givens.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
                >
                  <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                    {g.id}
                  </span>
                  <span className="font-medium">{g.statement}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-3.5 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
              Target Conclusion (Goal)
            </p>
            <p className="font-mono-tabular text-sm font-bold text-[var(--text-primary)]">
              Prove: {puzzle.goalStatement}
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleAddStep}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Proof Step</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>Undo</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
            <span>Redo</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showTheoremLibrary}
            onClick={() => setShowTheoremLibrary((v) => !v)}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>
              {showTheoremLibrary
                ? 'Hide Rule Library'
                : `Theorem Library (${puzzle.allowedRuleIds.length})`}
            </span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInspectingWorked((v) => !v)}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{inspectingWorked ? 'Hide Worked Proof' : 'Inspect Worked Solution'}</span>
          </Button>
        </div>
      </div>

      {showTheoremLibrary ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
            Available Rules, Theorems &amp; Postulates ({puzzle.allowedRuleIds.length})
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {puzzle.allowedRuleIds.map((ruleId) => {
              const rule = PROOF_INFERENCE_RULES[ruleId];
              return (
                <div
                  key={ruleId}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3 py-2 text-xs space-y-0.5"
                >
                  <p className="font-semibold text-[var(--text-primary)]">
                    {rule?.label ?? ruleId}
                  </p>
                  {rule?.description ? (
                    <p className="text-[var(--text-secondary)]">{rule.description}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {inspectingWorked ? (
        <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2.5">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-200">
            Reference Worked Proof (Read-Only Preview — Viewing this never marks the proof complete or grants XP/coins)
          </p>
          <ol className="space-y-1.5 text-sm">
            {puzzle.workedProof.map((w, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
              >
                <span className="font-mono-tabular font-semibold text-[var(--accent-primary)]">
                  Step {idx + 1}:
                </span>{' '}
                <strong className="text-[var(--text-primary)]">{w.statement}</strong> —{' '}
                <span className="text-[var(--text-secondary)]">
                  {PROOF_INFERENCE_RULES[w.ruleId]?.label ?? w.ruleId}
                </span>{' '}
                <span className="text-xs text-[var(--text-muted)]">
                  (Premises: {w.premiseLabels.join(', ')})
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {downstreamNotice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 px-3.5 py-2 text-xs text-[var(--text-primary)]"
        >
          <AlertTriangle className="h-4 w-4 text-sky-600 shrink-0" aria-hidden="true" />
          <span>{downstreamNotice}</span>
        </div>
      ) : null}

      {/* Two-Column Column Header (Desktop) */}
      <div className="hidden md:grid md:grid-cols-2 gap-3 px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
        <span>1. Statement (Logical Claim)</span>
        <span>2. Reason (Theorem / Definition / Postulate)</span>
      </div>

      {/* Two-Column Builder Steps */}
      <div className="space-y-3">
        {steps.map((step, idx) => {
          const diag = diagnosticsById.get(step.stepId);
          const earlierSteps = steps.slice(0, idx);
          const isStepIncomplete = !step.statement || !step.ruleId;
          return (
            <div
              key={step.stepId}
              className={`rounded-xl border p-4 space-y-3 transition-colors ${
                diag
                  ? diag.valid
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-tabular text-sm font-bold text-[var(--accent-primary)]">
                    Step {idx + 1}
                  </span>
                  {diag ? (
                    diag.valid ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Valid</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unsupported / Needs Fix</span>
                      </span>
                    )
                  ) : isStepIncomplete ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                      <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Incomplete</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                      <span>Ready to Verify · {step.premiseIds.length} premise(s) cited</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveStep(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move step ${idx + 1} up`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveStep(idx, 1)}
                    disabled={idx === steps.length - 1}
                    aria-label={`Move step ${idx + 1} down`}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveStep(idx)}
                    aria-label={`Delete step ${idx + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Statement</span>
                  <select
                    value={step.statement}
                    onChange={(e) => handleUpdateStep(idx, { statement: e.target.value })}
                    className="w-full min-h-[42px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    <option value="">-- Choose Statement --</option>
                    {puzzle.statementBank.map((item) => (
                      <option key={item.id} value={item.statement}>
                        {item.statement}
                        {item.helperNote ? ` (${item.helperNote})` : ''}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Reason (Theorem / Definition / Postulate)</span>
                  <select
                    value={step.ruleId}
                    onChange={(e) =>
                      handleUpdateStep(idx, { ruleId: e.target.value as ProofInferenceRuleId | '' })
                    }
                    className="w-full min-h-[42px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  >
                    <option value="">-- Choose Reason --</option>
                    {puzzle.allowedRuleIds.map((ruleId) => (
                      <option key={ruleId} value={ruleId}>
                        {PROOF_INFERENCE_RULES[ruleId]?.label ?? ruleId}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Premise Dependency Checkboxes */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {isFullAdventure
                    ? 'Cited Premises (select Givens or earlier steps that justify this claim)'
                    : 'Cited Premises'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {puzzle.givens.map((g) => {
                    const checked = step.premiseIds.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleTogglePremise(idx, g.id)}
                        aria-pressed={checked}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          checked
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {g.id}: {g.statement}
                      </button>
                    );
                  })}

                  {earlierSteps.map((prior, pIdx) => {
                    const checked = step.premiseIds.includes(prior.stepId);
                    return (
                      <button
                        key={prior.stepId}
                        type="button"
                        onClick={() => handleTogglePremise(idx, prior.stepId)}
                        aria-pressed={checked}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          checked
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        Step {pIdx + 1}
                        {prior.statement ? `: ${prior.statement}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {diag && !diag.valid ? (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  {diag.message}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-[var(--text-muted)]">
          Target minimum steps: ~{puzzle.minExpectedSteps} (any valid deductive order accepted)
        </span>
        <Button variant="primary" size="md" onClick={handleVerifyProof}>
          Check &amp; Verify Two-Column Proof
        </Button>
      </div>
    </div>
  );
};
