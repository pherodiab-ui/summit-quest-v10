import React, { useId } from 'react';
import {
  AVATAR_BACKGROUNDS,
  AVATAR_HAIR_COLORS,
  AVATAR_OUTFITS,
  AVATAR_SKIN_TONES,
  DEFAULT_AVATAR_APPEARANCE,
} from '../../constants/avatarCustomization';
import {
  AvatarAppearance,
  AvatarEmblemId,
  AvatarFrameId,
  StudentCustomization,
} from '../../types';

export interface ExplorerAvatarProps {
  emblem: AvatarEmblemId;
  frame?: AvatarFrameId;
  tone?: StudentCustomization['bannerTone'];
  appearance?: AvatarAppearance;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CLASSES = {
  sm: 'h-11 w-11',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
  xl: 'h-32 w-32',
};

const FRAME_CLASSES: Record<AvatarFrameId, string> = {
  'slate-compass': 'border-[var(--border-strong)] shadow-xs',
  'cobalt-crest': 'border-blue-600 dark:border-blue-400 shadow-xs',
  'alpine-peak': 'border-emerald-600 dark:border-emerald-400 shadow-xs',
  'amber-arch': 'border-amber-500 dark:border-amber-400 shadow-xs',
};

const TONE_COLORS: Record<
  StudentCustomization['bannerTone'],
  { bgClass: string; stroke: string; fill: string }
> = {
  cobalt: {
    bgClass: 'bg-blue-50 dark:bg-blue-950/60',
    stroke: '#1d4ed8',
    fill: '#3b82f6',
  },
  emerald: {
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/60',
    stroke: '#047857',
    fill: '#10b981',
  },
  amber: {
    bgClass: 'bg-amber-50 dark:bg-amber-950/60',
    stroke: '#b45309',
    fill: '#f59e0b',
  },
  indigo: {
    bgClass: 'bg-indigo-50 dark:bg-indigo-950/60',
    stroke: '#4338ca',
    fill: '#6366f1',
  },
};

export const ExplorerAvatar: React.FC<ExplorerAvatarProps> = ({
  emblem,
  frame = 'slate-compass',
  tone = 'cobalt',
  appearance,
  size = 'md',
}) => {
  const uid = useId().replace(/:/g, '');
  const palette = TONE_COLORS[tone];
  const resolved = appearance ?? DEFAULT_AVATAR_APPEARANCE;

  const skin = AVATAR_SKIN_TONES.find((s) => s.id === resolved.skinTone) ?? AVATAR_SKIN_TONES[1];
  const hairColor =
    AVATAR_HAIR_COLORS.find((h) => h.id === resolved.hairColor)?.swatchHex ?? '#6b3e26';
  const outfitMeta = AVATAR_OUTFITS.find((o) => o.id === resolved.outfit) ?? AVATAR_OUTFITS[0];
  const bgMeta =
    AVATAR_BACKGROUNDS.find((b) => b.id === resolved.background) ?? AVATAR_BACKGROUNDS[0];

  const skinHex = skin.swatchHex ?? '#eec2a2';
  const skinShade = skin.secondaryHex ?? '#d5a17d';
  const outfitHex = outfitMeta.swatchHex ?? palette.fill;
  const outfitTrim = outfitMeta.secondaryHex ?? '#ffffff';

  const skyGradId = `sq-av-sky-${uid}`;
  const skinGradId = `sq-av-skin-${uid}`;
  const outfitGradId = `sq-av-outfit-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl border-2 overflow-hidden ${SIZE_CLASSES[size]} ${FRAME_CLASSES[frame]} ${palette.bgClass}`}
    >
      <svg viewBox="0 0 80 80" className="h-full w-full">
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={bgMeta.swatchHex ?? '#dbeafe'} />
            <stop offset="100%" stopColor={bgMeta.secondaryHex ?? '#bfdbfe'} stopOpacity="0.65" />
          </linearGradient>
          <radialGradient id={skinGradId} cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor={skinHex} />
            <stop offset="100%" stopColor={skinShade} stopOpacity="0.88" />
          </radialGradient>
          <linearGradient id={outfitGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={outfitHex} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        {/* Layer 1: Background Backdrop */}
        <rect x="0" y="0" width="80" height="80" fill={`url(#${skyGradId})`} />
        <circle cx="40" cy="28" r="22" fill="#ffffff" opacity="0.22" />

        {resolved.background === 'pine-ridge' ? (
          <g>
            <polygon points="0,80 18,44 36,80" fill={bgMeta.secondaryHex ?? '#34d399'} opacity="0.52" />
            <polygon points="22,80 46,39 70,80" fill="#059669" opacity="0.34" />
            <polygon points="50,80 68,48 80,80" fill={bgMeta.secondaryHex ?? '#34d399'} opacity="0.58" />
            <polygon points="46,39 41,47 51,47" fill="#ecfdf5" opacity="0.7" />
          </g>
        ) : resolved.background === 'twilight-peak' ? (
          <g>
            <polygon points="0,80 28,44 54,80" fill="#6366f1" opacity="0.34" />
            <polygon points="36,80 62,38 80,80" fill="#312e81" opacity="0.38" />
            <circle cx="62" cy="16" r="4.5" fill="#e0e7ff" />
            <circle cx="17" cy="19" r="1.4" fill="#e0e7ff" opacity="0.8" />
            <circle cx="29" cy="13" r="1.1" fill="#e0e7ff" opacity="0.7" />
          </g>
        ) : resolved.background === 'starlight-pass' ? (
          <g>
            <polygon points="0,80 26,48 52,80" fill="#d97706" opacity="0.26" />
            <polygon points="40,80 66,42 80,80" fill="#92400e" opacity="0.3" />
            <polygon points="16,12 17.5,15.5 21,17 17.5,18.5 16,22 14.5,18.5 11,17 14.5,15.5" fill="#f59e0b" />
            <polygon points="63,11 64.5,14.5 68,16 64.5,17.5 63,21 61.5,17.5 58,16 61.5,14.5" fill="#fbbf24" />
            <circle cx="52" cy="24" r="1.5" fill="#f59e0b" />
          </g>
        ) : (
          <g fill={bgMeta.secondaryHex ?? '#93c5fd'}>
            <polygon points="0,80 28,48 56,80" opacity="0.42" />
            <polygon points="38,80 62,49 80,80" opacity="0.48" />
            <polygon points="28,48 23,56 33,56" fill="#ffffff" opacity="0.5" />
          </g>
        )}

        {/* Layer 2: Backpack (behind torso shoulders) */}
        {resolved.backpack !== 'none' ? (
          <g>
            <rect
              x="15"
              y="45"
              width="50"
              height="27"
              rx="8"
              fill={
                resolved.backpack === 'drafting-satchel'
                  ? '#92400e'
                  : resolved.backpack === 'expedition-pack'
                  ? '#0f766e'
                  : resolved.backpack === 'prism-pack'
                  ? '#4338ca'
                  : '#475569'
              }
              stroke="#1e293b"
              strokeWidth="1.5"
            />
            <rect
              x="19"
              y="49"
              width="7"
              height="16"
              rx="2.5"
              fill="#0f172a"
              fillOpacity="0.22"
            />
            <rect
              x="54"
              y="49"
              width="7"
              height="16"
              rx="2.5"
              fill="#0f172a"
              fillOpacity="0.22"
            />
          </g>
        ) : null}

        {/* Layer 3: Hair Back (for longer styles) */}
        {resolved.hairStyle === 'wavy-bob' ? (
          <ellipse cx="40" cy="34" rx="18.5" ry="17.5" fill={hairColor} stroke="#1e293b" strokeWidth="1" />
        ) : null}
        {resolved.hairStyle === 'braids' ? (
          <g fill={hairColor} stroke="#1e293b" strokeWidth="1">
            <rect x="20" y="34" width="6" height="23" rx="3" />
            <rect x="54" y="34" width="6" height="23" rx="3" />
            <circle cx="23" cy="54" r="1.5" fill="#fbbf24" stroke="none" />
            <circle cx="57" cy="54" r="1.5" fill="#fbbf24" stroke="none" />
          </g>
        ) : null}
        {resolved.hairStyle === 'ponytail' ? (
          <path
            d="M51 24 C64 24 65 42 56 49 C52 44 52 34 48 28 Z"
            fill={hairColor}
            stroke="#1e293b"
            strokeWidth="1"
          />
        ) : null}

        {/* Layer 4: Outfit / Torso */}
        <g>
          <path
            d="M17 80 C17 57 26 51.5 40 51.5 C54 51.5 63 57 63 80 Z"
            fill={outfitHex}
            stroke="#1e293b"
            strokeWidth="1.6"
          />
          <path
            d="M17 80 C17 57 26 51.5 40 51.5 C54 51.5 63 57 63 80 Z"
            fill={`url(#${outfitGradId})`}
            opacity="0.35"
          />
          {/* Backpack shoulder straps when worn */}
          {resolved.backpack !== 'none' ? (
            <g stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" opacity="0.55">
              <line x1="27" y1="53" x2="25" y2="79" />
              <line x1="53" y1="53" x2="55" y2="79" />
            </g>
          ) : null}
          {/* Collar / Lapel trim */}
          <polygon points="32,52 40,63 48,52" fill={outfitTrim} stroke="#1e293b" strokeWidth="0.9" />
          <line x1="40" y1="63" x2="40" y2="80" stroke={outfitTrim} strokeWidth="1.2" opacity="0.6" />
          {resolved.outfit === 'starlight-cape' ? (
            <g fill="#fbbf24">
              <circle cx="29" cy="64" r="2" />
              <circle cx="51" cy="64" r="2" />
              <circle cx="29" cy="64" r="0.8" fill="#ffffff" />
              <circle cx="51" cy="64" r="0.8" fill="#ffffff" />
            </g>
          ) : null}
        </g>

        {/* Layer 5: Neck & Head (Skin Tone) */}
        <rect x="35" y="45" width="10" height="9" rx="3" fill={skinShade} />
        <ellipse
          cx="40"
          cy="34"
          rx="14.5"
          ry="15.5"
          fill={`url(#${skinGradId})`}
          stroke="#1e293b"
          strokeWidth="1.5"
        />

        {/* Layer 6: Hair Front Crown */}
        {resolved.hairStyle === 'curly-puff' ? (
          <g fill={hairColor}>
            <circle cx="30" cy="21" r="7" />
            <circle cx="40" cy="18" r="8" />
            <circle cx="50" cy="21" r="7" />
            <path d="M32 15 Q40 12 48 15" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ) : resolved.hairStyle === 'side-part' ? (
          <g>
            <path d="M25 32 C25 18 55 18 55 31 C49 23 36 25 25 32 Z" fill={hairColor} />
            <path d="M31 22 Q41 19 50 23" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <path d="M25.5 31 C25.5 17.5 54.5 17.5 54.5 31 C47 25 33 25 25.5 31 Z" fill={hairColor} />
            <path d="M31 22 Q40 19.5 49 22" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        )}

        {/* Layer 7: Calm Eyes & Expression */}
        <circle cx="34.5" cy="35" r="2.2" fill="#1e293b" />
        <circle cx="45.5" cy="35" r="2.2" fill="#1e293b" />
        <circle cx="35.1" cy="34.3" r="0.65" fill="#ffffff" />
        <circle cx="46.1" cy="34.3" r="0.65" fill="#ffffff" />
        <path
          d="M36 41.5 Q40 44.5 44 41.5"
          fill="none"
          stroke="#475569"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Layer 8: Facial / Neck Accessories */}
        {resolved.accessory === 'field-glasses' ? (
          <g stroke="#1e293b" strokeWidth="1.6" fill="none">
            <rect x="28.5" y="31.2" width="9.5" height="7.4" rx="2.2" fill="#ffffff" fillOpacity="0.28" />
            <rect x="42" y="31.2" width="9.5" height="7.4" rx="2.2" fill="#ffffff" fillOpacity="0.28" />
            <line x1="38" y1="35" x2="42" y2="35" />
          </g>
        ) : null}
        {resolved.accessory === 'compass-pin' ? (
          <g>
            <circle cx="47.5" cy="60.5" r="3.4" fill="#fbbf24" stroke="#1e293b" strokeWidth="1" />
            <polygon points="47.5,58 48.6,60.5 47.5,63 46.4,60.5" fill="#b45309" />
          </g>
        ) : null}
        {resolved.accessory === 'prism-pendant' ? (
          <polygon points="40,55.5 44.5,64.5 35.5,64.5" fill="#818cf8" stroke="#1e293b" strokeWidth="1.1" />
        ) : null}
        {resolved.accessory === 'scarf-knot' ? (
          <g>
            <path d="M30 51 Q40 57 50 51 L48 56 Q40 60 32 56 Z" fill="#047857" stroke="#064e3b" strokeWidth="1" />
            <polygon points="36,56 42,56 40,65 35,64" fill="#059669" stroke="#064e3b" strokeWidth="0.9" />
          </g>
        ) : null}

        {/* Layer 9: Hat / Circlet */}
        {resolved.hat === 'explorer-cap' ? (
          <g>
            <path d="M25 24 C25 13.5 55 13.5 55 24 Z" fill="#2563eb" stroke="#1e293b" strokeWidth="1.4" />
            <path d="M31 16.5 Q40 14 49 16.5" fill="none" stroke="#93c5fd" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="24" y1="24" x2="60" y2="24" stroke="#1e3a8a" strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : null}
        {resolved.hat === 'alpine-beanie' ? (
          <g>
            <path d="M25 25 C26 14 54 14 55 25 Z" fill="#047857" stroke="#064e3b" strokeWidth="1.4" />
            <rect x="24" y="22" width="32" height="5" rx="2.5" fill="#10b981" stroke="#064e3b" strokeWidth="1.1" />
            <circle cx="40" cy="13" r="3.6" fill="#d1fae5" stroke="#064e3b" strokeWidth="1.1" />
          </g>
        ) : null}
        {resolved.hat === 'surveyor-brim' ? (
          <g>
            <path d="M27 23 L31 12.5 H49 L53 23 Z" fill="#92400e" stroke="#451a03" strokeWidth="1.3" />
            <rect x="28.5" y="19.5" width="23" height="2.4" fill="#fbbf24" opacity="0.8" />
            <ellipse cx="40" cy="23.5" rx="20" ry="3.4" fill="#b45309" stroke="#451a03" strokeWidth="1.3" />
          </g>
        ) : null}
        {resolved.hat === 'summit-crown' ? (
          <g>
            <polygon
              points="26,23 30,13 36,19 40,10 44,19 50,13 54,23"
              fill="#fbbf24"
              stroke="#92400e"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="18.5" r="1.6" fill="#2563eb" />
          </g>
        ) : null}

        {/* Layer 10: Chest Badge */}
        {resolved.badge !== 'none' ? (
          <g>
            <circle
              cx="31.5"
              cy="61"
              r="3.4"
              fill={
                resolved.badge === 'summit-crest'
                  ? '#fbbf24'
                  : resolved.badge === 'proof-seal'
                  ? '#10b981'
                  : '#3b82f6'
              }
              stroke="#1e293b"
              strokeWidth="1.1"
            />
            <circle cx="31.5" cy="61" r="1.2" fill="#ffffff" opacity="0.85" />
          </g>
        ) : null}

        {/* Subtle Corner Emblem Medallion */}
        <g transform="translate(58, 58)">
          <circle cx="10" cy="10" r="9.5" fill="#ffffff" fillOpacity="0.95" stroke={palette.stroke} strokeWidth="1.5" />
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="0.9" />
          {emblem === 'compass' || emblem === 'geometric-star' ? (
            <polygon points="10,3.5 12,10 10,16.5 8,10" fill={palette.stroke} />
          ) : emblem === 'mountain' || emblem === 'prism' ? (
            <polygon points="10,4 15,14 5,14" fill={palette.stroke} />
          ) : (
            <circle cx="10" cy="10" r="3.6" fill={palette.stroke} />
          )}
        </g>
      </svg>
    </div>
  );
};
