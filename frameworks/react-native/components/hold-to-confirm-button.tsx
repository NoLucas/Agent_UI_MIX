import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { animateLayout, tokens } from '../foundation/tokens';
import {
  CheckCircle,
  StudioButton,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

const HOLD_DURATION_MS = 1000;

const CACHE_BUCKETS = [
  { id: 'kv', label: 'KV Embeddings', sizeMb: 248, entries: 860 },
  { id: 'tools', label: 'Tool Outputs', sizeMb: 112, entries: 410 },
  { id: 'prompts', label: 'Prompt Prefix', sizeMb: 58, entries: 150 },
];

const TOTAL_MB = CACHE_BUCKETS.reduce((sum, b) => sum + b.sizeMb, 0);
const TOTAL_ENTRIES = CACHE_BUCKETS.reduce((sum, b) => sum + b.entries, 0);

export interface HoldToConfirmButtonProps {
  onPurged?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Hold To Confirm Button — tactile press-and-hold destructive cache purge guard
 * with native-driver fill bar, spring release recoil, and reversible completion state.
 */
export const HoldToConfirmButton: React.FC<HoldToConfirmButtonProps> = ({
  onPurged,
  style,
}) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [purged, setPurged] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);
  const [btnWidth, setBtnWidth] = useState(0);

  const fillAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const startMsRef = useRef(0);
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hintRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (tickerRef.current) {
      clearInterval(tickerRef.current);
      tickerRef.current = null;
    }
    if (hintRef.current) {
      clearTimeout(hintRef.current);
      hintRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  const beginHold = () => {
    if (purged || holding) return;
    clearTimers();
    setReleasedEarly(false);
    setHolding(true);
    setProgress(0);
    startMsRef.current = Date.now();

    Animated.spring(pressScale, {
      toValue: 0.975,
      ...tokens.springs.snappy,
      useNativeDriver: true,
    }).start();

    fillAnim.setValue(0);
    Animated.timing(fillAnim, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      clearTimers();
      animateLayout(240);
      setHolding(false);
      setProgress(1);
      setPurged(true);
      Animated.spring(pressScale, {
        toValue: 1,
        ...tokens.springs.snappy,
        useNativeDriver: true,
      }).start();
      onPurged?.();
    });

    tickerRef.current = setInterval(() => {
      const ratio = Math.min(1, (Date.now() - startMsRef.current) / HOLD_DURATION_MS);
      setProgress(ratio);
    }, 32);
  };

  const cancelHold = () => {
    if (!holding) return;
    clearTimers();
    const elapsed = Date.now() - startMsRef.current;
    setHolding(false);
    setProgress(0);

    Animated.parallel([
      Animated.spring(fillAnim, {
        toValue: 0,
        ...tokens.springs.zeroBounce,
        useNativeDriver: true,
      }),
      Animated.spring(pressScale, {
        toValue: 1,
        ...tokens.springs.snappy,
        useNativeDriver: true,
      }),
    ]).start();

    if (elapsed > 35 && elapsed < HOLD_DURATION_MS) {
      setReleasedEarly(true);
      hintRef.current = setTimeout(() => setReleasedEarly(false), 2000);
    }
  };

  const handleReset = () => {
    clearTimers();
    animateLayout(240);
    fillAnim.setValue(0);
    setPurged(false);
    setHolding(false);
    setProgress(0);
    setReleasedEarly(false);
  };

  const remainingSec = Math.max(0, ((1 - progress) * HOLD_DURATION_MS) / 1000);
  const progressPct = Math.round(progress * 100);
  const fillTranslateX = fillAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-Math.max(1, btnWidth), 0],
  });
  const fillOpacity = fillAnim.interpolate({
    inputRange: [0, 0.01, 1],
    outputRange: [0, 1, 1],
  });

  return (
    <SurfaceFrame style={style}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.cacheDot} />
          <Text style={styles.title}>Agent Runtime Cache</Text>
        </View>
        <View style={[styles.sizePill, purged && styles.sizePillPurged]}>
          <Text style={[styles.sizePillText, purged && styles.sizePillTextPurged, tokens.typography.tabular]}>
            {purged ? 0 : TOTAL_MB} MB
          </Text>
        </View>
      </View>

      <SurfaceInset style={styles.bucketStrip}>
        {CACHE_BUCKETS.map((bucket, idx) => (
          <View
            key={bucket.id}
            style={[styles.bucketCell, idx > 0 && styles.bucketDivider]}
          >
            <Text numberOfLines={1} style={styles.bucketLabel}>
              {bucket.label}
            </Text>
            <Text style={[styles.bucketValue, tokens.typography.tabular]}>
              {purged ? 0 : bucket.sizeMb} MB
            </Text>
          </View>
        ))}
      </SurfaceInset>

      {!purged ? (
        <View style={styles.armedWrap}>
          <Animated.View style={{ transform: [{ scale: pressScale }] }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hold 1 second to purge agent cache"
              onPressIn={beginHold}
              onPressOut={cancelHold}
              onLayout={(e) => setBtnWidth(e.nativeEvent.layout.width)}
              style={[styles.holdButton, holding && styles.holdButtonActive]}
            >
              {btnWidth > 0 && (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.holdFill,
                    { opacity: fillOpacity, transform: [{ translateX: fillTranslateX }] },
                  ]}
                >
                  <View style={styles.holdLeadingEdge} />
                </Animated.View>
              )}

              <Text style={styles.holdLabel}>
                {holding ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache'}
              </Text>

              {holding ? (
                <Text style={[styles.holdMetrics, tokens.typography.tabular]}>
                  {progressPct}% · {remainingSec.toFixed(1)}s
                </Text>
              ) : (
                <View style={styles.holdChip}>
                  <Text style={styles.holdChipText}>Hold</Text>
                </View>
              )}
            </Pressable>
          </Animated.View>

          <Text style={[styles.hintText, releasedEarly && styles.hintWarning, tokens.typography.tabular]}>
            {releasedEarly
              ? 'Released early — hold continuously for 1.0s to confirm'
              : `Clears ${TOTAL_ENTRIES.toLocaleString()} cached items · Release anytime to cancel`}
          </Text>
        </View>
      ) : (
        <View style={styles.purgedCard}>
          <View style={styles.purgedLeft}>
            <CheckCircle checked size={20} activeColor={tokens.colors.green} />
            <View style={styles.purgedCopy}>
              <Text style={styles.purgedTitle}>Agent cache purged</Text>
              <Text style={[styles.purgedSub, tokens.typography.tabular]}>
                {TOTAL_MB} MB reclaimed · {TOTAL_ENTRIES.toLocaleString()} entries evicted
              </Text>
            </View>
          </View>
          <StudioButton size="xs" variant="secondary" label="Reset" onPress={handleReset} />
        </View>
      )}
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cacheDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: tokens.colors.fgMuted },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.15,
    color: tokens.colors.fgStrong,
  },
  sizePill: {
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  sizePillPurged: { backgroundColor: tokens.colors.greenSoft },
  sizePillText: { fontSize: 11, fontWeight: '600', color: tokens.colors.fgMuted },
  sizePillTextPurged: { color: tokens.colors.greenText },
  bucketStrip: {
    flexDirection: 'row',
    borderRadius: tokens.radii.panel,
    marginBottom: 14,
    overflow: 'hidden',
  },
  bucketCell: { flex: 1, paddingHorizontal: 10, paddingVertical: 8 },
  bucketDivider: {
    borderLeftWidth: tokens.border.hairline,
    borderLeftColor: tokens.colors.hairline,
  },
  bucketLabel: { fontSize: 10.5, color: tokens.colors.fgSubtle },
  bucketValue: { marginTop: 3, fontSize: 12, fontWeight: '600', color: tokens.colors.fgStrong },
  armedWrap: { gap: 9 },
  holdButton: {
    height: 46,
    borderRadius: tokens.radii.panel,
    backgroundColor: tokens.colors.surfaceSubtle,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairlineStrong,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  holdButtonActive: {
    backgroundColor: tokens.colors.redSoft,
    borderWidth: 1,
    borderColor: tokens.colors.redBorder,
  },
  holdFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: tokens.colors.redFill,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  holdLeadingEdge: {
    width: 1.5,
    height: '100%',
    backgroundColor: tokens.colors.red,
  },
  holdLabel: { fontSize: 12.5, fontWeight: '600', color: tokens.colors.redText },
  holdMetrics: { fontSize: 11.5, fontWeight: '600', color: tokens.colors.redText },
  holdChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: tokens.radii.chip,
    backgroundColor: tokens.colors.surface,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairlineStrong,
  },
  holdChipText: {
    fontFamily: tokens.typography.monoFont,
    fontSize: 10,
    fontWeight: '500',
    color: tokens.colors.fgSubtle,
  },
  hintText: { fontSize: 11, color: tokens.colors.fgSubtle },
  hintWarning: { fontWeight: '500', color: tokens.colors.amberText },
  purgedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: 12,
    paddingVertical: 10,
    paddingLeft: 13,
    paddingRight: 10,
    backgroundColor: tokens.colors.greenSoft,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.greenBorder,
  },
  purgedLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  purgedCopy: { flex: 1 },
  purgedTitle: { fontSize: 12.5, fontWeight: '600', color: tokens.colors.greenText },
  purgedSub: { marginTop: 2, fontSize: 11, color: tokens.colors.greenText, opacity: 0.85 },
});
