import React, { useEffect, useRef, useState } from 'react';
import {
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
  StudioButton,
  SurfaceFrame,
  SurfaceInset,
} from '../foundation/SurfaceFrame';

export type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

export interface ToolApprovalGateProps {
  onResolve?: (state: GateState, couponCode: string, discountPct: number) => void;
  onCopyReceipt?: (receipt: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tool Approval Gate — human-in-the-loop permission card with inline parameter
 * editing, spring-folded action bar, and an immutable execution audit receipt.
 */
export const ToolApprovalGate: React.FC<ToolApprovalGateProps> = ({
  onResolve,
  onCopyReceipt,
  style,
}) => {
  const [state, setState] = useState<GateState>('pending');
  const [discountPct, setDiscountPct] = useState('20');
  const [editing, setEditing] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    },
    []
  );

  const isPending = state === 'pending';
  const isApproved = state === 'approved-once' || state === 'approved-session';
  const isDenied = state === 'denied';
  const safePct = discountPct.replace(/[^0-9]/g, '') || '20';
  const couponCode = `WELCOME${safePct}`;

  const resolve = (next: GateState) => {
    animateLayout(240);
    setEditing(false);
    setState(next);
    onResolve?.(next, couponCode, Number(safePct));
  };

  const reset = () => {
    animateLayout(240);
    setState('pending');
    setEditing(false);
    setCopiedReceipt(false);
  };

  const copyReceipt = () => {
    const receipt = `stripe.coupons.create(${couponCode}, -${safePct}%) #8821`;
    onCopyReceipt?.(receipt);
    setCopiedReceipt(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedReceipt(false), 1600);
  };

  return (
    <SurfaceFrame style={style}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.shieldDot, isPending && styles.shieldDotPending]} />
          <Text style={styles.title}>Tool Approval Gate</Text>
        </View>

        <View style={styles.statusGroup}>
          {isPending ? (
            <View style={[styles.badge, styles.badgeAmber]}>
              <Text style={styles.badgeAmberText}>Elevated</Text>
            </View>
          ) : (
            <>
              <View style={[styles.badge, isApproved ? styles.badgeGreen : styles.badgeMuted]}>
                <Text style={isApproved ? styles.badgeGreenText : styles.badgeMutedText}>
                  {isApproved ? 'Approved' : 'Denied'}
                </Text>
              </View>
              <StudioButton size="xs" variant="ghost" label="Reset" onPress={reset} />
            </>
          )}
        </View>
      </View>

      <HairlineDivider style={styles.divider} />

      <View style={styles.subjectRow}>
        <View style={styles.subjectMarker}>
          {isDenied ? (
            <View style={styles.deniedCircle}>
              <Text style={styles.deniedX}>×</Text>
            </View>
          ) : (
            <CheckCircle checked={isApproved} size={17} activeColor={tokens.colors.green} />
          )}
        </View>

        <View style={styles.subjectBody}>
          <View style={styles.subjectTitleWrap}>
            <Text style={[styles.subjectTitle, isDenied && styles.subjectDenied]}>
              Create Stripe coupon{' '}
            </Text>
            <View style={styles.codePill}>
              <Text style={styles.codePillText}>{couponCode}</Text>
            </View>
          </View>
          <Text style={styles.subjectMeta}>
            Requested by Coder · Live production workspace ·{' '}
            <Text style={styles.monoInline}>stripe.coupons.create</Text>
          </Text>
        </View>
      </View>

      {isPending ? (
        <View style={styles.indentedBlock}>
          <SurfaceInset style={styles.paramBox}>
            <View style={styles.paramRow}>
              <View style={styles.paramTextRow}>
                <Text style={styles.paramMuted}>Apply </Text>
                {editing ? (
                  <TextInput
                    autoFocus
                    keyboardType="number-pad"
                    maxLength={2}
                    value={discountPct}
                    onChangeText={setDiscountPct}
                    onSubmitEditing={() => setEditing(false)}
                    onBlur={() => setEditing(false)}
                    style={[styles.pctInput, tokens.typography.tabular]}
                  />
                ) : (
                  <Text style={[styles.paramStrong, tokens.typography.tabular]}>−{safePct}%</Text>
                )}
                <Text style={styles.paramMuted}> discount to </Text>
                <Text style={styles.paramStrong}>3 annual plans</Text>
              </View>

              <Pressable
                hitSlop={8}
                accessibilityRole="button"
                onPress={() => setEditing((v) => !v)}
                style={styles.editBtn}
              >
                <Text style={styles.editBtnText}>{editing ? 'Done' : 'Edit'}</Text>
              </Pressable>
            </View>

            <Text style={styles.impactText}>
              Impact: Active immediately on checkout. Existing subscribers are unaffected.
            </Text>
          </SurfaceInset>

          <View style={styles.actionBar}>
            <StudioButton size="xs" variant="ghost" label="Deny" onPress={() => resolve('denied')} />
            <StudioButton
              size="xs"
              variant="secondary"
              label="Allow for session"
              onPress={() => resolve('approved-session')}
            />
            <StudioButton
              size="xs"
              variant="primary"
              label="Allow once"
              onPress={() => resolve('approved-once')}
            />
          </View>
        </View>
      ) : (
        <View style={styles.receiptWrap}>
          <HairlineDivider style={styles.receiptDivider} />
          <View style={styles.receiptRow}>
            <Text style={styles.receiptText}>
              {state === 'approved-session'
                ? `Executed −${safePct}% coupon · Session rule saved for stripe.coupons.*`
                : state === 'approved-once'
                  ? `Executed −${safePct}% coupon · Audit receipt #8821`
                  : 'Denied · Coder notified to propose an alternative'}
            </Text>
            {isApproved && (
              <StudioButton
                size="xs"
                variant="ghost"
                label={copiedReceipt ? 'Copied' : '#8821'}
                onPress={copyReceipt}
                textStyle={copiedReceipt ? styles.badgeGreenText : styles.monoInline}
              />
            )}
          </View>
        </View>
      )}
    </SurfaceFrame>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shieldDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: tokens.colors.fgSubtle },
  shieldDotPending: { backgroundColor: tokens.colors.amber },
  title: {
    fontSize: 13.5,
    fontWeight: '600',
    letterSpacing: -0.15,
    color: tokens.colors.fgStrong,
  },
  statusGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: tokens.radii.chip },
  badgeAmber: { backgroundColor: tokens.colors.amberSoft },
  badgeAmberText: { fontSize: 10.5, fontWeight: '600', color: tokens.colors.amberText },
  badgeGreen: { backgroundColor: tokens.colors.greenSoft },
  badgeGreenText: { fontSize: 10.5, fontWeight: '600', color: tokens.colors.greenText },
  badgeMuted: { backgroundColor: tokens.colors.surfaceMuted },
  badgeMutedText: { fontSize: 10.5, fontWeight: '500', color: tokens.colors.fgMuted },
  divider: { marginVertical: 14 },
  subjectRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  subjectMarker: { marginTop: 2 },
  deniedCircle: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: tokens.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deniedX: { fontSize: 12, fontWeight: '600', color: tokens.colors.fgSubtle, lineHeight: 14 },
  subjectBody: { flex: 1 },
  subjectTitleWrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  subjectTitle: { fontSize: 13, fontWeight: '600', color: tokens.colors.fgStrong },
  subjectDenied: { textDecorationLine: 'line-through', color: tokens.colors.fgSubtle },
  codePill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: tokens.radii.chip,
    backgroundColor: tokens.colors.surfaceMuted,
  },
  codePillText: {
    fontFamily: tokens.typography.monoFont,
    fontSize: 11.5,
    fontWeight: '500',
    color: tokens.colors.fgStrong,
  },
  subjectMeta: { marginTop: 4, fontSize: 11.5, lineHeight: 16, color: tokens.colors.fgSubtle },
  monoInline: { fontFamily: tokens.typography.monoFont, fontSize: 11 },
  indentedBlock: { marginTop: 12, paddingLeft: 27 },
  paramBox: { paddingHorizontal: 13, paddingVertical: 11 },
  paramRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  paramTextRow: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  paramMuted: { fontSize: 12, color: tokens.colors.fgMuted },
  paramStrong: { fontSize: 12, fontWeight: '600', color: tokens.colors.fgStrong },
  pctInput: {
    minWidth: 42,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: tokens.radii.chip,
    borderWidth: 1,
    borderColor: tokens.colors.blue,
    backgroundColor: tokens.colors.surface,
    fontSize: 12,
    fontWeight: '600',
    color: tokens.colors.fgStrong,
    textAlign: 'center',
    paddingVertical: 0,
  },
  editBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: tokens.radii.chip,
    backgroundColor: tokens.colors.surfaceHover,
  },
  editBtnText: { fontSize: 11, fontWeight: '500', color: tokens.colors.fgMuted },
  impactText: { marginTop: 6, fontSize: 11, lineHeight: 15, color: tokens.colors.fgSubtle },
  actionBar: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 6,
  },
  receiptWrap: { marginTop: 12 },
  receiptDivider: { marginBottom: 11 },
  receiptRow: {
    paddingLeft: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  receiptText: { flex: 1, fontSize: 11.5, lineHeight: 16, color: tokens.colors.fgMuted },
});
