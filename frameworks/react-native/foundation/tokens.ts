import { Easing, LayoutAnimation, Platform, UIManager, type ViewStyle } from 'react-native';

/**
 * Quiet Studio Design System — React Native / Expo Tokens
 * Matches the light-studio affectUI aesthetic from Agent UI Mix Pro:
 * cool-tinted neutral surfaces, 0.5px hairlines, tabular numbers, and zero-overshoot springs.
 */

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const tokens = {
  colors: {
    canvas: '#f8f9fb',
    stage: '#f3f4f7',
    surface: '#ffffff',
    surfaceElevated: '#ffffff',
    surfaceSubtle: 'rgba(15, 23, 42, 0.028)',
    surfaceMuted: 'rgba(15, 23, 42, 0.052)',
    surfaceHover: 'rgba(15, 23, 42, 0.044)',

    fg: 'rgba(15, 23, 42, 0.89)',
    fgStrong: '#0c1220',
    fgMuted: 'rgba(15, 23, 42, 0.62)',
    fgSubtle: 'rgba(15, 23, 42, 0.49)',

    hairline: 'rgba(15, 23, 42, 0.076)',
    hairlineStrong: 'rgba(15, 23, 42, 0.14)',

    primary: '#111318',
    onPrimary: '#ffffff',

    blue: '#0190fe',
    blueSoft: 'rgba(1, 144, 254, 0.075)',
    blueText: '#0369a1',

    green: '#1e9e68',
    greenSoft: 'rgba(30, 158, 104, 0.09)',
    greenBorder: 'rgba(30, 158, 104, 0.26)',
    greenText: '#15803d',

    amber: '#d97706',
    amberSoft: 'rgba(217, 119, 6, 0.12)',
    amberText: '#b45309',

    red: '#e5484d',
    redSoft: 'rgba(229, 72, 77, 0.075)',
    redFill: 'rgba(229, 72, 77, 0.17)',
    redBorder: 'rgba(229, 72, 77, 0.34)',
    redText: '#be123c',

    violet: '#7c3aed',
    slate: '#64748b',

    islandBg: '#09090b',
    islandBorder: 'rgba(255, 255, 255, 0.10)',
    islandFg: '#f4f4f5',
    islandMuted: 'rgba(244, 244, 245, 0.64)',
    islandSubtle: 'rgba(255, 255, 255, 0.09)',
  },

  radii: {
    stage: 18,
    frame: 14,
    card: 11,
    panel: 10,
    inner: 8,
    control: 7,
    chip: 5,
    pill: 999,
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },

  border: {
    hairline: 0.5,
  },

  typography: {
    monoFont: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
    tabular: {
      fontVariant: ['tabular-nums'] as ('tabular-nums')[],
    },
  },

  shadows: {
    frame: (Platform.select<ViewStyle>({
      ios: {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
      default: {},
    }) ?? {}) as ViewStyle,
    card: (Platform.select<ViewStyle>({
      ios: {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: { elevation: 1 },
      default: {},
    }) ?? {}) as ViewStyle,
    island: (Platform.select<ViewStyle>({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.28,
        shadowRadius: 18,
      },
      android: { elevation: 9 },
      default: {},
    }) ?? {}) as ViewStyle,
  },

  springs: {
    /** Calm critically damped spring (~perceptualSpring(0.46, 0)) */
    calm: { stiffness: 186, damping: 27, mass: 1 },
    /** Zero-bounce settle for panels and progress bars */
    zeroBounce: { stiffness: 300, damping: 36, mass: 0.95 },
    /** Crisp tactile press & segmented control settle */
    snappy: { stiffness: 430, damping: 35, mass: 0.82 },
    /** Subtle pop for <= 20px checkmarks & status dots */
    microPop: { stiffness: 500, damping: 26, mass: 0.72 },
  },

  easings: {
    silky: Easing.bezier(0.22, 1, 0.36, 1),
    chart: Easing.bezier(0.32, 0.72, 0.24, 1),
  },
} as const;

export type Tokens = typeof tokens;

/** Smoothly animates height/layout folds using native LayoutAnimation */
export function animateLayout(duration = 260): void {
  LayoutAnimation.configureNext({
    duration,
    create: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
    update: {
      type: LayoutAnimation.Types.easeInEaseOut,
    },
    delete: {
      type: LayoutAnimation.Types.easeInEaseOut,
      property: LayoutAnimation.Properties.opacity,
    },
  });
}
