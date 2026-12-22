import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Maximize2,
  Smartphone,
  Video,
} from 'lucide-react';
import {AnimatedCursor} from '../components/AnimatedCursor';
import {CalloutBadge} from '../components/CalloutBadge';
import {MeetGlyph} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene6SwitchHereViewport: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 0.0–11.4s:  Mobile -> Desk "Switch here" handoff (cursor clicks at 6.2s)
  // 11.4s+:     Local viewport hygiene (self-view minimized at 16.5s, fullscreen at 20.5s)
  const switched = sec >= 6.4;
  const b1Out = interpolate(sec, [11.1, 11.7], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const b2Start = Math.round(11.4 * fps);
  const b2In = spring({frame: frame - b2Start, fps, config: SPRINGS.smooth});

  const selfMinimized = sec >= 16.5;
  const fullScreenMode = sec >= 20.5;

  return (
    <StudioFrame
      sceneLabel="06 · Handoffs"
      sceneTitle="Switch Here & Local Viewport Hygiene"
      accentColor={COLORS.islandCyan}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Beat 1: Seamless Mobile -> Laptop Island Handoff */}
      {b1Out > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '110px 80px 130px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 52,
            opacity: b1Out,
          }}
        >
          {/* Phone */}
          <div
            style={{
              width: 270,
              height: 520,
              borderRadius: 36,
              background: '#0F172A',
              border: `3px solid ${switched ? 'rgba(148,163,184,0.22)' : COLORS.islandTeal}`,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: switched ? 0.5 : 1,
              boxShadow: switched ? undefined : '0 0 42px rgba(20,184,166,0.26)',
            }}
          >
            <div style={{width: 72, height: 6, borderRadius: 99, background: '#334155'}} />
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
              <Smartphone size={48} color={switched ? COLORS.textDim : COLORS.islandTeal} />
              <div style={{fontSize: 20, fontWeight: 700}}>Mobile Session</div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: switched ? 'rgba(148,163,184,0.14)' : COLORS.successBg,
                  color: switched ? COLORS.textMuted : '#6EE7B7',
                }}
              >
                {switched ? 'DROPPED CLEANLY' : '● LIVE CALL'}
              </div>
            </div>
            <div style={{fontSize: 13, color: COLORS.textMuted, textAlign: 'center'}}>
              {switched ? '0 ghost tiles left behind' : 'Walking back to desk…'}
            </div>
          </div>

          {/* Transfer Arc Arrow */}
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <ArrowRight
              size={54}
              color={switched ? COLORS.success : COLORS.islandCyan}
              style={{
                transform: `translateX(${switched ? 10 : Math.sin(frame * 0.25) * 6}px)`,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12.5,
                fontWeight: 700,
                color: switched ? '#6EE7B7' : COLORS.islandCyan,
              }}
            >
              {switched ? 'TRANSFERRED' : 'HANDOFF'}
            </span>
          </div>

          {/* Desk Island Browser */}
          <div style={{width: 820, height: 500, position: 'relative'}}>
            <IslandBrowser
              url="https://meet.google.com/sprint-standup"
              tabs={[
                {id: 'st', title: 'Sprint Standup', active: true, icon: <MeetGlyph size={16} />},
              ]}
            >
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 24,
                  padding: 36,
                }}
              >
                <div style={{fontSize: 28, fontWeight: 800}}>
                  {switched ? 'Session Active in Island' : 'You are already in this call on Mobile'}
                </div>

                {!switched ? (
                  <div
                    style={{
                      padding: '16px 38px',
                      borderRadius: 99,
                      background: COLORS.meetBlue,
                      color: '#FFF',
                      fontSize: 22,
                      fontWeight: 800,
                      boxShadow: '0 0 36px rgba(59,130,246,0.65)',
                    }}
                  >
                    Switch here
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '14px 28px',
                      borderRadius: 99,
                      background: COLORS.successBg,
                      border: `2px solid ${COLORS.success}`,
                      color: '#6EE7B7',
                      fontSize: 20,
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={24} />
                    <span>Seamless Handoff · 0 Duplicate Tiles</span>
                  </div>
                )}
              </div>
            </IslandBrowser>

            <AnimatedCursor
              visibleFrom={Math.round(3.5 * fps)}
              visibleTo={Math.round(6.8 * fps)}
              keyframes={[
                {frame: Math.round(3.5 * fps), x: 240, y: 360},
                {frame: Math.round(6.2 * fps), x: 410, y: 315, click: true},
              ]}
            />
          </div>
        </div>
      )}

      {/* Beat 2: Local Viewport Hygiene (Self-view + Content Fullscreen) */}
      {frame >= b2Start && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '104px 56px 128px',
            display: 'flex',
            gap: 28,
            opacity: b2In,
          }}
        >
          {/* Left: YOUR Island Viewport (Local) */}
          <div style={{flex: 1.5, display: 'flex', flexDirection: 'column', gap: 12}}>
            <div style={{fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 700, color: COLORS.islandTeal}}>
              YOUR ISLAND VIEWPORT (LOCAL ONLY)
            </div>
            <div style={{flex: 1}}>
              <IslandBrowser
                url="https://meet.google.com/metrics-review"
                tabs={[
                  {id: 'm', title: 'Q4 Metrics Review', active: true, icon: <MeetGlyph size={16} />},
                ]}
              >
                <div style={{height: '100%', padding: 18, position: 'relative', display: 'flex', flexDirection: 'column'}}>
                  {/* Shared Spreadsheet / Content */}
                  <div
                    style={{
                      flex: 1,
                      borderRadius: 12,
                      background: '#111827',
                      border: `2px solid ${fullScreenMode ? COLORS.islandCyan : 'rgba(148,163,184,0.2)'}`,
                      padding: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                      <span style={{fontWeight: 700, fontSize: 18}}>
                        Q4 Latency &amp; Availability Sheet
                      </span>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '6px 12px',
                          borderRadius: 8,
                          background: fullScreenMode ? 'rgba(14,165,233,0.24)' : 'rgba(255,255,255,0.08)',
                          color: fullScreenMode ? '#7DD3FC' : COLORS.textSecondary,
                          fontSize: 12.5,
                          fontWeight: 700,
                        }}
                      >
                        <Maximize2 size={14} />
                        {fullScreenMode ? 'Content-Focused Full Screen' : 'Expand'}
                      </div>
                    </div>
                    <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 8, fontFamily: FONTS.mono, fontSize: 14}}>
                      {['Region', 'p95', 'Uptime', 'us-east-1', '14.2ms', '99.99%', 'eu-west-1', '18.7ms', '99.98%', 'ap-south-1', '26.1ms', '99.97%'].map((cell, i) => (
                        <div
                          key={i}
                          style={{
                            padding: '10px 12px',
                            borderRadius: 8,
                            background: i < 3 ? '#1E293B' : 'rgba(30,41,59,0.45)',
                            color: i < 3 ? COLORS.islandTeal : COLORS.textSecondary,
                            fontWeight: i < 3 ? 700 : 500,
                          }}
                        >
                          {cell}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Self-view floating preview tile */}
                  {!selfMinimized ? (
                    <div
                      style={{
                        position: 'absolute',
                        right: 34,
                        bottom: 34,
                        width: 210,
                        height: 128,
                        borderRadius: 12,
                        background: '#1E293B',
                        border: '2px solid rgba(148,163,184,0.4)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <span style={{fontWeight: 700, fontSize: 14}}>You (Self-View)</span>
                      <span
                        style={{
                          fontSize: 11.5,
                          padding: '3px 10px',
                          borderRadius: 99,
                          background: 'rgba(14,165,233,0.2)',
                          color: '#7DD3FC',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <EyeOff size={12} /> Minimize
                      </span>
                    </div>
                  ) : (
                    <div
                      style={{
                        position: 'absolute',
                        right: 34,
                        bottom: 34,
                        padding: '8px 14px',
                        borderRadius: 99,
                        background: 'rgba(15,23,42,0.94)',
                        border: `1.5px solid ${COLORS.success}`,
                        color: '#6EE7B7',
                        fontSize: 13,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <Video size={14} /> Self-view hidden · Cam STILL ON
                    </div>
                  )}
                </div>
              </IslandBrowser>
            </div>
          </div>

          {/* Right: Remote Viewers (Unchanged) */}
          <div style={{flex: 0.9, display: 'flex', flexDirection: 'column', gap: 12}}>
            <div style={{fontFamily: FONTS.mono, fontSize: 13.5, fontWeight: 700, color: COLORS.textMuted}}>
              REMOTE VIEWERS (UNCHANGED)
            </div>
            <div
              style={{
                flex: 1,
                borderRadius: 16,
                background: 'rgba(15,23,42,0.88)',
                border: '1.5px solid rgba(148,163,184,0.2)',
                padding: 24,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 18,
              }}
            >
              <div style={{fontSize: 22, fontWeight: 700}}>What Everyone Else Sees</div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}
              >
                {['You (Cam ON ✓)', 'Priya', 'Marcus', 'Shared Sheet'].map((lbl) => (
                  <div
                    key={lbl}
                    style={{
                      height: 112,
                      borderRadius: 12,
                      background: '#1E293B',
                      border: lbl.includes('You')
                        ? `1.5px solid ${COLORS.success}`
                        : '1px solid rgba(148,163,184,0.16)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14.5,
                      fontWeight: 600,
                      color: lbl.includes('You') ? '#A7F3D0' : COLORS.textSecondary,
                      textAlign: 'center',
                      padding: 10,
                    }}
                  >
                    {lbl}
                  </div>
                ))}
              </div>
              <div style={{fontSize: 15, color: COLORS.textSecondary, lineHeight: 1.45}}>
                Pinning, full-screen, and hiding self-view are strictly <strong style={{color: '#FFF'}}>client-side</strong> to your Island tab.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom On-Screen Callouts */}
      <div
        style={{
          position: 'absolute',
          bottom: 38,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 20,
        }}
      >
        <CalloutBadge
          text='Moving Mobile → Desk: Click "Switch here" (No ghost tiles)'
          tone="island"
          fontSize={18}
        />
        <CalloutBadge
          text="Pinning & Hiding Self-View = Local to YOUR Island tab only"
          tone="success"
          fontSize={18}
          delay={b2Start}
        />
      </div>
    </StudioFrame>
  );
};
