export const colors = {
  background: '#1a1208',        // dark wood
  surface: '#231a0e',           // slightly lighter card surface
  surfaceLight: '#2a1f0a',      // hover/active surface
  gold: '#d4af37',              // primary accent — gold leaf
  goldLight: '#c9a84c',         // lighter gold
  goldDark: '#8b6914',          // muted gold for borders
  text: '#e8dcc8',              // warm off-white (parchment)
  textMuted: '#8b7355',         // muted brown for secondary text
  positive: '#4a8c4a',          // green for gains
  negative: '#c94a4a',          // red for losses
  border: '#5a4a2a',            // subtle border
  danger: '#8b3a3a',            // legal exposure / danger
};

export const typography = {
  heading: {
    fontFamily: 'Georgia, serif',
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.gold,
    letterSpacing: 1,
    textTransform: 'uppercase' as const,
  },
  body: {
    fontFamily: 'Georgia, serif',
    fontSize: 16,
    lineHeight: 26,
    color: colors.text,
  },
  label: {
    fontFamily: 'Georgia, serif',
    fontSize: 10,
    color: colors.textMuted,
    letterSpacing: 3,
    textTransform: 'uppercase' as const,
  },
  figure: {
    fontFamily: 'Georgia, serif',
    fontSize: 22,
    fontWeight: '700' as const,
    color: colors.gold,
  },
  choice: {
    fontFamily: 'Georgia, serif',
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  ledgerItem: {
    fontFamily: 'Georgia, serif',
    fontSize: 13,
    color: colors.text,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderWidths = {
  thin: 0.5,
  normal: 1,
  thick: 2,
};

export const borderRadius = {
  sm: 2,
  md: 4,
};
