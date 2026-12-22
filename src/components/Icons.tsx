import React from 'react';
import {COLORS} from './theme';

/**
 * Island Enterprise Browser shield emblem (teal/cyan shield — NEVER a Chrome logo).
 */
export const IslandShieldIcon: React.FC<{size?: number; glow?: boolean}> = ({
  size = 24,
  glow = false,
}) => {
  const gradId = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      style={{
        filter: glow ? 'drop-shadow(0 0 8px rgba(20,184,166,0.55))' : undefined,
        flexShrink: 0,
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5L5 6.8V15.4C5 22.1 9.7 27.6 16 29.5C22.3 27.6 27 22.1 27 15.4V6.8L16 2.5Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M16 5.4L7.6 8.7V15.2C7.6 20.5 11.2 24.8 16 26.5C20.8 24.8 24.4 20.5 24.4 15.2V8.7L16 5.4Z"
        fill="#0B1320"
        fillOpacity="0.28"
      />
      {/* Stylized horizon wave + dot representing Island */}
      <path
        d="M11 19.2C12.8 16.2 19.2 16.2 21 19.2"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M13 19.2C14.3 13.6 17.7 13.6 19 19.2"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="rgba(255,255,255,0.2)"
      />
      <circle cx="16" cy="11.1" r="1.9" fill="#FFFFFF" />
    </svg>
  );
};

/** Clean geometric video-camera tile icon for Google Meet (no 4-color Chrome). */
export const MeetGlyph: React.FC<{size?: number}> = ({size = 24}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{flexShrink: 0}}>
    <rect x="2" y="7" width="19" height="18" rx="4" fill="#10B981" />
    <rect x="2" y="7" width="19" height="9" rx="4" fill="#34D399" />
    <path d="M21 13L29 8.2V23.8L21 19V13Z" fill="#0EA5E9" />
    <rect x="6" y="11" width="11" height="10" rx="2" fill="rgba(255,255,255,0.16)" />
  </svg>
);

/** Stylized Gemini 4-point sparkle icon. */
export const GeminiSparkle: React.FC<{size?: number; color?: string}> = ({
  size = 22,
  color,
}) => {
  const gradId = React.useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" style={{flexShrink: 0}}>
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="26" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>
      </defs>
      <path
        d="M14 2C14.8 9.2 18.8 13.2 26 14C18.8 14.8 14.8 18.8 14 26C13.2 18.8 9.2 14.8 2 14C9.2 13.2 13.2 9.2 14 2Z"
        fill={color ?? `url(#${gradId})`}
      />
    </svg>
  );
};

/** Stylized Google Slides yellow document icon. */
export const SlidesIcon: React.FC<{size?: number}> = ({size = 22}) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" style={{flexShrink: 0}}>
    <rect x="4" y="2" width="20" height="24" rx="3" fill={COLORS.slidesYellow} />
    <rect x="7" y="9" width="14" height="10" rx="1.5" fill="#78350F" fillOpacity="0.22" />
    <rect x="9" y="11" width="10" height="6" rx="1" fill="#FFFFFF" />
  </svg>
);

/** Stylized Google Docs blue icon. */
export const DocsIcon: React.FC<{size?: number}> = ({size = 20}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{flexShrink: 0}}>
    <rect x="3" y="2" width="18" height="20" rx="2.5" fill="#3B82F6" />
    <path d="M7 8H17M7 12H17M7 16H13" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Generic stylized native desktop app badge for Scene 0 cross-out (Zoom). */
export const ZoomTileIcon: React.FC<{size?: number}> = ({size = 84}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 16px 36px rgba(37,99,235,0.35)',
      border: '1px solid rgba(255,255,255,0.2)',
    }}
  >
    <svg width={size * 0.54} height={size * 0.54} viewBox="0 0 32 32" fill="none">
      <rect x="3" y="9" width="18" height="14" rx="4" fill="#FFFFFF" />
      <path d="M22 13L29 9.5V22.5L22 19V13Z" fill="#FFFFFF" />
    </svg>
  </div>
);

/** Generic stylized native desktop app badge for Scene 0 cross-out (Teams). */
export const TeamsTileIcon: React.FC<{size?: number}> = ({size = 84}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: 'linear-gradient(135deg, #6366F1 0%, #4338CA 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 16px 36px rgba(99,102,241,0.35)',
      border: '1px solid rgba(255,255,255,0.2)',
    }}
  >
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 32 32" fill="none">
      <rect x="4" y="8" width="15" height="15" rx="3" fill="#FFFFFF" />
      <path d="M14.2 12.5H8.8V14.2H10.6V19.2H12.4V14.2H14.2V12.5Z" fill="#4338CA" />
      <circle cx="23.5" cy="11.5" r="3" fill="#C7D2FE" />
      <path d="M20 15.5H26.5C27.6 15.5 28.5 16.4 28.5 17.5V21C28.5 22.7 27.1 24 25.5 24H20V15.5Z" fill="#C7D2FE" />
    </svg>
  </div>
);
