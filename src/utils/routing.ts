import { getWorldById, WORLDS } from '../constants/worlds';
import {
  AppRoute,
  LearningStageType,
  NavigationState,
  RevisionSessionMode,
  WorldId,
} from '../types';

const VALID_WORLD_IDS = new Set<string>(WORLDS.map((w) => w.id));

const VALID_STAGE_TYPES = new Set<LearningStageType>([
  'discover',
  'explore',
  'practice',
  'challenge',
  'boss-battle',
]);

const VALID_REVISION_MODES = new Set<RevisionSessionMode>([
  'recommended',
  'concept',
  'mixed',
  'misconception',
  'challenging',
]);

const SIMPLE_ROUTES: readonly AppRoute[] = [
  'home',
  'onboarding',
  'worlds',
  'adventure',
  'learning-path',
  'revision-camp',
  'quests',
  'profile',
  'shop',
  'achievements',
  'settings',
  'educator',
];

const SIMPLE_ROUTE_SET = new Set<string>(SIMPLE_ROUTES);

export interface ParsedRouteResult {
  nav: NavigationState;
  isInvalidRoute: boolean;
  rawRoute: string;
}

export const DEFAULT_NAV_STATE: NavigationState = {
  route: 'home',
  selectedWorldId: 'math-mountain',
  selectedLevelId: 'mm-01-angles',
  selectedStageType: 'discover',
};

function sanitizeWorldId(raw?: string | null): WorldId | null {
  if (!raw || !VALID_WORLD_IDS.has(raw)) return null;
  return raw as WorldId;
}

function sanitizeStageType(raw?: string | null): LearningStageType | undefined {
  if (!raw || !VALID_STAGE_TYPES.has(raw as LearningStageType)) return undefined;
  return raw as LearningStageType;
}

export function serializeNavToHash(nav: NavigationState): string {
  switch (nav.route) {
    case 'home':
      return '#/home';
    case 'worlds':
      return '#/worlds';
    case 'world-detail': {
      const worldId = nav.selectedWorldId ?? 'math-mountain';
      return nav.selectedLevelId
        ? `#/worlds/${encodeURIComponent(worldId)}/${encodeURIComponent(nav.selectedLevelId)}`
        : `#/worlds/${encodeURIComponent(worldId)}`;
    }
    case 'level-detail': {
      const world = getWorldById(nav.selectedWorldId ?? 'math-mountain');
      const levelId = nav.selectedLevelId ?? world.nodes[0]?.id ?? 'mm-01-angles';
      const stageType = nav.selectedStageType ?? 'discover';
      return `#/worlds/${encodeURIComponent(world.id)}/${encodeURIComponent(levelId)}/${encodeURIComponent(stageType)}`;
    }
    case 'revision-camp': {
      const params = new URLSearchParams();
      if (nav.selectedRevisionMode) params.set('mode', nav.selectedRevisionMode);
      if (nav.selectedConceptId) params.set('concept', nav.selectedConceptId);
      const query = params.toString();
      return query ? `#/revision-camp?${query}` : '#/revision-camp';
    }
    default:
      return `#/${nav.route}`;
  }
}

export function parseRouteFromLocation(locationLike?: {
  hash?: string;
  pathname?: string;
}): ParsedRouteResult {
  const rawHash = (locationLike?.hash ?? '').trim();
  const rawPathname = (locationLike?.pathname ?? '').trim();

  let routePath = '';
  let queryString = '';

  if (rawHash && rawHash !== '#') {
    const stripped = rawHash.replace(/^#\/?/, '');
    const qIdx = stripped.indexOf('?');
    if (qIdx >= 0) {
      routePath = stripped.slice(0, qIdx);
      queryString = stripped.slice(qIdx + 1);
    } else {
      routePath = stripped;
    }
  } else if (rawPathname && rawPathname !== '/' && rawPathname !== '/index.html') {
    routePath = rawPathname.replace(/^\/+|\/+$/g, '');
  }

  if (!routePath) {
    return {
      nav: { ...DEFAULT_NAV_STATE },
      isInvalidRoute: false,
      rawRoute: '',
    };
  }

  const segments = routePath
    .split('/')
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .filter(Boolean);

  if (segments.length === 0) {
    return {
      nav: { ...DEFAULT_NAV_STATE },
      isInvalidRoute: false,
      rawRoute: routePath,
    };
  }

  const [first, second, third, fourth] = segments;

  if (first === 'worlds' || first === 'world') {
    if (segments.length === 1 && first === 'worlds') {
      return {
        nav: {
          ...DEFAULT_NAV_STATE,
          route: 'worlds',
        },
        isInvalidRoute: false,
        rawRoute: routePath,
      };
    }

    const worldId = sanitizeWorldId(second);
    if (!worldId) {
      return {
        nav: { ...DEFAULT_NAV_STATE },
        isInvalidRoute: true,
        rawRoute: routePath,
      };
    }

    const world = getWorldById(worldId);
    if (segments.length === 2) {
      return {
        nav: {
          route: 'world-detail',
          selectedWorldId: world.id,
          selectedLevelId: world.nodes[0]?.id,
          selectedStageType: 'discover',
        },
        isInvalidRoute: false,
        rawRoute: routePath,
      };
    }

    const matchingNode = world.nodes.find((n) => n.id === third);
    if (!matchingNode) {
      return {
        nav: { ...DEFAULT_NAV_STATE, selectedWorldId: world.id },
        isInvalidRoute: true,
        rawRoute: routePath,
      };
    }

    if (segments.length === 3) {
      return {
        nav: {
          route: 'world-detail',
          selectedWorldId: world.id,
          selectedLevelId: matchingNode.id,
          selectedStageType: 'discover',
        },
        isInvalidRoute: false,
        rawRoute: routePath,
      };
    }

    if (segments.length === 4) {
      const stageType = sanitizeStageType(fourth);
      if (!stageType) {
        return {
          nav: {
            ...DEFAULT_NAV_STATE,
            selectedWorldId: world.id,
            selectedLevelId: matchingNode.id,
          },
          isInvalidRoute: true,
          rawRoute: routePath,
        };
      }
      return {
        nav: {
          route: 'level-detail',
          selectedWorldId: world.id,
          selectedLevelId: matchingNode.id,
          selectedStageType: stageType,
        },
        isInvalidRoute: false,
        rawRoute: routePath,
      };
    }

    return {
      nav: { ...DEFAULT_NAV_STATE },
      isInvalidRoute: true,
      rawRoute: routePath,
    };
  }

  if (segments.length === 1 && SIMPLE_ROUTE_SET.has(first)) {
    const route = first as AppRoute;
    const params = new URLSearchParams(queryString);
    const rawMode = params.get('mode') as RevisionSessionMode | null;
    const rawConcept = params.get('concept') ?? undefined;
    return {
      nav: {
        ...DEFAULT_NAV_STATE,
        route,
        selectedRevisionMode:
          route === 'revision-camp' && rawMode && VALID_REVISION_MODES.has(rawMode)
            ? rawMode
            : undefined,
        selectedConceptId: route === 'revision-camp' && rawConcept ? rawConcept : undefined,
      },
      isInvalidRoute: false,
      rawRoute: routePath,
    };
  }

  return {
    nav: { ...DEFAULT_NAV_STATE },
    isInvalidRoute: true,
    rawRoute: routePath,
  };
}
