import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FileDiff, Check, X, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, laggedStagger } from '../../foundations/lib/utils';
import { Button, CopyMorphButton, DrawCheckCircle } from '../../foundations/components/ui/primitives';

type Decision = 'pending' | 'accepted' | 'rejected';

interface DiffHunk {
  id: string;
  header: string;
  rationale: string;
  lines: { type: 'ctx' | 'del' | 'add'; text: string }[];
}

const HUNKS: DiffHunk[] = [
  {
    id: 'h1',
    header: '@@ -18,4 +18,5 @@ applyDiscounts()',
    rationale: 'Apply annual discount before WELCOME20 coupon so final total matches $79/mo.',
    lines: [
      { type: 'ctx', text: 'const base = plan.monthlyPrice * 12;' },
      { type: 'del', text: 'const total = applyCoupon(base, code) * 0.8;' },
      { type: 'add', text: 'const annual = base * 0.8;' },
      { type: 'add', text: 'const total = applyCoupon(annual, code);' },
    ],
  },
  {
    id: 'h2',
    header: '@@ -42,3 +43,4 @@ createCheckout()',
    rationale: 'Attach deterministic idempotency key to prevent duplicate sessions on retry.',
    lines: [
      { type: 'ctx', text: 'return stripe.checkout.sessions.create(payload, {' },
      { type: 'add', text: '  idempotencyKey: `${orgId}:${cartHash}`,' },
      { type: 'ctx', text: '});' },
    ],
  },
];

function formatPatchedHunk(hunk: DiffHunk): string {
  return hunk.lines
    .filter((l) => l.type !== 'del')
    .map((l) => l.text)
    .join('\n');
}

export const LiveDiffReview: React.FC<{ className?: string }> = ({ className }) => {
  const [decisions, setDecisions] = useState<Record<string, Decision>>({
    h1: 'pending',
    h2: 'pending',
  });

  const setOne = (id: string, d: Decision) =>
    setDecisions((prev) => ({ ...prev, [id]: prev[id] === d ? 'pending' : d }));

  const acceptAll = () =>
    setDecisions(Object.fromEntries(HUNKS.map((h) => [h.id, 'accepted' as Decision])));

  const resetAll = () =>
    setDecisions(Object.fromEntries(HUNKS.map((h) => [h.id, 'pending' as Decision])));

  const acceptedCount = Object.values(decisions).filter((v) => v === 'accepted').length;
  const resolvedCount = Object.values(decisions).filter((v) => v !== 'pending').length;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileDiff className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Live Diff Review
          </span>
          <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">
            src/checkout/proration.ts
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            {acceptedCount}/{HUNKS.length} accepted
          </span>
          {resolvedCount > 0 ? (
            <Button size="xs" variant="ghost" onClick={resetAll}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          ) : (
            <Button size="xs" variant="secondary" onClick={acceptAll}>
              Accept all
            </Button>
          )}
        </div>
      </div>

      {/* Flattened Hairline-Separated Hunks (zero nested cards) */}
      <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
        {HUNKS.map((hunk, idx) => {
          const state = decisions[hunk.id] ?? 'pending';
          const isAccepted = state === 'accepted';
          const isRejected = state === 'rejected';
          const timing = laggedStagger(idx, HUNKS.length);
          const patchedCode = formatPatchedHunk(hunk);

          return (
            <motion.div
              key={hunk.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST }}
              className={cn(
                'py-3 first:pt-3.5 last:pb-0 transition-opacity duration-200',
                isRejected && 'opacity-50'
              )}
            >
              {/* Rationale & Actions Row */}
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-code text-[10.5px] text-[var(--fg-subtle)]">
                      {hunk.header}
                    </span>
                    {isAccepted && (
                      <span className="rounded-[5px] bg-emerald-500/10 px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                        Applied
                      </span>
                    )}
                    {isRejected && (
                      <span className="rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--fg-subtle)]">
                        Skipped
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11.5px] text-[var(--fg-muted)]">
                    {hunk.rationale}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <CopyMorphButton text={patchedCode} label="Copy" copiedLabel="Copied" />
                  <button
                    type="button"
                    onClick={() => setOne(hunk.id, 'rejected')}
                    className={cn(
                      'inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium transition-colors duration-150',
                      isRejected
                        ? 'bg-rose-500/14 text-rose-700 dark:text-rose-300'
                        : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                    )}
                  >
                    <X className="h-3 w-3" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setOne(hunk.id, 'accepted')}
                    className={cn(
                      'inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium transition-[background-color,color] duration-150',
                      isAccepted
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-[var(--surface-subtle)] text-[var(--fg)] hover:bg-[var(--surface-hover)]'
                    )}
                  >
                    {isAccepted ? (
                      <DrawCheckCircle checked size={13} className="bg-emerald-500" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                    {isAccepted ? 'Accepted' : 'Accept'}
                  </button>
                </div>
              </div>

              {/* Flat Inset Code Block (zero card shadow) */}
              <div
                className={cn(
                  'surface-inset font-mono-code overflow-hidden rounded-[7px] py-1.5 text-[11.5px] leading-[1.6]',
                  isAccepted && 'shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.28)]'
                )}
              >
                {hunk.lines.map((line, i) => (
                  <div
                    key={i}
                    className={cn(
                      'flex px-3',
                      line.type === 'add' &&
                        'bg-emerald-500/[0.08] text-emerald-800 dark:bg-emerald-400/[0.1] dark:text-emerald-300',
                      line.type === 'del' &&
                        'bg-rose-500/[0.08] text-rose-800 line-through decoration-rose-400/50 dark:bg-rose-400/[0.1] dark:text-rose-300',
                      line.type === 'ctx' && 'text-[var(--fg-muted)]'
                    )}
                  >
                    <span className="w-4 shrink-0 select-none opacity-55">
                      {line.type === 'add' ? '+' : line.type === 'del' ? '-' : ' '}
                    </span>
                    <span className="overflow-x-auto whitespace-pre">{line.text}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
