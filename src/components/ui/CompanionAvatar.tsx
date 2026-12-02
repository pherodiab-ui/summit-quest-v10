import React, { useId } from 'react';
import { DEFAULT_COMPANION_CUSTOMIZATION } from '../../constants/companions';
import {
  AvatarFrameId,
  CompanionCustomization,
  CompanionEvolutionForm,
  CompanionId,
} from '../../types';

export interface CompanionAvatarProps {
  companionId: CompanionId;
  frameId?: AvatarFrameId;
  form?: CompanionEvolutionForm;
  customization?: CompanionCustomization;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_MAP = {
  sm: 'h-12 w-12',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
  xl: 'h-32 w-32',
};

const FRAME_STYLES: Record<AvatarFrameId, string> = {
  'slate-compass': 'border-[var(--border-strong)] bg-[var(--bg-subtle)] shadow-xs',
  'cobalt-crest': 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 shadow-xs',
  'alpine-peak': 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 shadow-xs',
  'amber-arch': 'border-amber-500 bg-amber-50 dark:bg-amber-950/60 shadow-xs',
};

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  companionId,
  frameId = 'slate-compass',
  form = 1,
  customization,
  size = 'md',
}) => {
  const uid = useId().replace(/:/g, '');
  const custom = customization ?? DEFAULT_COMPANION_CUSTOMIZATION;

  const envBg =
    custom.environment === 'lookout-ridge'
      ? '#ecfdf5'
      : custom.environment === 'observatory'
      ? '#eef2ff'
      : 'transparent';

  const scarfColor =
    custom.scarf === 'amber-scarf'
      ? '#d97706'
      : custom.scarf === 'emerald-scarf'
      ? '#047857'
      : custom.scarf === 'cobalt-scarf'
      ? '#2563eb'
      : null;

  const auraGradId = `sq-comp-aura-${uid}`;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl border-2 overflow-hidden p-1.5 ${SIZE_MAP[size]} ${FRAME_STYLES[frameId]}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Layer 1: Environment backdrop */}
        {envBg !== 'transparent' ? (
          <rect x="0" y="0" width="64" height="64" rx="6" fill={envBg} />
        ) : null}
        {custom.environment === 'lookout-ridge' ? (
          <g>
            <circle cx="49" cy="14" r="4.5" fill="#fde68a" />
            <polyline points="2,58 18,40 30,52 46,35 62,58" fill="#10b981" fillOpacity="0.24" />
            <polyline points="12,58 26,45 40,58" fill="#059669" fillOpacity="0.2" />
          </g>
        ) : null}
        {custom.environment === 'observatory' ? (
          <g fill="#4338ca" fillOpacity="0.2">
            <circle cx="14" cy="14" r="1.8" />
            <circle cx="50" cy="12" r="2.2" />
            <circle cx="24" cy="10" r="1.1" />
            <path d="M6 56 Q32 42 58 56 Z" />
          </g>
        ) : null}

        {/* Form 3 Radiant Geometry Halo & Constellation Crown */}
        {form === 3 ? (
          <g>
            <circle cx="32" cy="32" r="28" fill={`url(#${auraGradId})`} />
            <g stroke="#d97706" strokeWidth="1.4" fill="none" strokeDasharray="3 2" opacity="0.9">
              <circle cx="32" cy="32" r="27" />
              <polygon points="32,3 35,8.5 29,8.5" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
            </g>
            <circle cx="9" cy="20" r="1.5" fill="#fbbf24" />
            <circle cx="55" cy="20" r="1.5" fill="#fbbf24" />
          </g>
        ) : null}

        {/* Form 2+ Adventuring Emblem Mantle */}
        {form >= 2 ? (
          <polygon
            points="10,48 32,58 54,48 48,56 32,61 16,56"
            fill="#1e40af"
            fillOpacity="0.2"
          />
        ) : null}

        {/* Layer 2: Species SVG (Forms 1-3 distinct evolution richness) */}
        {companionId === 'compass-owl' ? (
          <g>
            {form >= 2 ? (
              <g stroke="#d97706" strokeWidth="2" fill="#f59e0b" fillOpacity="0.14" strokeLinejoin="round">
                <polygon points="15,37 6,27 17,25" />
                <polygon points="49,37 58,27 47,25" />
              </g>
            ) : null}
            <polygon points="32,10 51,25 45,53 19,53 13,25" fill="#1d4ed8" opacity={form >= 2 ? 0.25 : 0.16} />
            <path
              d="M18 22 L32 13 L46 22 L44 50 L20 50 Z"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {form >= 3 ? (
              <polygon points="32,15 36,20 32,24 28,20" fill="#fbbf24" opacity="0.85" />
            ) : null}
            <circle cx="25" cy="29" r="5" fill="#ffffff" fillOpacity="0.6" stroke="#1d4ed8" strokeWidth="2" />
            <circle cx="39" cy="29" r="5" fill="#ffffff" fillOpacity="0.6" stroke="#1d4ed8" strokeWidth="2" />
            <circle cx="25" cy="29" r="2" fill="#1e3a8a" />
            <circle cx="39" cy="29" r="2" fill="#1e3a8a" />
            <circle cx="25.7" cy="28.3" r="0.7" fill="#ffffff" />
            <circle cx="39.7" cy="28.3" r="0.7" fill="#ffffff" />
            <polygon points="32,33 28,39 36,39" fill="#d97706" />
          </g>
        ) : null}

        {companionId === 'vector-fox' ? (
          <g>
            {form >= 2 ? (
              <path
                d="M46 46 Q59 42 57 30 Q51 34 48 41 Z"
                fill="#d97706"
                fillOpacity="0.28"
                stroke="#b45309"
                strokeWidth="1.6"
              />
            ) : null}
            <polygon points="14,15 26,24 18,38" fill="#b45309" opacity={form >= 2 ? 0.3 : 0.2} />
            <polygon points="50,15 38,24 46,38" fill="#b45309" opacity={form >= 2 ? 0.3 : 0.2} />
            <polygon
              points="14,15 26,24 38,24 50,15 48,40 32,53 16,40"
              fill="#f59e0b"
              fillOpacity="0.14"
              stroke="#b45309"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {form >= 2 ? (
              <polygon points="22,42 32,49 42,42" fill="#ffffff" fillOpacity="0.65" />
            ) : null}
            {form >= 3 ? (
              <polygon points="32,26 35,31 32,36 29,31" fill="#fbbf24" stroke="#92400e" strokeWidth="0.8" />
            ) : null}
            <circle cx="25" cy="34" r="2.2" fill="#78350f" />
            <circle cx="39" cy="34" r="2.2" fill="#78350f" />
            <circle cx="25.6" cy="33.3" r="0.7" fill="#ffffff" />
            <circle cx="39.6" cy="33.3" r="0.7" fill="#ffffff" />
            <polygon points="32,45 29,41 35,41" fill="#92400e" />
          </g>
        ) : null}

        {companionId === 'tempo-otter' ? (
          <g>
            {form >= 2 ? (
              <path
                d="M12 41 Q32 48 52 41"
                fill="none"
                stroke="#14b8a6"
                strokeWidth="2.2"
                strokeDasharray="3 2"
              />
            ) : null}
            <circle cx="32" cy="34" r="17.5" fill="#0f766e" opacity={form >= 2 ? 0.24 : 0.16} />
            <circle cx="32" cy="34" r="16.5" fill="none" stroke="#0f766e" strokeWidth="2.3" />
            <circle cx="20" cy="21" r="4" fill="#0f766e" fillOpacity="0.16" stroke="#0f766e" strokeWidth="2" />
            <circle cx="44" cy="21" r="4" fill="#0f766e" fillOpacity="0.16" stroke="#0f766e" strokeWidth="2" />
            <ellipse cx="32" cy="38" rx="7.5" ry="5" fill="#ffffff" fillOpacity="0.45" />
            <circle cx="26" cy="32" r="2.1" fill="#134e4a" />
            <circle cx="38" cy="32" r="2.1" fill="#134e4a" />
            <circle cx="26.6" cy="31.3" r="0.7" fill="#ffffff" />
            <circle cx="38.6" cy="31.3" r="0.7" fill="#ffffff" />
            <ellipse cx="32" cy="36.5" rx="2.4" ry="1.6" fill="#0f766e" />
            <path d="M27.5 40.5 Q32 44 36.5 40.5" fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
            {form >= 3 ? (
              <polygon points="32,19 34,23 32,27 30,23" fill="#fbbf24" stroke="#0f766e" strokeWidth="0.8" />
            ) : null}
          </g>
        ) : null}

        {companionId === 'prism-lynx' ? (
          <g>
            {form >= 2 ? (
              <g stroke="#6366f1" strokeWidth="1.7" fill="#818cf8" fillOpacity="0.22">
                <polygon points="15,15 11,8 19,12" />
                <polygon points="49,15 53,8 45,12" />
              </g>
            ) : null}
            <polygon points="32,11 51,32 32,53 13,32" fill="#4338ca" opacity={form >= 2 ? 0.25 : 0.15} />
            <path
              d="M16 15 L24 24 L40 24 L48 15 L46 38 L32 51 L18 38 Z"
              fill="none"
              stroke="#4338ca"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {form >= 3 ? (
              <polygon points="32,26 36,31 32,37 28,31" fill="#fbbf24" fillOpacity="0.85" />
            ) : null}
            <polygon points="23.5,33 28.5,31 28.5,35" fill="#312e81" />
            <polygon points="40.5,33 35.5,31 35.5,35" fill="#312e81" />
            <line x1="27" y1="42" x2="37" y2="42" stroke="#4338ca" strokeWidth="2" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Layer 3: Scarf */}
        {scarfColor ? (
          <g>
            <path
              d="M20 46 Q32 51.5 44 46 L42 51.5 Q32 55.5 22 51.5 Z"
              fill={scarfColor}
              stroke="#1e293b"
              strokeWidth="1"
            />
            <polygon points="34,51 40,51 39,58 33,57" fill={scarfColor} stroke="#1e293b" strokeWidth="0.9" />
          </g>
        ) : null}

        {/* Layer 4: Companion Hat */}
        {custom.hat === 'scout-cap' ? (
          <g>
            <path d="M23 16 C25 9 39 9 41 16 Z" fill="#2563eb" stroke="#1e293b" strokeWidth="1.2" />
            <line x1="22" y1="16" x2="44" y2="16" stroke="#1e3a8a" strokeWidth="2.3" strokeLinecap="round" />
          </g>
        ) : null}
        {custom.hat === 'scholar-beret' ? (
          <g>
            <ellipse cx="32" cy="13.5" rx="11.5" ry="4.5" fill="#4338ca" stroke="#1e1b4b" strokeWidth="1.2" />
            <circle cx="32" cy="9" r="1.4" fill="#fbbf24" />
          </g>
        ) : null}
        {custom.hat === 'summit-circlet' ? (
          <g>
            <polygon
              points="23,16 26,9 32,13 38,9 41,16"
              fill="#fbbf24"
              stroke="#92400e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="13.5" r="1.2" fill="#2563eb" />
          </g>
        ) : null}

        {/* Layer 5: Companion Drafting Gear (right bottom) */}
        {custom.gear !== 'none' ? (
          <g transform="translate(45, 39)">
            <circle cx="7.5" cy="7.5" r="7.5" fill="#ffffff" fillOpacity="0.95" stroke="#b45309" strokeWidth="1.2" />
            <line x1="7.5" y1="2.5" x2="4.2" y2="11.5" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="7.5" y1="2.5" x2="10.8" y2="11.5" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        ) : null}

        {/* Layer 6: Companion Badge (left bottom) */}
        {custom.badge !== 'none' ? (
          <g>
            <circle
              cx="13"
              cy="49"
              r="4.5"
              fill={
                custom.badge === 'guardian-seal'
                  ? '#d97706'
                  : custom.badge === 'proof-emblem'
                  ? '#047857'
                  : '#1d4ed8'
              }
              stroke="#ffffff"
              strokeWidth="1.3"
            />
            <circle cx="13" cy="49" r="1.5" fill="#ffffff" />
          </g>
        ) : null}
      </svg>
    </div>
  );
};
