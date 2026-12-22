import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CheckCircle2, MessageSquare, ShieldAlert, XCircle} from 'lucide-react';
import {AnimatedCursor} from '../components/AnimatedCursor';
import {CalloutBadge} from '../components/CalloutBadge';
import {IslandShieldIcon, SlidesIcon} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene3TabSharingPip: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 14.5s:  Slack toast leak pops in on left
  // 19.5s:  macOS permission dialog pops in ("Worse, full-screen capture...")
  // 38.6s:  User switches to Architecture Doc tab ("Need to hop across tabs?")
  // 41.7s:  User clicks "Share this tab instead" (button hides once shared)
  // 44.8s:  Auto-PiP inset appears ("disable Automatic Picture-in-Picture...")
  // 47.8s:  Auto-PiP toggle switches OFF
  const slackStart = Math.round(14.5 * fps);
  const permStart = Math.round(19.5 * fps);
  const slackPop = spring({frame: frame - slackStart, fps, config: SPRINGS.bouncy});
  const permPop = spring({frame: frame - permStart, fps, config: SPRINGS.snappy});
  const viewingSecondTab = sec >= 38.6;
  const switchTabActive = sec >= 41.7;
  const insetStart = Math.round(44.8 * fps);
  const insetSpring = spring({frame: frame - insetStart, fps, config: SPRINGS.smooth});
  const autoPipOff = sec >= 47.8;

  return (
    <StudioFrame
      sceneLabel="03 · Tab Sharing"
      sceneTitle="Tab-First Sharing & Killing the Floating Mini-Meet"
      accentColor={COLORS.islandTeal}
      cues={cues}
      showCaptions={showCaptions}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '102px 48px 118px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 32,
        }}
      >
        {/* LEFT: WRONG (Entire Screen) */}
        <div
          style={{
            borderRadius: 20,
            background: 'rgba(26,14,18,0.88)',
            border: `2px solid ${COLORS.errorBorder}`,
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, color: '#FCA5A5', fontSize: 22, fontWeight: 800}}>
              <XCircle size={24} color={COLORS.error} />
              <span>Entire Screen · WRONG</span>
            </div>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                color: '#FECACA',
                padding: '4px 10px',
                borderRadius: 99,
                background: COLORS.errorBg,
                border: `1px solid ${COLORS.errorBorder}`,
              }}
            >
              OS COMPOSITOR CAPTURE
            </span>
          </div>

          {/* Code diff viewport with leaking overlays */}
          <div
            style={{
              flex: 1,
              borderRadius: 14,
              background: '#0B1220',
              border: '1px solid rgba(148,163,184,0.2)',
              padding: '20px 22px',
              fontFamily: FONTS.mono,
              fontSize: 14.5,
              lineHeight: 1.72,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{color: COLORS.textMuted, marginBottom: 12}}>auth-service.ts — diff</div>
            <div style={{color: '#94A3B8'}}> 12  export function verifyToken(jwt: string) {'{'}</div>
            <div style={{color: '#FCA5A5', background: 'rgba(239,68,68,0.14)', padding: '0 6px'}}>
              -13    return legacyDecode(jwt);
            </div>
            <div style={{color: '#6EE7B7', background: 'rgba(16,185,129,0.14)', padding: '0 6px'}}>
              +13    return verifyEnterpriseJwt(jwt, issuer);
            </div>
            <div style={{color: '#94A3B8'}}> 14  {'}'}</div>
            <div style={{color: '#94A3B8', marginTop: 12}}> 15  export function checkPolicy(ctx: Policy) {'{'}</div>
            <div style={{color: '#94A3B8'}}> 16    if (!ctx.managedBrowser) throw Forbidden;</div>
            <div style={{color: '#6EE7B7', background: 'rgba(16,185,129,0.14)', padding: '0 6px'}}>
              +17    return auditLog.record(ctx.sessionId);
            </div>
            <div style={{color: '#94A3B8'}}> 18  {'}'}</div>

            {/* Obstructive Floating Mini-Meet PiP */}
            <div
              style={{
                position: 'absolute',
                right: 26,
                top: 90,
                width: 240,
                height: 162,
                borderRadius: 14,
                background: '#111827',
                border: `2.5px solid ${COLORS.error}`,
                boxShadow: '0 18px 40px rgba(0,0,0,0.85)',
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{fontSize: 10.5, fontFamily: FONTS.mono, color: '#FCA5A5', fontWeight: 700}}>
                Floating Auto-PiP Window
              </div>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, flex: 1, margin: '8px 0'}}>
                {['AM', 'KT'].map((i) => (
                  <div
                    key={i}
                    style={{
                      background: '#1E293B',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    {i}
                  </div>
                ))}
              </div>
              <div style={{fontSize: 10.5, color: '#FFF', background: COLORS.error, borderRadius: 6, textAlign: 'center', padding: 2}}>
                Leaked to remote viewers!
              </div>
            </div>

            {/* Slack Toast Leak */}
            {frame >= slackStart && (
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 16,
                  width: 280,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: '#1E293B',
                  border: '1.5px solid rgba(245,158,11,0.6)',
                  boxShadow: '0 14px 30px rgba(0,0,0,0.7)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  transform: `translateY(${interpolate(slackPop, [0, 1], [-40, 0])}px)`,
                  opacity: slackPop,
                }}
              >
                <MessageSquare size={18} color={COLORS.warning} />
                <div style={{fontFamily: FONTS.sans, fontSize: 12.5}}>
                  <div style={{fontWeight: 700, color: '#FFF'}}>DM · Private Message</div>
                  <div style={{color: COLORS.textMuted}}>Hey, can we talk about budget?</div>
                </div>
              </div>
            )}

            {/* macOS Screen Recording Permission Dialog for Island.app */}
            {frame >= permStart && (
              <div
                style={{
                  position: 'absolute',
                  left: 24,
                  bottom: 20,
                  width: 410,
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: '#1F2937',
                  border: '1.5px solid rgba(239,68,68,0.5)',
                  boxShadow: '0 20px 44px rgba(0,0,0,0.85)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  opacity: permPop,
                  transform: `translateY(${interpolate(permPop, [0, 1], [18, 0])}px)`,
                  fontFamily: FONTS.sans,
                }}
              >
                <IslandShieldIcon size={30} />
                <div>
                  <div style={{fontSize: 13.5, fontWeight: 700, color: '#FFF', marginBottom: 4}}>
                    Island.app Screen Recording Permission
                  </div>
                  <div style={{fontSize: 12, color: COLORS.textSecondary, lineHeight: 1.4}}>
                    Restart required · Collides with Island DLP rules
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: RIGHT (Island Tab) */}
        <div
          style={{
            borderRadius: 20,
            background: 'rgba(10,24,28,0.9)',
            border: `2px solid ${COLORS.successBorder}`,
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            position: 'relative',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10, color: '#6EE7B7', fontSize: 22, fontWeight: 800}}>
              <CheckCircle2 size={24} color={COLORS.success} />
              <span>Island Tab · RIGHT</span>
            </div>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                color: '#A7F3D0',
                padding: '4px 10px',
                borderRadius: 99,
                background: COLORS.successBg,
                border: `1px solid ${COLORS.successBorder}`,
              }}
            >
              BROWSER CONTAINER
            </span>
          </div>

          <div style={{flex: 1, minHeight: 0}}>
            <IslandBrowser
              url={viewingSecondTab ? 'https://docs.google.com/architecture-v4' : 'https://slides.google.com/q4-review'}
              tabs={[
                {
                  id: 's1',
                  title: 'Q4 Review Deck',
                  active: !viewingSecondTab,
                  sharing: !switchTabActive,
                  icon: <SlidesIcon size={15} />,
                },
                {
                  id: 's2',
                  title: 'Architecture Doc',
                  active: viewingSecondTab,
                  sharing: switchTabActive,
                  icon: <IslandShieldIcon size={14} />,
                },
              ]}
              sharingBanner={{
                sharingLabel: switchTabActive
                  ? 'Sharing "Architecture Doc" to meet.google.com'
                  : 'Sharing "Q4 Review Deck" to meet.google.com',
                showSwitchButton: viewingSecondTab && !switchTabActive,
                switchHighlighted: sec >= 40.2 && sec < 41.7,
              }}
            >
              <div
                style={{
                  height: '100%',
                  padding: 28,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 16,
                  background: 'radial-gradient(circle at 80% 20%, rgba(16,185,129,0.12), transparent 55%)',
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#6EE7B7',
                  }}
                >
                  {switchTabActive ? 'TAB SWITCHED IN 1 CLICK' : 'REMOTE VIEWER SEES FULL-BLEED CONTENT'}
                </div>
                <div style={{fontSize: 28, fontWeight: 800, color: COLORS.textPrimary}}>
                  {switchTabActive ? 'Architecture Spec v4.2' : 'Razor-Sharp Slide Presentation'}
                </div>
                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 8}}>
                  {[
                    'Zero floating PiP leak',
                    'Zero Slack toast leak',
                    'Smoother frame rate',
                    'Inside Island DLP boundary',
                  ].map((item) => (
                    <div
                      key={item}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 10,
                        background: COLORS.successBg,
                        border: `1px solid ${COLORS.successBorder}`,
                        color: '#D1FAE5',
                        fontSize: 14.5,
                        fontWeight: 600,
                      }}
                    >
                      ✓ {item}
                    </div>
                  ))}
                </div>
              </div>
            </IslandBrowser>
          </div>

          <AnimatedCursor
            visibleFrom={Math.round(39.2 * fps)}
            visibleTo={Math.round(42.2 * fps)}
            keyframes={[
              {frame: Math.round(39.2 * fps), x: 520, y: 340},
              {frame: Math.round(41.5 * fps), x: 682, y: 184, click: true},
            ]}
          />
        </div>
      </div>

      {/* Inset Callout: Automatic Picture-in-Picture Toggle */}
      {frame >= insetStart && (
        <div
          style={{
            position: 'absolute',
            right: 68,
            bottom: 128,
            width: 560,
            padding: '18px 22px',
            borderRadius: 16,
            background: 'rgba(15,23,42,0.97)',
            border: `2px solid ${COLORS.islandCyan}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            opacity: insetSpring,
            transform: `translateY(${interpolate(insetSpring, [0, 1], [24, 0])}px)`,
            zIndex: 60,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <ShieldAlert size={28} color={COLORS.islandCyan} />
            <div>
              <div style={{fontFamily: FONTS.mono, fontSize: 12, color: COLORS.islandCyan, fontWeight: 700}}>
                MEET SETTINGS &gt; GENERAL
              </div>
              <div style={{fontSize: 17, fontWeight: 700, color: '#FFF'}}>
                Automatic picture-in-picture
              </div>
              <div style={{fontSize: 13, color: COLORS.textMuted}}>
                Toggle OFF when sharing a local IDE window
              </div>
            </div>
          </div>

          {/* Animated Toggle Switch */}
          <div
            style={{
              width: 62,
              height: 34,
              borderRadius: 99,
              background: autoPipOff ? '#334155' : COLORS.meetBlue,
              border: `2px solid ${autoPipOff ? '#64748B' : '#93C5FD'}`,
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: '#FFF',
                position: 'absolute',
                top: 3,
                left: autoPipOff ? 4 : 30,
              }}
            />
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
        <CalloutBadge text="Default to: Present Now → Island Tab" tone="success" fontSize={18} />
        <CalloutBadge
          text='Switch tabs seamlessly with "Share this tab instead"'
          tone="island"
          fontSize={18}
          delay={Math.round(38.6 * fps)}
        />
        <CalloutBadge
          text="IDE Window? Toggle off Auto-PiP"
          tone="warning"
          fontSize={18}
          delay={insetStart}
        />
      </div>
    </StudioFrame>
  );
};
