export const COLORS = {
  bg: '#080C15',
  bgDeep: '#05080F',
  surface: '#0F172A',
  surfaceElevated: '#162033',
  surfaceCard: '#1E293B',
  border: 'rgba(148, 163, 184, 0.16)',
  borderStrong: 'rgba(148, 163, 184, 0.28)',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textDim: '#64748B',

  // Island Enterprise brand palette (teal/cyan — never Chrome 4-color)
  islandTeal: '#14B8A6',
  islandCyan: '#0EA5E9',
  islandDeep: '#0D9488',
  islandGlow: 'rgba(20, 184, 166, 0.24)',

  // Semantic accents
  success: '#10B981',
  successBg: 'rgba(16, 185, 129, 0.14)',
  successBorder: 'rgba(16, 185, 129, 0.45)',

  error: '#EF4444',
  errorBg: 'rgba(239, 68, 68, 0.14)',
  errorBorder: 'rgba(239, 68, 68, 0.45)',

  warning: '#F59E0B',
  warningBg: 'rgba(245, 158, 11, 0.14)',
  warningBorder: 'rgba(245, 158, 11, 0.45)',

  meetBlue: '#3B82F6',
  meetBlueDark: '#1D4ED8',
  geminiPurple: '#8B5CF6',
  geminiBlue: '#38BDF8',
  slidesYellow: '#FBBF24',
} as const;

export const FONTS = {
  sans: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif',
  mono: '"SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, ui-monospace, monospace',
} as const;

export const SPRINGS = {
  snappy: {damping: 18, stiffness: 210, mass: 0.8},
  smooth: {damping: 22, stiffness: 140, mass: 0.9},
  gentle: {damping: 26, stiffness: 110, mass: 1.0},
  bouncy: {damping: 14, stiffness: 220, mass: 0.75},
} as const;
