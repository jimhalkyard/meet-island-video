import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {AlertTriangle, Volume2, X} from 'lucide-react';
import {CalloutBadge} from '../components/CalloutBadge';
import {
  IslandShieldIcon,
  MeetGlyph,
  TeamsTileIcon,
  ZoomTileIcon,
} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene0ColdOpen: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to actual voiceover cue timestamps in timings.json:
  // 0.0–6.5s:  Disaster 01 (Acoustic Feedback)
  // 6.5–11.2s: Disaster 02 (Floating PiP over slides)
  // 11.2s+:    Zoom/Teams native apps crossed out -> Island Enterprise Browser
  const b1 = sec < 6.5;
  const b2 = sec >= 6.5 && sec < 11.2;
  const montageOut = interpolate(sec, [11.0, 11.5], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const revealStart = Math.round(11.2 * fps);
  const revealSpring = spring({
    frame: frame - revealStart,
    fps,
    config: SPRINGS.smooth,
  });
  const slashProgress = interpolate(sec, [12.2, 13.4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const islandStart = Math.round(13.8 * fps);
  const islandSpring = spring({
    frame: frame - islandStart,
    fps,
    config: SPRINGS.smooth,
  });

  // Animated waveform bars for feedback disaster
  const waveBars = Array.from({length: 28}, (_, i) => {
    const spike = Math.sin(frame * 0.55 + i * 0.7) * 0.5 + 0.5;
    const envelope = Math.exp(-Math.pow((i - 14) / 7, 2));
    return 24 + (spike * 145 + 50) * envelope;
  });

  return (
    <StudioFrame
      sceneLabel="00 · Cold Open"
      sceneTitle="The Desktop-App Trap"
      accentColor={sec < 11.2 ? COLORS.error : COLORS.islandTeal}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Montage Layer */}
      {montageOut > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '110px 96px 120px',
            opacity: montageOut,
          }}
        >
          {/* Disaster 1: Conference Room Feedback Spike */}
          {b1 && (
            <div
              style={{
                width: 1180,
                height: 610,
                borderRadius: 24,
                background: 'linear-gradient(145deg, #161C2B 0%, #0E1320 100%)',
                border: `2px solid ${COLORS.errorBorder}`,
                boxShadow: '0 0 80px rgba(239,68,68,0.22)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 48,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 26,
                  left: 32,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '7px 16px',
                  borderRadius: 99,
                  background: COLORS.errorBg,
                  border: `1.5px solid ${COLORS.error}`,
                  color: '#FCA5A5',
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                <Volume2 size={18} />
                <span>DISASTER 01 · ACOUSTIC FEEDBACK LOOP</span>
              </div>

              {/* Stylized glass conference room table with 3 wincing avatars */}
              <div style={{display: 'flex', alignItems: 'center', gap: 70, marginBottom: 44}}>
                {['Alex', 'Priya', 'Marcus'].map((name, idx) => {
                  const shake = Math.sin(frame * 1.1 + idx * 1.9) * 3.5;
                  return (
                    <div
                      key={name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 10,
                        transform: `translate(${shake}px, ${Math.abs(shake) * -0.4}px)`,
                      }}
                    >
                      <div
                        style={{
                          width: 96,
                          height: 96,
                          borderRadius: '50%',
                          background: 'rgba(239,68,68,0.18)',
                          border: '3px solid #EF4444',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 28,
                          fontWeight: 800,
                          color: '#FECACA',
                          position: 'relative',
                        }}
                      >
                        {name[0]}
                        <div
                          style={{
                            position: 'absolute',
                            right: -6,
                            top: -6,
                            width: 30,
                            height: 30,
                            borderRadius: '50%',
                            background: '#EF4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <AlertTriangle size={16} color="#FFF" />
                        </div>
                      </div>
                      <span style={{fontSize: 16, fontWeight: 600, color: COLORS.textSecondary}}>
                        {name} (Laptop Mic ON)
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Red screaming audio waveform */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  height: 190,
                  width: '100%',
                  padding: '0 24px',
                  borderRadius: 16,
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.35)',
                }}
              >
                {waveBars.map((h, i) => (
                  <div
                    key={i}
                    style={{
                      width: 18,
                      height: h,
                      borderRadius: 99,
                      background:
                        h > 130
                          ? 'linear-gradient(180deg, #FCA5A5 0%, #EF4444 100%)'
                          : 'linear-gradient(180deg, #EF4444 0%, #991B1B 100%)',
                      boxShadow: h > 130 ? '0 0 18px rgba(239,68,68,0.75)' : undefined,
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FONTS.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#FCA5A5',
                }}
              >
                +18.4 dB · ROOM HARDWARE ↔ LAPTOP SPEAKERS
              </div>
            </div>
          )}

          {/* Disaster 2: Floating Mini-Meet Box Blocking Architecture Diagram */}
          {b2 && (
            <div
              style={{
                width: 1180,
                height: 610,
                borderRadius: 24,
                background: '#0F172A',
                border: `2px solid ${COLORS.errorBorder}`,
                position: 'relative',
                overflow: 'hidden',
                padding: 40,
                boxShadow: '0 28px 80px rgba(0,0,0,0.6)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 28,
                  color: '#FCA5A5',
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                <AlertTriangle size={18} />
                <span>DISASTER 02 · FLOATING PI-P BLOCKING SHARED SLIDES</span>
              </div>

              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  marginBottom: 32,
                  color: COLORS.textPrimary,
                }}
              >
                Q4 Zero-Trust Architecture Diagram
              </div>

              {/* Architecture boxes */}
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 48}}>
                {['API Gateway', 'Auth Service', 'Token Vault', 'Ledger DB'].map((node, i) => (
                  <React.Fragment key={node}>
                    <div
                      style={{
                        width: 210,
                        height: 140,
                        borderRadius: 16,
                        background: '#1E293B',
                        border: '2px solid rgba(56,189,248,0.45)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 10,
                      }}
                    >
                      <span style={{fontFamily: FONTS.mono, fontSize: 13, color: COLORS.islandCyan}}>
                        SVC-0{i + 1}
                      </span>
                      <span style={{fontSize: 20, fontWeight: 700}}>{node}</span>
                    </div>
                    {i < 3 && (
                      <div style={{width: 58, height: 4, background: COLORS.islandCyan, borderRadius: 9}} />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Obstructive Floating Mini-Meet PiP Box */}
              <div
                style={{
                  position: 'absolute',
                  right: 175,
                  top: 168,
                  width: 340,
                  height: 240,
                  borderRadius: 18,
                  background: '#111827',
                  border: `3.5px solid ${COLORS.error}`,
                  boxShadow: '0 0 0 8px rgba(239,68,68,0.22), 0 28px 60px rgba(0,0,0,0.85)',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transform: `scale(${1 + Math.sin(frame * 0.25) * 0.015})`,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 12,
                    fontFamily: FONTS.mono,
                    color: '#FCA5A5',
                    fontWeight: 700,
                  }}
                >
                  <span>meet.google.com · Floating PiP</span>
                  <X size={15} />
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    flex: 1,
                    margin: '12px 0',
                  }}
                >
                  {['SK', 'JD'].map((initials) => (
                    <div
                      key={initials}
                      style={{
                        borderRadius: 10,
                        background: '#1E293B',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        fontWeight: 700,
                        color: COLORS.textSecondary,
                      }}
                    >
                      {initials}
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    textAlign: 'center',
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#FFF',
                    background: COLORS.error,
                    borderRadius: 8,
                    padding: '4px 8px',
                  }}
                >
                  BLOCKING YOUR DIAGRAM
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Reveal Layer: Native OS Apps crossed out -> Island Enterprise Browser */}
      {frame >= revealStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '96px 80px 104px',
            opacity: revealSpring,
            gap: 34,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 56}}>
            {/* Native OS Apps crossed out */}
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
              <div style={{display: 'flex', gap: 28, position: 'relative'}}>
                <ZoomTileIcon size={108} />
                <TeamsTileIcon size={108} />
                {/* Red diagonal strike-through SVG (hidden until slash starts to avoid a stray dot) */}
                {slashProgress > 0.01 && (
                  <svg
                    style={{position: 'absolute', inset: -14, pointerEvents: 'none'}}
                    viewBox="0 0 272 136"
                  >
                    <line
                      x1="12"
                      y1="124"
                      x2={12 + 248 * slashProgress}
                      y2={124 - 112 * slashProgress}
                      stroke="#EF4444"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#FCA5A5',
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: COLORS.errorBg,
                  border: `1px solid ${COLORS.errorBorder}`,
                }}
              >
                Native OS Apps
              </div>
            </div>

            {/* Arrow */}
            <div
              style={{
                fontSize: 48,
                fontWeight: 800,
                color: COLORS.islandTeal,
                opacity: islandSpring,
              }}
            >
              →
            </div>

            {/* Island Browser Frame */}
            <div
              style={{
                width: 820,
                height: 410,
                transform: `scale(${interpolate(islandSpring, [0, 1], [0.9, 1])})`,
                opacity: islandSpring,
              }}
            >
              <IslandBrowser
                url="https://meet.google.com/eng-arch-sync"
                tabs={[
                  {id: 't1', title: 'Google Meet · Arch Sync', active: true, icon: <MeetGlyph size={16} />},
                  {id: 't2', title: 'Q4 Design Spec', icon: <IslandShieldIcon size={14} />},
                ]}
              >
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 18,
                    background:
                      'radial-gradient(circle at 50% 40%, rgba(20,184,166,0.16), transparent 60%)',
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                    <IslandShieldIcon size={64} glow />
                    <span style={{fontSize: 34, fontWeight: 300, color: COLORS.textDim}}>+</span>
                    <MeetGlyph size={60} />
                  </div>
                  <div style={{fontSize: 28, fontWeight: 700, color: COLORS.textPrimary}}>
                    Island Enterprise Browser
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 15,
                      color: '#5EEAD4',
                      padding: '6px 14px',
                      borderRadius: 99,
                      background: 'rgba(20,184,166,0.12)',
                      border: '1px solid rgba(20,184,166,0.35)',
                    }}
                  >
                    Managed Chromium Container · Enterprise Policies Active
                  </div>
                </div>
              </IslandBrowser>
            </div>
          </div>

          <CalloutBadge
            text="Google Meet in Island: Unlearning Desktop-App Muscle Memory"
            tone="island"
            fontSize={26}
            delay={Math.round(16.8 * fps)}
          />
        </div>
      )}
    </StudioFrame>
  );
};
