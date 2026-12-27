import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Check, Pencil, RotateCcw, ShieldAlert, X } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  EXIT_RATIO,
  opticalDuration,
  perceptualSpring,
} from '../../foundations/lib/utils';
import { Button, CopyMorphButton, DrawCheckCircle, FoldPanel } from '../../foundations/components/ui/primitives';

type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

const GATE_MORPH = perceptualSpring(0.28, 0);
const EXIT_SEC = Number(((opticalDuration(18, 0.08) / 1000) * EXIT_RATIO).toFixed(3));

export const ToolApprovalGate: React.FC<{ className?: string }> = ({ className }) => {
  const [state, setState] = useState<GateState>('pending');
  const [discountPct, setDiscountPct] = useState('20');
  const [editing, setEditing] = useState(false);

  const isPending = state === 'pending';
  const isApproved = state === 'approved-once' || state === 'approved-session';
  const isDenied = state === 'denied';
  const couponCode = `WELCOME${discountPct || '20'}`;
  const statusKey = isPending ? 'pending' : isApproved ? 'approved' : 'denied';

  return (
    <LayoutGroup id="tool-approval-gate">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
              Tool Approval Gate
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={statusKey}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0, transition: GATE_MORPH }}
              exit={{
                opacity: 0,
                y: -3,
                transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
              }}
              className="flex items-center gap-1.5"
            >
              {isPending ? (
                <span className="rounded-[5px] bg-amber-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
                  Elevated
                </span>
              ) : (
                <>
                  <span
                    className={cn(
                      'rounded-[5px] px-1.5 py-[2px] text-[10.5px] font-medium',
                      isApproved
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                    )}
                  >
                    {isApproved ? 'Approved' : 'Denied'}
                  </span>
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => {
                      setState('pending');
                      setEditing(false);
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </Button>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Inline Decision Subject Row (zero nested cards) */}
        <div className="border-t border-[var(--hairline)] pt-3.5">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 shrink-0">
              <AnimatePresence mode="wait" initial={false}>
                {isDenied ? (
                  <motion.span
                    key="gate-denied"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1, transition: GATE_MORPH }}
                    exit={{
                      opacity: 0,
                      scale: 0.8,
                      transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                    }}
                    className="inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]"
                  >
                    <X className="h-2.5 w-2.5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="gate-check"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1, transition: GATE_MORPH }}
                    exit={{
                      opacity: 0,
                      scale: 0.8,
                      transition: { duration: EXIT_SEC, ease: EASE_OUT_FAST },
                    }}
                    className="inline-flex"
                  >
                    <DrawCheckCircle
                      checked={isApproved}
                      size={17}
                      className={isApproved ? 'bg-emerald-600 dark:bg-emerald-500' : undefined}
                    />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  data-done={isDenied ? 'true' : 'false'}
                  className={cn(
                    'ui-strike-line text-[13px] font-medium transition-colors duration-200',
                    isDenied ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg-strong)]'
                  )}
                >
                  Create Stripe coupon{' '}
                  <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[11.5px]">
                    {couponCode}
                  </span>
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[var(--fg-subtle)]">
                Requested by Coder · Live production workspace ·{' '}
                <span className="font-mono-code">stripe.coupons.create</span>
              </div>
            </div>
          </div>

          {/* Pending Editable Parameters & Action Bar — asymmetric faster fold shut on resolution */}
          <FoldPanel
            open={isPending}
            className="motion-safe:data-[open=true]:duration-[280ms]! motion-safe:data-[open=false]:duration-[175ms]!"
          >
            <div className="pt-3 pl-[27px]">
              <div className="surface-inset rounded-[8px] px-3.5 py-3 text-[12px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[var(--fg-muted)]">
                    Apply{' '}
                    {editing ? (
                      <input
                        type="number"
                        min={5}
                        max={50}
                        value={discountPct}
                        onChange={(e) => setDiscountPct(e.target.value)}
                        onBlur={() => setEditing(false)}
                        onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
                        autoFocus
                        className="font-mono-num mx-0.5 w-12 rounded-[5px] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--fg-strong)] ring-1 ring-sky-500/45 outline-none"
                      />
                    ) : (
                      <strong className="font-mono-num font-medium text-[var(--fg-strong)]">
                        −{discountPct || '20'}%
                      </strong>
                    )}{' '}
                    discount to{' '}
                    <strong className="font-medium text-[var(--fg-strong)]">3 annual plans</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg-strong)]"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                    {editing ? 'Done' : 'Edit'}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-[var(--fg-subtle)]">
                  Impact: Active immediately on checkout. Existing subscribers are unaffected.
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5">
                <Button size="xs" variant="ghost" onClick={() => setState('denied')}>
                  <X className="h-3 w-3" />
                  Deny
                </Button>
                <Button size="xs" variant="secondary" onClick={() => setState('approved-session')}>
                  Allow for session
                </Button>
                <Button size="xs" variant="primary" onClick={() => setState('approved-once')}>
                  <Check className="h-3 w-3" />
                  Allow once
                </Button>
              </div>
            </div>
          </FoldPanel>

          {/* Calm Immutable Audit Receipt — unfolds inline once resolved */}
          <FoldPanel
            open={!isPending}
            className="motion-safe:data-[open=true]:duration-[260ms]! motion-safe:data-[open=false]:duration-[160ms]!"
          >
            <div className="pt-3">
              <motion.div
                layout="position"
                transition={GATE_MORPH}
                className="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 pl-[27px] text-[11.5px]"
              >
                <span className="text-[var(--fg-muted)]">
                  {state === 'approved-session'
                    ? `Executed −${discountPct || '20'}% coupon · Session rule saved for stripe.coupons.*`
                    : state === 'approved-once'
                      ? `Executed −${discountPct || '20'}% coupon · Audit receipt #8821`
                      : 'Denied · Coder notified to propose an alternative'}
                </span>
                {isApproved && (
                  <CopyMorphButton
                    text={`stripe.coupons.create(${couponCode}, -${discountPct || '20'}%) #8821`}
                    label="#8821"
                    copiedLabel="Copied"
                  />
                )}
              </motion.div>
            </div>
          </FoldPanel>
        </div>
      </div>
    </LayoutGroup>
  );
};
