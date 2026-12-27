import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { tokens } from './tokens';

export interface SurfaceFrameProps {
  children: React.ReactNode;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Light-studio elevated hairline card matching `.surface-frame` */
export const SurfaceFrame: React.FC<SurfaceFrameProps> = ({
  children,
  padded = true,
  style,
}) => (
  <View style={[styles.frame, padded && styles.framePadded, style]}>{children}</View>
);

export interface SurfaceInsetProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Flat recessed interior region with 0.5px hairline border matching `.surface-inset` */
export const SurfaceInset: React.FC<SurfaceInsetProps> = ({ children, style }) => (
  <View style={[styles.inset, style]}>{children}</View>
);

export const HairlineDivider: React.FC<{ style?: StyleProp<ViewStyle> }> = ({ style }) => (
  <View style={[styles.divider, style]} />
);

export interface StudioButtonProps {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'xs' | 'sm';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/** Tactile spring-scaled pressable matching the Quiet Studio Button primitive */
export const StudioButton: React.FC<StudioButtonProps> = ({
  label,
  onPress,
  variant = 'secondary',
  size = 'sm',
  disabled = false,
  style,
  textStyle,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animatePress = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      ...tokens.springs.snappy,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => animatePress(0.975)}
        onPressOut={() => animatePress(1)}
        style={[
          styles.btnBase,
          size === 'xs' ? styles.btnXs : styles.btnSm,
          variant === 'primary' && styles.btnPrimary,
          variant === 'secondary' && styles.btnSecondary,
          variant === 'ghost' && styles.btnGhost,
          variant === 'danger' && styles.btnDanger,
          disabled && styles.btnDisabled,
          style,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            styles.btnText,
            size === 'xs' && styles.btnTextXs,
            variant === 'primary' && styles.btnTextPrimary,
            variant === 'ghost' && styles.btnTextGhost,
            variant === 'danger' && styles.btnTextDanger,
            textStyle,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

/** Circular checkmark with micro-pop spring (pure View geometry, zero SVG deps) */
export const CheckCircle: React.FC<{
  checked: boolean;
  size?: number;
  activeColor?: string;
}> = ({ checked, size = 16, activeColor = tokens.colors.blue }) => {
  const pop = useRef(new Animated.Value(checked ? 1 : 0.92)).current;

  useEffect(() => {
    Animated.spring(pop, {
      toValue: checked ? 1 : 0.92,
      ...tokens.springs.microPop,
      useNativeDriver: true,
    }).start();
  }, [checked, pop]);

  const markW = Math.round(size * 0.48);
  const markH = Math.round(size * 0.28);

  return (
    <Animated.View
      style={[
        styles.checkOuter,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: checked ? activeColor : 'transparent',
          borderWidth: checked ? 0 : 1,
          borderColor: tokens.colors.hairlineStrong,
          transform: [{ scale: pop }],
        },
      ]}
    >
      {checked && (
        <View
          style={{
            width: markW,
            height: markH,
            borderLeftWidth: 1.8,
            borderBottomWidth: 1.8,
            borderColor: tokens.colors.onPrimary,
            transform: [{ rotate: '-45deg' }, { translateY: -0.7 }],
          }}
        />
      )}
    </Animated.View>
  );
};

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

/** 8-ray optical spinner rendered with native Views and 120fps native-driver rotation */
export const OpticalSpinner: React.FC<{ size?: number; color?: string }> = ({
  size = 14,
  color = tokens.colors.blue,
}) => {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 820,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const rayW = Math.max(1.4, size * 0.11);
  const rayH = Math.max(3, size * 0.26);
  const radius = size * 0.34;

  return (
    <Animated.View
      accessibilityLabel="Loading"
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate }],
      }}
    >
      {RAY_ANGLES.map((deg, idx) => (
        <View
          key={deg}
          style={{
            position: 'absolute',
            width: rayW,
            height: rayH,
            borderRadius: rayW,
            backgroundColor: color,
            opacity: 0.18 + (idx / 7) * 0.82,
            transform: [{ rotate: `${deg}deg` }, { translateY: -radius }],
          }}
        />
      ))}
    </Animated.View>
  );
};

/** Pure-View crisp geometric chevron */
export const ChevronIcon: React.FC<{
  size?: number;
  color?: string;
  direction?: 'right' | 'down';
}> = ({ size = 7, color = tokens.colors.fgSubtle, direction = 'right' }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRightWidth: 1.5,
      borderBottomWidth: 1.5,
      borderColor: color,
      transform: [{ rotate: direction === 'right' ? '-45deg' : '45deg' }],
    }}
  />
);

const styles = StyleSheet.create({
  frame: {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radii.frame,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairline,
    overflow: 'hidden',
    ...tokens.shadows.frame,
  },
  framePadded: {
    padding: tokens.spacing.xl,
  },
  inset: {
    backgroundColor: tokens.colors.surfaceSubtle,
    borderRadius: tokens.radii.inner,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairline,
  },
  divider: {
    height: tokens.border.hairline,
    backgroundColor: tokens.colors.hairline,
  },
  btnBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radii.control,
  },
  btnXs: {
    height: 28,
    paddingHorizontal: 9,
    borderRadius: 6,
  },
  btnSm: {
    height: 32,
    paddingHorizontal: 12,
  },
  btnPrimary: {
    backgroundColor: tokens.colors.primary,
  },
  btnSecondary: {
    backgroundColor: tokens.colors.surface,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairlineStrong,
  },
  btnGhost: {
    backgroundColor: 'transparent',
  },
  btnDanger: {
    backgroundColor: tokens.colors.redSoft,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.redBorder,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  btnText: {
    fontSize: 12,
    fontWeight: '500',
    color: tokens.colors.fg,
  },
  btnTextXs: {
    fontSize: 11.5,
  },
  btnTextPrimary: {
    color: tokens.colors.onPrimary,
  },
  btnTextGhost: {
    color: tokens.colors.fgMuted,
  },
  btnTextDanger: {
    color: tokens.colors.redText,
  },
  checkOuter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
