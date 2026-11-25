export interface TypographyScale {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  display: number;
}

export const baseFontSizes: TypographyScale = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 26,
  display: 32,
};

export const lineHeights: TypographyScale = {
  xs: 18,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
  xxl: 36,
  display: 42,
};

export function getScaledFontSize(baseSize: number, multiplier: number): number {
  return Math.round(baseSize * multiplier);
}
