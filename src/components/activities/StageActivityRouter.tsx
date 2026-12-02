import React, { Suspense, lazy } from 'react';
import { Card } from '../ui/Card';
import { RegisteredStageLevelId, StageRouterProps } from './stageRegistry';

const STAGE_COMPONENT_MAP: Record<
  RegisteredStageLevelId,
  React.LazyExoticComponent<React.ComponentType<StageRouterProps>>
> = {
  'mm-01-angles': lazy(() =>
    import('./stages/Stage01Router').then((m) => ({ default: m.Stage01Router }))
  ),
  'mm-02-triangle-classification': lazy(() =>
    import('./stages/Stage02Router').then((m) => ({ default: m.Stage02Router }))
  ),
  'mm-03-triangle-properties': lazy(() =>
    import('./stages/Stage03Router').then((m) => ({ default: m.Stage03Router }))
  ),
  'mm-04-altitudes-medians': lazy(() =>
    import('./stages/Stage45Router').then((m) => ({ default: m.Stage45Router }))
  ),
  'mm-05-bisectors': lazy(() =>
    import('./stages/Stage45Router').then((m) => ({ default: m.Stage45Router }))
  ),
  'mm-06-triangle-centers': lazy(() =>
    import('./stages/Stage06Router').then((m) => ({ default: m.Stage06Router }))
  ),
  'mm-07-congruence': lazy(() =>
    import('./stages/Stage07Router').then((m) => ({ default: m.Stage07Router }))
  ),
  'mm-08-similarity': lazy(() =>
    import('./stages/Stage08Router').then((m) => ({ default: m.Stage08Router }))
  ),
  'mm-09-pythagorean': lazy(() =>
    import('./stages/Stage09Router').then((m) => ({ default: m.Stage09Router }))
  ),
  'mm-10-quadrilaterals': lazy(() =>
    import('./stages/Stage10Router').then((m) => ({ default: m.Stage10Router }))
  ),
  'mm-11-proofs': lazy(() =>
    import('./stages/Stage11Router').then((m) => ({ default: m.Stage11Router }))
  ),
  'mm-12-summit-boss': lazy(() =>
    import('./stages/Stage12Router').then((m) => ({ default: m.Stage12Router }))
  ),
  'si-01-syllables': lazy(() =>
    import('./worlds/SoundIslandRouter').then((m) => ({ default: m.SoundIslandRouter }))
  ),
  'si-02-phoneme-patterns': lazy(() =>
    import('./worlds/SoundIslandRouter').then((m) => ({ default: m.SoundIslandRouter }))
  ),
  'si-03-rhymes-blends': lazy(() =>
    import('./worlds/SoundIslandRouter').then((m) => ({ default: m.SoundIslandRouter }))
  ),
  'si-04-phoneme-manipulation': lazy(() =>
    import('./worlds/SoundIslandRouter').then((m) => ({ default: m.SoundIslandRouter }))
  ),
  'si-05-acoustic-summit': lazy(() =>
    import('./worlds/SoundIslandRouter').then((m) => ({ default: m.SoundIslandRouter }))
  ),
  'wf-01-geometry-roots': lazy(() =>
    import('./worlds/WordForestRouter').then((m) => ({ default: m.WordForestRouter }))
  ),
  'wf-02-fluency-trails': lazy(() =>
    import('./worlds/WordForestRouter').then((m) => ({ default: m.WordForestRouter }))
  ),
  'wf-03-spelling-patterns': lazy(() =>
    import('./worlds/WordForestRouter').then((m) => ({ default: m.WordForestRouter }))
  ),
  'wf-04-homophones-context': lazy(() =>
    import('./worlds/WordForestRouter').then((m) => ({ default: m.WordForestRouter }))
  ),
  'wf-05-lexicon-guardian': lazy(() =>
    import('./worlds/WordForestRouter').then((m) => ({ default: m.WordForestRouter }))
  ),
  'mv-01-spatial-grid': lazy(() =>
    import('./worlds/MemoryValleyRouter').then((m) => ({ default: m.MemoryValleyRouter }))
  ),
  'mv-02-rule-sequence': lazy(() =>
    import('./worlds/MemoryValleyRouter').then((m) => ({ default: m.MemoryValleyRouter }))
  ),
  'mv-03-pattern-matching': lazy(() =>
    import('./worlds/MemoryValleyRouter').then((m) => ({ default: m.MemoryValleyRouter }))
  ),
  'mv-04-chunking-recall': lazy(() =>
    import('./worlds/MemoryValleyRouter').then((m) => ({ default: m.MemoryValleyRouter }))
  ),
  'mv-05-memory-citadel': lazy(() =>
    import('./worlds/MemoryValleyRouter').then((m) => ({ default: m.MemoryValleyRouter }))
  ),
  'sk-01-word-problem-map': lazy(() =>
    import('./worlds/StoryKingdomRouter').then((m) => ({ default: m.StoryKingdomRouter }))
  ),
  'sk-02-main-idea-details': lazy(() =>
    import('./worlds/StoryKingdomRouter').then((m) => ({ default: m.StoryKingdomRouter }))
  ),
  'sk-03-inference-character': lazy(() =>
    import('./worlds/StoryKingdomRouter').then((m) => ({ default: m.StoryKingdomRouter }))
  ),
  'sk-04-cause-fact-summary': lazy(() =>
    import('./worlds/StoryKingdomRouter').then((m) => ({ default: m.StoryKingdomRouter }))
  ),
  'sk-05-chronicle-crown': lazy(() =>
    import('./worlds/StoryKingdomRouter').then((m) => ({ default: m.StoryKingdomRouter }))
  ),
  'fc-01-impulse-gate': lazy(() =>
    import('./worlds/FocusCityRouter').then((m) => ({ default: m.FocusCityRouter }))
  ),
  'fc-02-task-planning': lazy(() =>
    import('./worlds/FocusCityRouter').then((m) => ({ default: m.FocusCityRouter }))
  ),
  'fc-03-instruction-filtering': lazy(() =>
    import('./worlds/FocusCityRouter').then((m) => ({ default: m.FocusCityRouter }))
  ),
  'fc-04-goal-organization': lazy(() =>
    import('./worlds/FocusCityRouter').then((m) => ({ default: m.FocusCityRouter }))
  ),
  'fc-05-observatory-capstone': lazy(() =>
    import('./worlds/FocusCityRouter').then((m) => ({ default: m.FocusCityRouter }))
  ),
};

export const StageActivityRouter: React.FC<StageRouterProps> = (props) => {
  const StageComponent = STAGE_COMPONENT_MAP[props.levelId];
  return (
    <Suspense
      fallback={
        <Card padding="lg" className="text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            Preparing interactive learning workspace...
          </p>
        </Card>
      }
    >
      <StageComponent {...props} />
    </Suspense>
  );
};
