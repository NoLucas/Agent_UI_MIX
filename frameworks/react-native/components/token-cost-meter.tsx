import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { tokens } from '../foundation/tokens';
import { HairlineDivider, StudioButton, SurfaceFrame } from '../foundation/SurfaceFrame';

interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  color: string;
}

const MAX_CTX = 200_000;

export interface TokenCostMeterProps {
  style?: StyleProp<ViewStyle>;
}

/**
 * Token & Cost Meter — proportional 200k context-window bar with chart-glide
 * segment interpolation, tap-to-isolate breakdown tiles, and compaction toggle.
 */
export const TokenCostMeter: React.FC<TokenCostMeterProps> = ({ style }) => {
  const [compacted, setCompacted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [barWidth, setBarWidth] = useState(0);

  const segments: ContextSegment[] = useMemo(
    () => [
      { id: 'sys', label: 'System', tokens: 6_400, color: tokens.colors.slate },
      { id: 'tools', label: 'Tools', tokens: 18_200, color: tokens.colors.violet },
      {
        id: 'hist',
        label: 'History',
        tokens: compacted ? 21_500 : 108_400,
        color: tokens.colors.blue,
      },
      { id: 'out', label: 'Output', tokens: 14_800, color: tokens.colors.green },
    ],
    [compacted]
  );

  const totalTokens = segments.reduce((sum, seg) => sum + seg.tokens, 0);
  const usedPct = Math.round((totalTokens / MAX_CTX) * 100);
  const costUsd = compacted ? 0.64 : 1.84;
  const cacheHitPct = compacted ? 91 : 78;

  const historyRatio = useRef(new Animated.Value(108_400 / MAX_CTX)).current;

  useEffect(() => {
    Animated.timing(historyRatio, {
      toValue: (compacted ? 21_500 : 108_400) / MAX_CTX,
      duration: 420,
      easing: tokens.easings.chart,
      useNativeDriver: false,
    }).start();
  }, [compacted, historyRatio]);

  const toggleFocus = (id: string) => {
    setActiveId((prev) => (prev === id ? null : id));
  };

  const innerWidth = Math.max(0, barWidth - 10);

  return (
    <SurfaceFrame style={style}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.gaugeDot} />
          <Text style={styles.title}>Token &amp; Cost Meter</Text>
        </View>

        <StudioButton
          size="xs"
          variant={compacted ? 'ghost' : 'secondary'}
          label={compacted ? 'Restore full' : 'Compact context'}
          onPress={() => setCompacted((v) => !v)}
        />
      </View>

      <View style={styles.kpiRow}>
        <View style={styles.kpiLeft}>
          <View style={styles.kpiPrimaryLine}>
            <Text style={[styles.kpiValue, tokens.typography.tabular]}>
              {Math.round(totalTokens / 1000)}k
            </Text>
            <Text style={[styles.kpiUnit, tokens.typography.tabular]}>
              / 200k tokens ({usedPct}%)
            </Text>
          </View>
          <Text style={styles.kpiCaption}>
            {compacted
              ? 'Summarized 28 older turns · 86.9k tokens freed'
              : 'Approaching 75% soft compaction threshold'}
          </Text>
        </View>

        <View style={styles.kpiRight}>
          <Text style={[styles.costValue, tokens.typography.tabular]}>
            ${costUsd.toFixed(2)}
          </Text>
          <Text style={[styles.cacheMeta, tokens.typography.tabular]}>
            {cacheHitPct}% cached
          </Text>
        </View>
      </View>

      <View
        style={styles.barTrack}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
      >
        {segments.map((seg) => {
          const dimmed = activeId !== null && activeId !== seg.id;
          const fixedWidth = (seg.tokens / MAX_CTX) * innerWidth;
          const animatedWidth =
            seg.id === 'hist'
              ? historyRatio.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, innerWidth],
                })
              : fixedWidth;

          return (
            <Pressable
              key={seg.id}
              accessibilityRole="button"
              accessibilityLabel={`${seg.label} ${(seg.tokens / 1000).toFixed(1)}k tokens`}
              onPress={() => toggleFocus(seg.id)}
            >
              <Animated.View
                style={[
                  styles.barSegment,
                  {
                    width: animatedWidth,
                    backgroundColor: seg.color,
                    opacity: dimmed ? 0.3 : 0.86,
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      <HairlineDivider style={styles.divider} />

      <View style={styles.grid}>
        {segments.map((seg) => {
          const selected = activeId === seg.id;
          return (
            <Pressable
              key={seg.id}
              accessibilityRole="button"
              onPress={() => toggleFocus(seg.id)}
              style={[styles.tile, selected && styles.tileSelected]}
            >
              <View style={styles.tileLabelRow}>
                <View style={[styles.tileDot, { backgroundColor: seg.color }]} />
                <Text style={styles.tileLabel}>{seg.label}</Text>
              </View>
              <Text style={[styles.tileValue, tokens.typography.tabular]}>
                {(seg.tokens / 1000).toFixed(1)}k
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  gaugeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: tokens.colors.fgSubtle },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.15,
    color: tokens.colors.fgStrong,
  },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 12,
  },
  kpiLeft: { flex: 1 },
  kpiPrimaryLine: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 },
  kpiValue: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.6,
    color: tokens.colors.fgStrong,
  },
  kpiUnit: { fontSize: 12, color: tokens.colors.fgSubtle },
  kpiCaption: { marginTop: 3, fontSize: 11.5, color: tokens.colors.fgSubtle },
  kpiRight: { alignItems: 'flex-end' },
  costValue: { fontSize: 16, fontWeight: '600', color: tokens.colors.fgStrong },
  cacheMeta: { marginTop: 2, fontSize: 11, color: tokens.colors.fgSubtle },
  barTrack: {
    height: 10,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    padding: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    overflow: 'hidden',
  },
  barSegment: { height: 6, borderRadius: tokens.radii.pill },
  divider: { marginTop: 16, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: {
    flexGrow: 1,
    flexBasis: '46%',
    borderRadius: tokens.radii.control,
    backgroundColor: tokens.colors.surfaceSubtle,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairline,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tileSelected: {
    backgroundColor: tokens.colors.surfaceHover,
    borderColor: tokens.colors.hairlineStrong,
  },
  tileLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileDot: { width: 7, height: 7, borderRadius: 4 },
  tileLabel: { fontSize: 11, color: tokens.colors.fgSubtle },
  tileValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.fgStrong,
  },
});
