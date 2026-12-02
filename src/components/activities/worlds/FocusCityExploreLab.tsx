import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  Layers,
  ListChecks,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ActivitySessionRecord } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { StageRouterProps } from '../stageRegistry';

export interface FocusCityExploreLabProps {
  routerProps: StageRouterProps;
  prefix: string;
  onContinueToPractice: () => void;
}

type ToolTab = 'checklist' | 'decompose' | 'planner' | 'selfcheck';

interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

interface DecompStep {
  id: string;
  phase: 'starter' | 'build' | 'verify';
  text: string;
}

interface PlannerTask {
  id: string;
  title: string;
  dueLabel: string;
  priority: 'First' | 'Next' | 'Later';
  firstStep: string;
  done: boolean;
}

interface SelfCheckPrompt {
  id: string;
  label: string;
  checked: boolean;
}

interface FocusLabState {
  checklist: ChecklistItem[];
  goalTitle: string;
  decompSteps: DecompStep[];
  plannerTasks: PlannerTask[];
  selfChecks: SelfCheckPrompt[];
  usedTools: ToolTab[];
}

const DEFAULT_LAB_STATE: FocusLabState = {
  checklist: [
    { id: 'cl-1', text: 'Read assignment prompt and highlight action verbs', done: false },
    { id: 'cl-2', text: 'Set out ruler, scratch paper, and quiet water bottle', done: false },
    { id: 'cl-3', text: 'Do a 2-minute unit & label scan before turning in', done: false },
  ],
  goalTitle: 'Sample Goal: Complete Friday Weather Observation Poster',
  decompSteps: [
    { id: 'ds-1', phase: 'starter', text: 'Open blank poster template and write 3 headings' },
    { id: 'ds-2', phase: 'build', text: 'Add 2 verified cloud photos with short captions' },
    { id: 'ds-3', phase: 'verify', text: 'Check spelling and measurement units on labels' },
  ],
  plannerTasks: [
    {
      id: 'pt-1',
      title: 'Fictional Practice: Math Triangle Review Sheet',
      dueLabel: 'Tomorrow · Period 2',
      priority: 'First',
      firstStep: 'Solve questions 1 & 2 first to warm up',
      done: false,
    },
    {
      id: 'pt-2',
      title: 'Fictional Practice: Reading Notes Summary',
      dueLabel: 'Thursday',
      priority: 'Next',
      firstStep: 'Write 1 sentence main idea for paragraph 1',
      done: false,
    },
  ],
  selfChecks: [
    { id: 'sc-1', label: 'Units checked (cm vs. cm², degrees vs. minutes)', checked: false },
    { id: 'sc-2', label: 'All prompt parts answered (none skipped at the bottom)', checked: false },
    { id: 'sc-3', label: 'Reasonableness & boundary test run on numbers', checked: false },
    { id: 'sc-4', label: 'Rule notice / exception words (NOT, ONLY, EXCEPT) re-checked', checked: false },
  ],
  usedTools: ['checklist'],
};

function parseLabState(raw: unknown): FocusLabState {
  if (!raw || typeof raw !== 'object') return DEFAULT_LAB_STATE;
  const obj = raw as Partial<FocusLabState>;
  return {
    checklist: Array.isArray(obj.checklist) ? obj.checklist : DEFAULT_LAB_STATE.checklist,
    goalTitle: typeof obj.goalTitle === 'string' ? obj.goalTitle : DEFAULT_LAB_STATE.goalTitle,
    decompSteps: Array.isArray(obj.decompSteps) ? obj.decompSteps : DEFAULT_LAB_STATE.decompSteps,
    plannerTasks: Array.isArray(obj.plannerTasks)
      ? obj.plannerTasks
      : DEFAULT_LAB_STATE.plannerTasks,
    selfChecks: Array.isArray(obj.selfChecks) ? obj.selfChecks : DEFAULT_LAB_STATE.selfChecks,
    usedTools: Array.isArray(obj.usedTools) ? obj.usedTools : DEFAULT_LAB_STATE.usedTools,
  };
}

export const FocusCityExploreLab: React.FC<FocusCityExploreLabProps> = ({
  routerProps,
  prefix,
  onContinueToPractice,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    isFullAdventure,
    onSaveSession,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);
  const activityId = `${prefix}-explore-missions`;
  const existing = activitySessions[activityId];

  const [activeTab, setActiveTab] = useState<ToolTab>('checklist');
  const [labState, setLabState] = useState<FocusLabState>(() =>
    parseLabState(existing?.customState?.focusLab)
  );
  const [labDone, setLabDone] = useState<boolean>(() => existing?.status === 'completed');

  // Local input states
  const [newCheckText, setNewCheckText] = useState('');
  const [editingCheckId, setEditingCheckId] = useState<string | null>(null);
  const [editingCheckText, setEditingCheckText] = useState('');

  const [newDecompText, setNewDecompText] = useState('');
  const [newDecompPhase, setNewDecompPhase] = useState<DecompStep['phase']>('build');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('Friday');
  const [newTaskPriority, setNewTaskPriority] = useState<PlannerTask['priority']>('Next');
  const [newTaskFirstStep, setNewTaskFirstStep] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const [newSelfCheckText, setNewSelfCheckText] = useState('');

  const persistLab = async (nextState: FocusLabState, completed = labDone) => {
    setLabState(nextState);
    const nowIso = new Date().toISOString();
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: nextState.usedTools.length,
      totalSteps: 4,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: nextState.usedTools,
      customState: {
        ...(existing?.customState ?? {}),
        focusLab: nextState,
      },
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: completed ? 'completed' : 'in_progress',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(record);
  };

  const markToolUsed = (tab: ToolTab, base: FocusLabState): FocusLabState => {
    if (base.usedTools.includes(tab)) return base;
    return { ...base, usedTools: [...base.usedTools, tab] };
  };

  const handleSelectTab = async (tab: ToolTab) => {
    setActiveTab(tab);
    const updated = markToolUsed(tab, labState);
    if (updated !== labState) {
      await persistLab(updated);
    }
  };

  // Checklist actions
  const handleAddCheck = async () => {
    const text = newCheckText.trim();
    if (!text) return;
    const item: ChecklistItem = { id: `cl-${Date.now()}`, text, done: false };
    setNewCheckText('');
    await persistLab(
      markToolUsed('checklist', { ...labState, checklist: [...labState.checklist, item] })
    );
  };

  const handleToggleCheck = async (id: string) => {
    await persistLab(
      markToolUsed('checklist', {
        ...labState,
        checklist: labState.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
      })
    );
  };

  const handleMoveCheck = async (idx: number, delta: -1 | 1) => {
    const next = [...labState.checklist];
    const target = idx + delta;
    if (target < 0 || target >= next.length) return;
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    await persistLab(markToolUsed('checklist', { ...labState, checklist: next }));
  };

  const handleSaveCheckEdit = async (id: string) => {
    const trimmed = editingCheckText.trim();
    if (!trimmed) return;
    setEditingCheckId(null);
    await persistLab({
      ...labState,
      checklist: labState.checklist.map((c) => (c.id === id ? { ...c, text: trimmed } : c)),
    });
  };

  const handleDeleteCheck = async (id: string) => {
    await persistLab({
      ...labState,
      checklist: labState.checklist.filter((c) => c.id !== id),
    });
  };

  // Decomposition actions
  const handleAddDecomp = async () => {
    const text = newDecompText.trim();
    if (!text) return;
    const step: DecompStep = { id: `ds-${Date.now()}`, phase: newDecompPhase, text };
    setNewDecompText('');
    await persistLab(
      markToolUsed('decompose', { ...labState, decompSteps: [...labState.decompSteps, step] })
    );
  };

  const handleDeleteDecomp = async (id: string) => {
    await persistLab({
      ...labState,
      decompSteps: labState.decompSteps.filter((s) => s.id !== id),
    });
  };

  // Assignment planner actions
  const handleSavePlannerTask = async () => {
    const title = newTaskTitle.trim();
    if (!title) return;
    if (editingTaskId) {
      await persistLab(
        markToolUsed('planner', {
          ...labState,
          plannerTasks: labState.plannerTasks.map((t) =>
            t.id === editingTaskId
              ? {
                  ...t,
                  title,
                  dueLabel: newTaskDue.trim() || 'Flexible',
                  priority: newTaskPriority,
                  firstStep: newTaskFirstStep.trim() || 'Open instructions & list Step 1',
                }
              : t
          ),
        })
      );
      setEditingTaskId(null);
    } else {
      const task: PlannerTask = {
        id: `pt-${Date.now()}`,
        title,
        dueLabel: newTaskDue.trim() || 'Flexible',
        priority: newTaskPriority,
        firstStep: newTaskFirstStep.trim() || 'Open instructions & list Step 1',
        done: false,
      };
      await persistLab(
        markToolUsed('planner', { ...labState, plannerTasks: [...labState.plannerTasks, task] })
      );
    }
    setNewTaskTitle('');
    setNewTaskFirstStep('');
  };

  const handleTogglePlannerTask = async (id: string) => {
    await persistLab(
      markToolUsed('planner', {
        ...labState,
        plannerTasks: labState.plannerTasks.map((t) =>
          t.id === id ? { ...t, done: !t.done } : t
        ),
      })
    );
  };

  const handleDeletePlannerTask = async (id: string) => {
    await persistLab({
      ...labState,
      plannerTasks: labState.plannerTasks.filter((t) => t.id !== id),
    });
  };

  // Self-check deck actions
  const handleToggleSelfCheck = async (id: string) => {
    await persistLab(
      markToolUsed('selfcheck', {
        ...labState,
        selfChecks: labState.selfChecks.map((s) =>
          s.id === id ? { ...s, checked: !s.checked } : s
        ),
      })
    );
  };

  const handleAddSelfCheck = async () => {
    const label = newSelfCheckText.trim();
    if (!label) return;
    setNewSelfCheckText('');
    await persistLab(
      markToolUsed('selfcheck', {
        ...labState,
        selfChecks: [...labState.selfChecks, { id: `sc-${Date.now()}`, label, checked: false }],
      })
    );
  };

  const handleDeleteSelfCheck = async (id: string) => {
    await persistLab({
      ...labState,
      selfChecks: labState.selfChecks.filter((s) => s.id !== id),
    });
  };

  const handleCompleteLab = async () => {
    const nowIso = new Date().toISOString();
    await persistLab(labState, true);
    await onCompleteActivity(
      {
        completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: 'goal-decomposition',
        activityType: 'supportive-lab',
        difficulty: 1,
        correctAnswers: Math.max(1, labState.usedTools.length),
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: nowIso,
      },
      { completesLevel: false }
    );
    setLabDone(true);
  };

  const tabs: { id: ToolTab; label: string; icon: React.ReactNode }[] = [
    { id: 'checklist', label: '1. Checklist Builder', icon: <ListChecks className="h-4 w-4" /> },
    { id: 'decompose', label: '2. Goal Breakdown', icon: <Layers className="h-4 w-4" /> },
    { id: 'planner', label: '3. Local Planner', icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: 'selfcheck', label: '4. Self-Check Deck', icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <Card
        variant="learning"
        padding="lg"
        className="space-y-5 border-t-[3px] border-t-[var(--world-focus)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--world-focus)]">
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Focus City Practical Organization Workbench</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Calm On-Device Planning &amp; Self-Check Tools
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {fullAdventure
                ? 'Try at least 2 local planning tools below using fictional or personal study practice. Everything stays stored privately on this device—no calendar sync, reminders, or online accounts.'
                : 'Try 2+ planning tools below (saved only on this device).'}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {labState.usedTools.length} / 4 tools explored
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Focus City organization tools">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const visited = labState.usedTools.includes(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.id)}
                className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : visited
                    ? 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tool 1: Checklist Builder */}
        {activeTab === 'checklist' ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newCheckText}
                onChange={(e) => setNewCheckText(e.target.value)}
                placeholder="Add a clear checklist step..."
                className="flex-1 min-w-[200px] min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
              <Button type="button" variant="primary" size="sm" onClick={handleAddCheck}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Step</span>
              </Button>
            </div>
            <ul className="space-y-2">
              {labState.checklist.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5"
                >
                  {editingCheckId === item.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editingCheckText}
                        onChange={(e) => setEditingCheckText(e.target.value)}
                        className="flex-1 min-h-[38px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 text-sm"
                      />
                      <Button type="button" size="sm" variant="primary" onClick={() => handleSaveCheckEdit(item.id)}>
                        Save
                      </Button>
                    </div>
                  ) : (
                    <label className="flex flex-1 items-center gap-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => handleToggleCheck(item.id)}
                        className="h-4 w-4"
                      />
                      <span className={item.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'}>
                        {item.text}
                      </span>
                    </label>
                  )}
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={idx === 0}
                      onClick={() => handleMoveCheck(idx, -1)}
                      aria-label="Move checklist step up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={idx === labState.checklist.length - 1}
                      onClick={() => handleMoveCheck(idx, 1)}
                      aria-label="Move checklist step down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingCheckId(item.id);
                        setEditingCheckText(item.text);
                      }}
                      aria-label="Edit checklist step"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteCheck(item.id)}
                      aria-label="Delete checklist step"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Tool 2: Task Decomposition Workspace */}
        {activeTab === 'decompose' ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
            <label className="block text-xs font-semibold text-[var(--text-secondary)]">
              Big Goal Title (Fictional or Study Target):
              <input
                type="text"
                value={labState.goalTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  void persistLab(markToolUsed('decompose', { ...labState, goalTitle: val }));
                }}
                className="mt-1 w-full min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <select
                value={newDecompPhase}
                onChange={(e) => setNewDecompPhase(e.target.value as DecompStep['phase'])}
                aria-label="Step phase"
                className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="starter">Starter Step (First 5 min)</option>
                <option value="build">Middle Build Step</option>
                <option value="verify">Final Verify Step</option>
              </select>
              <input
                type="text"
                value={newDecompText}
                onChange={(e) => setNewDecompText(e.target.value)}
                placeholder="Add small concrete sub-step..."
                className="flex-1 min-w-[200px] min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              />
              <Button type="button" variant="primary" size="sm" onClick={handleAddDecomp}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Sub-Step</span>
              </Button>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {(['starter', 'build', 'verify'] as const).map((phase) => (
                <div
                  key={phase}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-primary)]">
                    {phase === 'starter'
                      ? '1. Starter Steps'
                      : phase === 'build'
                      ? '2. Core Build Steps'
                      : '3. Verify & Wrap-Up'}
                  </p>
                  {labState.decompSteps
                    .filter((s) => s.phase === phase)
                    .map((step) => (
                      <div
                        key={step.id}
                        className="flex items-start justify-between gap-2 rounded-lg bg-[var(--bg-subtle)] p-2 text-xs"
                      >
                        <span className="text-[var(--text-primary)]">{step.text}</span>
                        <button
                          type="button"
                          onClick={() => handleDeleteDecomp(step.id)}
                          aria-label="Remove sub-step"
                          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Tool 3: Local Assignment Planner */}
        {activeTab === 'planner' ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
            <p className="text-xs text-[var(--text-secondary)]">
              Practice organizing assignments locally using fictional tasks or optional study goals (no real personal schedules required).
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Assignment title..."
                className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              />
              <input
                type="text"
                value={newTaskDue}
                onChange={(e) => setNewTaskDue(e.target.value)}
                placeholder="Due label (e.g., Friday)"
                className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              />
              <select
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value as PlannerTask['priority'])}
                aria-label="Priority tier"
                className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="First">Priority: First</option>
                <option value="Next">Priority: Next</option>
                <option value="Later">Priority: Later</option>
              </select>
              <input
                type="text"
                value={newTaskFirstStep}
                onChange={(e) => setNewTaskFirstStep(e.target.value)}
                placeholder="Tiny first step..."
                className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="primary" size="sm" onClick={handleSavePlannerTask}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{editingTaskId ? 'Update Planned Task' : 'Add Planned Task'}</span>
              </Button>
              {editingTaskId ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setEditingTaskId(null);
                    setNewTaskTitle('');
                    setNewTaskFirstStep('');
                  }}
                >
                  Cancel Edit
                </Button>
              ) : null}
            </div>

            <div className="space-y-2">
              {labState.plannerTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                >
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => handleTogglePlannerTask(task.id)}
                      className="mt-1 h-4 w-4"
                    />
                    <div className="text-sm">
                      <p
                        className={`font-semibold ${
                          task.done ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                        }`}
                      >
                        [{task.priority}] {task.title}{' '}
                        <span className="font-normal text-xs text-[var(--text-muted)]">
                          · {task.dueLabel}
                        </span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        First tiny action: {task.firstStep}
                      </p>
                    </div>
                  </label>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setNewTaskTitle(task.title);
                        setNewTaskDue(task.dueLabel);
                        setNewTaskPriority(task.priority);
                        setNewTaskFirstStep(task.firstStep);
                      }}
                      aria-label="Edit assignment task"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeletePlannerTask(task.id)}
                      aria-label="Delete assignment task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Tool 4: Reusable Self-Check Deck */}
        {activeTab === 'selfcheck' ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newSelfCheckText}
                onChange={(e) => setNewSelfCheckText(e.target.value)}
                placeholder="Add custom pre-submission self-check..."
                className="flex-1 min-w-[200px] min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm"
              />
              <Button type="button" variant="primary" size="sm" onClick={handleAddSelfCheck}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Check</span>
              </Button>
            </div>
            <ul className="space-y-2">
              {labState.selfChecks.map((sc) => (
                <li
                  key={sc.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm"
                >
                  <label className="flex flex-1 items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sc.checked}
                      onChange={() => handleToggleSelfCheck(sc.id)}
                      className="h-4 w-4"
                    />
                    <span className={sc.checked ? 'text-emerald-700 dark:text-emerald-300 font-medium' : 'text-[var(--text-primary)]'}>
                      {sc.label}
                    </span>
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteSelfCheck(sc.id)}
                    aria-label="Delete self-check"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={labState.usedTools.length < 2}
            onClick={handleCompleteLab}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{labDone ? 'Explore Lab Completed' : 'Complete Explore Lab (Try 2+ Tools)'}</span>
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onContinueToPractice}>
            <span>Continue to Practice / Capstone</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
};
