export const colors = {
  // Backgrounds
  screenBg: '#1b171d',            // charcoal/screen-bg
  cardBg: '#2a1f18',              // walnut/card-bg
  darkerBar: '#2c1f0e',           // walnut/darker-bar — toolbars, headers

  // Accents
  brass: '#c8a24c',               // brass/chrome — primary accent, headings, borders
  copper: '#b8572a',              // copper/accent — CTAs, active states
  brassEngraved: '#a0845c',       // brass/engraved-label — muted borders, engraved text

  // Text
  cream: '#eee8e0',               // cream/tape — body text
  newsprint: '#e6d0ac',           // newsprint/tape-aged — secondary text, paper backgrounds
  ink: '#1a1008',                 // ink/lamp-black — body text on light backgrounds
  sepia: '#6b5640',               // sepia/ink-faded — labels, metadata

  // Status
  positive: '#2d5a27',            // forest-green/positive — gains
  negative: '#9f392f',            // red — losses, legal risk

  // Glass effects
  glassFrosted: 'rgba(238,232,224,0.08)',   // subtle overlay
  glassBackdrop: 'rgba(27,23,29,0.85)',      // modal backdrop

  // ── backward-compat aliases (remove once all components updated) ──
  background: '#1b171d' as string,
  surface: '#2a1f18' as string,
  surfaceLight: '#2c1f0e' as string,
  gold: '#c8a24c' as string,
  goldDark: '#a0845c' as string,
  goldLight: '#b8572a' as string,
  text: '#eee8e0' as string,
  textMuted: '#6b5640' as string,
  border: '#a0845c' as string,
  danger: '#9f392f' as string,
};

export const fontFamilies = {
  display: 'PlayfairDisplay',
  body: 'Lora',
  mono: 'CourierPrime',
  label: 'Inter',
};

export const typography = {
  hero: {
    fontFamily: fontFamilies.display,
    fontWeight: '700' as const,
    fontSize: 28,
    lineHeight: 36,
    color: colors.brass,
  },
  heading: {
    fontFamily: fontFamilies.display,
    fontWeight: '600' as const,
    fontSize: 20,
    lineHeight: 28,
    color: colors.brass,
  },
  subhead: {
    fontFamily: fontFamilies.display,
    fontWeight: '600' as const,
    fontSize: 16,
    lineHeight: 22,
    color: colors.brass,
  },
  body: {
    fontFamily: fontFamilies.body,
    fontWeight: '400' as const,
    fontSize: 16,
    lineHeight: 24,
    color: colors.cream,
  },
  tickerData: {
    fontFamily: fontFamilies.mono,
    fontWeight: '400' as const,
    fontSize: 14,
    lineHeight: 18,
    color: colors.cream,
  },
  button: {
    fontFamily: fontFamilies.body,
    fontWeight: '500' as const,
    fontSize: 14,
    lineHeight: 20,
    color: colors.cream,
  },
  label: {
    fontFamily: fontFamilies.label,
    fontWeight: '500' as const,
    fontSize: 11,
    lineHeight: 14,
    color: colors.sepia,
  },

  // ── backward-compat aliases (remove once all components updated) ──
  figure: {
    fontFamily: fontFamilies.mono,
    fontWeight: '700' as const,
    fontSize: 16,
    color: colors.brass,
  },
  choice: {
    fontFamily: fontFamilies.body,
    fontWeight: '400' as const,
    fontSize: 15,
    lineHeight: 22,
    color: colors.cream,
  },
  ledgerItem: {
    fontFamily: fontFamilies.body,
    fontWeight: '400' as const,
    fontSize: 13,
    color: colors.cream,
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
  lg: 8,
};
