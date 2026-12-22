import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  AlertTriangle,
  CheckCircle2,
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  Presentation,
  Video,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {CalloutBadge} from '../components/CalloutBadge';
import {IslandShieldIcon, MeetGlyph} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene1LobbyDecision: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 0.0–16.0s:  Green Room Lobby (8.5–15.5s warns against clicking "Join now" in rooms)
  // 16.0s+:     3-column decision diagram
  // 19.6s+:     Column 2 (Direct Tab Present) enters; types g.co/present during 27.2–30.5s
  // 33.0s+:     Column 3 (Companion Mode) enters; types g.co/companion during 33.3–36.2s
  const joinNowWarning = sec >= 8.5 && sec <= 15.8;
  const lobbyOpacity = interpolate(sec, [15.5, 16.2], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const treeStart = Math.round(16.0 * fps);
  const col1In = spring({frame: frame - treeStart, fps, config: SPRINGS.snappy});
  const col2In = spring({frame: frame - Math.round(19.6 * fps), fps, config: SPRINGS.snappy});
  const col3In = spring({frame: frame - Math.round(33.0 * fps), fps, config: SPRINGS.snappy});

  const presentUrlTarget = 'g.co/present';
  const presentTypedLen = Math.floor(
    interpolate(sec, [27.2, 30.5], [0, presentUrlTarget.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const presentTyping = sec >= 27.2 && sec < 30.6;

  const companionUrlTarget = 'g.co/companion';
  const companionTypedLen = Math.floor(
    interpolate(sec, [33.3, 36.2], [0, companionUrlTarget.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const companionTyping = sec >= 33.3 && sec < 36.3;

  const caretVisible = Math.floor(frame / 10) % 2 === 0;

  return (
    <StudioFrame
      sceneLabel="01 · Lobby Entry"
      sceneTitle="The Lobby Decision Tree"
      accentColor={COLORS.islandCyan}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Phase 1: Pre-Join Green Room Lobby inside Island */}
      {lobbyOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '105px 120px 100px',
            opacity: lobbyOpacity,
          }}
        >
          <div style={{width: 1420, height: 740}}>
            <IslandBrowser
              url="https://meet.google.com/abc-defg-hij"
              tabs={[
                {id: 'm', title: 'Meet · Q4 Roadmap Review', active: true, icon: <MeetGlyph size={16} />},
              ]}
            >
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 64,
                  padding: '40px 64px',
                }}
              >
                {/* Camera preview tile */}
                <div
                  style={{
                    width: 680,
                    height: 430,
                    borderRadius: 20,
                    background: 'linear-gradient(155deg, #1E293B 0%, #0F172A 100%)',
                    border: '1.5px solid rgba(148,163,184,0.22)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: 112,
                      height: 112,
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0EA5E9, #14B8A6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 42,
                      fontWeight: 800,
                      color: '#FFF',
                    }}
                  >
                    JR
                  </div>
                  <div style={{marginTop: 18, fontSize: 18, color: COLORS.textSecondary}}>
                    Green Room Preview · Camera ready
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 24,
                      display: 'flex',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Mic size={22} />
                    </div>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.12)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Video size={22} />
                    </div>
                  </div>
                </div>

                {/* Right lobby buttons */}
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: 390}}>
                  <div style={{fontSize: 32, fontWeight: 700, marginBottom: 6}}>Ready to join?</div>
                  <div style={{display: 'flex', gap: 14, width: '100%'}}>
                    <div
                      style={{
                        flex: 1,
                        height: 56,
                        borderRadius: 99,
                        background: joinNowWarning ? 'rgba(239,68,68,0.22)' : COLORS.meetBlue,
                        border: joinNowWarning ? `2.5px solid ${COLORS.error}` : '2.5px solid transparent',
                        color: joinNowWarning ? '#FECACA' : '#FFF',
                        fontWeight: 700,
                        fontSize: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        boxShadow: joinNowWarning
                          ? '0 0 32px rgba(239,68,68,0.65)'
                          : '0 0 24px rgba(59,130,246,0.45)',
                      }}
                    >
                      {joinNowWarning && <AlertTriangle size={18} color={COLORS.error} />}
                      <span>Join now</span>
                    </div>
                    <div
                      style={{
                        flex: 1,
                        height: 56,
                        borderRadius: 99,
                        background: 'rgba(20,184,166,0.16)',
                        border: `2px solid ${COLORS.islandTeal}`,
                        color: '#5EEAD4',
                        fontWeight: 700,
                        fontSize: 18,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      }}
                    >
                      <MonitorUp size={18} />
                      <span>Present</span>
                    </div>
                  </div>
                  <div style={{fontSize: 14, color: COLORS.textMuted, marginTop: 8}}>Other joining options</div>
                  <div
                    style={{
                      width: '100%',
                      height: 48,
                      borderRadius: 99,
                      border: '1.5px solid rgba(148,163,184,0.32)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: COLORS.textSecondary,
                      fontWeight: 600,
                      fontSize: 16,
                    }}
                  >
                    Use Companion mode
                  </div>
                  {joinNowWarning && (
                    <div
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 12,
                        background: COLORS.errorBg,
                        border: `1.5px solid ${COLORS.error}`,
                        color: '#FECACA',
                        fontSize: 13.5,
                        fontWeight: 700,
                        textAlign: 'center',
                        lineHeight: 1.35,
                      }}
                    >
                      In a conference room? DON&rsquo;T click Join now — instant feedback!
                    </div>
                  )}
                </div>
              </div>
            </IslandBrowser>
          </div>
          <div style={{position: 'absolute', bottom: 48}}>
            <CalloutBadge
              text="Pick your role at the door — not after you barge in"
              tone="island"
              fontSize={22}
            />
          </div>
        </div>
      )}

      {/* Phase 2: 3-Column Lobby Decision Diagram */}
      {frame >= treeStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '104px 60px 130px',
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em'}}>
              Choose Your Entry Path <span style={{color: COLORS.islandTeal}}>Before Entering</span>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 99,
                background: COLORS.errorBg,
                border: `1.5px solid ${COLORS.error}`,
                color: '#FECACA',
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              <XCircle size={18} />
              <span>Never click &ldquo;Join now&rdquo; inside an active conference room</span>
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 28, flex: 1}}>
            {/* COLUMN 1: Desk / Remote */}
            <div
              style={{
                borderRadius: 20,
                background: 'rgba(15,23,42,0.92)',
                border: '1.5px solid rgba(59,130,246,0.4)',
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                opacity: col1In,
                transform: `translateY(${interpolate(col1In, [0, 1], [28, 0])}px)`,
                position: 'relative',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#93C5FD',
                    padding: '4px 10px',
                    borderRadius: 99,
                    background: 'rgba(59,130,246,0.16)',
                  }}
                >
                  PATH 1 · DESK / REMOTE
                </span>
                <Video size={22} color="#60A5FA" />
              </div>

              <div style={{fontSize: 26, fontWeight: 700}}>Standard Join</div>

              <div
                style={{
                  borderRadius: 14,
                  background: '#0B1220',
                  border: '1px solid rgba(148,163,184,0.18)',
                  padding: 22,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  marginTop: 8,
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: 54,
                    borderRadius: 99,
                    background: COLORS.meetBlue,
                    color: '#FFF',
                    fontSize: 19,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(59,130,246,0.35)',
                  }}
                >
                  Join now
                </div>
                <div style={{display: 'flex', gap: 14}}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: COLORS.successBg,
                      color: '#6EE7B7',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    <Mic size={15} /> Mic ON
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 12px',
                      borderRadius: 8,
                      background: COLORS.successBg,
                      color: '#6EE7B7',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    <Video size={15} /> Cam ON
                  </span>
                </div>
              </div>

              <div style={{display: 'flex', flexDirection: 'column', gap: 10, padding: '4px 2px'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: COLORS.textSecondary}}>
                  <CheckCircle2 size={17} color="#60A5FA" style={{flexShrink: 0}} />
                  <span>Solo at desk, phone booth, or home office</span>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: COLORS.textSecondary}}>
                  <CheckCircle2 size={17} color="#60A5FA" style={{flexShrink: 0}} />
                  <span>Full laptop mic, speaker &amp; camera audio</span>
                </div>
              </div>

              <div style={{marginTop: 'auto', fontSize: 16, color: COLORS.textSecondary, lineHeight: 1.45}}>
                Use when you are the <strong style={{color: '#FFF'}}>only person</strong> on your laptop’s audio space.
              </div>
            </div>

            {/* COLUMN 2: Room + Presenting Only */}
            <div
              style={{
                borderRadius: 20,
                background: 'rgba(15,23,42,0.92)',
                border: `2px solid ${COLORS.islandTeal}`,
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                opacity: col2In,
                transform: `translateY(${interpolate(col2In, [0, 1], [28, 0])}px)`,
                boxShadow: '0 0 40px rgba(20,184,166,0.14)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#5EEAD4',
                    padding: '4px 10px',
                    borderRadius: 99,
                    background: 'rgba(20,184,166,0.16)',
                  }}
                >
                  PATH 2 · ROOM + SHARING ONLY
                </span>
                <Presentation size={22} color={COLORS.islandTeal} />
              </div>

              <div style={{fontSize: 26, fontWeight: 700}}>Direct Tab Present</div>

              {/* Wrong 2-step */}
              <div
                style={{
                  borderRadius: 12,
                  background: COLORS.errorBg,
                  border: `1.5px solid ${COLORS.errorBorder}`,
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  color: '#FCA5A5',
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                <XCircle size={20} style={{flexShrink: 0}} />
                <span style={{textDecoration: 'line-through'}}>
                  Companion mode → Present
                </span>
              </div>

              {/* Right: g.co/present in Island URL bar */}
              <div
                style={{
                  borderRadius: 14,
                  background: '#0B1220',
                  border: `1.5px solid ${COLORS.successBorder}`,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 8, color: '#6EE7B7', fontSize: 14, fontWeight: 700}}>
                  <CheckCircle2 size={18} />
                  <span>Type directly in Island URL bar:</span>
                </div>
                <div
                  style={{
                    height: 44,
                    borderRadius: 99,
                    background: '#162033',
                    border: `1.5px solid ${COLORS.islandTeal}`,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 14px',
                    gap: 10,
                  }}
                >
                  <IslandShieldIcon size={18} />
                  <span style={{fontFamily: FONTS.mono, fontSize: 19, fontWeight: 700, color: presentTypedLen > 0 ? '#FFFFFF' : COLORS.textDim}}>
                    {presentTypedLen > 0 ? (
                      <>
                        {presentUrlTarget.slice(0, presentTypedLen)}
                        {presentTyping && caretVisible ? (
                          <span style={{color: COLORS.islandTeal}}>|</span>
                        ) : null}
                      </>
                    ) : (
                      'Type URL…'
                    )}
                  </span>
                </div>
                <div style={{fontSize: 13.5, color: COLORS.textMuted}}>
                  Or click <strong style={{color: '#5EEAD4'}}>Present</strong> right from the lobby → pick an Island tab.
                </div>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'rgba(16,185,129,0.12)',
                  color: '#A7F3D0',
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                ✓ Zero mic · Zero speakers · Zero wasted click
              </div>
            </div>

            {/* COLUMN 3: Room + Participating */}
            <div
              style={{
                borderRadius: 20,
                background: 'rgba(15,23,42,0.92)',
                border: '1.5px solid rgba(139,92,246,0.45)',
                padding: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
                opacity: col3In,
                transform: `translateY(${interpolate(col3In, [0, 1], [28, 0])}px)`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#C4B5FD',
                    padding: '4px 10px',
                    borderRadius: 99,
                    background: 'rgba(139,92,246,0.16)',
                  }}
                >
                  PATH 3 · ROOM + PARTICIPATING
                </span>
                <MessageSquare size={22} color="#A78BFA" />
              </div>

              <div style={{fontSize: 26, fontWeight: 700}}>Companion Mode</div>

              <div style={{fontSize: 14.5, color: COLORS.textMuted, lineHeight: 1.4}}>
                Silent second screen when room hardware handles audio &amp; video.
              </div>

              <div
                style={{
                  height: 44,
                  borderRadius: 99,
                  background: '#162033',
                  border: '1.5px solid rgba(139,92,246,0.65)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 14px',
                  gap: 10,
                }}
              >
                <IslandShieldIcon size={18} />
                <span style={{fontFamily: FONTS.mono, fontSize: 19, fontWeight: 700, color: companionTypedLen > 0 ? '#FFFFFF' : COLORS.textDim}}>
                  {companionTypedLen > 0 ? (
                    <>
                      {companionUrlTarget.slice(0, companionTypedLen)}
                      {companionTyping && caretVisible ? (
                        <span style={{color: '#A78BFA'}}>|</span>
                      ) : null}
                    </>
                  ) : (
                    'Type URL…'
                  )}
                </span>
              </div>

              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10}}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(139,92,246,0.14)',
                    border: '1px solid rgba(139,92,246,0.35)',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#DDD6FE',
                  }}
                >
                  📍 Checked in: Room 4B
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(139,92,246,0.14)',
                    border: '1px solid rgba(139,92,246,0.35)',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#DDD6FE',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Hand size={15} /> Hand-Raise
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(139,92,246,0.14)',
                    border: '1px solid rgba(139,92,246,0.35)',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#DDD6FE',
                  }}
                >
                  💬 Chat &amp; Q&amp;A
                </div>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'rgba(139,92,246,0.14)',
                    border: '1px solid rgba(139,92,246,0.35)',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#DDD6FE',
                  }}
                >
                  📊 Live Polls
                </div>
              </div>

              <div
                style={{
                  marginTop: 'auto',
                  display: 'flex',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.28)',
                  color: '#FCA5A5',
                  fontSize: 14,
                  fontWeight: 700,
                  justifyContent: 'center',
                }}
              >
                <span style={{display: 'flex', alignItems: 'center', gap: 5}}>
                  <MicOff size={15} /> Mic OFF
                </span>
                <span>·</span>
                <span style={{display: 'flex', alignItems: 'center', gap: 5}}>
                  <VolumeX size={15} /> Speakers OFF
                </span>
              </div>
            </div>
          </div>

          {/* Bottom on-screen summary pills */}
          <div style={{display: 'flex', justifyContent: 'center', gap: 22}}>
            <CalloutBadge
              text="In a Room + Sharing Only → g.co/present"
              tone="success"
              fontSize={18}
              delay={Math.round(27.2 * fps)}
            />
            <CalloutBadge
              text="In a Room + Chat / Polls / Hand-Raise → g.co/companion"
              tone="island"
              fontSize={18}
              delay={Math.round(33.5 * fps)}
            />
          </div>
        </div>
      )}
    </StudioFrame>
  );
};
