export type ContrastMode = 'default' | 'high_contrast' | 'yellow_on_black';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderFocus: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  error: string;
  errorBackground: string;
  success: string;
  successBackground: string;
  warning: string;
  cardHighlight: string;
}

export const lightTheme: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceElevated: '#F1F5F9',
  border: '#CBD5E1',
  borderFocus: '#2563EB',
  textPrimary: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  accentPrimary: '#2563EB',
  accentSecondary: '#4F46E5',
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  success: '#16A34A',
  successBackground: '#DCFCE7',
  warning: '#D97706',
  cardHighlight: '#EFF6FF',
};

export const darkTheme: ThemeColors = {
  background: '#0B0F19',
  surface: '#111827',
  surfaceElevated: '#1F2937',
  border: '#374151',
  borderFocus: '#60A5FA',
  textPrimary: '#F9FAFB',
  textSecondary: '#E5E7EB',
  textMuted: '#9CA3AF',
  accentPrimary: '#3B82F6',
  accentSecondary: '#6366F1',
  error: '#EF4444',
  errorBackground: '#7F1D1D',
  success: '#22C55E',
  successBackground: '#14532D',
  warning: '#F59E0B',
  cardHighlight: '#1E293B',
};

export const yellowOnBlackTheme: ThemeColors = {
  background: '#000000',
  surface: '#0A0A0A',
  surfaceElevated: '#141414',
  border: '#FFFF00',
  borderFocus: '#FFFF00',
  textPrimary: '#FFFF00', // Pure high-contrast yellow
  textSecondary: '#FFFFFF', // Pure crisp white
  textMuted: '#E5E7EB',
  accentPrimary: '#FFFF00',
  accentSecondary: '#FFD700',
  error: '#FF4D4D',
  errorBackground: '#330000',
  success: '#00FF66',
  successBackground: '#003311',
  warning: '#FFAA00',
  cardHighlight: '#1A1A00',
};

export const accessibilityConstants = {
  minTouchTargetSize: 48, // 48x48dp minimum per WCAG 2.1 Success Criterion 2.5.5
  focusBorderWidth: 3,
};
