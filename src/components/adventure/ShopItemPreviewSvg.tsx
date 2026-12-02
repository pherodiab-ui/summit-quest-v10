import React from 'react';
import { ShopItem } from '../../types';

export interface ShopItemPreviewSvgProps {
  item: ShopItem;
  size?: 'sm' | 'md';
}

export const ShopItemPreviewSvg: React.FC<ShopItemPreviewSvgProps> = ({ item, size = 'md' }) => {
  const dim = size === 'sm' ? 'h-12 w-12' : 'h-16 w-16';
  const paletteByCategory: Record<ShopItem['category'], { bg: string; stroke: string; fill: string }> = {
    companions: { bg: 'bg-blue-50 dark:bg-blue-950/40', stroke: '#1d4ed8', fill: '#60a5fa' },
    'avatar-outfits': { bg: 'bg-teal-50 dark:bg-teal-950/40', stroke: '#0f766e', fill: '#5eead4' },
    'avatar-accessories': { bg: 'bg-indigo-50 dark:bg-indigo-950/40', stroke: '#4338ca', fill: '#a5b4fc' },
    'avatar-frames': { bg: 'bg-slate-100 dark:bg-slate-900', stroke: '#334155', fill: '#94a3b8' },
    'companion-gear': { bg: 'bg-amber-50 dark:bg-amber-950/40', stroke: '#b45309', fill: '#fcd34d' },
    'adventure-backgrounds': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', stroke: '#047857', fill: '#6ee7b7' },
    titles: { bg: 'bg-violet-50 dark:bg-violet-950/40', stroke: '#5b21b6', fill: '#c4b5fd' },
    collectibles: { bg: 'bg-amber-50 dark:bg-amber-950/40', stroke: '#92400e', fill: '#fde68a' },
    'milestone-cosmetics': { bg: 'bg-emerald-50 dark:bg-emerald-950/40', stroke: '#047857', fill: '#fbbf24' },
  };
  const pal = paletteByCategory[item.category];

  return (
    <div
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] p-2 shadow-xs ${dim} ${pal.bg}`}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <circle cx="32" cy="32" r="26" fill={pal.fill} fillOpacity="0.1" />

        {item.slot === 'avatar-outfit' || item.category === 'avatar-outfits' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <path d="M18 20 L25 14 H39 L46 20 L52 34 L44 37 L42 29 V50 H22 V29 L20 37 L12 34 Z" fill={pal.fill} fillOpacity="0.48" />
            <polygon points="27,15 32,23 37,15" fill="#ffffff" fillOpacity="0.7" strokeWidth="1.5" />
            <line x1="32" y1="23" x2="32" y2="50" />
          </g>
        ) : null}

        {item.slot === 'avatar-hat' || item.slot === 'companion-hat' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <path d="M16 38 C16 21 48 21 48 38 Z" fill={pal.fill} fillOpacity="0.52" />
            <line x1="10" y1="38" x2="54" y2="38" strokeLinecap="round" />
            <circle cx="32" cy="20" r="3.2" fill={pal.stroke} />
          </g>
        ) : null}

        {item.slot === 'avatar-backpack' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <rect x="18" y="18" width="28" height="32" rx="6" fill={pal.fill} fillOpacity="0.45" />
            <path d="M24 18 V13 H40 V18" fill="none" />
            <rect x="23" y="31" width="18" height="11" rx="2" fill="#ffffff" fillOpacity="0.35" />
          </g>
        ) : null}

        {item.slot === 'avatar-accessory' || item.slot === 'companion-scarf' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <circle cx="23" cy="32" r="8" fill={pal.fill} fillOpacity="0.38" />
            <circle cx="41" cy="32" r="8" fill={pal.fill} fillOpacity="0.38" />
            <line x1="31" y1="32" x2="33" y2="32" />
          </g>
        ) : null}

        {item.slot === 'avatar-frame' || item.category === 'avatar-frames' ? (
          <g stroke={pal.stroke} strokeWidth="2.8" fill="none">
            <rect x="12" y="12" width="40" height="40" rx="8" fill={pal.fill} fillOpacity="0.22" />
            <rect x="19" y="19" width="26" height="26" rx="4" strokeDasharray="4 3" />
          </g>
        ) : null}

        {item.slot === 'companion' || item.category === 'companions' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <polygon points="16,18 26,26 38,26 48,18 46,44 32,52 18,44" fill={pal.fill} fillOpacity="0.38" />
            <circle cx="25" cy="34" r="2.2" fill={pal.stroke} />
            <circle cx="39" cy="34" r="2.2" fill={pal.stroke} />
          </g>
        ) : null}

        {item.slot === 'companion-gear' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinecap="round">
            <line x1="32" y1="14" x2="20" y2="48" />
            <line x1="32" y1="14" x2="44" y2="48" />
            <path d="M22 36 Q32 42 42 36" fill="none" />
            <circle cx="32" cy="14" r="3.6" fill={pal.fill} />
          </g>
        ) : null}

        {item.slot === 'avatar-background' || item.slot === 'companion-environment' ? (
          <g stroke={pal.stroke} strokeWidth="2.2" strokeLinejoin="round">
            <rect x="10" y="12" width="44" height="40" rx="6" fill={pal.fill} fillOpacity="0.35" />
            <polyline points="12,44 26,26 36,37 44,28 52,44" fill={pal.fill} fillOpacity="0.6" />
            <circle cx="44" cy="21" r="3" fill="#fbbf24" stroke="none" />
          </g>
        ) : null}

        {item.slot === 'title' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <path d="M14 20 H50 L44 44 H20 Z" fill={pal.fill} fillOpacity="0.38" />
            <line x1="23" y1="29" x2="41" y2="29" />
            <line x1="26" y1="36" x2="38" y2="36" />
          </g>
        ) : null}

        {item.slot === 'collectible' ||
        item.slot === 'avatar-badge' ||
        item.slot === 'companion-badge' ? (
          <g stroke={pal.stroke} strokeWidth="2.3" strokeLinejoin="round">
            <circle cx="32" cy="32" r="18" fill={pal.fill} fillOpacity="0.35" />
            <polygon
              points="32,18 36,27 46,28 39,35 41,45 32,40 23,45 25,35 18,28 28,27"
              fill={pal.fill}
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
};
