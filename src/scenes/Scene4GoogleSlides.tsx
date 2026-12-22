import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  PenTool,
  UserPlus,
  Users,
} from 'lucide-react';
import {AnimatedCursor} from '../components/AnimatedCursor';
import {CalloutBadge} from '../components/CalloutBadge';
import {MeetGlyph, SlidesIcon} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene4GoogleSlides: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 0.0–13.5s:  Phase 1 — Google Slides toolbar without Meet shortcut ("Don't do that." ends 13.51s)
  // 13.5s+:     Phase 2 — Native Slides Presenter Studio inside Meet
  // 23.6s+:     Co-presenter added (cursor clicks at 23.5s)
  // 30.6s+:     Disappearing Ink draws around Policy Engine & fades over 3s
  const p1Opacity = interpolate(sec, [13.2, 13.8], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const studioStart = Math.round(13.5 * fps);
  const studioIn = spring({frame: frame - studioStart, fps, config: SPRINGS.smooth});

  const coPresenterActive = sec >= 23.6;
  const inkStart = Math.round(30.6 * fps);
  const inkDraw = interpolate(frame, [inkStart, inkStart + 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // Disappearing ink fades cleanly over 3 seconds (90 frames) after finishing draw
  const inkFade = interpolate(frame, [inkStart + 42, inkStart + 132], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const currentSlide = coPresenterActive ? 4 : 3;

  return (
    <StudioFrame
      sceneLabel="04 · Slides Studio"
      sceneTitle="Pro Google Slides Delivery Inside Island"
      accentColor={COLORS.slidesYellow}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Phase 1: Google Slides Header inside Island — NO Meet camera shortcut icon */}
      {p1Opacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '108px 96px 124px',
            gap: 28,
            opacity: p1Opacity,
          }}
        >
          <div style={{width: 1460, height: 480}}>
            <IslandBrowser
              url="https://docs.google.com/presentation/d/q4-platform-arch"
              tabs={[
                {id: 'sl', title: 'Platform Architecture.slides', active: true, icon: <SlidesIcon size={16} />},
                {id: 'mt', title: 'Meet · Eng Review', icon: <MeetGlyph size={16} />},
              ]}
            >
              <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
              {/* Google Slides top-right header — strictly Comments, Slideshow, Share, Avatar */}
              <div
                style={{
                  height: 76,
                  flexShrink: 0,
                  background: '#111827',
                  borderBottom: '1px solid rgba(148,163,184,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 28px',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  <SlidesIcon size={32} />
                  <div>
                    <div style={{fontSize: 19, fontWeight: 700}}>Platform Architecture Deck</div>
                    <div style={{fontSize: 12.5, color: COLORS.textMuted}}>
                      File · Edit · View · Insert · Format · Slide
                    </div>
                  </div>
                </div>

                {/* Top-right controls (NO Meet shortcut camera icon anywhere!) */}
                <div style={{display: 'flex', alignItems: 'center', gap: 14, position: 'relative'}}>
                  <div
                    style={{
                      width: 120,
                      height: 40,
                      borderRadius: 99,
                      border: '1.5px dashed rgba(245,158,11,0.75)',
                      background: 'rgba(245,158,11,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      color: '#FCD34D',
                      textAlign: 'center',
                    }}
                  >
                    SUPPRESSED
                  </div>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: COLORS.textSecondary,
                    }}
                  >
                    <MessageSquare size={19} />
                  </div>
                  <div
                    style={{
                      padding: '8px 18px',
                      borderRadius: 99,
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      fontWeight: 600,
                      fontSize: 14.5,
                    }}
                  >
                    Slideshow
                  </div>
                  <div
                    style={{
                      padding: '8px 20px',
                      borderRadius: 99,
                      background: COLORS.meetBlue,
                      color: '#FFF',
                      fontWeight: 700,
                      fontSize: 14.5,
                    }}
                  >
                    Share
                  </div>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: COLORS.islandTeal,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: 14,
                    }}
                  >
                    JR
                  </div>
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 32,
                  padding: 36,
                }}
              >
                <div
                  style={{
                    padding: '22px 28px',
                    borderRadius: 16,
                    background: 'rgba(245,158,11,0.1)',
                    border: `1.5px solid ${COLORS.warningBorder}`,
                    maxWidth: 740,
                    textAlign: 'center',
                    fontSize: 21,
                    lineHeight: 1.5,
                    color: '#FEF3C7',
                  }}
                >
                  Island enterprise headers suppress the Slides-to-Meet toolbar shortcut.
                  <br />
                  <strong style={{color: '#FFFFFF'}}>
                    Don&rsquo;t share the raw Slides editor window — share the tab from inside Meet.
                  </strong>
                </div>
              </div>
              </div>
            </IslandBrowser>
          </div>
        </div>
      )}

      {/* Phase 2: Meet Split Presenter Studio */}
      {frame >= studioStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '98px 52px 118px',
            opacity: studioIn,
            transform: `scale(${interpolate(studioIn, [0, 1], [0.96, 1])})`,
          }}
        >
          <IslandBrowser
            url="https://meet.google.com/eng-arch-review"
            tabs={[
              {id: 'm', title: 'Meet · Presenter Studio', active: true, icon: <MeetGlyph size={16} />},
              {id: 's', title: 'Platform Architecture.slides', sharing: true, icon: <SlidesIcon size={15} />},
            ]}
            sharingBanner={{
              sharingLabel: 'Presenting Google Slides tab natively inside Meet',
              showSwitchButton: false,
            }}
          >
            <div style={{height: '100%', display: 'flex', padding: 20, gap: 18, position: 'relative'}}>
              {/* Main Slide Stage */}
              <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 12}}>
                <div
                  style={{
                    flex: 1,
                    borderRadius: 14,
                    background: 'linear-gradient(145deg, #111A2E 0%, #0B1220 100%)',
                    border: '1.5px solid rgba(148,163,184,0.22)',
                    padding: 36,
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 13,
                        color: COLORS.slidesYellow,
                        fontWeight: 700,
                        marginBottom: 8,
                      }}
                    >
                      SLIDE {currentSlide} OF 12 · LIVE ARCHITECTURE
                    </div>
                    <div style={{fontSize: 32, fontWeight: 800, color: '#FFF'}}>
                      {coPresenterActive ? 'Regional Failover Topology' : 'Edge-to-Core Request Flow'}
                    </div>
                  </div>

                  {/* Diagram with Microservice Nodes */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-around',
                      position: 'relative',
                      padding: '24px 0',
                    }}
                  >
                    {['Edge Proxy', 'Token Broker', 'Policy Engine', 'Audit Stream'].map((node, i) => (
                      <React.Fragment key={node}>
                        <div
                          style={{
                            width: 195,
                            height: 122,
                            borderRadius: 14,
                            background: i === 2 ? 'rgba(20,184,166,0.18)' : '#1E293B',
                            border: `2px solid ${i === 2 ? COLORS.islandTeal : 'rgba(56,189,248,0.4)'}`,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            position: 'relative',
                          }}
                        >
                          <span style={{fontFamily: FONTS.mono, fontSize: 11.5, color: COLORS.textMuted}}>
                            NODE 0{i + 1}
                          </span>
                          <span style={{fontSize: 18, fontWeight: 700}}>{node}</span>

                          {/* Disappearing Ink animated circle centered tightly around Policy Engine */}
                          {i === 2 && frame >= inkStart && inkFade > 0 && (
                            <svg
                              style={{
                                position: 'absolute',
                                left: '50%',
                                top: '50%',
                                width: 274,
                                height: 196,
                                transform: 'translate(-50%, -50%)',
                                pointerEvents: 'none',
                                opacity: inkFade,
                              }}
                              viewBox="0 0 274 196"
                            >
                              <ellipse
                                cx="137"
                                cy="98"
                                rx="122"
                                ry="80"
                                fill="none"
                                stroke="#F59E0B"
                                strokeWidth="7"
                                strokeLinecap="round"
                                strokeDasharray="650"
                                strokeDashoffset={650 * (1 - inkDraw)}
                                style={{filter: 'drop-shadow(0 0 14px rgba(245,158,11,0.85))'}}
                              />
                            </svg>
                          )}
                        </div>
                        {i < 3 && (
                          <div style={{width: 34, height: 3, background: COLORS.islandCyan, borderRadius: 9}} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Native bottom slide controls + annotation bar */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid rgba(148,163,184,0.16)',
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ChevronLeft size={20} />
                      </div>
                      <span style={{fontFamily: FONTS.mono, fontSize: 15, fontWeight: 700}}>
                        {currentSlide} / 12
                      </span>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: '#1E293B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <ChevronRight size={20} />
                      </div>
                    </div>

                    {/* Disappearing Ink Tool Pill */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '7px 14px',
                        borderRadius: 99,
                        background: frame >= inkStart ? COLORS.warningBg : 'rgba(255,255,255,0.06)',
                        border: `1.5px solid ${frame >= inkStart ? COLORS.warning : 'rgba(148,163,184,0.22)'}`,
                        color: frame >= inkStart ? '#FCD34D' : COLORS.textSecondary,
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      <PenTool size={15} />
                      <span>
                        Disappearing Ink {frame >= inkStart && inkFade > 0.05 ? '· fades in 3s' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Docked Panel: Speaker Notes + Co-presenters */}
              <div
                style={{
                  width: 390,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {/* Private Speaker Notes */}
                <div
                  style={{
                    flex: 1,
                    borderRadius: 14,
                    background: '#111827',
                    border: '1px solid rgba(148,163,184,0.2)',
                    padding: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 14,
                      fontWeight: 700,
                      color: COLORS.slidesYellow,
                    }}
                  >
                    <span>PRIVATE SPEAKER NOTES</span>
                    <span style={{fontSize: 11, fontFamily: FONTS.mono, color: COLORS.textMuted}}>
                      ONLY YOU
                    </span>
                  </div>
                  <div style={{fontSize: 15.5, color: COLORS.textSecondary, lineHeight: 1.55}}>
                    • Call out p99 latency drop after moving Policy Engine behind Island headers.
                    <br />
                    <br />
                    • Hand slide 4 over to Priya (co-presenter) for failover test numbers.
                    <br />
                    <br />
                    • Remind team: zero 3rd-party recorder extensions needed.
                  </div>
                </div>

                {/* People Panel / Co-Presenter Assignment */}
                <div
                  style={{
                    borderRadius: 14,
                    background: '#111827',
                    border: `1.5px solid ${coPresenterActive ? COLORS.successBorder : 'rgba(148,163,184,0.2)'}`,
                    padding: '16px 16px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 14.5, fontWeight: 700}}>
                    <Users size={17} color={COLORS.islandTeal} />
                    <span>People · Co-Presenters</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: coPresenterActive ? COLORS.successBg : '#1E293B',
                    }}
                  >
                    <span style={{fontSize: 15, fontWeight: 600}}>Priya Nair</span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 99,
                        background: coPresenterActive ? COLORS.success : 'rgba(59,130,246,0.22)',
                        color: coPresenterActive ? '#052E16' : '#93C5FD',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <UserPlus size={13} />
                      {coPresenterActive ? 'Co-presenter ✓' : 'Add co-presenter'}
                    </span>
                  </div>

                  {coPresenterActive && (
                    <div
                      style={{
                        textAlign: 'center',
                        fontFamily: FONTS.mono,
                        fontSize: 12.5,
                        color: '#FCA5A5',
                        textDecoration: 'line-through',
                      }}
                    >
                      &ldquo;Next slide, please&rdquo; × 20
                    </div>
                  )}
                </div>
              </div>

              <AnimatedCursor
                visibleFrom={Math.round(21.8 * fps)}
                visibleTo={Math.round(31.2 * fps)}
                keyframes={[
                  {frame: Math.round(21.8 * fps), x: 1120, y: 510},
                  {frame: Math.round(23.5 * fps), x: 1620, y: 615, click: true},
                  {frame: Math.round(30.5 * fps), x: 1180, y: 655, click: true},
                ]}
              />
            </div>
          </IslandBrowser>
        </div>
      )}

      {/* Bottom On-Screen Callouts */}
      <div
        style={{
          position: 'absolute',
          bottom: 36,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        <CalloutBadge
          text="Share Slides Tab → Native Speaker Notes + Controls"
          tone="island"
          fontSize={17.5}
          delay={studioStart}
        />
        <CalloutBadge
          text='Add Co-Presenters (No more "Next slide, please")'
          tone="success"
          fontSize={17.5}
          delay={Math.round(22.0 * fps)}
        />
        <CalloutBadge
          text="Use Disappearing Ink for live walkthroughs"
          tone="warning"
          fontSize={17.5}
          delay={Math.round(29.8 * fps)}
        />
      </div>
    </StudioFrame>
  );
};
