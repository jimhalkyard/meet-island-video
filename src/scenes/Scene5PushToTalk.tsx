import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CheckCircle2, Mic, MicOff, Settings, Video} from 'lucide-react';
import {AnimatedCursor} from '../components/AnimatedCursor';
import {CalloutBadge} from '../components/CalloutBadge';
import {MeetGlyph} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {KeycapOverlay} from '../components/KeycapOverlay';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene5PushToTalk: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 0.0–21.2s:  Audio Settings with Push-to-Talk OFF BY DEFAULT
  // 19.4–21.2s: Cursor glides in & toggles Push-to-Talk ON ("Open Audio Settings once...")
  // 23.5s+:     Tactile floating keycap stage (Spacebar, Cmd/Ctrl+D, Cmd/Ctrl+E)
  const settingsOut = interpolate(sec, [23.2, 23.8], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const toggleOn = sec >= 21.3;
  const keyStageStart = Math.round(23.5 * fps);
  const keyStageIn = spring({frame: frame - keyStageStart, fps, config: SPRINGS.smooth});

  const spacePressed = sec >= 23.7 && sec <= 25.2;
  const cmdDPressed = sec >= 25.3 && sec <= 27.1;
  const cmdEPressed = sec >= 27.2 && sec <= 29.6;

  const meterBars = Array.from({length: 14}, (_, i) => {
    const active = spacePressed ? Math.sin(frame * 0.6 + i * 0.8) * 0.5 + 0.5 : 0.08;
    return Math.max(8, active * 46);
  });

  return (
    <StudioFrame
      sceneLabel="05 · Push-to-Talk"
      sceneTitle="Opt-In Muscle Memory & Keyboard Shortcuts"
      accentColor={COLORS.success}
      cues={cues}
      showCaptions={showCaptions}
    >
      {/* Beat 1: Meet More (⋮) > Settings > Audio inside Island */}
      {settingsOut > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '108px 140px 124px',
            opacity: settingsOut,
          }}
        >
          <div style={{width: 1280, height: 670, position: 'relative'}}>
            <IslandBrowser
              url="https://meet.google.com/settings/audio"
              tabs={[
                {id: 'm', title: 'Google Meet · Audio Settings', active: true, icon: <MeetGlyph size={16} />},
              ]}
            >
              <div style={{height: '100%', display: 'flex', padding: 28, gap: 28}}>
                {/* Left nav */}
                <div
                  style={{
                    width: 240,
                    borderRight: '1px solid rgba(148,163,184,0.16)',
                    paddingRight: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: 20,
                      fontWeight: 700,
                      marginBottom: 12,
                    }}
                  >
                    <Settings size={22} color={COLORS.islandTeal} />
                    <span>Settings</span>
                  </div>
                  {['Audio', 'Video', 'General', 'Captions'].map((tab) => (
                    <div
                      key={tab}
                      style={{
                        padding: '12px 16px',
                        borderRadius: 10,
                        background: tab === 'Audio' ? 'rgba(20,184,166,0.16)' : 'transparent',
                        color: tab === 'Audio' ? '#5EEAD4' : COLORS.textMuted,
                        fontWeight: tab === 'Audio' ? 700 : 500,
                        fontSize: 16,
                      }}
                    >
                      {tab}
                    </div>
                  ))}
                </div>

                {/* Right Audio Settings Panel */}
                <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 24, padding: '8px 16px'}}>
                  <div style={{fontFamily: FONTS.mono, fontSize: 13.5, color: COLORS.textMuted}}>
                    MORE (⋮) &gt; SETTINGS &gt; AUDIO · SAVED TO ISLAND PROFILE
                  </div>

                  {/* Noise cancellation */}
                  <div
                    style={{
                      padding: '22px 26px',
                      borderRadius: 16,
                      background: '#111827',
                      border: '1px solid rgba(148,163,184,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{fontSize: 21, fontWeight: 700}}>Noise cancellation</div>
                      <div style={{fontSize: 15, color: COLORS.textMuted, marginTop: 4}}>
                        Filter out keyboard typing &amp; ambient background noise
                      </div>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                      <CheckCircle2 size={20} color={COLORS.success} />
                      <div
                        style={{
                          width: 66,
                          height: 36,
                          borderRadius: 99,
                          background: COLORS.success,
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            background: '#FFF',
                            position: 'absolute',
                            top: 5,
                            right: 5,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Push to talk — highlight toggle */}
                  <div
                    style={{
                      padding: '26px 26px',
                      borderRadius: 16,
                      background: toggleOn ? COLORS.successBg : 'rgba(239,68,68,0.1)',
                      border: `2.5px solid ${toggleOn ? COLORS.success : COLORS.error}`,
                      boxShadow: toggleOn
                        ? '0 0 42px rgba(16,185,129,0.26)'
                        : '0 0 28px rgba(239,68,68,0.16)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                        <span style={{fontSize: 24, fontWeight: 800, color: '#FFF'}}>Push to talk</span>
                        <span
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 12.5,
                            fontWeight: 700,
                            padding: '4px 10px',
                            borderRadius: 99,
                            background: toggleOn ? 'rgba(16,185,129,0.24)' : 'rgba(239,68,68,0.24)',
                            color: toggleOn ? '#6EE7B7' : '#FCA5A5',
                          }}
                        >
                          {toggleOn ? 'ENABLED ✓' : 'OFF BY DEFAULT!'}
                        </span>
                      </div>
                      <div style={{fontSize: 16, color: COLORS.textSecondary, marginTop: 6}}>
                        Hold the Spacebar to unmute your mic while speaking
                      </div>
                    </div>

                    <div
                      style={{
                        width: 74,
                        height: 40,
                        borderRadius: 99,
                        background: toggleOn ? COLORS.success : '#334155',
                        border: `2px solid ${toggleOn ? '#6EE7B7' : '#64748B'}`,
                        position: 'relative',
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: '#FFF',
                          position: 'absolute',
                          top: 3,
                          left: toggleOn ? 37 : 4,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </IslandBrowser>

            <AnimatedCursor
              visibleFrom={Math.round(19.4 * fps)}
              visibleTo={Math.round(22.2 * fps)}
              keyframes={[
                {frame: Math.round(19.4 * fps), x: 860, y: 260},
                {frame: Math.round(21.2 * fps), x: 1140, y: 348, click: true},
              ]}
            />
          </div>
        </div>
      )}

      {/* Beat 2: Tactile Floating Keycap Stage */}
      {frame >= keyStageStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '108px 96px 132px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 44,
            opacity: keyStageIn,
          }}
        >
          {/* Status indicator pill synced to Spacebar hold */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 30px',
              borderRadius: 99,
              background: spacePressed ? COLORS.successBg : 'rgba(15,23,42,0.9)',
              border: `2px solid ${spacePressed ? COLORS.success : 'rgba(148,163,184,0.28)'}`,
              boxShadow: spacePressed ? '0 0 40px rgba(16,185,129,0.4)' : undefined,
            }}
          >
            {spacePressed ? (
              <Mic size={26} color={COLORS.success} />
            ) : (
              <MicOff size={26} color={COLORS.error} />
            )}
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: spacePressed ? '#6EE7B7' : COLORS.textSecondary,
              }}
            >
              {spacePressed ? 'Temporarily unmuted' : 'Muted · Hold Spacebar to speak'}
            </span>
            <div style={{display: 'flex', alignItems: 'center', gap: 4, height: 42, marginLeft: 8}}>
              {meterBars.map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 6,
                    height: h,
                    borderRadius: 99,
                    background: spacePressed ? COLORS.success : '#334155',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Spacebar Keycap */}
          <KeycapOverlay
            keys={[{label: 'SPACEBAR', sublabel: spacePressed ? 'HOLDING…' : 'HOLD TO SPEAK', width: 520}]}
            pressed={spacePressed}
            accent="green"
            height={98}
            fontSize={28}
          />

          {/* Cmd/Ctrl + D and Cmd/Ctrl + E */}
          <div style={{display: 'flex', gap: 72, marginTop: 12}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
              <KeycapOverlay
                keys={[
                  {label: '⌘ Cmd', sublabel: 'Ctrl', width: 130},
                  {label: 'D', sublabel: 'Mic', width: 88},
                ]}
                pressed={cmdDPressed}
                accent="teal"
              />
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: cmdDPressed ? 'rgba(20,184,166,0.22)' : 'rgba(15,23,42,0.8)',
                  color: cmdDPressed ? '#5EEAD4' : COLORS.textMuted,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                <Mic size={16} /> Toggle Microphone
              </div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
              <KeycapOverlay
                keys={[
                  {label: '⌘ Cmd', sublabel: 'Ctrl', width: 130},
                  {label: 'E', sublabel: 'Cam', width: 88},
                ]}
                pressed={cmdEPressed}
                accent="blue"
              />
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: cmdEPressed ? 'rgba(14,165,233,0.22)' : 'rgba(15,23,42,0.8)',
                  color: cmdEPressed ? '#7DD3FC' : COLORS.textMuted,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                <Video size={16} /> Toggle Camera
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
          text='Settings > Audio > Enable "Push to talk" (OFF by default!)'
          tone="warning"
          fontSize={18}
        />
        <CalloutBadge
          text="Hold Spacebar: Speak | Cmd/Ctrl + D: Mic | Cmd/Ctrl + E: Cam"
          tone="island"
          fontSize={18}
          delay={keyStageStart}
        />
      </div>
    </StudioFrame>
  );
};
