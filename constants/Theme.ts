/**
 * RoadHero Rescue - Design Tokens & Theme
 * Professional, Urgent, Trustworthy aesthetic
 */

export const Colors = {
  // Primary Brand Colors
  navy: '#0A2540', // Deep Safety Navy
  orange: '#FF6B00', // Heroic Orange
  background: '#F8F9FB', // Modern Canvas

  // Semantic Colors
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Status Colors
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',

  // Gradients (for use with LinearGradient)
  gradient: {
    primary: ['#0A2540', '#1a3a5c'],
    accent: ['#FF6B00', '#FF8C33'],
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

export const Typography = {
  // Font Families (adjust based on your app setup)
  fontFamily: {
    regular: 'System',
    semibold: 'System',
    bold: 'System',
  },

  // Font Sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },

  // Line Heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font Weights
  fontWeight: {
    normal: '400',
    semibold: '600',
    bold: '700',
  },
};

export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 5.46,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 13.16,
    elevation: 8,
  },
};

export const Animations = {
  fastDuration: 200,
  normalDuration: 300,
  slowDuration: 500,
};

export const Theme = {
  Colors,
  Spacing,
  Typography,
  BorderRadius,
  Shadows,
  Animations,
};

export type ThemeType = typeof Theme;
