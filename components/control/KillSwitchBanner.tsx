import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { OctagonX, Play, ShieldAlert } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import { StatusPill } from '../../foundations/components/ToolIcons';
import {
  Button,
  DrawCheckCircle,
  FoldPanel,
  Kbd,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

const HOLD_DURATION_MS = 1100;

interface ManagedAgent {
  id: string;
  name: string;
  task: string;
}

const ACTIVE_AGENTS: ManagedAgent[] = [
  { id: 'a-1', name: 'Planner', task: 'Decomposing rollout steps' },
  { id: 'a-2', name: 'Coder', task: 'Patching checkout handler' },
  { id: 'a-3', name: 'SQL Runner', task: 'Validating migration diff' },
  { id: 'a-4', name: 'Stripe Ops', task: 'Syncing price IDs' },
  { id: 'a-5', name: 'QA Runner', task: 'Running e2e suite' },
  { id: 'a-6', name: 'Notifier', task: 'Drafting release summary' },
];

export const KillSwitchBanner: React.FC<{ className?: string }> = ({ className }) => {
  const [halted, setHalted] = useState(false);
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tapHint, setTapHint] = useState(false);
  const [haltedAt, setHaltedAt] = useState<string>('');

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const hintTimerRef = useRef<number | null>(null);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopRaf();
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, [stopRaf]);

  const triggerHalt = useCallback(() => {
    stopRaf();
    setHolding(false);
    setProgress(0);
    setTapHint(false);
    const now = new Date();
    const formatted = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setHaltedAt(formatted);
    setHalted(true);
  }, [stopRaf]);

  const beginHold = useCallback(() => {
    if (halted || holding) return;
    setTapHint(false);
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);

      if (next >= 1) {
        triggerHalt();
        return;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [halted, holding, triggerHalt]);

  const cancelHold = useCallback(() => {
    if (!holding) return;
    stopRaf();
    const elapsed = performance.now() - startTimeRef.current;
    setHolding(false);
    setProgress(0);

    if (elapsed < HOLD_DURATION_MS * 0.75) {
      setTapHint(true);
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
      hintTimerRef.current = window.setTimeout(() => {
        setTapHint(false);
      }, 2200);
    }
  }, [holding, stopRaf]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }
    beginHold();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer events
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

  const handleResume = () => {
    setHalted(false);
    setTapHint(false);
  };

  const remainingSeconds = Math.max(0, ((1 - progress) * HOLD_DURATION_MS) / 1000);

  return (
    <LayoutGroup id="kill-switch-banner">
      <div
        className={cn(
          'surface-frame flex flex-col p-5 transition-shadow duration-200',
          halted && 'card-state-failed',
          className
        )}
      >
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {halted ? (
              <OctagonX className="h-3.5 w-3.5 text-rose-500" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
            )}
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Fleet Kill Switch
            </span>
          </div>

          <StatusPill status={halted ? 'stopped' : 'running'} />
        </div>

        {/* Armed vs Halted Control */}
        <AnimatePresence mode="wait" initial={false}>
          {!halted ? (
            <motion.div
              key="armed"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
            >
              <button
                type="button"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={cancelHold}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                onBlur={cancelHold}
                aria-label="Hold to halt 6 agents"
                className={cn(
                  'group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[8px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-rose-500/40',
                  holding
                    ? 'scale-[0.992] bg-rose-500/[0.06] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.34)]'
                    : 'bg-[var(--surface-subtle)] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.2)] hover:bg-rose-500/[0.04] hover:shadow-[inset_0_0_0_1px_rgba(225,29,72,0.3)]'
                )}
              >
                <div
                  aria-hidden="true"
                  style={{
                    transform: `scaleX(${progress})`,
                    transition: holding ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-none absolute inset-0 origin-left bg-rose-500/18 dark:bg-rose-500/28"
                />

                {holding && progress > 0.01 && (
                  <div
                    aria-hidden="true"
                    style={{ left: `${progress * 100}%` }}
                    className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-rose-500/70 dark:bg-rose-400/80"
                  />
                )}

                <span className="relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300">
                  <OctagonX className="h-3.5 w-3.5 shrink-0" />
                  {holding ? (
                    <ShimmerText active>Keep holding to confirm halt…</ShimmerText>
                  ) : (
                    `Hold to halt ${ACTIVE_AGENTS.length} agents`
                  )}
                </span>

                <span className="font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90">
                  {holding ? (
                    <span>{remainingSeconds.toFixed(1)}s</span>
                  ) : (
                    <>
                      <Kbd>Space</Kbd>
                      <span className="text-[var(--fg-subtle)]">1.1s</span>
                    </>
                  )}
                </span>
              </button>

              {/* Only fold open safeguard feedback if user accidentally tapped */}
              <FoldPanel open={tapHint}>
                <p className="pt-2 text-[11px] text-[var(--fg-muted)]">
                  Tap ignored — press and hold 1.1s to halt active agents.
                </p>
              </FoldPanel>
            </motion.div>
          ) : (
            <motion.div
              key="halted"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
              className="surface-inset flex flex-wrap items-center justify-between gap-3 px-3.5 py-3"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <DrawCheckCircle
                  checked
                  size={16}
                  className="mt-0.5 bg-rose-500 dark:bg-rose-500"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-medium text-[var(--fg)]">
                      All {ACTIVE_AGENTS.length} agents halted
                    </span>
                    <span className="rounded-[5px] bg-rose-500/12 px-1.5 py-[0.5px] text-[10px] font-medium text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                      Safeguarded
                    </span>
                  </div>
                  <div className="font-mono-num mt-0.5 text-[11px] text-[var(--fg-muted)]">
                    Stopped at {haltedAt} · Checkpoints preserved
                  </div>
                </div>
              </div>

              <Button size="sm" variant="primary" onClick={handleResume}>
                <Play className="h-3 w-3" />
                Resume fleet
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flat Hairline-Bounded 6-Agent Fleet Strip (zero nested cards) */}
        <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--hairline)] pt-3 sm:grid-cols-3">
          {ACTIVE_AGENTS.map((agent) => (
            <div
              key={agent.id}
              className={cn(
                'flex items-center gap-2 py-0.5 transition-opacity duration-200',
                halted && 'opacity-55'
              )}
            >
              {halted ? (
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              ) : (
                <RaySpinner size={11} className="text-sky-500" />
              )}
              <div className="min-w-0">
                <div className="truncate text-[11.5px] font-medium text-[var(--fg)]">
                  {agent.name}
                </div>
                <div className="truncate text-[10px] text-[var(--fg-subtle)]">
                  {halted ? 'Suspended' : agent.task}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </LayoutGroup>
  );
};
