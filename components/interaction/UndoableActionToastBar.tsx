import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Archive, RotateCcw, Undo2, X } from 'lucide-react';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { AnimatedCount, BlurSwapLabel, Button, Tooltip } from '../../foundations/components/ui/primitives';
import {
  StatusPill,
  ToolBadgeCluster,
  defaultFormatCost,
  formatDuration,
} from '../../foundations/components/ToolIcons';

interface AgentRunItem {
  id: string;
  agent: string;
  title: string;
  status: AgentNodeStatus;
  durationSec: number;
  cost: number;
  finishedAgo: string;
  tools: ToolKind[];
}

interface PendingUndo {
  item: AgentRunItem;
  originalIndex: number;
  toastKey: number;
}

const INITIAL_RUNS: AgentRunItem[] = [
  {
    id: 'run-412',
    agent: 'pr-diff-reviewer',
    title: 'PR #412 webhook idempotency audit',
    status: 'done',
    durationSec: 42,
    cost: 0.18,
    finishedAgo: '4m ago',
    tools: ['github', 'code'],
  },
  {
    id: 'run-409',
    agent: 'schema-migrator',
    title: 'Backfill org_usage composite index',
    status: 'done',
    durationSec: 78,
    cost: 0.34,
    finishedAgo: '19m ago',
    tools: ['database', 'terminal'],
  },
  {
    id: 'run-406',
    agent: 'pricing-watcher',
    title: 'Weekly competitor tier snapshot',
    status: 'stopped',
    durationSec: 28,
    cost: 0.09,
    finishedAgo: '41m ago',
    tools: ['browser', 'sheet'],
  },
  {
    id: 'run-402',
    agent: 'incident-triage',
    title: 'Redis p99 latency spike RCA draft',
    status: 'done',
    durationSec: 54,
    cost: 0.26,
    finishedAgo: '1h ago',
    tools: ['slack', 'chart'],
  },
];

const UNDO_DURATION_MS = 5000;

interface UndoToastBannerProps {
  agent: string;
  onUndo: () => void;
  onCommit: () => void;
}

const UndoToastBanner: React.FC<UndoToastBannerProps> = ({ agent, onUndo, onCommit }) => {
  const [secondsLeft, setSecondsLeft] = useState(() => Math.ceil(UNDO_DURATION_MS / 1000));
  const [paused, setPaused] = useState(false);

  const barRef = useRef<HTMLDivElement | null>(null);
  const remainingRef = useRef(UNDO_DURATION_MS);
  const pausedRef = useRef(false);
  const onCommitRef = useRef(onCommit);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onCommitRef.current = onCommit;
  }, [onCommit]);

  useEffect(() => {
    remainingRef.current = UNDO_DURATION_MS;
    lastFrameRef.current = null;
    let frameId: number | null = null;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;

      if (!pausedRef.current) {
        remainingRef.current = Math.max(0, remainingRef.current - delta);
      }

      const ratio = remainingRef.current / UNDO_DURATION_MS;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nextSec = Math.max(1, Math.ceil(remainingRef.current / 1000));
      setSecondsLeft((prev) => (prev === nextSec ? prev : nextSec));

      if (remainingRef.current <= 0) {
        onCommitRef.current();
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.2, ease: EASE_OUT_FAST },
      }}
      exit={{
        opacity: 0,
        y: 8,
        scale: 0.985,
        transition: { duration: 0.13, ease: EASE_OUT_FAST },
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="status"
      aria-live="polite"
      style={{ boxShadow: 'var(--shadow-floating)' }}
      className="relative mt-2.5 overflow-hidden rounded-[9px] bg-zinc-900 px-3 py-2 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[11.5px] font-medium">
            Archived <span className="font-mono-code opacity-80">{agent}</span>
          </span>
          <span className="font-mono-num shrink-0 text-[10.5px] opacity-65">
            <BlurSwapLabel text={paused ? 'paused' : `${secondsLeft}s`} />
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white/14 px-2 text-[11px] font-medium text-white transition-colors hover:bg-white/22 active:scale-[0.985] outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:bg-zinc-950/12 dark:text-zinc-950 dark:hover:bg-zinc-950/20"
          >
            <Undo2 className="h-3 w-3" />
            Undo
          </button>
          <button
            type="button"
            onClick={onCommit}
            aria-label="Dismiss undo notice"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] opacity-65 transition-[opacity,background-color] hover:bg-white/10 hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:hover:bg-zinc-950/10"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Smooth 5-second GPU-composite shrinking countdown hairline */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/12 dark:bg-zinc-950/12">
        <div
          ref={barRef}
          style={{ transformOrigin: 'left center', transform: 'scaleX(1)' }}
          className="h-full w-full bg-sky-400 dark:bg-sky-600"
        />
      </div>
    </motion.div>
  );
};

export const UndoableActionToastBar: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [runs, setRuns] = useState<AgentRunItem[]>(INITIAL_RUNS);
  const [pending, setPending] = useState<PendingUndo | null>(null);
  const [committedCount, setCommittedCount] = useState(0);
  const toastCounterRef = useRef(0);
  const pendingRef = useRef<PendingUndo | null>(null);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  const commitPending = useCallback((toastKey: number) => {
    const current = pendingRef.current;
    if (!current || current.toastKey !== toastKey) return;
    pendingRef.current = null;
    setPending(null);
    setCommittedCount((c) => c + 1);
  }, []);

  const handleArchive = (runId: string) => {
    const idx = runs.findIndex((r) => r.id === runId);
    if (idx === -1) return;
    const target = runs[idx];

    if (pendingRef.current) {
      setCommittedCount((c) => c + 1);
    }

    toastCounterRef.current += 1;
    const nextPending: PendingUndo = {
      item: target,
      originalIndex: idx,
      toastKey: toastCounterRef.current,
    };
    pendingRef.current = nextPending;
    setRuns((prev) => prev.filter((r) => r.id !== runId));
    setPending(nextPending);
  };

  const handleUndo = useCallback(() => {
    const current = pendingRef.current;
    if (!current) return;
    const { item, originalIndex } = current;
    pendingRef.current = null;
    setPending(null);
    setRuns((prev) => {
      if (prev.some((r) => r.id === item.id)) return prev;
      const next = [...prev];
      const insertAt = Math.min(originalIndex, next.length);
      next.splice(insertAt, 0, item);
      return next;
    });
  }, []);

  const handleRestoreAll = () => {
    pendingRef.current = null;
    setPending(null);
    setCommittedCount(0);
    setRuns(INITIAL_RUNS);
  };

  const archivedTotal = INITIAL_RUNS.length - runs.length;

  return (
    <LayoutGroup id={`undoable-action-toast-bar-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Archive className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Recent Agent Runs
            </span>
            <span className="font-mono-num inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={runs.length} />
            </span>
          </div>

          <AnimatePresence initial={false}>
            {(archivedTotal > 0 || committedCount > 0) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
              >
                <Button size="xs" variant="ghost" onClick={handleRestoreAll}>
                  <RotateCcw className="h-3 w-3" />
                  Restore all
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Flat Hairline-Divided Run List (zero nested cards inside surface-frame) */}
        <div className="surface-inset relative overflow-hidden">
          <div className="flex min-h-[216px] flex-col divide-y divide-[var(--hairline)]">
            <AnimatePresence mode="popLayout" initial={false}>
              {runs.length > 0 ? (
                runs.map((run) => (
                  <motion.div
                    key={run.id}
                    layout="position"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.2, ease: EASE_OUT_FAST },
                    }}
                    exit={{
                      opacity: 0,
                      x: -10,
                      transition: { duration: 0.14, ease: EASE_OUT_FAST },
                    }}
                    transition={SPRING_CRISP}
                    className="group flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[12px] font-medium text-[var(--fg)]">
                          {run.title}
                        </span>
                        <ToolBadgeCluster tools={run.tools} size="xs" />
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--fg-subtle)]">
                        <span className="font-mono-code text-[10.5px] text-[var(--fg-muted)]">
                          {run.agent}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{formatDuration(run.durationSec)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{defaultFormatCost(run.cost)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{run.finishedAgo}</span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <StatusPill status={run.status} />
                      <Tooltip content="Archive run">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleArchive(run.id)}
                          aria-label={`Archive ${run.title}`}
                          className="h-7 w-7 text-[var(--fg-subtle)] opacity-75 transition-opacity group-hover:opacity-100 hover:text-[var(--fg)]"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </Button>
                      </Tooltip>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  key="all-archived"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
                  className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[var(--fg-subtle)] ring-[0.5px] ring-[var(--hairline)]">
                    <Archive className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-[var(--fg)]">Inbox cleared</p>
                    <p className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
                      All recent runs have been archived.
                    </p>
                  </div>
                  <Button size="xs" variant="secondary" onClick={handleRestoreAll} className="mt-1">
                    <RotateCcw className="h-3 w-3" />
                    Restore runs
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Inline Contextual Bottom Undo Bar */}
        <AnimatePresence mode="wait">
          {pending && (
            <UndoToastBanner
              key={pending.toastKey}
              agent={pending.item.agent}
              onUndo={handleUndo}
              onCommit={() => commitPending(pending.toastKey)}
            />
          )}
        </AnimatePresence>

        {/* Quiet Footer Hint */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]">
          <span>Archive any row to trigger the 5s contextual undo bar</span>
          <span className="font-mono-num">{committedCount} archived</span>
        </div>
      </div>
    </LayoutGroup>
  );
};
