import React from 'react';
import { MilestoneIconKey } from '../../constants/adventureMilestones';

export interface MilestoneBadgeSvgProps {
  iconKey: MilestoneIconKey;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-11 w-11',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
};

export const MilestoneBadgeSvg: React.FC<MilestoneBadgeSvgProps> = ({
  iconKey,
  unlocked,
  size = 'md',
}) => {
  const stroke = unlocked ? '#047857' : '#64748b';
  const fill = unlocked ? '#10b981' : '#94a3b8';
  const accent = unlocked ? '#d97706' : '#cbd5e1';

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border-2 p-1.5 shadow-xs ${SIZE_CLASSES[size]} ${
        unlocked
          ? 'border-emerald-500/80 bg-emerald-50 dark:bg-emerald-950/40'
          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] opacity-75'
      }`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <polygon
          points="32,4 56,16 56,42 32,60 8,42 8,16"
          fill={fill}
          fillOpacity={unlocked ? 0.18 : 0.08}
          stroke={stroke}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <polygon
          points="32,8 52,18 52,40 32,56 12,40 12,18"
          fill="none"
          stroke={unlocked ? accent : stroke}
          strokeOpacity={unlocked ? 0.55 : 0.25}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {iconKey === 'trail-boot' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M22 20v16l-3 5h24v-5l-9-3V20z" fill={fill} fillOpacity="0.22" />
            <line x1="20" y1="45" x2="44" y2="45" />
          </g>
        ) : null}

        {iconKey === 'summit-flag' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="24" y1="46" x2="24" y2="18" />
            <polygon points="24,18 44,24 24,31" fill={accent} fillOpacity="0.6" />
            <polyline points="14,48 32,33 50,48" />
          </g>
        ) : null}

        {iconKey === 'compass-draft' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="32" y1="16" x2="21" y2="46" />
            <line x1="32" y1="16" x2="43" y2="46" />
            <path d="M22 36a14 14 0 0 0 20 0" stroke={accent} />
            <circle cx="32" cy="17" r="3" fill={accent} />
          </g>
        ) : null}

        {iconKey === 'proof-scroll' ? (
          <g stroke={stroke} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <rect x="20" y="18" width="24" height="28" rx="3" fill={fill} fillOpacity="0.18" />
            <line x1="25" y1="25" x2="39" y2="25" />
            <line x1="25" y1="31" x2="39" y2="31" />
            <polyline points="26,38 30,42 38,34" stroke={accent} />
          </g>
        ) : null}

        {iconKey === 'guardian-shield' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" fill="none">
            <path
              d="M20 19h24v13c0 9-12 15-12 15s-12-6-12-15z"
              fill={fill}
              fillOpacity="0.24"
            />
            <polygon points="32,24 35,31 42,32 37,37 38,44 32,40 26,44 27,37 22,32 29,31" fill={accent} />
          </g>
        ) : null}

        {iconKey === 'concept-prism' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" fill="none">
            <polygon points="32,16 48,44 16,44" fill={fill} fillOpacity="0.22" />
            <polygon points="32,25 40,39 24,39" stroke={accent} />
          </g>
        ) : null}

        {iconKey === 'revision-lantern' ? (
          <g stroke={stroke} strokeWidth="2.3" strokeLinejoin="round" fill="none">
            <rect x="24" y="23" width="16" height="20" rx="4" fill={accent} fillOpacity="0.3" />
            <path d="M27 23c0-4 10-4 10 0" />
            <line x1="22" y1="45" x2="42" y2="45" />
            <circle cx="32" cy="33" r="3" fill={accent} />
          </g>
        ) : null}

        {iconKey === 'star-constellation' ? (
          <g stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" fill={accent}>
            <polygon points="32,15 36,27 48,27 38,34 42,46 32,39 22,46 26,34 16,27 28,27" />
          </g>
        ) : null}

        {iconKey === 'mountain-crown' ? (
          <g stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" fill="none">
            <polygon points="15,44 23,24 32,36 41,20 49,44" fill={accent} fillOpacity="0.35" />
            <circle cx="41" cy="18" r="2.6" fill={accent} />
            <circle cx="23" cy="22" r="2.2" fill={accent} />
          </g>
        ) : null}
      </svg>
    </div>
  );
};
