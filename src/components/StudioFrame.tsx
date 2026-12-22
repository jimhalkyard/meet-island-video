import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {IslandShieldIcon} from './Icons';
import {COLORS, FONTS} from './theme';

export interface CaptionCue {
  startSec: number;
  endSec: number;
  text: string;
}

export const StudioFrame: React.FC<{
  sceneLabel: string;
  sceneTitle: string;
  accentColor?: string;
  cues?: CaptionCue[];
  showCaptions?: boolean;
  hideHeader?: boolean;
  disableFadeOut?: boolean;
  children: React.ReactNode;
}> = ({
  sceneLabel,
  sceneTitle,
  accentColor = COLORS.islandTeal,
  cues = [],
  showCaptions = false,
  hideHeader = false,
  disableFadeOut = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const sec = frame / fps;

  // Crisp subtle entrance and exit fade across each scene
  const fadeIn = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = disableFadeOut
    ? 1
    : interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  const activeCue = showCaptions
    ? cues.find((c) => sec >= c.startSec && sec < c.endSec)
    : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        fontFamily: FONTS.sans,
        color: COLORS.textPrimary,
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural grid background */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Ambient radial lighting */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(circle at 18% 15%, ${accentColor}1E 0%, transparent 44%),
            radial-gradient(circle at 82% 88%, rgba(14,165,233,0.14) 0%, transparent 46%)
          `,
        }}
      />

      <AbsoluteFill style={{opacity: sceneOpacity}}>
        {/* Top chapter bar */}
        {!hideHeader && (
          <div
            style={{
              position: 'absolute',
              top: 30,
              left: 48,
              right: 48,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 40,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 16px',
                borderRadius: 99,
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(148,163,184,0.22)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <IslandShieldIcon size={18} />
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: accentColor,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                {sceneLabel}
              </span>
              <span style={{color: 'rgba(148,163,184,0.4)'}}>|</span>
              <span style={{fontSize: 15, fontWeight: 600, color: COLORS.textPrimary}}>
                {sceneTitle}
              </span>
            </div>

            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 600,
                color: COLORS.textMuted,
                letterSpacing: '0.05em',
                padding: '6px 14px',
                borderRadius: 99,
                background: 'rgba(15,23,42,0.72)',
                border: '1px solid rgba(148,163,184,0.16)',
              }}
            >
              GOOGLE MEET · ISLAND EDITION
            </div>
          </div>
        )}

        {/* Main stage (reserves clean bottom safe zone when closed captions are enabled) */}
        <AbsoluteFill
          style={{
            transform: showCaptions ? 'translateY(12px) scale(0.91)' : undefined,
            transformOrigin: '50% 0%',
          }}
        >
          {children}
        </AbsoluteFill>

        {/* Optional Closed Captions (enabled in web player toggle) */}
        {showCaptions && activeCue && (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 95,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                maxWidth: 1120,
                padding: '9px 22px',
                borderRadius: 10,
                background: 'rgba(5, 8, 15, 0.92)',
                border: '1px solid rgba(148,163,184,0.28)',
                color: '#F8FAFC',
                fontSize: 22,
                fontWeight: 600,
                lineHeight: 1.32,
                textAlign: 'center',
                boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
              }}
            >
              {activeCue.text}
            </div>
          </div>
        )}

        {/* Subtle scene progress hairline at bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 3,
            background: 'rgba(148,163,184,0.12)',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(100, (frame / Math.max(1, durationInFrames)) * 100)}%`,
              background: `linear-gradient(90deg, ${COLORS.islandTeal}, ${COLORS.islandCyan})`,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
