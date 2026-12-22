import React from 'react';
import {COLORS, FONTS} from './theme';

export const Keycap: React.FC<{
  label: string;
  sublabel?: string;
  pressed?: boolean;
  accent?: 'teal' | 'green' | 'blue' | 'none';
  width?: number;
  height?: number;
  fontSize?: number;
}> = ({
  label,
  sublabel,
  pressed = false,
  accent = 'none',
  width = 88,
  height = 80,
  fontSize = 26,
}) => {
  const accentColor =
    accent === 'green'
      ? COLORS.success
      : accent === 'teal'
      ? COLORS.islandTeal
      : accent === 'blue'
      ? COLORS.islandCyan
      : null;

  const lipHeight = pressed ? 3 : 9;
  const translateY = pressed ? 6 : 0;

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width,
        height,
        borderRadius: 16,
        background: pressed
          ? accentColor
            ? `linear-gradient(180deg, ${accentColor}38 0%, ${accentColor}22 100%)`
            : 'linear-gradient(180deg, #1E293B 0%, #172033 100%)'
          : 'linear-gradient(180deg, #273449 0%, #1A2436 100%)',
        border: `2px solid ${accentColor ? `${accentColor}AA` : 'rgba(148,163,184,0.36)'}`,
        boxShadow: accentColor && pressed
          ? `0 ${lipHeight}px 0 ${accentColor}66, 0 0 28px ${accentColor}55`
          : `0 ${lipHeight}px 0 #0B111E, 0 18px 34px rgba(0,0,0,0.48)`,
        transform: `translateY(${translateY}px)`,
        color: COLORS.textPrimary,
        fontFamily: FONTS.sans,
        position: 'relative',
        userSelect: 'none',
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: accentColor && pressed ? '#FFFFFF' : COLORS.textPrimary,
        }}
      >
        {label}
      </span>
      {sublabel && (
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: accentColor && pressed ? '#E2E8F0' : COLORS.textMuted,
            marginTop: 2,
          }}
        >
          {sublabel}
        </span>
      )}
    </div>
  );
};

export const KeycapOverlay: React.FC<{
  keys: Array<{label: string; sublabel?: string; width?: number}>;
  pressed?: boolean;
  accent?: 'teal' | 'green' | 'blue' | 'none';
  caption?: string;
  height?: number;
  fontSize?: number;
}> = ({keys, pressed = false, accent = 'teal', caption, height = 74, fontSize = 24}) => (
  <div style={{display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
      {keys.map((k, idx) => (
        <React.Fragment key={k.label + idx}>
          {idx > 0 && (
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
                fontWeight: 700,
                color: COLORS.textMuted,
              }}
            >
              +
            </span>
          )}
          <Keycap
            label={k.label}
            sublabel={k.sublabel}
            pressed={pressed}
            accent={accent}
            width={k.width ?? 96}
            height={height}
            fontSize={fontSize}
          />
        </React.Fragment>
      ))}
    </div>
    {caption && (
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: 15,
          fontWeight: 600,
          color: COLORS.textSecondary,
          letterSpacing: '0.02em',
        }}
      >
        {caption}
      </span>
    )}
  </div>
);
