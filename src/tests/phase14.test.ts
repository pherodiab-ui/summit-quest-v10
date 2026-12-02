import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { isStageRendererRegistered, REGISTERED_STAGE_LEVEL_IDS } from '../components/activities/stageRegistry';
import { getConceptsByLevelId } from '../constants/conceptRegistry';
import { getStagesForLevel } from '../constants/levelStages';
import { WORLDS } from '../constants/worlds';
import {
  PWA_ICON_PATHS,
  SUMMITQUEST_PWA_MANIFEST,
  WORKBOX_PRECACHE_GLOB,
} from '../pwa/pwaConfig';
import { classifyStorageError } from '../storage/db';
import { parseRouteFromLocation, serializeNavToHash } from '../utils/routing';

describe('Phase 14A — Hash Routing & Curriculum Integrity', () => {
  it('round-trips valid simple, world-detail, level-detail, and revision-camp routes', () => {
    const simpleRoutes = [
      'home',
      'worlds',
      'learning-path',
      'quests',
      'profile',
      'shop',
      'achievements',
      'settings',
      'educator',
      'onboarding',
    ] as const;

    for (const route of simpleRoutes) {
      const hash = serializeNavToHash({ route });
      const parsed = parseRouteFromLocation({ hash });
      assert.equal(parsed.isInvalidRoute, false, `Expected valid simple route for ${route}`);
      assert.equal(parsed.nav.route, route);
    }

    const levelHash = serializeNavToHash({
      route: 'level-detail',
      selectedWorldId: 'sound-island',
      selectedLevelId: 'si-02-phoneme-patterns',
      selectedStageType: 'practice',
    });
    assert.equal(levelHash, '#/worlds/sound-island/si-02-phoneme-patterns/practice');
    const parsedLevel = parseRouteFromLocation({ hash: levelHash });
    assert.equal(parsedLevel.isInvalidRoute, false);
    assert.equal(parsedLevel.nav.route, 'level-detail');
    assert.equal(parsedLevel.nav.selectedWorldId, 'sound-island');
    assert.equal(parsedLevel.nav.selectedLevelId, 'si-02-phoneme-patterns');
    assert.equal(parsedLevel.nav.selectedStageType, 'practice');

    const revHash = serializeNavToHash({
      route: 'revision-camp',
      selectedRevisionMode: 'concept',
      selectedConceptId: 'pythagorean-theorem',
    });
    const parsedRev = parseRouteFromLocation({ hash: revHash });
    assert.equal(parsedRev.isInvalidRoute, false);
    assert.equal(parsedRev.nav.route, 'revision-camp');
    assert.equal(parsedRev.nav.selectedRevisionMode, 'concept');
    assert.equal(parsedRev.nav.selectedConceptId, 'pythagorean-theorem');
  });

  it('flags invalid routes, unknown worlds, unknown stages, and bad stage types safely', () => {
    assert.equal(parseRouteFromLocation({ hash: '#/nonexistent-route' }).isInvalidRoute, true);
    assert.equal(parseRouteFromLocation({ hash: '#/worlds/atlantis' }).isInvalidRoute, true);
    assert.equal(
      parseRouteFromLocation({ hash: '#/worlds/math-mountain/mm-99-unknown' }).isInvalidRoute,
      true
    );
    assert.equal(
      parseRouteFromLocation({ hash: '#/worlds/math-mountain/mm-01-angles/invalid-stage' })
        .isInvalidRoute,
      true
    );
  });

  it('confirms all 6 educational worlds and all 37 stages are fully implemented and registered', () => {
    assert.equal(WORLDS.length, 6);
    const totalNodes = WORLDS.reduce((sum, w) => sum + w.nodes.length, 0);
    assert.equal(totalNodes, 37);
    assert.equal(REGISTERED_STAGE_LEVEL_IDS.length, 37);

    for (const world of WORLDS) {
      assert.match(world.artworkPath, /\.webp$/i, `${world.id} should use optimized .webp artwork`);
      for (const node of world.nodes) {
        assert.equal(isStageRendererRegistered(node.id), true, `Missing renderer for ${node.id}`);
        const slots = getStagesForLevel(node);
        assert.ok(slots.every((s) => s.isImplemented), `Unimplemented slot in ${node.id}`);
        const concepts = getConceptsByLevelId(node.id);
        assert.ok(concepts.length > 0, `Expected registered concepts for ${node.id}`);
        assert.ok(concepts.every((c) => c.worldId === world.id));
      }
    }
  });
});

describe('Phase 14B — Storage Error Classification', () => {
  it('classifies quota, blocked/private, and unknown errors without destructive wording', () => {
    const quota = classifyStorageError(new DOMException('Storage full', 'QuotaExceededError'));
    assert.equal(quota.code, 'quota');
    assert.match(quota.message, /backup/i);

    const firefoxQuota = classifyStorageError({ name: 'NS_ERROR_DOM_QUOTA_REACHED' });
    assert.equal(firefoxQuota.code, 'quota');

    const blocked = classifyStorageError(new DOMException('Access denied', 'SecurityError'));
    assert.equal(blocked.code, 'blocked');
    assert.match(blocked.message, /restricted|private/i);

    const unavailable = classifyStorageError(new Error('Unexpected I/O error'));
    assert.equal(unavailable.code, 'unavailable');
    assert.match(unavailable.message, /IndexedDB/i);
  });
});

describe('Phase 14D & 14E — PWA Config, Assets & Production Hygiene', () => {
  it('defines valid standalone PWA manifest metadata with separate any and maskable icons', () => {
    assert.equal(SUMMITQUEST_PWA_MANIFEST.name, 'SummitQuest');
    assert.equal(SUMMITQUEST_PWA_MANIFEST.display, 'standalone');
    assert.equal(SUMMITQUEST_PWA_MANIFEST.icons.length, 3);

    const purposes = SUMMITQUEST_PWA_MANIFEST.icons.map((i) => `${i.sizes}:${i.purpose}`);
    assert.ok(purposes.includes('192x192:any'));
    assert.ok(purposes.includes('512x512:any'));
    assert.ok(purposes.includes('512x512:maskable'));
    assert.ok(WORKBOX_PRECACHE_GLOB.includes('woff2'));
    assert.ok(WORKBOX_PRECACHE_GLOB.includes('webp'));
  });

  it('ensures pwa-public icons, clean metadata.json, and updated package.json exist on disk', () => {
    const root = process.cwd();
    const iconFiles = [
      PWA_ICON_PATHS.svg,
      PWA_ICON_PATHS.icon192,
      PWA_ICON_PATHS.icon512,
      PWA_ICON_PATHS.maskable512,
      PWA_ICON_PATHS.appleTouchIcon,
    ];
    for (const rel of iconFiles) {
      const fullPath = path.join(root, 'pwa-public', rel.replace(/^\//, ''));
      assert.equal(fs.existsSync(fullPath), true, `Missing PWA icon ${fullPath}`);
      assert.ok(fs.statSync(fullPath).size > 200, `PWA icon ${fullPath} looks empty`);
    }

    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    assert.equal(pkg.name, 'summitquest');
    assert.match(pkg.version, /^0\.(1[4-9]|[2-9]\d)\.\d+$/);

    const metadata = JSON.parse(fs.readFileSync(path.join(root, 'metadata.json'), 'utf8'));
    assert.equal(metadata.name, 'SummitQuest');
    assert.deepEqual(metadata.majorCapabilities, []);

    const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    assert.equal(/fonts\.googleapis\.com/i.test(indexHtml), false);
    assert.equal(/fonts\.gstatic\.com/i.test(indexHtml), false);
  });
});
