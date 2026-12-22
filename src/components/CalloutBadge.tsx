import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONTS, SPRINGS} from './theme';

export type BadgeTone = 'neutral' | 'island' | 'success' | 'error' | 'warning';

const TONE_MAP: Record<BadgeTone, {accent: string; bg: string; border: string}> = {
  neutral: {
    accent: COLORS.textSecondary,
    bg: 'rgba(15, 23, 42, 0.92)',
    border: 'rgba(148, 163, 184, 0.28)',
  },
  island: {
    accent: COLORS.islandTeal,
    bg: 'rgba(10, 22, 34, 0.94)',
    border: 'rgba(20, 184, 166, 0.45)',
  },
  success: {
    accent: COLORS.success,
    bg: 'rgba(8, 28, 24, 0.94)',
    border: 'rgba(16, 185, 129, 0.45)',
  },
  error: {
    accent: COLORS.error,
    bg: 'rgba(34, 14, 18, 0.94)',
    border: 'rgba(239, 68, 68, 0.48)',
  },
  warning: {
    accent: COLORS.warning,
    bg: 'rgba(32, 22, 10, 0.94)',
    border: 'rgba(245, 158, 11, 0.45)',
  },
};

export const CalloutBadge: React.FC<{
  text: React.ReactNode;
  tone?: BadgeTone;
  delay?: number;
  icon?: React.ReactNode;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({text, tone = 'island', delay = 0, icon, fontSize = 20, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: SPRINGS.snappy,
  });
  const opacity = interpolate(p, [0, 1], [0, 1]);
  const translateY = interpolate(p, [0, 1], [16, 0]);
  const scale = interpolate(p, [0, 1], [0.95, 1]);
  const t = TONE_MAP[tone];

  if (frame < delay) return null;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 22px',
        borderRadius: 12,
        background: t.bg,
        border: `1.5px solid ${t.border}`,
        boxShadow: '0 14px 36px rgba(0,0,0,0.45)',
        color: COLORS.textPrimary,
        fontFamily: FONTS.sans,
        fontSize,
        fontWeight: 600,
        letterSpacing: '-0.01em',
        lineHeight: 1.25,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        backdropFilter: 'blur(12px)',
        ...style,
      }}
    >
      <span
        style={{
          width: 4,
          height: Math.round(fontSize * 1.15),
          borderRadius: 99,
          background: t.accent,
          flexShrink: 0,
        }}
      />
      {icon && <span style={{display: 'flex', alignItems: 'center', color: t.accent}}>{icon}</span>}
      <span>{text}</span>
    </div>
  );
};
