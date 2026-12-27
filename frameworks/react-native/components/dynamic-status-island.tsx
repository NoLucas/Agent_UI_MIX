import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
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
  ChevronIcon,
  OpticalSpinner,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

export type IslandMode = 'idle' | 'running' | 'approval' | 'done';

const MODES: { id: IslandMode; label: string }[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'running', label: 'Running' },
  { id: 'approval', label: 'Approval' },
  { id: 'done', label: 'Complete' },
];

const MODE_LABELS: Record<IslandMode, string> = {
  idle: 'All agents idle',
  running: '3 agents running',
  approval: 'Writer needs approval',
  done: 'Pricing launch ready',
};

export interface DynamicStatusIslandProps {
  initialMode?: IslandMode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Dynamic Status Island — spatial morphing dark status pill with calm spring
 * expand/collapse tray, mode segmented tabs, and inline mobile approval.
 */
export const DynamicStatusIsland: React.FC<DynamicStatusIslandProps> = ({
  initialMode = 'running',
  style,
}) => {
  const [mode, setMode] = useState<IslandMode>(initialMode);
  const [expanded, setExpanded] = useState(false);

  const chevronAnim = useRef(new Animated.Value(0)).current;
  const labelOpacity = useRef(new Animated.Value(1)).current;

  const canExpand = mode !== 'idle';
  const showTray = expanded && canExpand;

  useEffect(() => {
    Animated.spring(chevronAnim, {
      toValue: showTray ? 1 : 0,
      ...tokens.springs.calm,
      useNativeDriver: true,
    }).start();
  }, [showTray, chevronAnim]);

  const selectMode = (nextMode: IslandMode) => {
    animateLayout(280);
    labelOpacity.setValue(0.35);
    Animated.timing(labelOpacity, {
      toValue: 1,
      duration: 220,
      easing: tokens.easings.silky,
      useNativeDriver: true,
    }).start();
    setMode(nextMode);
    if (nextMode === 'idle') setExpanded(false);
  };

  const toggleExpand = () => {
    if (!canExpand) return;
    animateLayout(280);
    setExpanded((v) => !v);
  };

  const chevronRotate = chevronAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <SurfaceFrame style={style}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.orbitDot} />
          <Text style={styles.title}>Dynamic Status Island</Text>
        </View>

        <SurfaceInset style={styles.segmented}>
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <Pressable
                key={m.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => selectMode(m.id)}
                style={[styles.segBtn, active && styles.segBtnActive]}
              >
                <Text style={[styles.segLabel, active && styles.segLabelActive]}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </SurfaceInset>
      </View>

      <SurfaceInset style={styles.stage}>
        <View style={[styles.island, showTray && styles.islandExpanded]}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showTray }}
            onPress={toggleExpand}
            style={styles.pillRow}
          >
            <View style={styles.pillLeft}>
              <View style={styles.iconSlot}>
                {mode === 'idle' && <View style={styles.idleDot} />}
                {mode === 'running' && <OpticalSpinner size={13} color="#38bdf8" />}
                {mode === 'approval' && <View style={styles.approvalDot} />}
                {mode === 'done' && (
                  <CheckCircle checked size={15} activeColor={tokens.colors.green} />
                )}
              </View>

              <Animated.Text
                numberOfLines={1}
                style={[
                  styles.pillLabel,
                  mode === 'approval' && styles.pillLabelAmber,
                  mode === 'idle' && styles.pillLabelIdle,
                  { opacity: labelOpacity },
                ]}
              >
                {MODE_LABELS[mode]}
              </Animated.Text>
            </View>

            <View style={styles.pillRight}>
              {mode === 'running' && (
                <View style={styles.costPill}>
                  <Text style={[styles.costPillText, tokens.typography.tabular]}>$1.51</Text>
                </View>
              )}
              {canExpand && (
                <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
                  <ChevronIcon size={6} color={tokens.colors.islandMuted} direction="down" />
                </Animated.View>
              )}
            </View>
          </Pressable>

          {showTray && (
            <View style={styles.tray}>
              {mode === 'running' && (
                <View style={styles.trayStack}>
                  <View style={styles.trayItem}>
                    <Text style={styles.trayAgent}>Researcher</Text>
                    <View style={styles.trayDoneChip}>
                      <Text style={styles.trayDoneText}>Done</Text>
                    </View>
                  </View>
                  <View style={styles.trayItem}>
                    <Text style={styles.trayAgent}>Coder</Text>
                    <Text style={[styles.trayRunningText, tokens.typography.tabular]}>
                      Running · 38s
                    </Text>
                  </View>
                  <View style={styles.trayItem}>
                    <Text style={styles.trayAgent}>Tester</Text>
                    <Text style={[styles.trayRunningText, tokens.typography.tabular]}>
                      Running · 12s
                    </Text>
                  </View>
                </View>
              )}

              {mode === 'approval' && (
                <View>
                  <Text style={styles.approvalPrompt}>
                    Highlight 20% annual savings in the Pro tier hero headline?
                  </Text>
                  <View style={styles.approvalActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        animateLayout(240);
                        setExpanded(false);
                      }}
                      style={styles.islandGhostBtn}
                    >
                      <Text style={styles.islandGhostText}>Later</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => {
                        animateLayout(260);
                        setMode('done');
                        setExpanded(false);
                      }}
                      style={styles.islandApproveBtn}
                    >
                      <Text style={styles.islandApproveText}>Approve</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {mode === 'done' && (
                <View style={styles.trayItem}>
                  <Text style={styles.doneSummary}>8 agents settled · 42/42 specs passed</Text>
                  <View style={styles.costPill}>
                    <Text style={[styles.costPillText, tokens.typography.tabular]}>$2.15</Text>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        <Text style={styles.stageHint}>
          {mode === 'idle'
            ? 'Standing by — select a live state above'
            : 'Tap the pill to expand or switch states above'}
        </Text>
      </SurfaceInset>
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: { gap: 10, marginBottom: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  orbitDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: tokens.colors.fgSubtle },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.15,
    color: tokens.colors.fgStrong,
  },
  segmented: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    padding: 3,
    gap: 2,
    borderRadius: tokens.radii.inner,
  },
  segBtn: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: tokens.radii.chip },
  segBtnActive: {
    backgroundColor: tokens.colors.surface,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairline,
    ...tokens.shadows.card,
  },
  segLabel: { fontSize: 11, fontWeight: '500', color: tokens.colors.fgSubtle },
  segLabelActive: { color: tokens.colors.fgStrong },
  stage: {
    minHeight: 174,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  island: {
    minWidth: 196,
    maxWidth: '100%',
    borderRadius: 20,
    backgroundColor: tokens.colors.islandBg,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.islandBorder,
    overflow: 'hidden',
    ...tokens.shadows.island,
  },
  islandExpanded: { width: '100%', maxWidth: 312, borderRadius: 14 },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 10,
  },
  pillLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  iconSlot: { width: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  idleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#71717a' },
  approvalDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#fbbf24' },
  pillLabel: { fontSize: 12, fontWeight: '500', color: tokens.colors.islandFg },
  pillLabelAmber: { color: '#fde68a' },
  pillLabelIdle: { color: '#a1a1aa' },
  pillRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  costPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: tokens.radii.chip,
    backgroundColor: tokens.colors.islandSubtle,
  },
  costPillText: { fontSize: 10.5, color: '#d4d4d8' },
  tray: {
    borderTopWidth: tokens.border.hairline,
    borderTopColor: tokens.colors.islandBorder,
    padding: 14,
  },
  trayStack: { gap: 7 },
  trayItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  trayAgent: { fontSize: 12, color: tokens.colors.islandFg },
  trayDoneChip: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: tokens.radii.chip,
    backgroundColor: 'rgba(30, 158, 104, 0.2)',
  },
  trayDoneText: { fontSize: 10.5, fontWeight: '600', color: '#4ade80' },
  trayRunningText: { fontSize: 11, color: tokens.colors.islandMuted },
  approvalPrompt: { fontSize: 12, lineHeight: 17, color: '#e4e4e7' },
  approvalActions: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  islandGhostBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 },
  islandGhostText: { fontSize: 11.5, fontWeight: '500', color: '#a1a1aa' },
  islandApproveBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#ffffff',
  },
  islandApproveText: { fontSize: 11.5, fontWeight: '600', color: '#09090b' },
  doneSummary: { flex: 1, fontSize: 11.5, color: '#d4d4d8' },
  stageHint: { marginTop: 14, fontSize: 11, color: tokens.colors.fgSubtle, textAlign: 'center' },
});
