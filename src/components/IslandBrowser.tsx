import React from 'react';
import {ArrowLeft, ArrowRight, Lock, RotateCw, ShieldCheck} from 'lucide-react';
import {IslandShieldIcon} from './Icons';
import {COLORS, FONTS} from './theme';

export interface BrowserTab {
  id: string;
  title: string;
  active?: boolean;
  icon?: React.ReactNode;
  sharing?: boolean;
}

export interface SharingBannerProps {
  sharingLabel: string;
  showSwitchButton?: boolean;
  switchHighlighted?: boolean;
  onLabel?: string;
}

export const IslandBrowser: React.FC<{
  tabs: BrowserTab[];
  url: string;
  width?: number | string;
  height?: number | string;
  sharingBanner?: SharingBannerProps;
  enterpriseBadge?: string;
  style?: React.CSSProperties;
  contentStyle?: React.CSSProperties;
  children: React.ReactNode;
}> = ({
  tabs,
  url,
  width = '100%',
  height = '100%',
  sharingBanner,
  enterpriseBadge = 'Island Enterprise',
  style,
  contentStyle,
  children,
}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 16,
        overflow: 'hidden',
        background: '#0F172A',
        border: '1.5px solid rgba(148,163,184,0.26)',
        boxShadow:
          '0 32px 80px rgba(0,0,0,0.62), 0 0 0 1px rgba(20,184,166,0.12)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: FONTS.sans,
        position: 'relative',
        ...style,
      }}
    >
      {/* Top Chromium-style Tab Bar (Island Enterprise branded — NO Chrome logo) */}
      <div
        style={{
          height: 44,
          background: '#0B1220',
          borderBottom: '1px solid rgba(148,163,184,0.12)',
          display: 'flex',
          alignItems: 'flex-end',
          padding: '0 14px',
          gap: 10,
          flexShrink: 0,
        }}
      >
        {/* macOS traffic lights */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            height: 44,
            marginRight: 8,
          }}
        >
          <span style={{width: 11, height: 11, borderRadius: '50%', background: '#EF4444'}} />
          <span style={{width: 11, height: 11, borderRadius: '50%', background: '#F59E0B'}} />
          <span style={{width: 11, height: 11, borderRadius: '50%', background: '#10B981'}} />
        </div>

        {/* Island subtle tab-bar shield indicator */}
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            marginRight: 4,
          }}
        >
          <IslandShieldIcon size={18} />
        </div>

        {/* Tabs */}
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, flex: 1, minWidth: 0}}>
          {tabs.map((tab) => (
            <div
              key={tab.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                height: tab.active ? 36 : 32,
                padding: '0 14px',
                borderRadius: '10px 10px 0 0',
                background: tab.active ? '#162033' : 'rgba(30,41,59,0.42)',
                borderTop: tab.active ? `2px solid ${COLORS.islandTeal}` : '2px solid transparent',
                color: tab.active ? COLORS.textPrimary : COLORS.textMuted,
                fontSize: 13.5,
                fontWeight: tab.active ? 600 : 500,
                maxWidth: 250,
                minWidth: 130,
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.icon}
              <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{tab.title}</span>
              {tab.sharing && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: COLORS.meetBlue,
                    boxShadow: '0 0 8px rgba(59,130,246,0.9)',
                    marginLeft: 'auto',
                    flexShrink: 0,
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Right subtle enterprise label */}
        <div
          style={{
            height: 44,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '0 10px',
            color: '#5EEAD4',
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          <ShieldCheck size={14} />
          <span>{enterpriseBadge}</span>
        </div>
      </div>

      {/* Omnibox / URL Bar */}
      <div
        style={{
          height: 46,
          background: '#162033',
          borderBottom: '1px solid rgba(148,163,184,0.14)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px',
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 8, color: COLORS.textMuted}}>
          <ArrowLeft size={16} />
          <ArrowRight size={16} style={{opacity: 0.45}} />
          <RotateCw size={15} />
        </div>

        {/* URL bar */}
        <div
          style={{
            flex: 1,
            height: 31,
            borderRadius: 99,
            background: '#0B1220',
            border: '1px solid rgba(148,163,184,0.2)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 14px',
            gap: 8,
            minWidth: 0,
          }}
        >
          <Lock size={13} color={COLORS.islandTeal} />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13.5,
              color: COLORS.textPrimary,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {url}
          </span>
        </div>

        {/* Island DLP shield badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            borderRadius: 99,
            background: 'rgba(20,184,166,0.14)',
            border: '1px solid rgba(20,184,166,0.38)',
            color: '#5EEAD4',
            fontSize: 11.5,
            fontWeight: 600,
          }}
        >
          <IslandShieldIcon size={14} />
          <span>Managed</span>
        </div>
      </div>

      {/* Optional Tab-Sharing Top Banner */}
      {sharingBanner && (
        <div
          style={{
            height: 44,
            background: 'linear-gradient(90deg, rgba(14,116,144,0.38) 0%, rgba(15,23,42,0.96) 100%)',
            borderBottom: '1px solid rgba(56,189,248,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 18px',
            fontSize: 13.5,
            color: '#E0F2FE',
            flexShrink: 0,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: COLORS.islandCyan,
                boxShadow: '0 0 10px #38BDF8',
              }}
            />
            <span style={{fontWeight: 600}}>{sharingBanner.sharingLabel}</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            {sharingBanner.showSwitchButton && (
              <div
                style={{
                  padding: '6px 14px',
                  borderRadius: 99,
                  background: sharingBanner.switchHighlighted ? COLORS.meetBlue : 'rgba(59,130,246,0.22)',
                  border: `1.5px solid ${sharingBanner.switchHighlighted ? '#93C5FD' : 'rgba(59,130,246,0.55)'}`,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: 13,
                  boxShadow: sharingBanner.switchHighlighted ? '0 0 18px rgba(59,130,246,0.65)' : undefined,
                }}
              >
                {sharingBanner.onLabel ?? 'Share this tab instead'}
              </div>
            )}
            <div
              style={{
                padding: '6px 12px',
                borderRadius: 99,
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: COLORS.textSecondary,
                fontWeight: 600,
                fontSize: 12.5,
              }}
            >
              Stop sharing
            </div>
          </div>
        </div>
      )}

      {/* Content viewport */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          position: 'relative',
          background: '#0C1220',
          overflow: 'hidden',
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </div>
  );
};
