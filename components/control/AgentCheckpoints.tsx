import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { History, RotateCcw, Undo2, FileCode2 } from 'lucide-react';
import { cn, EASE_OUT_FAST, laggedStagger, perceptualSpring } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { Button } from '../../foundations/components/ui/primitives';

interface Checkpoint {
  id: string;
  tag: string;
  label: string;
  time: string;
  files: { path: string; added: number; removed: number }[];
  note: string;
}

const CHECKPOINTS: Checkpoint[] = [
  {
    id: 'cp-1',
    tag: 'cp-1',
    label: 'Initial plan',
    time: '15:52',
    files: [{ path: 'docs/pricing-spec.md', added: 48, removed: 0 }],
    note: 'Baseline workspace snapshot before code edits.',
  },
  {
    id: 'cp-2',
    tag: 'cp-2',
    label: 'Pricing schema',
    time: '15:55',
    files: [
      { path: 'src/plans/tiers.ts', added: 64, removed: 12 },
      { path: 'src/plans/types.ts', added: 22, removed: 4 },
    ],
    note: 'Defined Free, Pro, and Enterprise annual billing objects.',
  },
  {
    id: 'cp-3',
    tag: 'cp-3',
    label: 'Checkout wiring',
    time: '15:59',
    files: [
      { path: 'src/checkout/stripe.ts', added: 91, removed: 18 },
      { path: 'src/checkout/proration.ts', added: 38, removed: 9 },
    ],
    note: 'Wired Stripe Checkout session + coupon stacking.',
  },
  {
    id: 'cp-4',
    tag: 'cp-4',
    label: 'All tests green',
    time: '16:03',
    files: [
      { path: 'src/checkout/proration.ts', added: 11, removed: 5 },
      { path: 'tests/billing.spec.ts', added: 54, removed: 0 },
    ],
    note: 'Fixed WELCOME20 discount ordering; 42/42 specs passing.',
  },
];

const CALM_SPRING = perceptualSpring(0.46, 0);

export const AgentCheckpoints: React.FC<{ className?: string }> = ({ className }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);

  const [selectedIdx, setSelectedIdx] = useState(3);
  const [activeHeadIdx, setActiveHeadIdx] = useState(3);
  const [previousHeadIdx, setPreviousHeadIdx] = useState<number | null>(null);
  const hasSteppedRef = useRef(false);

  useEffect(() => {
    if (!active) return;

    const delay = !hasSteppedRef.current
      ? 2200
      : selectedIdx === CHECKPOINTS.length - 1
        ? 3400
        : 2600;

    const timer = window.setTimeout(() => {
      hasSteppedRef.current = true;
      setSelectedIdx((i) => (i + 1) % CHECKPOINTS.length);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active, selectedIdx]);

  const selected = CHECKPOINTS[selectedIdx];
  const isViewingPast = selectedIdx !== activeHeadIdx;

  const selectCheckpoint = (idx: number) => {
    yieldToUser();
    setSelectedIdx(idx);
  };

  const restoreSelected = () => {
    yieldToUser();
    setPreviousHeadIdx(activeHeadIdx);
    setActiveHeadIdx(selectedIdx);
  };

  const undoRestore = () => {
    yieldToUser();
    if (previousHeadIdx === null) return;
    setActiveHeadIdx(previousHeadIdx);
    setSelectedIdx(previousHeadIdx);
    setPreviousHeadIdx(null);
  };

  return (
    <LayoutGroup id="agent-checkpoints">
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Checkpoints
            </span>
            <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">
              · HEAD at {CHECKPOINTS[activeHeadIdx].tag}
            </span>
          </div>

          {previousHeadIdx !== null && (
            <Button size="xs" variant="ghost" onClick={undoRestore}>
              <Undo2 className="h-3 w-3" />
              Undo restore
            </Button>
          )}
        </div>

        {/* Interactive Scrubber Rail */}
        <div className="relative mb-4 grid grid-cols-4 gap-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[13px] h-[1px] bg-[var(--hairline-strong)]"
          >
            <motion.div
              animate={{ scaleX: selectedIdx / Math.max(1, CHECKPOINTS.length - 1) }}
              transition={CALM_SPRING}
              className="h-full origin-left bg-sky-500/45"
            />
          </div>
          {CHECKPOINTS.map((cp, idx) => {
            const isSelected = idx === selectedIdx;
            const isHead = idx === activeHeadIdx;
            const isFuture = idx > activeHeadIdx;

            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => selectCheckpoint(idx)}
                className={cn(
                  'relative flex cursor-pointer flex-col items-center rounded-[8px] px-2 py-1.5 text-center transition-opacity duration-300 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isFuture && 'opacity-45 hover:opacity-80'
                )}
              >
                <div className="relative flex h-[15px] w-[15px] items-center justify-center">
                  {isSelected && (
                    <motion.span
                      layoutId="checkpoint-active-ring"
                      transition={CALM_SPRING}
                      className="absolute -inset-1 rounded-full bg-sky-500/15 ring-1 ring-sky-500/45"
                    />
                  )}
                  <span
                    className={cn(
                      'relative h-2.5 w-2.5 rounded-full transition-colors duration-300',
                      isHead
                        ? 'bg-sky-500'
                        : isSelected
                          ? 'bg-zinc-900 dark:bg-zinc-100'
                          : 'bg-zinc-300 dark:bg-zinc-700'
                    )}
                  />
                </div>
                <span className="mt-2 text-[11.5px] font-medium text-[var(--fg)]">{cp.label}</span>
                <span className="font-mono-num text-[10px] text-[var(--fg-subtle)]">{cp.time}</span>
              </button>
            );
          })}
        </div>

        {/* Hairline-Separated Snapshot Diff Preview */}
        <div className="border-t border-[var(--hairline)] pt-3.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.22, ease: EASE_OUT_FAST } }}
            >
              <div className="flex min-h-[24px] items-center justify-between gap-2">
                <p className="text-[12px] text-[var(--fg-muted)]">{selected.note}</p>
                {isViewingPast && (
                  <Button size="xs" variant="primary" onClick={restoreSelected}>
                    <RotateCcw className="h-3 w-3" />
                    Restore {selected.tag}
                  </Button>
                )}
              </div>

              <div className="surface-inset mt-2.5 divide-y divide-[var(--hairline)] rounded-[8px]">
                {selected.files.map((f, idx) => {
                  const timing = laggedStagger(idx, selected.files.length, { itemDuration: 0.38 });
                  return (
                    <motion.div
                      key={f.path}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: timing.duration,
                        delay: timing.delay,
                        ease: EASE_OUT_FAST,
                      }}
                      className="flex items-center justify-between px-3 py-2 text-[11.5px]"
                    >
                      <span className="font-mono-code inline-flex items-center gap-1.5 truncate text-[var(--fg)]">
                        <FileCode2 className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
                        {f.path}
                      </span>
                      <span className="font-mono-num shrink-0 space-x-1.5 text-[11px]">
                        <span className="text-emerald-600 dark:text-emerald-400">+{f.added}</span>
                        {f.removed > 0 && (
                          <span className="text-rose-600 dark:text-rose-400">-{f.removed}</span>
                        )}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
