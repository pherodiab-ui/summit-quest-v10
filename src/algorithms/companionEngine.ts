import {
  COMPANION_EVOLUTION_CONFIG,
  COMPANION_MESSAGE_BANKS,
  CompanionEvolutionFormSpec,
  CompanionMessageContext,
  getCompanionById,
} from '../constants/companions';
import {
  CompanionEvolutionForm,
  CompanionEvolutionProgress,
  CompanionEvolutionUnlock,
  CompanionId,
  ConceptPerformanceRecord,
  LearningHistoryEntry,
  ProcessedCompletionRecord,
  SkillMasteryRecord,
  StudentProfile,
  WorldNodeProgress,
} from '../types';
import { computeEducationalMetricsSnapshot, EducationalMetricsSnapshot } from './milestoneEngine';

export interface CompanionEvolutionEvaluationResult {
  updatedEvolution: Record<CompanionId, CompanionEvolutionProgress>;
  newlyUnlockedEvolutions: CompanionEvolutionUnlock[];
}

function meetsFormThresholds(
  spec: CompanionEvolutionFormSpec,
  metrics: EducationalMetricsSnapshot
): boolean {
  const t = spec.thresholds;
  return (
    metrics.activitiesCompleted >= t.activitiesCompleted &&
    metrics.stagesCompleted >= t.stagesCompleted &&
    metrics.distinctConceptsPracticed >= t.distinctConcepts &&
    metrics.constructionsCompleted + metrics.proofsCompleted >= t.constructionsOrProofs &&
    metrics.bossBattlesCompleted + metrics.revisionSessionsCompleted >= t.bossOrRevisionCount
  );
}

/**
 * Deterministically evaluates Companion Evolution progress for ALL owned companions.
 * - Uses genuine educational accomplishments only (zero coins, zero streak requirement).
 * - Monotonic: unlocked evolution forms are never downgraded on breaks or switching companions.
 * - Preserves evolution progress across companion switches.
 */
export function evaluateCompanionEvolution(input: {
  profile: StudentProfile;
  nodeProgress: Record<string, WorldNodeProgress>;
  learningHistory: LearningHistoryEntry[];
  processedCompletions: ProcessedCompletionRecord[];
  skillMastery?: SkillMasteryRecord[];
  conceptMastery?: Record<string, ConceptPerformanceRecord>;
  timestampIso: string;
}): CompanionEvolutionEvaluationResult {
  const { profile, timestampIso } = input;
  const metrics = computeEducationalMetricsSnapshot(input);
  const existingAll = profile.customization.companionEvolution ?? {};
  const ownedCompanions = new Set<CompanionId>([
    profile.activeCompanionId,
    ...(profile.unlockedCompanionIds ?? []),
  ]);

  const updatedEvolution: Record<CompanionId, CompanionEvolutionProgress> = {
    'compass-owl': existingAll['compass-owl'] ?? {
      unlockedForm: 1,
      unlockedForms: [1],
      unlockedAtByForm: { 1: profile.createdAt ?? timestampIso },
    },
    'vector-fox': existingAll['vector-fox'] ?? {
      unlockedForm: 1,
      unlockedForms: [1],
      unlockedAtByForm: { 1: profile.createdAt ?? timestampIso },
    },
    'tempo-otter': existingAll['tempo-otter'] ?? {
      unlockedForm: 1,
      unlockedForms: [1],
      unlockedAtByForm: { 1: profile.createdAt ?? timestampIso },
    },
    'prism-lynx': existingAll['prism-lynx'] ?? {
      unlockedForm: 1,
      unlockedForms: [1],
      unlockedAtByForm: { 1: profile.createdAt ?? timestampIso },
    },
  };

  const newlyUnlockedEvolutions: CompanionEvolutionUnlock[] = [];

  for (const companionId of ownedCompanions) {
    const specs = COMPANION_EVOLUTION_CONFIG[companionId];
    const prev = updatedEvolution[companionId];
    const unlockedSet = new Set<CompanionEvolutionForm>([1, ...(prev.unlockedForms ?? [])]);
    const unlockedAtByForm: Partial<Record<CompanionEvolutionForm, string>> = {
      ...(prev.unlockedAtByForm ?? {}),
    };
    if (!unlockedAtByForm[1]) {
      unlockedAtByForm[1] = profile.createdAt ?? timestampIso;
    }

    let highestForm: CompanionEvolutionForm = prev.unlockedForm ?? 1;

    for (const spec of specs) {
      if (spec.form === 1) continue;
      const alreadyHas = unlockedSet.has(spec.form) || highestForm >= spec.form;
      const qualified = meetsFormThresholds(spec, metrics);

      if (alreadyHas) {
        unlockedSet.add(spec.form);
        if (spec.form > highestForm) highestForm = spec.form;
      } else if (qualified) {
        unlockedSet.add(spec.form);
        unlockedAtByForm[spec.form] = timestampIso;
        if (spec.form > highestForm) highestForm = spec.form;

        // Notify only for active companion or newly unlocked milestones without duplicates
        const companionDef = getCompanionById(companionId);
        newlyUnlockedEvolutions.push({
          companionId,
          companionName: companionDef.name,
          form: spec.form,
          formTitle: spec.title,
          requirementSummary: spec.requirementSummary,
        });
      }
    }

    updatedEvolution[companionId] = {
      unlockedForm: highestForm,
      unlockedForms: ([1, 2, 3] as CompanionEvolutionForm[]).filter((f) => unlockedSet.has(f)),
      unlockedAtByForm,
    };
  }

  return {
    updatedEvolution,
    newlyUnlockedEvolutions,
  };
}

export function getCompanionEvolutionSummary(
  companionId: CompanionId,
  progress: CompanionEvolutionProgress | undefined,
  metrics: EducationalMetricsSnapshot
): {
  currentSpec: CompanionEvolutionFormSpec;
  nextSpec: CompanionEvolutionFormSpec | null;
  allForms: (CompanionEvolutionFormSpec & { unlocked: boolean; unlockedAt?: string | null })[];
  progressPercentToNext: number;
} {
  const specs = COMPANION_EVOLUTION_CONFIG[companionId];
  const unlockedSet = new Set<CompanionEvolutionForm>([1, ...(progress?.unlockedForms ?? [])]);
  const highest = progress?.unlockedForm ?? 1;
  const currentSpec = specs.find((s) => s.form === highest) ?? specs[0];
  const nextSpec = specs.find((s) => s.form === ((highest + 1) as CompanionEvolutionForm)) ?? null;

  const allForms = specs.map((spec) => ({
    ...spec,
    unlocked: unlockedSet.has(spec.form) || highest >= spec.form,
    unlockedAt: progress?.unlockedAtByForm?.[spec.form] ?? null,
  }));

  let progressPercentToNext = 100;
  if (nextSpec) {
    const t = nextSpec.thresholds;
    const checks: number[] = [];
    if (t.activitiesCompleted > 0) {
      checks.push(Math.min(1, metrics.activitiesCompleted / t.activitiesCompleted));
    }
    if (t.stagesCompleted > 0) {
      checks.push(Math.min(1, metrics.stagesCompleted / t.stagesCompleted));
    }
    if (t.distinctConcepts > 0) {
      checks.push(Math.min(1, metrics.distinctConceptsPracticed / t.distinctConcepts));
    }
    if (t.constructionsOrProofs > 0) {
      checks.push(
        Math.min(
          1,
          (metrics.constructionsCompleted + metrics.proofsCompleted) / t.constructionsOrProofs
        )
      );
    }
    if (t.bossOrRevisionCount > 0) {
      checks.push(
        Math.min(
          1,
          (metrics.bossBattlesCompleted + metrics.revisionSessionsCompleted) / t.bossOrRevisionCount
        )
      );
    }
    const avg = checks.length > 0 ? checks.reduce((a, b) => a + b, 0) / checks.length : 1;
    progressPercentToNext = Math.round(avg * 100);
  }

  return {
    currentSpec,
    nextSpec,
    allForms,
    progressPercentToNext,
  };
}

/**
 * Deterministic supportive companion message selector.
 * Never simulates AI, never expresses guilt/abandonment/emotional needs,
 * and returns null in Focus Mode for optional ambient prompts.
 */
export function selectCompanionMessage(params: {
  context: CompanionMessageContext;
  studentName: string;
  companionId: CompanionId;
  topic?: string;
  formTitle?: string;
  seed?: number;
  calmFocusMode?: boolean;
}): string | null {
  const { context, studentName, companionId, topic, formTitle, seed = 0, calmFocusMode } = params;

  // In Calm Focus Mode, only keep explicit learning/break guidance and hide ambient chatter
  if (calmFocusMode && context === 'welcome-back') {
    return null;
  }

  const bank = COMPANION_MESSAGE_BANKS[context];
  if (!bank || bank.length === 0) return null;

  const index = Math.abs(Math.floor(seed)) % bank.length;
  const companion = getCompanionById(companionId);
  return bank[index]
    .replace('{name}', studentName || 'Explorer')
    .replace('{companion}', companion.name)
    .replace('{topic}', topic || 'geometry')
    .replace('{formTitle}', formTitle || 'Adventuring Companion');
}
