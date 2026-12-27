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
  HairlineDivider,
  OpticalSpinner,
  StudioButton,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

const THOUGHT_STEPS = [
  {
    phase: 'Comparing 5 competitor tiers',
    detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…',
    elapsed: 0.6,
  },
  {
    phase: 'Checking Stripe proration rules',
    detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…',
    elapsed: 1.9,
  },
  {
    phase: 'Drafting tier positioning',
    detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.',
    elapsed: 3.2,
  },
];

const ANSWER_TEXT =
  'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo.';

export interface ReasoningAccordionProps {
  onCopyAnswer?: (text: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reasoning Accordion — streams chain-of-thought open while thinking, then folds
 * calmly via native LayoutAnimation the moment the final answer begins streaming.
 */
export const ReasoningAccordion: React.FC<ReasoningAccordionProps> = ({
  onCopyAnswer,
  style,
}) => {
  const [phase, setPhase] = useState<'thinking' | 'answering' | 'done'>('thinking');
  const [thoughtCount, setThoughtCount] = useState(1);
  const [expanded, setExpanded] = useState(true);
  const [answerChars, setAnswerChars] = useState(0);
  const [thoughtSec, setThoughtSec] = useState(THOUGHT_STEPS[0].elapsed);
  const [copied, setCopied] = useState(false);

  const chevronAnim = useRef(new Animated.Value(1)).current;
  const caretOpacity = useRef(new Animated.Value(1)).current;
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  useEffect(() => {
    Animated.spring(chevronAnim, {
      toValue: expanded ? 1 : 0,
      ...tokens.springs.calm,
      useNativeDriver: true,
    }).start();
  }, [expanded, chevronAnim]);

  useEffect(() => {
    if (phase !== 'thinking') return;
    const delay = thoughtCount === 1 ? 1600 : thoughtCount === 2 ? 1700 : 1800;
    const timer = setTimeout(() => {
      animateLayout(280);
      if (thoughtCount === 1) {
        setThoughtCount(2);
        setThoughtSec(THOUGHT_STEPS[1].elapsed);
      } else if (thoughtCount === 2) {
        setThoughtCount(3);
        setThoughtSec(THOUGHT_STEPS[2].elapsed);
      } else {
        setThoughtSec(3.8);
        setPhase('answering');
        setExpanded(false);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [phase, thoughtCount]);

  useEffect(() => {
    if (phase !== 'answering') return;
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(caretOpacity, { toValue: 0.2, duration: 420, useNativeDriver: true }),
        Animated.timing(caretOpacity, { toValue: 1, duration: 420, useNativeDriver: true }),
      ])
    );
    blink.start();

    const stream = setInterval(() => {
      setAnswerChars((prev) => {
        if (prev >= ANSWER_TEXT.length) {
          clearInterval(stream);
          setPhase('done');
          return ANSWER_TEXT.length;
        }
        return Math.min(ANSWER_TEXT.length, prev + 3);
      });
    }, 34);

    return () => {
      blink.stop();
      clearInterval(stream);
    };
  }, [phase, caretOpacity]);

  const handleReplay = () => {
    animateLayout(260);
    setPhase('thinking');
    setThoughtCount(1);
    setExpanded(true);
    setAnswerChars(0);
    setThoughtSec(THOUGHT_STEPS[0].elapsed);
    setCopied(false);
  };

  const handleCopy = () => {
    onCopyAnswer?.(ANSWER_TEXT);
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  const isThinking = phase === 'thinking';
  const isDone = phase === 'done';
  const currentPhaseLabel = isThinking
    ? THOUGHT_STEPS[Math.min(thoughtCount - 1, THOUGHT_STEPS.length - 1)].phase
    : `Thought for ${thoughtSec.toFixed(1)}s`;

  const chevronRotate = chevronAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  return (
    <SurfaceFrame style={style}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleDot} />
          <Text style={styles.title}>Reasoning Accordion</Text>
        </View>
        <View style={styles.headerActions}>
          {isDone && (
            <StudioButton
              size="xs"
              variant="ghost"
              label={copied ? 'Copied' : 'Copy'}
              onPress={handleCopy}
              textStyle={copied ? styles.copiedText : undefined}
            />
          )}
          <StudioButton size="xs" variant="ghost" label="Replay" onPress={handleReplay} />
        </View>
      </View>

      <SurfaceInset style={styles.traceBox}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => {
            animateLayout(260);
            setExpanded((v) => !v);
          }}
          style={styles.traceHeader}
        >
          <View style={styles.traceLeft}>
            {isThinking ? (
              <OpticalSpinner size={13} color={tokens.colors.fgMuted} />
            ) : (
              <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
                <ChevronIcon size={6} color={tokens.colors.fgSubtle} direction="right" />
              </Animated.View>
            )}
            <Text
              numberOfLines={1}
              style={[styles.phaseLabel, isThinking && styles.phaseLabelActive]}
            >
              {currentPhaseLabel}
            </Text>
            {isThinking && (
              <View style={styles.elapsedChip}>
                <Text style={[styles.elapsedText, tokens.typography.tabular]}>
                  {thoughtSec.toFixed(1)}s
                </Text>
              </View>
            )}
          </View>

          <View style={styles.traceRight}>
            {isDone && <CheckCircle checked size={12} activeColor={tokens.colors.green} />}
            <Text style={styles.toggleLabel}>{expanded ? 'Hide' : 'Show trace'}</Text>
          </View>
        </Pressable>

        {expanded && (
          <View style={styles.traceList}>
            {THOUGHT_STEPS.slice(0, thoughtCount).map((step, i) => {
              const isLatest = isThinking && i === thoughtCount - 1;
              return (
                <Text
                  key={step.phase}
                  style={[styles.thoughtLine, isLatest && styles.thoughtLineActive]}
                >
                  {step.detail}
                </Text>
              );
            })}
          </View>
        )}
      </SurfaceInset>

      <HairlineDivider style={styles.divider} />

      <View style={styles.answerArea}>
        {answerChars > 0 ? (
          <Text style={styles.answerText}>
            {ANSWER_TEXT.slice(0, answerChars)}
            {phase === 'answering' && (
              <Animated.Text style={[styles.caret, { opacity: caretOpacity }]}>│</Animated.Text>
            )}
          </Text>
        ) : (
          <Text style={styles.synthesizing}>Synthesizing final recommendation…</Text>
        )}
      </View>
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
  titleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: tokens.colors.fgSubtle,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.15,
    color: tokens.colors.fgStrong,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copiedText: { color: tokens.colors.greenText },
  traceBox: { paddingHorizontal: 13, paddingVertical: 10 },
  traceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  traceLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  phaseLabel: { fontSize: 12, fontWeight: '500', color: tokens.colors.fgMuted, flexShrink: 1 },
  phaseLabelActive: { color: tokens.colors.fgStrong },
  elapsedChip: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: tokens.radii.chip,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  elapsedText: { fontSize: 10.5, color: tokens.colors.fgSubtle },
  traceRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleLabel: { fontSize: 11, color: tokens.colors.fgSubtle },
  traceList: {
    marginTop: 10,
    paddingLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: tokens.colors.hairlineStrong,
    gap: 6,
  },
  thoughtLine: { fontSize: 11.5, lineHeight: 17, color: tokens.colors.fgSubtle },
  thoughtLineActive: { color: tokens.colors.fgMuted },
  divider: { marginVertical: 14 },
  answerArea: { minHeight: 58 },
  answerText: { fontSize: 13, lineHeight: 20, color: tokens.colors.fgStrong },
  caret: { color: tokens.colors.blue, fontWeight: '600' },
  synthesizing: { fontSize: 12, color: tokens.colors.fgSubtle },
});
