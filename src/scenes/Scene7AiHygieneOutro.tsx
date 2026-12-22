import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Calendar, CheckCircle2, Clock, ShieldCheck} from 'lucide-react';
import {CalloutBadge} from '../components/CalloutBadge';
import {DocsIcon, GeminiSparkle, IslandShieldIcon, MeetGlyph} from '../components/Icons';
import {IslandBrowser} from '../components/IslandBrowser';
import {CaptionCue, StudioFrame} from '../components/StudioFrame';
import {COLORS, FONTS, SPRINGS} from '../components/theme';

export const Scene7AiHygieneOutro: React.FC<{cues?: CaptionCue[]; showCaptions?: boolean}> = ({
  cues,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sec = frame / fps;

  // Beat timings aligned to timings.json voiceover cues:
  // 5.5s+:  Gemini "Take notes for me" badge springs in
  // 10.8s+: "10:04 AM · Joined 4 min late" + "Summary so far" panel spring in
  // 11.3/12.1/12.9s: summary bullets stagger in
  // 17.0s+: Final 4-habit checklist holds at full opacity (disableFadeOut)
  const b1Out = interpolate(sec, [16.8, 17.4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const takeNotesStart = Math.round(5.5 * fps);
  const takeNotesIn = spring({frame: frame - takeNotesStart, fps, config: SPRINGS.snappy});
  const lateStart = Math.round(10.8 * fps);
  const latePanelIn = spring({frame: frame - lateStart, fps, config: SPRINGS.smooth});

  const checklistStart = Math.round(17.0 * fps);
  const checklistIn = spring({frame: frame - checklistStart, fps, config: SPRINGS.smooth});

  const checklistItems = [
    {num: '1', text: 'g.co/present in rooms', sub: 'Pick your role at the door'},
    {num: '2', text: 'Share Island Tabs', sub: 'Never leak PiP or desktop toasts'},
    {num: '3', text: 'Enable Spacebar PTT', sub: 'One-time toggle in Audio Settings'},
    {num: '4', text: 'Use Native Slides & Gemini', sub: 'Keep transcripts inside DLP'},
  ];

  return (
    <StudioFrame
      sceneLabel="07 · AI Hygiene"
      sceneTitle="Enterprise-Safe AI & Key Takeaways"
      accentColor={COLORS.geminiPurple}
      cues={cues}
      showCaptions={showCaptions}
      disableFadeOut
    >
      {/* Beat 1: Joining 4m late -> Gemini Summary so far */}
      {b1Out > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            padding: '104px 68px 124px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            opacity: b1Out,
          }}
        >
          <div style={{flex: 1}}>
            <IslandBrowser
              url="https://meet.google.com/architecture-sync"
              tabs={[
                {id: 'm', title: 'Architecture Sync · Live', active: true, icon: <MeetGlyph size={16} />},
              ]}
              enterpriseBadge="DLP Perimeter Active"
            >
              <div style={{height: '100%', display: 'flex', padding: 24, gap: 22, position: 'relative'}}>
                {/* Left Meeting Stage + Clock Badge */}
                <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 16}}>
                  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 40}}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 16px',
                        borderRadius: 99,
                        background: COLORS.warningBg,
                        border: `1.5px solid ${COLORS.warningBorder}`,
                        color: '#FDE68A',
                        fontFamily: FONTS.mono,
                        fontSize: 15,
                        fontWeight: 700,
                        opacity: frame >= lateStart ? latePanelIn : 0,
                        transform: `translateY(${interpolate(latePanelIn, [0, 1], [-8, 0])}px)`,
                      }}
                    >
                      <Clock size={17} />
                      <span>10:04 AM · Joined 4 min late</span>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 16px',
                        borderRadius: 99,
                        background: 'rgba(139,92,246,0.18)',
                        border: '1.5px solid rgba(139,92,246,0.6)',
                        color: '#E9D5FF',
                        fontSize: 14.5,
                        fontWeight: 700,
                        boxShadow: '0 0 24px rgba(139,92,246,0.3)',
                        opacity: frame >= takeNotesStart ? takeNotesIn : 0,
                        transform: `scale(${interpolate(takeNotesIn, [0, 1], [0.9, 1])})`,
                      }}
                    >
                      <GeminiSparkle size={18} />
                      <span>Take notes for me · Active</span>
                    </div>
                  </div>

                  {/* Mock participants + Perimeter note */}
                  <div style={{flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
                    {['Priya (Presenting)', 'Marcus', 'Elena', 'Security Eng'].map((person) => (
                      <div
                        key={person}
                        style={{
                          borderRadius: 14,
                          background: '#111827',
                          border: '1px solid rgba(148,163,184,0.18)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: '50%',
                            background: '#1E293B',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 22,
                            fontWeight: 700,
                          }}
                        >
                          {person[0]}
                        </div>
                        <span style={{fontSize: 14.5, color: COLORS.textSecondary}}>{person}</span>
                      </div>
                    ))}
                  </div>

                  {/* Calendar invite chip showing native Google Doc transcript */}
                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 12,
                      background: 'rgba(20,184,166,0.12)',
                      border: '1.5px solid rgba(20,184,166,0.38)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                      <Calendar size={20} color={COLORS.islandTeal} />
                      <span style={{fontSize: 14.5, fontWeight: 600, color: COLORS.textPrimary}}>
                        Calendar Invite Attachment:
                      </span>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 7,
                          padding: '5px 12px',
                          borderRadius: 8,
                          background: '#0F172A',
                          border: '1px solid rgba(59,130,246,0.45)',
                          fontSize: 13.5,
                          fontWeight: 600,
                          color: '#BFDBFE',
                        }}
                      >
                        <DocsIcon size={16} />
                        <span>Notes by Gemini (Doc)</span>
                      </div>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center', gap: 6, color: '#5EEAD4', fontSize: 13, fontWeight: 700}}>
                      <ShieldCheck size={16} />
                      <span>Inside Workspace DLP</span>
                    </div>
                  </div>
                </div>

                {/* Right Panel: Gemini "Summary so far" */}
                <div
                  style={{
                    width: 470,
                    borderRadius: 16,
                    background: 'linear-gradient(165deg, rgba(30,27,75,0.75) 0%, #111827 100%)',
                    border: '1.5px solid rgba(139,92,246,0.55)',
                    padding: 22,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 16,
                    boxShadow: '0 0 36px rgba(139,92,246,0.18)',
                    opacity: frame >= lateStart ? latePanelIn : 0,
                    transform: `translateX(${interpolate(latePanelIn, [0, 1], [24, 0])}px)`,
                  }}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <GeminiSparkle size={24} />
                    <span style={{fontSize: 22, fontWeight: 800}}>Summary so far</span>
                  </div>
                  <div style={{fontSize: 12.5, fontFamily: FONTS.mono, color: '#C4B5FD'}}>
                    10:00 AM – 10:04 AM · CAUGHT UP SILENTLY
                  </div>

                  {[
                    {delaySec: 11.3, text: 'Team agreed to enforce Island tab-only sharing for architecture reviews.'},
                    {delaySec: 12.1, text: 'Policy Engine migration to v4.2 targets Thursday maintenance window.'},
                    {delaySec: 12.9, text: 'Next step: Confirm Co-presenter list before Friday leadership readout.'},
                  ].map((bullet, i) => {
                    const bStart = Math.round(bullet.delaySec * fps);
                    const bIn = spring({frame: frame - bStart, fps, config: SPRINGS.snappy});
                    return (
                      <div
                        key={i}
                        style={{
                          padding: '14px 16px',
                          borderRadius: 12,
                          background: 'rgba(15,23,42,0.75)',
                          border: '1px solid rgba(148,163,184,0.16)',
                          fontSize: 15.5,
                          lineHeight: 1.5,
                          color: COLORS.textSecondary,
                          opacity: frame >= bStart ? bIn : 0,
                          transform: `translateY(${interpolate(bIn, [0, 1], [10, 0])}px)`,
                        }}
                      >
                        • {bullet.text}
                      </div>
                    );
                  })}

                  <div
                    style={{
                      marginTop: 'auto',
                      padding: '10px 14px',
                      borderRadius: 10,
                      background: COLORS.successBg,
                      border: `1px solid ${COLORS.successBorder}`,
                      color: '#A7F3D0',
                      fontSize: 13.5,
                      fontWeight: 600,
                      textAlign: 'center',
                    }}
                  >
                    ✓ No shadow-IT recorder bots needed
                  </div>
                </div>
              </div>
            </IslandBrowser>
          </div>

          <div style={{display: 'flex', justifyContent: 'center', gap: 20}}>
            <CalloutBadge
              text='Late? Read Gemini "Summary so far" — Don’t derail the room'
              tone="island"
              fontSize={18}
            />
            <CalloutBadge
              text="Keep transcripts native (No shadow-IT recorder bots)"
              tone="success"
              fontSize={18}
            />
          </div>
        </div>
      )}

      {/* Beat 2: Final 4-Line Summary Checklist Card inside Island */}
      {frame >= checklistStart && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '100px 180px 80px',
            opacity: checklistIn,
            transform: `scale(${interpolate(checklistIn, [0, 1], [0.94, 1])})`,
          }}
        >
          <div style={{width: '100%', maxWidth: 1320, height: 680}}>
            <IslandBrowser
              url="https://meet.google.com/island-cheatsheet"
              tabs={[
                {id: 'c', title: 'Google Meet · Quick Checklist', active: true, icon: <IslandShieldIcon size={15} />},
              ]}
            >
              <div
                style={{
                  height: '100%',
                  padding: '44px 64px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 28,
                  background:
                    'radial-gradient(circle at 20% 20%, rgba(20,184,166,0.16), transparent 50%), radial-gradient(circle at 80% 80%, rgba(139,92,246,0.14), transparent 50%)',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: COLORS.islandTeal,
                        letterSpacing: '0.06em',
                        marginBottom: 8,
                      }}
                    >
                      GOOGLE MEET · ISLAND ENTERPRISE EDITION
                    </div>
                    <div style={{fontSize: 40, fontWeight: 800, letterSpacing: '-0.025em'}}>
                      4 Habits to Keep Forever
                    </div>
                  </div>
                  <IslandShieldIcon size={64} glow />
                </div>

                <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
                  {checklistItems.map((item, idx) => {
                    const itemSpring = spring({
                      frame: frame - (checklistStart + 10 + idx * 9),
                      fps,
                      config: SPRINGS.snappy,
                    });
                    return (
                      <div
                        key={item.num}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '18px 26px',
                          borderRadius: 16,
                          background: 'rgba(15,23,42,0.9)',
                          border: `1.5px solid ${COLORS.islandGlow}`,
                          opacity: itemSpring,
                          transform: `translateX(${interpolate(itemSpring, [0, 1], [-24, 0])}px)`,
                        }}
                      >
                        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                          <span
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 12,
                              background: 'linear-gradient(135deg, #14B8A6, #0EA5E9)',
                              color: '#04121E',
                              fontFamily: FONTS.mono,
                              fontSize: 22,
                              fontWeight: 800,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            {item.num}
                          </span>
                          <span style={{fontSize: 26, fontWeight: 800, color: '#FFFFFF'}}>
                            {item.text}
                          </span>
                        </div>
                        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                          <span style={{fontSize: 16, color: COLORS.textMuted}}>{item.sub}</span>
                          <CheckCircle2 size={24} color={COLORS.success} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </IslandBrowser>
          </div>
        </div>
      )}
    </StudioFrame>
  );
};
