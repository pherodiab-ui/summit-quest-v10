import React from 'react';
import { TrailPoint } from '../../algorithms/worldMapHelpers';
import { WorldId } from '../../types';

export interface WorldSceneryProps {
  idPrefix: 'd' | 'm';
  worldId: WorldId;
  accentColor: string;
  isFullAdventure: boolean;
  points: TrailPoint[];
}

export const WorldMapDefs: React.FC<{
  idPrefix: 'd' | 'm';
  worldId: WorldId;
  accentColor: string;
}> = ({ idPrefix, worldId, accentColor }) => {
  const skyId = `${idPrefix}-${worldId}-sky`;
  const mistId = `${idPrefix}-${worldId}-mist`;
  const waterId = `${idPrefix}-${worldId}-water`;

  return (
    <defs>
      <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accentColor} stopOpacity="0.13" />
        <stop offset="65%" stopColor={accentColor} stopOpacity="0.04" />
        <stop offset="100%" stopColor="var(--bg-subtle)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={mistId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={accentColor} stopOpacity="0.18" />
        <stop offset="100%" stopColor={accentColor} stopOpacity="0.03" />
      </linearGradient>
      <linearGradient id={waterId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={accentColor} stopOpacity="0.16" />
        <stop offset="100%" stopColor={accentColor} stopOpacity="0.06" />
      </linearGradient>
    </defs>
  );
};

export const WorldDesktopScenery: React.FC<WorldSceneryProps> = ({
  idPrefix,
  worldId,
  accentColor,
  isFullAdventure,
}) => {
  const skyFill = `url(#${idPrefix}-${worldId}-sky)`;
  const mistFill = `url(#${idPrefix}-${worldId}-mist)`;
  const waterFill = `url(#${idPrefix}-${worldId}-water)`;

  if (worldId === 'math-mountain') {
    return (
      <g aria-hidden="true">
        {/* Alpine sky wash */}
        <rect x="0" y="0" width="900" height="560" fill={skyFill} />

        {/* Distant twin mountain backdrop */}
        <path
          d="M0 560 L0 355 L145 205 L270 305 L455 110 L655 245 L790 155 L900 285 L900 560 Z"
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.08 : 0.05}
        />

        {/* Main central Math Mountain massif framing stages 01–12 */}
        <path
          d="M25 560 L155 260 L265 295 L455 36 L665 160 L785 275 L880 560 Z"
          fill="var(--bg-surface)"
          fillOpacity={isFullAdventure ? 0.86 : 0.7}
          stroke="var(--border-subtle)"
          strokeWidth="2"
        />

        {/* Summit Snow Cap & Triangular Peak Crest behind Stage 12 (455, 64) */}
        <path
          d="M455 36 L396 112 L426 102 L455 120 L484 102 L514 112 Z"
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.2 : 0.12}
        />

        {/* Alpine topographic strata & foothills (Calm shows subtle clean ridges, Full adds stone texture) */}
        <g
          fill="none"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.22 : 0.12}
          strokeWidth="1.4"
        >
          <path d="M72 478 Q455 430 838 478" />
          <path d="M128 365 Q455 322 795 365" />
          <path d="M210 232 Q455 192 702 232" />
        </g>

        {/* Congruence Bridge Truss between Stages 06 (590,312), 07 (385,292), and 08 (185,265) */}
        <g
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.42 : 0.26}
          fill="none"
          strokeLinecap="round"
        >
          <path d="M240 282 Q385 314 535 304" strokeWidth="3" />
          <path d="M240 268 Q385 294 535 288" strokeWidth="1.4" />
          {isFullAdventure ? (
            <g strokeWidth="1.2">
              <line x1="275" y1="274" x2="275" y2="290" />
              <line x1="330" y1="282" x2="330" y2="300" />
              <line x1="385" y1="288" x2="385" y2="307" />
              <line x1="440" y1="288" x2="440" y2="306" />
              <line x1="495" y1="288" x2="495" y2="304" />
            </g>
          ) : null}
        </g>

        {/* Thematic Geometry Landmarks */}
        {/* Angle Protractor Monument near Stage 01 (105,495) */}
        <g
          transform="translate(56, 435)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.38 : 0.2}
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.09 : 0.04}
        >
          <path d="M-24 14 A 24 24 0 0 1 24 14 Z" strokeWidth="1.4" />
          <line x1="0" y1="14" x2="15" y2="-4" strokeWidth="1.4" />
          <path d="M8 14 A 8 8 0 0 0 5 8" fill="none" strokeWidth="1.2" />
        </g>

        {/* Pythagorean Right-Triangle Spire Monument near Stage 09 (245,185) */}
        <g
          transform="translate(135, 168)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.36 : 0.2}
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.1 : 0.05}
        >
          <polygon points="0,34 36,34 0,-8" strokeWidth="1.5" />
          <rect x="0" y="26" width="8" height="8" fill="none" strokeWidth="1.2" />
        </g>

        {/* Stone Ruins & Columned Hall near Stage 11 (650,130) */}
        <g
          transform="translate(748, 128)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.36 : 0.18}
          fill="var(--bg-surface)"
          fillOpacity="0.85"
        >
          <rect x="-26" y="18" width="52" height="7" rx="1.5" strokeWidth="1.3" />
          <rect x="-20" y="-6" width="8" height="24" rx="1" strokeWidth="1.3" />
          <rect x="-4" y="-6" width="8" height="24" rx="1" strokeWidth="1.3" />
          <rect x="12" y="-6" width="8" height="24" rx="1" strokeWidth="1.3" />
          <polygon points="-29,-6 0,-22 29,-6" strokeWidth="1.4" />
        </g>

        {/* Rich Full Adventure Details: Foothill Alpine Pines, Compass Peak Banner & Clouds */}
        {isFullAdventure ? (
          <g>
            {/* Soft high-altitude clouds */}
            <g fill="var(--bg-surface)" fillOpacity="0.68">
              <path d="M62 96 Q82 78 106 88 Q124 72 146 88 Q166 86 168 102 L58 102 Z" />
              <path d="M742 74 Q764 58 788 68 Q806 54 826 68 Q842 68 844 82 L736 82 Z" />
            </g>

            {/* Alpine conifers along lower slopes */}
            <g fill={accentColor} fillOpacity="0.16">
              <polygon points="48,546 62,504 76,546" />
              <polygon points="342,526 356,482 370,526" />
              <polygon points="535,516 548,476 561,516" />
              <polygon points="796,496 812,448 828,496" />
              <polygon points="826,512 840,468 854,512" />
            </g>

            {/* Golden-ratio / Triangle monolith stones at Stage 03 & Stage 10 */}
            <g
              transform="translate(534, 434)"
              fill={accentColor}
              fillOpacity="0.12"
              stroke={accentColor}
              strokeOpacity="0.32"
              strokeWidth="1.2"
            >
              <polygon points="0,-16 14,12 -14,12" />
              <circle cx="0" cy="2" r="5" fill="none" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  if (worldId === 'sound-island') {
    return (
      <g aria-hidden="true">
        {/* Sea & sky gradient */}
        <rect x="0" y="0" width="900" height="420" fill={skyFill} />
        <path d="M0 198 Q225 182 450 198 T900 192 L900 420 L0 420 Z" fill={waterFill} />

        {/* Sandy island chain & coastal cove landmass under stages */}
        <path
          d="M28 386 Q115 268 235 288 Q305 162 425 224 Q505 258 590 158 Q685 88 860 94 L874 370 Q710 385 520 364 Q260 398 28 386 Z"
          fill="var(--bg-surface)"
          fillOpacity={isFullAdventure ? 0.88 : 0.74}
          stroke={accentColor}
          strokeOpacity="0.22"
          strokeWidth="1.8"
        />

        {/* Warm beach sand arc along front cove */}
        <path
          d="M42 365 Q165 322 295 352 Q455 376 620 330 Q745 304 855 338 L855 376 Q510 402 42 384 Z"
          fill="var(--accent-gold)"
          fillOpacity={isFullAdventure ? 0.14 : 0.08}
        />

        {/* Harbor Wooden Dock at Stage 01 (120, 315) */}
        <g
          transform="translate(52, 344)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.45 : 0.28}
          fill="var(--bg-surface)"
        >
          <rect x="0" y="0" width="52" height="10" rx="2" strokeWidth="1.4" />
          <line x1="12" y1="10" x2="12" y2="22" strokeWidth="2" />
          <line x1="28" y1="10" x2="28" y2="22" strokeWidth="2" />
          <line x1="44" y1="10" x2="44" y2="22" strokeWidth="2" />
        </g>

        {/* Echo Reef Sound Cave Arch near Stage 02 (280, 215) */}
        <g
          transform="translate(212, 198)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.42 : 0.24}
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.11 : 0.06}
        >
          <path d="M-28 24 C-28 -16, 28 -16, 28 24 Z" strokeWidth="1.6" />
          <path d="M-15 24 C-15 0, 15 0, 15 24 Z" fill="var(--bg-canvas)" fillOpacity="0.7" />
          <path d="M-6 8 A 9 9 0 0 1 6 8" fill="none" strokeWidth="1.3" />
        </g>

        {/* Acoustic Beacon Lighthouse beside Stage 05 (780, 115) radiating sound waves */}
        <g transform="translate(842, 108)">
          <circle
            cx="0"
            cy="-28"
            r="34"
            fill="none"
            stroke={accentColor}
            strokeOpacity={isFullAdventure ? 0.28 : 0.16}
            strokeDasharray="5 5"
          />
          <circle
            cx="0"
            cy="-28"
            r="54"
            fill="none"
            stroke={accentColor}
            strokeOpacity={isFullAdventure ? 0.18 : 0.1}
            strokeDasharray="4 6"
          />
          <polygon
            points="-12,24 -7,-22 7,-22 12,24"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          <rect
            x="-9"
            y="-34"
            width="18"
            height="12"
            rx="2"
            fill={accentColor}
            fillOpacity="0.25"
            stroke={accentColor}
            strokeOpacity="0.5"
            strokeWidth="1.3"
          />
          <polygon points="-11,-34 0,-46 11,-34" fill={accentColor} fillOpacity="0.4" />
        </g>

        {/* Ocean Wave Crests & Musical Totems / Shells in Full Adventure */}
        {isFullAdventure ? (
          <g>
            {/* Ocean wave ribbons */}
            <g fill="none" stroke={accentColor} strokeWidth="1.5" strokeOpacity="0.3">
              <path d="M36 392 Q86 376 136 392 T236 392 T336 392" />
              <path d="M520 388 Q570 372 620 388 T720 388 T820 388" />
              <path d="M68 232 Q104 220 140 232 T212 232" />
            </g>

            {/* Spiral Shell & Sound Note Motif on Cove Beach */}
            <g
              transform="translate(362, 342)"
              stroke={accentColor}
              strokeOpacity="0.38"
              fill={accentColor}
              fillOpacity="0.1"
              strokeWidth="1.3"
            >
              <circle cx="0" cy="0" r="11" />
              <path d="M0 -11 L-9 9 M0 -11 L0 11 M0 -11 L9 9" fill="none" />
            </g>

            {/* Carved Musical Rhythm Totem & Beat Pillars near Stage 04 (625, 185) */}
            <g
              transform="translate(696, 198)"
              stroke={accentColor}
              strokeOpacity="0.4"
              fill="var(--bg-surface)"
              fillOpacity="0.9"
            >
              <rect x="-10" y="-22" width="20" height="44" rx="4" strokeWidth="1.5" />
              <line x1="-5" y1="-10" x2="5" y2="-10" strokeWidth="2" />
              <line x1="-5" y1="0" x2="5" y2="0" strokeWidth="2" />
              <circle cx="0" cy="11" r="4" fill={accentColor} fillOpacity="0.35" />
            </g>

            {/* Coastal Palm Silhouette */}
            <g
              transform="translate(526, 265)"
              stroke={accentColor}
              strokeOpacity="0.34"
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
            >
              <path d="M0 32 Q6 10 2 -12" strokeWidth="2.4" />
              <path d="M2 -12 Q-16 -22 -24 -10" />
              <path d="M2 -12 Q20 -22 26 -8" />
              <path d="M2 -12 Q-12 -30 4 -28" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  if (worldId === 'word-forest') {
    return (
      <g aria-hidden="true">
        {/* Canopy atmosphere & woodland meadow */}
        <rect x="0" y="0" width="900" height="420" fill={skyFill} />
        <path
          d="M0 330 Q210 272 440 310 T900 268 L900 420 L0 420 Z"
          fill={mistFill}
        />

        {/* Forest stream flowing beneath the Spelling Bridge */}
        <path
          d="M420 75 Q468 180 436 270 T482 420 L530 420 Q482 280 508 180 Q495 110 462 75 Z"
          fill={waterFill}
        />

        {/* Spelling Bridge spanning the forest stream at Stage 03 (455, 175) */}
        <g
          transform="translate(455, 194)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.44 : 0.25}
          fill="var(--bg-surface)"
          fillOpacity="0.88"
        >
          <path d="M-56 12 Q0 -10 56 12 L56 22 Q0 2 -56 22 Z" strokeWidth="1.5" />
          <path d="M-52 6 Q0 -15 52 6" fill="none" strokeWidth="1.4" />
        </g>

        {/* Woodland Book Hut at Stage 01–02 Clearing */}
        <g
          transform="translate(185, 294)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.42 : 0.24}
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        >
          <rect x="-20" y="-2" width="40" height="24" rx="2" strokeWidth="1.5" />
          <polygon points="-26,-2 0,-24 26,-2" fill={accentColor} fillOpacity="0.16" strokeWidth="1.5" />
          {/* Open book gable motif */}
          <path d="M-10 10 Q-5 6 0 10 Q5 6 10 10" fill="none" strokeWidth="1.5" />
        </g>

        {/* Great Elder Lexicon Tree Canopy behind Stage 05 (785, 115) */}
        <g
          transform="translate(785, 108)"
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.16 : 0.1}
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.34 : 0.18}
        >
          <circle cx="-38" cy="10" r="34" strokeWidth="1.3" />
          <circle cx="38" cy="10" r="34" strokeWidth="1.3" />
          <circle cx="0" cy="-16" r="46" strokeWidth="1.4" />
          <rect x="-10" y="20" width="20" height="58" rx="4" fill="var(--bg-surface)" fillOpacity="0.7" />
        </g>

        {/* Iconic Redwood & Oak Silhouettes */}
        <g fill={accentColor} fillOpacity={isFullAdventure ? 0.17 : 0.1}>
          <polygon points="55,285 82,192 109,285" />
          <polygon points="334,205 362,115 390,205" />
          <polygon points="562,210 588,125 614,210" />
          <polygon points="698,275 726,184 754,275" />
        </g>

        {/* Rich Full Adventure Details: Carved Letter Runes, Trail Signposts & Warm Lantern Glows */}
        {isFullAdventure ? (
          <g>
            {/* Letter-carved trunk & signpost near Trail */}
            <g
              transform="translate(285, 198)"
              stroke={accentColor}
              strokeOpacity="0.45"
              fill="var(--bg-surface)"
            >
              <line x1="0" y1="-16" x2="0" y2="20" strokeWidth="2.4" />
              <polygon points="-24,-14 14,-14 22,-7 14,0 -24,0" strokeWidth="1.3" />
              <text
                x="-6"
                y="-4"
                textAnchor="middle"
                fill={accentColor}
                fontSize="8"
                fontWeight="700"
                stroke="none"
              >
                ROOT
              </text>
            </g>

            {/* Carved tree glyph tokens */}
            <g
              fill={accentColor}
              fillOpacity="0.4"
              fontSize="11"
              fontWeight="700"
            >
              <text x="77" y="272">Α</text>
              <text x="583" y="192">Ω</text>
            </g>

            {/* Soft warm lantern pools beside word trails */}
            <g fill="var(--accent-gold)" fillOpacity="0.28">
              <circle cx="204" cy="278" r="7" />
              <circle cx="372" cy="212" r="7" />
              <circle cx="546" cy="202" r="7" />
              <circle cx="712" cy="176" r="8" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  if (worldId === 'memory-valley') {
    return (
      <g aria-hidden="true">
        {/* Crystal valley twilight wash */}
        <rect x="0" y="0" width="900" height="420" fill={skyFill} />

        {/* Distant layered valley hills */}
        <path
          d="M0 290 Q210 198 445 278 T900 228 L900 420 L0 420 Z"
          fill={mistFill}
        />

        {/* Mirrored Crystal Pond in center valley beneath Stages 02–03 */}
        <ellipse
          cx="448"
          cy="322"
          rx="236"
          ry="52"
          fill={waterFill}
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.34 : 0.18}
          strokeWidth="1.5"
        />

        {/* Sequence Stone Gates near Stage 03 (450, 245) */}
        <g
          transform="translate(450, 148)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.38 : 0.22}
          fill="none"
        >
          <path d="M-36 16 L-36 -10 A 14 14 0 0 1 -8 -10 L-8 16" strokeWidth="1.8" />
          <path d="M-12 16 L-12 -18 A 14 14 0 0 1 16 -18 L16 16" strokeWidth="2" />
          <path d="M12 16 L12 -8 A 12 12 0 0 1 36 -8 L36 16" strokeWidth="1.6" />
        </g>

        {/* Faceted Crystal Formations flanking Valley & Citadel */}
        <g
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.15 : 0.09}
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.38 : 0.2}
          strokeWidth="1.4"
        >
          {/* Left crystal cluster */}
          <polygon points="56,245 74,174 92,245" />
          <polygon points="84,252 98,200 112,252" />
          {/* Right Citadel crystal crown behind Stage 05 (785, 118) */}
          <polygon points="738,160 762,74 786,160" />
          <polygon points="776,162 802,54 828,162" />
          <polygon points="814,166 836,92 858,166" />
        </g>

        {/* Rich Full Adventure Details: Mirrored Water Reflections, Repeating Geometric Pattern Stones & Runes */}
        {isFullAdventure ? (
          <g>
            {/* Mirrored crystal reflection lines inside pond */}
            <g stroke={accentColor} strokeOpacity="0.28" strokeWidth="1.2" fill="none">
              <line x1="315" y1="312" x2="392" y2="312" />
              <line x1="418" y1="326" x2="528" y2="326" />
              <line x1="358" y1="340" x2="478" y2="340" />
              <polygon points="535,316 550,338 565,316" fill={accentColor} fillOpacity="0.09" />
            </g>

            {/* Repeating pattern motif tiles */}
            <g
              stroke={accentColor}
              strokeOpacity="0.34"
              fill="var(--bg-surface)"
              fillOpacity="0.72"
              strokeWidth="1.2"
            >
              <polygon points="182,190 198,166 214,190 198,214" />
              <polygon points="540,148 556,124 572,148 556,172" />
              <rect x="676" y="218" width="22" height="22" rx="4" transform="rotate(45 687 229)" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  if (worldId === 'story-kingdom') {
    return (
      <g aria-hidden="true">
        {/* Warm golden archive sky wash */}
        <rect x="0" y="0" width="900" height="420" fill={skyFill} />

        {/* Rolling storybook hills */}
        <path
          d="M0 338 Q210 264 455 304 T900 248 L900 420 L0 420 Z"
          fill={mistFill}
        />

        {/* Village cottages near Stage 01 (115, 315) */}
        <g
          transform="translate(52, 266)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.4 : 0.22}
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        >
          <rect x="-14" y="0" width="28" height="20" rx="2" strokeWidth="1.3" />
          <polygon points="-18,0 0,-15 18,0" fill={accentColor} fillOpacity="0.16" strokeWidth="1.3" />
          <rect x="20" y="5" width="22" height="15" rx="2" strokeWidth="1.2" />
          <polygon points="17,5 31,-7 45,5" fill={accentColor} fillOpacity="0.14" strokeWidth="1.2" />
        </g>

        {/* Archive Library Dome & Tower near Stage 03 (455, 205) */}
        <g
          transform="translate(394, 152)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.42 : 0.24}
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        >
          <rect x="-14" y="-8" width="28" height="36" rx="2" strokeWidth="1.4" />
          <path d="M-16 -8 A 16 16 0 0 1 16 -8 Z" fill={accentColor} fillOpacity="0.18" strokeWidth="1.4" />
          <line x1="0" y1="-24" x2="0" y2="-34" strokeWidth="1.6" />
        </g>

        {/* Story Kingdom Royal Castle flanking Stage 05 (785, 105) */}
        <g
          transform="translate(838, 134)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.46 : 0.28}
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        >
          <rect x="-32" y="-12" width="64" height="58" rx="3" strokeWidth="1.5" />
          <rect x="-42" y="-26" width="16" height="72" rx="2" strokeWidth="1.4" />
          <rect x="26" y="-26" width="16" height="72" rx="2" strokeWidth="1.4" />
          <polygon points="-44,-26 -34,-44 -24,-26" fill={accentColor} fillOpacity="0.22" strokeWidth="1.4" />
          <polygon points="24,-26 34,-44 44,-26" fill={accentColor} fillOpacity="0.22" strokeWidth="1.4" />
          <path d="M-10 46 L-10 24 A 10 10 0 0 1 10 24 L10 46 Z" fill={accentColor} fillOpacity="0.16" />
        </g>

        {/* Rich Full Adventure Details: Pennant Banners, Open Book Horizon & Chapter Waystones */}
        {isFullAdventure ? (
          <g>
            {/* Castle pennant banners */}
            <g fill={accentColor} fillOpacity="0.32">
              <polygon points="804,-14 804,-3 818,-8.5" transform="translate(0, 102)" />
              <polygon points="872,-14 872,-3 886,-8.5" transform="translate(0, 102)" />
            </g>

            {/* Open Storybook Emblem resting on hillside */}
            <g
              transform="translate(555, 294)"
              stroke={accentColor}
              strokeOpacity="0.34"
              fill="var(--bg-surface)"
              fillOpacity="0.88"
              strokeWidth="1.4"
            >
              <path d="M-32 10 Q-16 2 0 10 Q16 2 32 10 L32 -10 Q16 -18 0 -10 Q-16 -18 -32 -10 Z" />
              <line x1="0" y1="-10" x2="0" y2="10" />
            </g>

            {/* Chapter waystones along route */}
            <g fill={accentColor} fillOpacity="0.22" stroke={accentColor} strokeOpacity="0.38" strokeWidth="1.2">
              <rect x="195" y="294" width="12" height="16" rx="4" />
              <rect x="358" y="238" width="12" height="16" rx="4" />
              <rect x="536" y="188" width="12" height="16" rx="4" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  if (worldId === 'focus-city') {
    return (
      <g aria-hidden="true">
        {/* Structured sky & urban grid surface */}
        <rect x="0" y="0" width="900" height="420" fill={skyFill} />

        {/* Subtle architectural block grid */}
        <g
          stroke="var(--border-subtle)"
          strokeWidth="1"
          strokeOpacity={isFullAdventure ? 0.65 : 0.32}
        >
          <line x1="0" y1="115" x2="900" y2="115" />
          <line x1="0" y1="220" x2="900" y2="220" />
          <line x1="0" y1="325" x2="900" y2="325" />
          <line x1="205" y1="0" x2="205" y2="420" />
          <line x1="455" y1="0" x2="455" y2="420" />
          <line x1="705" y1="0" x2="705" y2="420" />
        </g>

        {/* Organized City District Blocks & Observatory Dome */}
        <g
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.13 : 0.08}
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.3 : 0.18}
          strokeWidth="1.3"
        >
          {/* Planning District West */}
          <rect x="52" y="175" width="76" height="190" rx="5" />
          {/* Civic Park Block Center */}
          <rect x="242" y="142" width="84" height="222" rx="5" />
          {/* Transit Station Hub */}
          <rect x="415" y="152" width="80" height="212" rx="5" />
          {/* Goal Workshop Tower */}
          <rect x="588" y="114" width="78" height="250" rx="5" />
          {/* Observatory Capstone Tower */}
          <rect x="742" y="72" width="88" height="292" rx="5" />
        </g>

        {/* Hillside Observatory Dome atop Tower 05 */}
        <g
          transform="translate(838, 74)"
          stroke={accentColor}
          strokeOpacity={isFullAdventure ? 0.45 : 0.25}
          fill="var(--bg-surface)"
          fillOpacity="0.9"
        >
          <path d="M-24 20 A 24 24 0 0 1 24 20 Z" strokeWidth="1.5" />
          <line x1="12" y1="2" x2="28" y2="-14" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Rich Full Adventure Details: Urban Green Parks, Checklist Signboards & Transit Crosswalks */}
        {isFullAdventure ? (
          <g>
            {/* Structured Civic Park Foliage Zone */}
            <g fill="#047857" fillOpacity="0.2" stroke="#047857" strokeOpacity="0.35" strokeWidth="1.2">
              <rect x="342" y="294" width="66" height="50" rx="8" />
              <circle cx="362" cy="316" r="10" />
              <circle cx="388" cy="318" r="11" />
            </g>

            {/* Checklist Signboard beside Stage 02 (285, 240) */}
            <g
              transform="translate(216, 174)"
              stroke={accentColor}
              strokeOpacity="0.42"
              fill="var(--bg-surface)"
              fillOpacity="0.92"
            >
              <rect x="-16" y="-14" width="32" height="28" rx="4" strokeWidth="1.4" />
              <path d="M-9 -4 L-5 0 L2 -7" fill="none" strokeWidth="1.6" strokeLinecap="round" />
              <line x1="-8" y1="6" x2="9" y2="6" strokeWidth="1.6" />
            </g>

            {/* Clean window tiers on Planning Towers */}
            <g fill="var(--bg-surface)" fillOpacity="0.72">
              <rect x="64" y="192" width="16" height="8" rx="1.5" />
              <rect x="92" y="192" width="16" height="8" rx="1.5" />
              <rect x="602" y="132" width="18" height="8" rx="1.5" />
              <rect x="632" y="132" width="18" height="8" rx="1.5" />
            </g>
          </g>
        ) : null}
      </g>
    );
  }

  return null;
};

export const WorldMobileScenery: React.FC<WorldSceneryProps> = ({
  idPrefix,
  worldId,
  accentColor,
  isFullAdventure,
}) => {
  const skyFill = `url(#${idPrefix}-${worldId}-sky)`;
  const waterFill = `url(#${idPrefix}-${worldId}-water)`;

  if (worldId === 'math-mountain') {
    return (
      <g aria-hidden="true">
        <rect x="0" y="0" width="420" height="1080" fill={skyFill} />
        <path
          d="M14 1066 L108 380 L210 38 L312 380 L406 1066 Z"
          fill="var(--bg-surface)"
          fillOpacity={isFullAdventure ? 0.85 : 0.68}
          stroke="var(--border-subtle)"
          strokeWidth="2"
        />
        <path
          d="M210 38 L174 114 L196 106 L210 124 L224 106 L246 114 Z"
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.2 : 0.12}
        />
        <g fill="none" stroke={accentColor} strokeOpacity={isFullAdventure ? 0.2 : 0.12} strokeWidth="1.2">
          <path d="M46 860 Q210 820 374 860" />
          <path d="M74 620 Q210 584 346 620" />
          <path d="M114 380 Q210 348 306 380" />
        </g>
      </g>
    );
  }

  return (
    <g aria-hidden="true">
      <rect x="0" y="0" width="420" height="590" fill={skyFill} />
      {worldId === 'sound-island' ? (
        <>
          <path d="M0 320 Q210 290 420 320 L420 590 L0 590 Z" fill={waterFill} />
          <path
            d="M28 530 Q140 430 275 450 Q340 310 392 330 L392 548 L28 548 Z"
            fill="var(--bg-surface)"
            fillOpacity={isFullAdventure ? 0.84 : 0.72}
          />
          <circle cx="210" cy="92" r="52" fill="none" stroke={accentColor} strokeOpacity="0.22" strokeDasharray="5 5" />
        </>
      ) : worldId === 'word-forest' ? (
        <>
          <path d="M24 550 Q210 475 396 550 L396 590 L24 590 Z" fill={accentColor} fillOpacity="0.1" />
          <g fill={accentColor} fillOpacity={isFullAdventure ? 0.17 : 0.1}>
            <polygon points="48,470 76,380 104,470" />
            <polygon points="312,350 342,256 372,350" />
            <circle cx="210" cy="84" r="46" />
          </g>
        </>
      ) : worldId === 'memory-valley' ? (
        <>
          <ellipse cx="210" cy="340" rx="158" ry="44" fill={waterFill} />
          <g fill={accentColor} fillOpacity={isFullAdventure ? 0.16 : 0.1}>
            <polygon points="168,125 210,36 252,125" />
            <polygon points="44,240 64,175 84,240" />
          </g>
        </>
      ) : worldId === 'story-kingdom' ? (
        <>
          <path d="M0 445 Q210 385 420 435 L420 590 L0 590 Z" fill={accentColor} fillOpacity="0.09" />
          <rect
            x="166"
            y="48"
            width="88"
            height="64"
            rx="4"
            fill="var(--bg-surface)"
            stroke={accentColor}
            strokeOpacity="0.28"
          />
        </>
      ) : (
        /* Focus City mobile */
        <g
          fill={accentColor}
          fillOpacity={isFullAdventure ? 0.13 : 0.08}
          stroke={accentColor}
          strokeOpacity="0.2"
        >
          <rect x="44" y="420" width="90" height="130" rx="4" />
          <rect x="274" y="325" width="95" height="225" rx="4" />
          <rect x="162" y="54" width="96" height="90" rx="6" />
        </g>
      )}
    </g>
  );
};
