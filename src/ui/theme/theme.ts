import { ColorSchemeName } from 'react-native';

const brandCandidates = {
  optionA: '#7BDCA6',
  optionB: '#8DE1AC',
};

export const lightColors = {
  primary: '#7BC4A4',
  primaryDark: '#5FB390',
  primaryLight: '#DDF3EA',
  background: '#F6F8F7',
  card: '#FFFFFF',
  textPrimary: '#1E1E1E',
  textSecondary: '#6F6F6F',
  success: '#5FB390',
  warning: '#F7C873',
  danger: '#F28B82',
  divider: '#EAEAEA',
};

export const darkColors = {
  primary: '#4A9E7E',
  primaryDark: '#3C886C',
  primaryLight: '#355E4F',
  background: '#0F172A',
  card: '#1E293B',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  success: '#4A9E7E',
  warning: '#F7C873',
  danger: '#F28B82',
  divider: '#334155',
};

export const typography = {
  fontFamily: {
    regular: 'SF Pro Display',
    medium: 'SF Pro Display',
    semibold: 'SF Pro Display',
    bold: 'SF Pro Display',
  },
  largeNumber: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
    fontFamily: 'SF Pro Display',
  },
  heading: {
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
    fontFamily: 'SF Pro Display',
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    fontFamily: 'SF Pro Display',
  },
  caption: {
    fontSize: 13,
    fontWeight: '300' as const,
    fontFamily: 'SF Pro Display',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
};

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 28,
  full: 999,
};

export const shadows = {
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  pressed: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 18,
    elevation: 4,
  },
};

export const getTheme = (scheme: ColorSchemeName) => {
  const isDark = scheme === 'dark';
  return {
    isDark,
    brandCandidates,
    colors: isDark ? darkColors : lightColors,
    typography,
    spacing,
    radius,
    shadows,
  };
};

export type AppTheme = ReturnType<typeof getTheme>;
