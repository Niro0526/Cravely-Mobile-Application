const lightColors = {
    ink: '#30241D', muted: '#78665B', canvas: '#FFF8F2', paper: '#FFFFFF',
    primary: '#C45113', line: '#F0E2D8', danger: '#B64232', overlay: '#28180E',
    paleOrange: '#FFF0E5', subtleBorder: '#F0E4DB', inputSurface: '#FFFCF9', errorSurface: '#FCEDE8',
    placeholder: '#A79284', searchPlaceholder: '#9C887C', softMuted: '#9B877C',
    imagePlaceholder: '#EAD7C5', cardWarm: '#FFF0E4', cardApricot: '#F6E3D6',
    heartSurface: 'rgba(255,255,255,0.86)',
};

const darkColors: typeof lightColors = {
  ink: '#FFF4E9', muted: '#C3B2A4', canvas: '#1D1714', paper: '#2B211B',
  primary: '#F08A45', line: '#49372D', danger: '#FF8C76', overlay: '#100C0A',
  paleOrange: '#3A2B22', subtleBorder: '#49372D', inputSurface: '#30241D', errorSurface: '#4B2923',
  placeholder: '#C3B2A4', searchPlaceholder: '#C3B2A4', softMuted: '#C3B2A4',
  imagePlaceholder: '#403028', cardWarm: '#35271F', cardApricot: '#3B2A22', heartSurface: 'rgba(43,33,27,0.92)',
};

export const palettes = { light: lightColors, dark: darkColors };

export const theme = {
  colors: { ...lightColors },
  spacing: {
    micro: 3, xxs: 4, xsSmall: 5, xs: 6, smSmall: 7, smCompact: 8, smTight: 9, sm: 10, smPlus: 11,
    mdSmall: 12, mdCompact: 13, mdPlus: 14, mdWide: 15, md: 16, mdLarge: 17,
    lgSmall: 18, page: 19, section: 20, card: 21, lg: 22, lgWide: 23, xlSmall: 24, gutter: 25,
    xlMedium: 28, xl: 30, xlWide: 31, xxlSmall: 34, xxlLarge: 36, xxl: 42,
    hero: 48, topInset: 62,
  },
  radius: { micro: 4, xs: 9, sm: 12, control: 13, md: 14, button: 15, lgSmall: 17, mdLarge: 18, card: 19, chip: 22, cardLarge: 23, lg: 26, pill: 999 },
  typography: {
    size: {
      micro: 9, tiny: 10, caption: 11, small: 12, body: 13, bodyLarge: 14,
      headingSmall: 16, titleSmall: 17, section: 18, title: 20, brandSmall: 22,
      brand: 23, detailTitle: 28, heading: 30, display: 38,
    },
    weight: { regular: '400' as const, medium: '500' as const, semibold: '600' as const, bold: '700' as const, heavy: '800' as const },
    lineHeight: { tight: 17, compact: 18, body: 19, normal: 20, relaxed: 22, detail: 34, heading: 36, display: 44 },
    tracking: { display: -1.6, brand: -1.2, tight: -1, detail: -0.8, section: -0.3, micro: 1, label: 1.5, wide: 1.6 },
  },
};

export function applyThemeMode(mode: keyof typeof palettes) {
  Object.assign(theme.colors, palettes[mode]);
}
