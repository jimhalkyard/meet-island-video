import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Laptop, Radio, Users, Wifi} from 'lucide-react';
import {CalloutBadge} from '../components/CalloutBadge';
import {MeetGlyph} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene2AdaptiveAudio: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 0.0–9.2s:   3 laptops unmerged in small huddle room
  // 9.2–19.9s:  Adaptive Audio detects & merges microphones/speakers
  // 20.0s+:     Golden Rule fallback card (1 physical room = 1 audio node)
  const merged = sec >= 9.2;
  const fallbackStart = Math.round(20.0 * fps);
  const b1Opacity = interpolate(sec, [19.8, 20.4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const b2Spring = spring({
    frame: frame - fallbackStart,
    fps,
    config: SPRINGS.smooth,
  });

  const waveRadius = (offset: number) => ((frame * 2.4 + offset) % 160) + 48;

  return (
    <StudioFrame
      sceneLabel="02 · Adaptive Audio"
      sceneTitle="Ad-Hoc Huddles Without Room Hardware"
      accentColor={COLORS.success}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Beat 1: Overhead Breakout Table + Island Adaptive Audio UI */}
      {b1Opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '108px 72px 128px',
            display: 'flex',
            gap: 44,
            alignItems: 'center',
            opacity: b1Opacity,
          }}
        >
          {/* Left: Stylized overhead breakout table */}
          <div
            style={{
              width: 680,
              height: 600,
              borderRadius: 24,
              background: '#0F172A',
              border: '1.5px solid rgba(148,163,184,0.22)',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 22,
                left: 24,
                fontFamily: FONTS.mono,
                fontSize: 13.5,
                fontWeight: 700,
                color: COLORS.warning,
                padding: '5px 12px',
                borderRadius: 99,
                background: COLORS.warningBg,
                border: `1px solid ${COLORS.warningBorder}`,
              }}
            >
              NO WALL TV · NO MEET ROOM KIT
            </div>

            {/* Expanding acoustic sync wave rings */}
            {merged &&
              [0, 52, 104].map((offset) => {
                const r = waveRadius(offset);
                return (
                  <div
                    key={offset}
                    style={{
                      position: 'absolute',
                      width: r * 2,
                      height: r * 2,
                      borderRadius: '50%',
                      border: `2px solid rgba(16,185,129,${interpolate(r, [48, 208], [0.65, 0])})`,
                    }}
                  />
                );
              })}

            {/* Oval breakout table */}
            <div
              style={{
                width: 390,
                height: 220,
                borderRadius: 110,
                background: 'linear-gradient(145deg, #1E293B 0%, #111827 100%)',
                border: `2px solid ${merged ? 'rgba(16,185,129,0.55)' : 'rgba(245,158,11,0.45)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 99,
                  background: merged ? COLORS.successBg : COLORS.warningBg,
                  border: `1.5px solid ${merged ? COLORS.success : COLORS.warning}`,
                  color: merged ? '#6EE7B7' : '#FCD34D',
                  fontFamily: FONTS.mono,
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                <Radio size={16} />
                <span>{merged ? 'SYNCED ARRAY' : 'UNMERGED MICS'}</span>
              </div>

              {/* 3 Engineer Laptops */}
              {[
                {label: 'Eng 1', top: -72, left: 60},
                {label: 'Eng 2', top: -72, right: 60},
                {label: 'Eng 3', bottom: -72, left: 148},
              ].map((pos, i) => (
                <div
                  key={pos.label}
                  style={{
                    position: 'absolute',
                    top: pos.top,
                    bottom: pos.bottom,
                    left: pos.left,
                    right: pos.right,
                    width: 96,
                    height: 60,
                    borderRadius: 10,
                    background: merged ? 'rgba(16,185,129,0.22)' : 'rgba(245,158,11,0.12)',
                    border: `2px solid ${merged ? COLORS.success : COLORS.warning}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                    color: COLORS.textPrimary,
                    fontSize: 12,
                    fontWeight: 700,
                    boxShadow: merged
                      ? `0 0 ${14 + Math.sin(frame * 0.2 + i) * 6}px rgba(16,185,129,0.45)`
                      : undefined,
                  }}
                >
                  <Laptop size={20} color={merged ? '#6EE7B7' : '#FCD34D'} />
                  <span>{pos.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Island Browser Meet with Adaptive Audio banner & People Panel */}
          <div style={{flex: 1, height: 600}}>
            <IslandBrowser
              url="https://meet.google.com/hud-dle-sync"
              tabs={[
                {id: 'h', title: 'Huddle · Incident Triage', active: true, icon: <MeetGlyph size={16} />},
              ]}
            >
              <div style={{height: '100%', display: 'flex', padding: 20, gap: 18}}>
                <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
                  {/* Adaptive audio status banner */}
                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 12,
                      background: merged ? COLORS.successBg : COLORS.warningBg,
                      border: `1.5px solid ${merged ? COLORS.success : COLORS.warningBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      color: merged ? '#A7F3D0' : '#FDE68A',
                      fontSize: 16,
                      fontWeight: 700,
                      boxShadow: merged ? '0 0 28px rgba(16,185,129,0.2)' : undefined,
                    }}
                  >
                    <Wifi size={20} color={merged ? COLORS.success : COLORS.warning} />
                    <span>
                      {merged
                        ? 'Adaptive audio active: microphones and speakers merged'
                        : 'Detecting nearby laptops in room…'}
                    </span>
                  </div>

                  {/* Mock video grid */}
                  <div style={{flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
                    {['Remote · Maya', 'Remote · Chen'].map((person) => (
                      <div
                        key={person}
                        style={{
                          borderRadius: 14,
                          background: 'linear-gradient(155deg, #1E293B, #0F172A)',
                          border: '1px solid rgba(148,163,184,0.16)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 68,
                            height: 68,
                            borderRadius: '50%',
                            background: '#334155',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 22,
                            fontWeight: 700,
                          }}
                        >
                          {person.split('· ')[1][0]}
                        </div>
                        <span style={{fontSize: 14, color: COLORS.textSecondary}}>{person}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* People Sidebar */}
                <div
                  style={{
                    width: 270,
                    borderRadius: 14,
                    background: '#111827',
                    border: '1px solid rgba(148,163,184,0.18)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700}}>
                    <Users size={18} color={COLORS.islandTeal} />
                    <span>People (5)</span>
                  </div>

                  {merged ? (
                    <div
                      style={{
                        borderRadius: 12,
                        background: 'rgba(16,185,129,0.14)',
                        border: `1.5px solid ${COLORS.successBorder}`,
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: '#6EE7B7',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Radio size={13} />
                        <span>MERGED AUDIO GROUP</span>
                      </div>
                      {['Jordan (You)', 'Elena K.', 'Sam P.'].map((member) => (
                        <div
                          key={member}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                            fontWeight: 600,
                          }}
                        >
                          <span>{member}</span>
                          <span style={{width: 8, height: 8, borderRadius: '50%', background: COLORS.success}} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div
                      style={{
                        borderRadius: 12,
                        background: 'rgba(30,41,59,0.55)',
                        border: '1px solid rgba(148,163,184,0.2)',
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: COLORS.warning,
                        }}
                      >
                        IN THIS ROOM (UNMERGED)
                      </div>
                      {['Jordan (You)', 'Elena K.', 'Sam P.'].map((member) => (
                        <div
                          key={member}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: COLORS.textSecondary,
                          }}
                        >
                          <span>{member}</span>
                          <span style={{width: 8, height: 8, borderRadius: '50%', background: COLORS.warning}} />
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{fontSize: 12.5, color: COLORS.textMuted, marginTop: 4}}>Others</div>
                  {['Maya R.', 'Chen W.'].map((member) => (
                    <div key={member} style={{fontSize: 13.5, color: COLORS.textSecondary, padding: '4px 0'}}>
                      {member}
                    </div>
                  ))}
                </div>
              </div>
            </IslandBrowser>
          </div>
        </div>
      )}

      {/* Beat 2: Golden Rule Fallback Card */}
      {frame >= fallbackStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '108px 80px 130px',
            opacity: b2Spring,
            transform: `scale(${interpolate(b2Spring, [0, 1], [0.95, 1])})`,
            gap: 34,
          }}
        >
          <div style={{fontSize: 15, fontFamily: FONTS.mono, color: COLORS.warning, fontWeight: 700}}>
            IF AUTO-DETECTION IS BLOCKED · FALLBACK GOLDEN RULE
          </div>
          <div style={{fontSize: 44, fontWeight: 800, letterSpacing: '-0.025em', textAlign: 'center'}}>
            One Physical Room = <span style={{color: COLORS.success}}>One Audio Node</span>
          </div>

          <div style={{display: 'flex', gap: 36, marginTop: 8}}>
            {/* Audio Host */}
            <div
              style={{
                width: 340,
                padding: 32,
                borderRadius: 20,
                background: COLORS.successBg,
                border: `2.5px solid ${COLORS.success}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 16,
                boxShadow: '0 0 42px rgba(16,185,129,0.22)',
              }}
            >
              <Laptop size={60} color={COLORS.success} />
              <div style={{fontSize: 24, fontWeight: 800, color: '#FFF'}}>Laptop 1 · Audio Host</div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#6EE7B7',
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: 'rgba(16,185,129,0.18)',
                }}
              >
                MIC + SPEAKERS ON
              </div>
            </div>

            {/* Companion Nodes */}
            {['Laptop 2', 'Laptop 3'].map((lbl) => (
              <div
                key={lbl}
                style={{
                  width: 310,
                  padding: 32,
                  borderRadius: 20,
                  background: 'rgba(15,23,42,0.92)',
                  border: '1.5px solid rgba(148,163,184,0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <Laptop size={56} color={COLORS.textMuted} />
                <div style={{fontSize: 22, fontWeight: 700}}>{lbl} · Silent</div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#5EEAD4',
                    padding: '6px 14px',
                    borderRadius: 99,
                    background: 'rgba(20,184,166,0.14)',
                    border: '1px solid rgba(20,184,166,0.4)',
                  }}
                >
                  g.co/companion
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Persistent Bottom On-Screen Callout */}
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <CalloutBadge
          text="No Room Hardware? Use Adaptive Audio (or 1 Mic + Companion Mode)"
          tone="success"
          fontSize={22}
          delay={12}
        />
      </div>
    </StudioFrame>
  );
};
