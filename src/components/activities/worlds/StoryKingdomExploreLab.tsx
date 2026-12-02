import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Eye } from 'lucide-react';
import { STORY_KINGDOM_PASSAGES } from '../../../constants/storyKingdomPassages';
import type { ActivitySessionRecord } from '../../../types';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ExpandableSection } from '../../ui/ExpandableSection';
import { StageRouterProps } from '../stageRegistry';
import { SupportiveAudioControl } from './shared/SupportiveAudioControl';

export interface StoryKingdomExploreLabProps {
  routerProps: StageRouterProps;
  prefix: string;
  onContinueToPractice: () => void;
}

const LAB_PASSAGES = [
  STORY_KINGDOM_PASSAGES[0],
  STORY_KINGDOM_PASSAGES[8],
  STORY_KINGDOM_PASSAGES[16],
];

export const StoryKingdomExploreLab: React.FC<StoryKingdomExploreLabProps> = ({
  routerProps,
  prefix,
  onContinueToPractice,
}) => {
  const {
    profileId,
    worldId,
    levelId,
    activitySessions,
    ttsRate,
    reducedMotion,
    isFullAdventure,
    onSaveSession,
    onCompleteActivity,
  } = routerProps;
  const fullAdventure = Boolean(isFullAdventure);
  const activityId = `${prefix}-explore-missions`;
  const existing = activitySessions[activityId];

  const [selectedPassageId, setSelectedPassageId] = useState<string>(LAB_PASSAGES[0].id);
  const [lineFocus, setLineFocus] = useState<boolean>(false);
  const [activePara, setActivePara] = useState<number>(0);
  const [showEvidence, setShowEvidence] = useState<boolean>(false);
  const [visitedIds, setVisitedIds] = useState<string[]>(
    () => existing?.completedMissionIds ?? [LAB_PASSAGES[0].id]
  );
  const [labDone, setLabDone] = useState<boolean>(() => existing?.status === 'completed');

  const passage = LAB_PASSAGES.find((p) => p.id === selectedPassageId) ?? LAB_PASSAGES[0];

  const handleSelectPassage = async (id: string) => {
    setSelectedPassageId(id);
    setActivePara(0);
    setShowEvidence(false);
    const nextVisited = visitedIds.includes(id) ? visitedIds : [...visitedIds, id];
    setVisitedIds(nextVisited);

    const nowIso = new Date().toISOString();
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: nextVisited.length,
      totalSteps: LAB_PASSAGES.length,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: nextVisited,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: labDone ? 'completed' : 'in_progress',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(record);
  };

  const handleCompleteLab = async () => {
    const nowIso = new Date().toISOString();
    const session: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: LAB_PASSAGES.length,
      totalSteps: LAB_PASSAGES.length,
      difficulty: 'beginner',
      questionIds: [],
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: visitedIds,
      completionEventId: existing?.completionEventId ?? `${activityId}-${profileId}`,
      activityType: 'supportive-lab',
      status: 'completed',
      startedAt: existing?.startedAt ?? nowIso,
      updatedAt: nowIso,
    };
    await onSaveSession(session);
    await onCompleteActivity(
      {
        completionEventId: session.completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId: 'passage-evidence-mapping',
        activityType: 'supportive-lab',
        difficulty: 1,
        correctAnswers: Math.max(1, visitedIds.length),
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: nowIso,
      },
      { completesLevel: false }
    );
    setLabDone(true);
  };

  return (
    <div className="space-y-6">
      <Card
        variant="learning"
        padding="lg"
        className="space-y-5 border-t-[3px] border-t-[var(--world-story)]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--world-story)]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Evidence &amp; Line Focus Archive Lab</span>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Practice Line Focus, Vocabulary Notes &amp; Text Evidence Mapping
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {fullAdventure
                ? 'Explore at least 2 sample passages using Line Focus or optional Read Aloud, then reveal how key sentences anchor main ideas and inferences.'
                : 'Explore 2+ passages using Line Focus or Read Aloud, then check text evidence.'}
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[var(--text-muted)]">
            {visitedIds.length} / {LAB_PASSAGES.length} passages explored
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {LAB_PASSAGES.map((p) => {
            const active = p.id === passage.id;
            const visited = visitedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPassage(p.id)}
                className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-sm font-medium cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold'
                    : visited
                    ? 'border-emerald-300 dark:border-emerald-800 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {p.title} ({p.difficulty}) {visited ? '✓' : ''}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setLineFocus((v) => !v)}>
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>{lineFocus ? 'Show All Paragraphs' : 'Turn On Line Focus'}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowEvidence((v) => !v)}
          >
            <span>{showEvidence ? 'Hide Evidence Anchor' : 'Highlight Evidence & Main Idea'}</span>
          </Button>
        </div>

        <SupportiveAudioControl
          text={passage.paragraphs.join(' ')}
          defaultRate={ttsRate}
          label={`Listen to "${passage.title}" (Optional)`}
        />

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3 max-w-prose">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{passage.title}</h3>
          {passage.paragraphs.map((para, idx) => (
            <p
              key={idx}
              onClick={() => lineFocus && setActivePara(idx)}
              className={`rounded-lg p-2 text-sm leading-relaxed text-[var(--text-primary)] ${
                lineFocus ? 'cursor-pointer' : ''
              } ${
                lineFocus && idx === activePara
                  ? 'bg-[var(--bg-surface)] ring-2 ring-[var(--accent-primary)]'
                  : lineFocus
                  ? 'opacity-45'
                  : ''
              }`}
            >
              {para}
            </p>
          ))}

          {passage.vocabularyNotes.length > 0 ? (
            <ExpandableSection
              title="Vocabulary Glossary"
              summary={`${passage.vocabularyNotes.length} terms`}
              defaultOpen={fullAdventure}
              reducedMotion={reducedMotion}
            >
              <div className="text-xs space-y-1">
                {passage.vocabularyNotes.map((v) => (
                  <p key={v.term} className="text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">{v.term}:</span> {v.definition}
                  </p>
                ))}
              </div>
            </ExpandableSection>
          ) : null}
        </div>

        {showEvidence ? (
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-1.5 text-sm">
            <p className="font-semibold text-[var(--text-primary)]">
              Key Evidence Sentence: <span className="font-normal">“{passage.evidenceHighlight}”</span>
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--text-primary)]">Main Idea:</span> {passage.mainIdea}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={visitedIds.length < 2}
            onClick={handleCompleteLab}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{labDone ? 'Explore Lab Completed' : 'Complete Explore Lab (Explore 2+ Passages)'}</span>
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
