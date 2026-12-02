import { LearningStageType, WorldId } from './world';

export type AppRoute =
  | 'home'
  | 'onboarding'
  | 'worlds'
  | 'world-detail'
  | 'level-detail'
  | 'adventure'
  | 'quests'
  | 'learning-path'
  | 'revision-camp'
  | 'profile'
  | 'shop'
  | 'achievements'
  | 'settings'
  | 'educator';

export interface NavigationState {
  route: AppRoute;
  selectedWorldId?: WorldId;
  selectedLevelId?: string;
  selectedStageType?: LearningStageType;
  selectedConceptId?: string;
  selectedRevisionMode?: 'recommended' | 'concept' | 'mixed' | 'misconception' | 'challenging';
}

export interface NavItem {
  route: AppRoute;
  label: string;
}
