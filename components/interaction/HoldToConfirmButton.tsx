import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Database, RotateCcw, Trash2 } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
  useCriticallyDampedValue,
} from '../../foundations/lib/utils';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  Kbd,
} from '../../foundations/components/ui/primitives';

const HOLD_DURATION_MS = 1000;

interface CacheBucket {
  id: string;
  label: string;
  sizeMb: number;
  entries: number;
}

const CACHE_BUCKETS: CacheBucket[] = [
  { id: 'kv', label: 'KV Embeddings', sizeMb: 248, entries: 860 },
  { id: 'tools', label: 'Tool Outputs', sizeMb: 112, entries: 410 },
  { id: 'prompts', label: 'Prompt Prefix', sizeMb: 58, entries: 150 },
];

const TOTAL_MB = CACHE_BUCKETS.reduce((acc, b) => acc + b.sizeMb, 0);
const TOTAL_ENTRIES = CACHE_BUCKETS.reduce((acc, b) => acc + b.entries, 0);

export const HoldToConfirmButton: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [purged, setPurged] = useState(false);
  const [releasedEarly, setReleasedEarly] = useState(false);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const hintTimerRef = useRef<number | null>(null);

  // Frame-rate-independent critically damped fill tracking & release recoil
  const visualProgress = useCriticallyDampedValue(
    holding ? progress : 0,
    holding ? 0.014 : 0.055,
    0.001
  );
  const fillScale = purged ? 1 : Math.max(0, Math.min(1, visualProgress));

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRaf();
      clearHintTimer();
    };
  }, [stopRaf, clearHintTimer]);

  const completeHold = useCallback(() => {
    stopRaf();
    clearHintTimer();
    setHolding(false);
    setProgress(1);
    setReleasedEarly(false);
    setPurged(true);
  }, [stopRaf, clearHintTimer]);

  const beginHold = useCallback(() => {
    if (purged || holding) return;
    clearHintTimer();
    setReleasedEarly(false);
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);

      if (next >= 1) {
        completeHold();
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [purged, holding, clearHintTimer, completeHold]);

  const cancelHold = useCallback(() => {
    if (!holding) return;
    stopRaf();
    const elapsed = performance.now() - startTimeRef.current;
    setHolding(false);
    setProgress(0);

    if (elapsed > 30 && elapsed < HOLD_DURATION_MS) {
      setReleasedEarly(true);
      clearHintTimer();
      hintTimerRef.current = window.setTimeout(() => {
        setReleasedEarly(false);
      }, 2000);
    }
  }, [holding, stopRaf, clearHintTimer]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without an active pointer id
    }
    beginHold();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    cancelHold();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      beginHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelHold();
    }
  };

  const handleReset = () => {
    stopRaf();
    clearHintTimer();
    setPurged(false);
    setHolding(false);
    setProgress(0);
    setReleasedEarly(false);
  };

  const remainingSeconds = Math.max(0, ((1 - progress) * HOLD_DURATION_MS) / 1000);
  const progressPct = Math.round(progress * 100);

  return (
    <LayoutGroup id={`hold-to-confirm-button-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
              Agent Runtime Cache
            </span>
          </div>

          <span
            className={cn(
              'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium transition-colors duration-200',
              purged
                ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
            )}
          >
            <AnimatedCount value={purged ? 0 : TOTAL_MB} suffix=" MB" />
          </span>
        </div>

        {/* Unified Flat Cache Footprint Strip (zero nested cards) */}
        <div className="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px]">
          {CACHE_BUCKETS.map((bucket) => (
            <div key={bucket.id} className="px-3 py-2">
              <div className="truncate text-[10.5px] text-[var(--fg-subtle)]">{bucket.label}</div>
              <div className="font-mono-num mt-0.5 text-[12px] font-medium text-[var(--fg-strong)]">
                <AnimatedCount value={purged ? 0 : bucket.sizeMb} suffix=" MB" />
              </div>
            </div>
          ))}
        </div>

        {/* Hold-to-Confirm Button vs Completed State */}
        <AnimatePresence mode="wait" initial={false}>
          {!purged ? (
            <motion.div
              key="armed"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
              exit={{ opacity: 0, y: -4, transition: TRANSITION_EXIT }}
              className="space-y-2.5"
            >
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={cancelHold}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onBlur={cancelHold}
                aria-label="Hold 1 second to purge agent cache"
                className={cn(
                  'group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[10px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-rose-500/35',
                  holding
                    ? 'scale-[0.975] bg-rose-500/[0.06] shadow-[0_0_0_1px_rgba(225,29,72,0.34)] dark:bg-rose-500/[0.1] dark:shadow-[0_0_0_1px_rgba(251,113,133,0.34)]'
                    : 'bg-[var(--surface-subtle)] shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:bg-rose-500/[0.035] hover:shadow-[0_0_0_1px_rgba(225,29,72,0.26)] dark:hover:bg-rose-500/[0.07]'
                )}
              >
                {/* Composite-Only Critically Damped Horizontal Fill */}
                <div
                  aria-hidden="true"
                  style={{ transform: `scaleX(${fillScale})` }}
                  className="pointer-events-none absolute inset-0 origin-left bg-rose-500/[0.16] will-change-transform dark:bg-rose-500/[0.26]"
                />

                {/* Composite-Only Leading Hairline Edge */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${(fillScale - 1) * 100}%)`,
                    opacity: fillScale > 0.01 ? 1 : 0,
                  }}
                  className="pointer-events-none absolute inset-0 border-r-[1.5px] border-rose-500/75 transition-opacity duration-100 will-change-transform dark:border-rose-400/85"
                />

                <span className="relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300">
                  <Trash2 className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-105" />
                  <BlurSwapLabel
                    text={holding ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache'}
                    shimmer={holding}
                  />
                </span>

                <span className="font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90">
                  {holding ? (
                    <>
                      <span>{progressPct}%</span>
                      <span className="text-rose-500/60">·</span>
                      <span>{remainingSeconds.toFixed(1)}s</span>
                    </>
                  ) : (
                    <Kbd>Space</Kbd>
                  )}
                </span>
              </button>

              <div className="flex min-h-[16px] items-center justify-between text-[11px]">
                <AnimatePresence mode="wait" initial={false}>
                  {releasedEarly ? (
                    <motion.span
                      key="canceled"
                      initial={{ opacity: 0, y: 2 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="font-medium text-amber-700 dark:text-amber-300"
                    >
                      Released early — hold continuously for 1.0s to confirm
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.14 } }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      className="font-mono-num text-[var(--fg-subtle)]"
                    >
                      Clears {TOTAL_ENTRIES.toLocaleString()} cached items · Release anytime to cancel
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="purged"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
              exit={{ opacity: 0, y: -4, transition: TRANSITION_EXIT }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-emerald-500/[0.07] py-1.5 pr-1.5 pl-3.5 ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
            >
              <div className="flex min-w-0 items-center gap-2.5 py-1">
                <DrawCheckCircle
                  checked
                  size={20}
                  className="!bg-emerald-600 dark:!bg-emerald-500"
                />
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-emerald-800 dark:text-emerald-200">
                    Agent cache purged
                  </div>
                  <div className="font-mono-num text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                    {TOTAL_MB} MB reclaimed · {TOTAL_ENTRIES.toLocaleString()} entries evicted
                  </div>
                </div>
              </div>

              <Button size="xs" variant="secondary" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
};
