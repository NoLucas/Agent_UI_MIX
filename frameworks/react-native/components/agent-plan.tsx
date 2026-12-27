import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { animateLayout, tokens } from '../foundation/tokens';
import {
  CheckCircle,
  HairlineDivider,
  OpticalSpinner,
  StudioButton,
  SurfaceFrame,
} from '../foundation/SurfaceFrame';

export type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
export type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';

export interface PlanStep {
  id: string;
  title: string;
  status: PlanStepStatus;
  durationSec?: number;
  error?: string;
}

export interface AgentPlanProps {
  title?: string;
  estimatedTime?: string;
  initialSteps?: PlanStep[];
  style?: StyleProp<ViewStyle>;
}

const DEFAULT_STEPS: PlanStep[] = [
  { id: 's1', title: 'Pull Q3 revenue and ARR', status: 'pending' },
  { id: 's2', title: 'Summarize product launches', status: 'pending' },
  { id: 's3', title: 'Draft the board memo', status: 'pending' },
  { id: 's4', title: 'Build the KPI slides', status: 'pending' },
  { id: 's5', title: 'Send the draft to Maya for review', status: 'pending' },
];

const STEP_DURATIONS = [1.4, 1.8, 1.5, 1.7, 1.3];

export const AgentPlan: React.FC<AgentPlanProps> = ({
  title = 'Prepare the Q3 board update',
  estimatedTime = '~2 min',
  initialSteps = DEFAULT_STEPS,
  style,
}) => {
  const [steps, setSteps] = useState<PlanStep[]>(initialSteps);
  const [phase, setPhase] = useState<PlanPhase>('review');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [adding, setAdding] = useState(false);
  const [newStepText, setNewStepText] = useState('');
  const [trackWidth, setTrackWidth] = useState(0);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const failedOnceRef = useRef(false);
  const runStartRef = useRef(0);
  const stepStartRef = useRef(0);

  const runningIdx = steps.findIndex((s) => s.status === 'running');
  const failedIdx = steps.findIndex((s) => s.status === 'failed');
  const completedCount = steps.filter((s) => s.status === 'done' || s.status === 'skipped').length;
  const activeStepNumber =
    runningIdx >= 0 ? runningIdx + 1 : Math.min(steps.length, completedCount + 1);
  const progressRatio = steps.length > 0 ? completedCount / steps.length : 0;
  const showProgressBar = phase !== 'review' && phase !== 'cancelled';

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: Math.max(showProgressBar ? 0.06 : 0, progressRatio),
      duration: 520,
      easing: tokens.easings.silky,
      useNativeDriver: true,
    }).start();
  }, [progressRatio, showProgressBar, progressAnim]);

  useEffect(() => {
    if (phase !== 'running') return;
    const timer = setInterval(() => {
      const now = Date.now();
      setElapsedSec((now - runStartRef.current) / 1000);
      setSteps((prev) => {
        const idx = prev.findIndex((s) => s.status === 'running');
        if (idx === -1) return prev;
        const target = STEP_DURATIONS[idx] ?? 1.5;
        const stepElapsed = (now - stepStartRef.current) / 1000;
        if (stepElapsed < target) {
          return prev.map((s, i) =>
            i === idx ? { ...s, durationSec: Number(stepElapsed.toFixed(1)) } : s
          );
        }
        if (prev[idx].id === 's4' && !failedOnceRef.current) {
          failedOnceRef.current = true;
          animateLayout(240);
          setPhase('stopped');
          return prev.map((s, i) =>
            i === idx
              ? { ...s, status: 'failed', durationSec: undefined, error: 'Slides API timed out after 30s' }
              : s
          );
        }
        const nextIdx = prev.findIndex((s, i) => i > idx && s.status === 'pending');
        stepStartRef.current = now;
        if (nextIdx === -1) {
          animateLayout(240);
          setPhase('done');
          return prev.map((s, i) => (i === idx ? { ...s, status: 'done', durationSec: target } : s));
        }
        return prev.map((s, i) => {
          if (i === idx) return { ...s, status: 'done', durationSec: target };
          if (i === nextIdx) return { ...s, status: 'running', durationSec: 0 };
          return s;
        });
      });
    }, 100);
    return () => clearInterval(timer);
  }, [phase]);

  const startRun = () => {
    animateLayout(260);
    const now = Date.now();
    runStartRef.current = now;
    stepStartRef.current = now;
    setElapsedSec(0);
    setAdding(false);
    setPhase('running');
    setSteps((prev) =>
      prev.map((s, i) => ({
        ...s,
        status: i === 0 ? 'running' : 'pending',
        durationSec: i === 0 ? 0 : undefined,
        error: undefined,
      }))
    );
  };

  const resetPlan = () => {
    animateLayout(260);
    failedOnceRef.current = false;
    setPhase('review');
    setElapsedSec(0);
    setSteps(initialSteps.map((s) => ({ ...s, status: 'pending', durationSec: undefined, error: undefined })));
  };

  const retryStep = (stepId: string) => {
    animateLayout(220);
    stepStartRef.current = Date.now();
    setPhase('running');
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, status: 'running', durationSec: 0, error: undefined } : s))
    );
  };

  const skipStep = (stepId: string) => {
    animateLayout(220);
    stepStartRef.current = Date.now();
    setSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === stepId);
      const nextIdx = prev.findIndex((s, i) => i > idx && s.status === 'pending');
      setPhase(nextIdx === -1 ? 'done' : 'running');
      return prev.map((s, i) => {
        if (i === idx) return { ...s, status: 'skipped', error: undefined };
        if (i === nextIdx) return { ...s, status: 'running', durationSec: 0 };
        return s;
      });
    });
  };

  const submitNewStep = () => {
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    animateLayout(220);
    setSteps((prev) => [...prev, { id: `step-${Date.now()}`, title: trimmed, status: 'pending' }]);
    setNewStepText('');
    setAdding(false);
  };

  const barColor =
    phase === 'stopped' ? tokens.colors.red : phase === 'done' ? tokens.colors.green : tokens.colors.blue;
  const barTranslate = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-trackWidth, 0],
  });

  return (
    <SurfaceFrame padded={false} style={style}>
      <View style={styles.header}>
        <View style={styles.metaRow}>
          <Text style={[styles.metaText, tokens.typography.tabular]}>
            Plan · {steps.length} {steps.length === 1 ? 'step' : 'steps'}
          </Text>
          <Text style={[styles.metaText, tokens.typography.tabular]}>
            {phase === 'review' ? estimatedTime : `${completedCount}/${steps.length}`}
          </Text>
        </View>
        <Text style={styles.title}>{title}</Text>

        {showProgressBar && (
          <View
            style={styles.track}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          >
            {trackWidth > 0 && (
              <Animated.View
                style={[
                  styles.trackFill,
                  { backgroundColor: barColor, transform: [{ translateX: barTranslate }] },
                ]}
              />
            )}
          </View>
        )}
      </View>

      <View style={styles.list}>
        {steps.map((step, index) => {
          const isDone = step.status === 'done';
          const isRunning = step.status === 'running';
          const isFailed = step.status === 'failed';
          const isSkipped = step.status === 'skipped';
          return (
            <View
              key={step.id}
              style={[
                styles.stepRow,
                isRunning && styles.stepRowRunning,
                isFailed && styles.stepRowFailed,
              ]}
            >
              <View style={styles.marker}>
                {isDone ? (
                  <CheckCircle checked size={16} />
                ) : isRunning ? (
                  <OpticalSpinner size={14} color={tokens.colors.blue} />
                ) : isFailed ? (
                  <View style={styles.errorDot}>
                    <Text style={styles.errorBang}>!</Text>
                  </View>
                ) : (
                  <Text style={[styles.stepNum, tokens.typography.tabular]}>{index + 1}</Text>
                )}
              </View>

              <View style={styles.stepBody}>
                <View style={styles.stepTop}>
                  {phase === 'review' ? (
                    <TextInput
                      value={step.title}
                      onChangeText={(text) =>
                        setSteps((prev) => prev.map((s) => (s.id === step.id ? { ...s, title: text } : s)))
                      }
                      style={styles.stepInput}
                      placeholderTextColor={tokens.colors.fgSubtle}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.stepTitle,
                        isRunning && styles.stepTitleRunning,
                        isFailed && styles.stepTitleFailed,
                        (isDone || isSkipped) && styles.stepTitleMuted,
                      ]}
                    >
                      {step.title}
                    </Text>
                  )}

                  {phase === 'review' && steps.length > 1 && (
                    <Pressable
                      hitSlop={8}
                      accessibilityLabel={`Remove step ${index + 1}`}
                      onPress={() => {
                        animateLayout(200);
                        setSteps((prev) => prev.filter((s) => s.id !== step.id));
                      }}
                    >
                      <Text style={styles.removeBtn}>×</Text>
                    </Pressable>
                  )}
                  {(isDone || isRunning) && step.durationSec !== undefined && (
                    <Text style={[styles.duration, tokens.typography.tabular]}>
                      {step.durationSec.toFixed(1)}s
                    </Text>
                  )}
                  {isSkipped && <Text style={styles.skipped}>Skipped</Text>}
                </View>

                {isFailed && step.error ? <Text style={styles.errorText}>{step.error}</Text> : null}
              </View>
            </View>
          );
        })}

        {phase === 'review' && (
          <View style={styles.addArea}>
            {adding ? (
              <View style={styles.addRow}>
                <TextInput
                  autoFocus
                  value={newStepText}
                  onChangeText={setNewStepText}
                  onSubmitEditing={submitNewStep}
                  placeholder="Add a step..."
                  placeholderTextColor={tokens.colors.fgSubtle}
                  style={styles.addInput}
                />
                <StudioButton size="xs" variant="primary" label="Add" onPress={submitNewStep} />
                <StudioButton
                  size="xs"
                  variant="ghost"
                  label="Cancel"
                  onPress={() => {
                    animateLayout(180);
                    setAdding(false);
                    setNewStepText('');
                  }}
                />
              </View>
            ) : (
              <StudioButton
                size="xs"
                variant="ghost"
                label="+ Add step"
                onPress={() => {
                  animateLayout(180);
                  setAdding(true);
                }}
                style={styles.addTrigger}
              />
            )}
          </View>
        )}
      </View>

      <HairlineDivider />

      <View style={styles.footer}>
        {phase === 'review' && (
          <>
            <Text style={[styles.footerMeta, tokens.typography.tabular]}>Ready · {estimatedTime}</Text>
            <View style={styles.actions}>
              <StudioButton
                size="sm"
                variant="ghost"
                label="Cancel"
                onPress={() => {
                  animateLayout(200);
                  setPhase('cancelled');
                }}
              />
              <StudioButton size="sm" variant="primary" label="Run plan" onPress={startRun} />
            </View>
          </>
        )}

        {phase === 'running' && (
          <>
            <View style={styles.inlineStatus}>
              <OpticalSpinner size={12} color={tokens.colors.blue} />
              <Text style={styles.runningLabel}>
                Running · {activeStepNumber} of {steps.length}
              </Text>
            </View>
            <Text style={[styles.footerMeta, tokens.typography.tabular]}>
              {Math.max(1, Math.round(elapsedSec))}s
            </Text>
          </>
        )}

        {phase === 'stopped' && failedIdx >= 0 && (
          <>
            <Text style={styles.stoppedLabel}>Stopped · step {failedIdx + 1} failed</Text>
            <View style={styles.actions}>
              <StudioButton
                size="xs"
                variant="ghost"
                label="Skip"
                onPress={() => skipStep(steps[failedIdx].id)}
              />
              <StudioButton
                size="xs"
                variant="primary"
                label="Retry step"
                onPress={() => retryStep(steps[failedIdx].id)}
              />
            </View>
          </>
        )}

        {phase === 'done' && (
          <>
            <View style={styles.inlineStatus}>
              <CheckCircle checked size={15} activeColor={tokens.colors.green} />
              <Text style={[styles.doneLabel, tokens.typography.tabular]}>
                Done in {Math.max(1, Math.round(elapsedSec))}s
              </Text>
            </View>
            <StudioButton size="xs" variant="secondary" label="Run again" onPress={resetPlan} />
          </>
        )}

        {phase === 'cancelled' && (
          <>
            <Text style={styles.footerMeta}>Plan cancelled</Text>
            <StudioButton size="xs" variant="secondary" label="Restore" onPress={resetPlan} />
          </>
        )}
      </View>
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaText: { fontSize: 11.5, color: tokens.colors.fgSubtle },
  title: {
    marginTop: 4,
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.2,
    color: tokens.colors.fgStrong,
  },
  track: {
    marginTop: 10,
    height: 3,
    borderRadius: tokens.radii.pill,
    backgroundColor: tokens.colors.surfaceMuted,
    overflow: 'hidden',
  },
  trackFill: { width: '100%', height: '100%', borderRadius: tokens.radii.pill },
  list: { paddingHorizontal: 12, paddingVertical: 4, gap: 2 },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: tokens.radii.control,
  },
  stepRowRunning: { backgroundColor: tokens.colors.blueSoft },
  stepRowFailed: { backgroundColor: tokens.colors.redSoft },
  marker: { width: 16, height: 18, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNum: { fontSize: 11.5, color: tokens.colors.fgSubtle },
  errorDot: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: tokens.colors.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBang: { fontSize: 10, fontWeight: '700', color: tokens.colors.onPrimary },
  stepBody: { flex: 1 },
  stepTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stepInput: { flex: 1, fontSize: 13, color: tokens.colors.fg, paddingVertical: 0 },
  stepTitle: { flex: 1, fontSize: 13, lineHeight: 18, color: tokens.colors.fgSubtle },
  stepTitleRunning: { fontWeight: '500', color: tokens.colors.fgStrong },
  stepTitleFailed: { fontWeight: '500', color: tokens.colors.redText },
  stepTitleMuted: { textDecorationLine: 'line-through', color: tokens.colors.fgMuted },
  removeBtn: { fontSize: 16, color: tokens.colors.fgSubtle, paddingHorizontal: 4 },
  duration: { fontSize: 11, color: tokens.colors.fgSubtle },
  skipped: { fontSize: 10.5, color: tokens.colors.fgSubtle },
  errorText: { marginTop: 4, fontSize: 11.5, color: tokens.colors.redText },
  addArea: { marginTop: 4, paddingLeft: 4, paddingBottom: 6 },
  addTrigger: { alignSelf: 'flex-start' },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addInput: {
    flex: 1,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.control,
    borderWidth: tokens.border.hairline,
    borderColor: tokens.colors.hairlineStrong,
    backgroundColor: tokens.colors.surfaceSubtle,
    fontSize: 12.5,
    color: tokens.colors.fgStrong,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 8,
  },
  footerMeta: { fontSize: 11.5, color: tokens.colors.fgSubtle },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  inlineStatus: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  runningLabel: { fontSize: 12, fontWeight: '500', color: tokens.colors.fg },
  stoppedLabel: { fontSize: 12, fontWeight: '500', color: tokens.colors.redText },
  doneLabel: { fontSize: 12, fontWeight: '500', color: tokens.colors.greenText },
});
