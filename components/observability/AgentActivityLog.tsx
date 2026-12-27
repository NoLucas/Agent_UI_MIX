import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Terminal, ChevronRight, Pause, ArrowDown } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { CopyMorphButton, FoldPanel } from '../../foundations/components/ui/primitives';

type EventKind = 'tool' | 'decision' | 'error';

interface LogEntry {
  id: string;
  ts: string;
  agent: string;
  kind: EventKind;
  toolTag: string;
  message: string;
  payload: string;
}

const STREAM_POOL: Omit<LogEntry, 'id' | 'ts'>[] = [
  {
    agent: 'Researcher',
    kind: 'tool',
    toolTag: 'search',
    message: 'Fetched pricing tiers for Linear, Vercel, Raycast',
    payload: '{ "sources": 5, "status": 200, "cached": true }',
  },
  {
    agent: 'Orchestrator',
    kind: 'decision',
    toolTag: 'route',
    message: 'Delegated checkout wiring to Coder (GPT-6 Sui)',
    payload: '{ "branch": "coder", "budgetCapUsd": 0.80 }',
  },
  {
    agent: 'Coder',
    kind: 'tool',
    toolTag: 'code',
    message: 'Patched proration discount order in checkout.ts',
    payload: '{ "file": "src/checkout.ts", "additions": 14, "deletions": 6 }',
  },
  {
    agent: 'Tester',
    kind: 'error',
    toolTag: 'spec',
    message: 'coupon_checkout.spec.ts failed (expected $79, got $99)',
    payload: '{ "exitCode": 1, "retryScheduled": true }',
  },
  {
    agent: 'Tester',
    kind: 'tool',
    toolTag: 'shell',
    message: 'Re-ran 42 billing specs — all passing in 3.2s',
    payload: '{ "passed": 42, "failed": 0, "durationMs": 3210 }',
  },
  {
    agent: 'Writer',
    kind: 'decision',
    toolTag: 'docs',
    message: 'Adopted annual savings copy after user approval',
    payload: '{ "variant": "annual-20-off", "words": 412 }',
  },
];

function nowStamp(): string {
  const d = new Date();
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
}

const FILTERS: { id: 'all' | EventKind; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tool', label: 'Tools' },
  { id: 'decision', label: 'Decisions' },
  { id: 'error', label: 'Errors' },
];

export const AgentActivityLog: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [filter, setFilter] = useState<'all' | EventKind>('all');
  const [paused, setPaused] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [buffered, setBuffered] = useState<LogEntry[]>([]);
  const cursorRef = useRef(4);

  const [entries, setEntries] = useState<LogEntry[]>(() =>
    STREAM_POOL.slice(0, 4).map((item, i) => ({
      ...item,
      id: `init-${i}`,
      ts: `16:04:0${i + 2}`,
    }))
  );

  // Calm live event stream with Pause-on-Hover buffering (never shifts while reading)
  useEffect(() => {
    if (!viewportActive) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const template = STREAM_POOL[cursorRef.current % STREAM_POOL.length];
      cursorRef.current += 1;
      const next: LogEntry = {
        ...template,
        id: `ev-${cursorRef.current}`,
        ts: nowStamp(),
      };

      if (paused) {
        setBuffered((b) => [next, ...b].slice(0, 6));
      } else {
        setEntries((prev) => [next, ...prev].slice(0, 7));
      }
    }, 3200);
    return () => window.clearInterval(id);
  }, [paused, viewportActive]);

  const flushBuffer = () => {
    if (buffered.length === 0) return;
    setEntries((prev) => [...buffered, ...prev].slice(0, 7));
    setBuffered([]);
  };

  const visible = entries.filter((e) => filter === 'all' || e.kind === filter);

  return (
    <LayoutGroup id="agent-activity-log">
      <div
        ref={rootRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          setPaused(false);
          flushBuffer();
        }}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Activity Log
            </span>
            {paused && (
              <span className="inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] font-medium text-[var(--fg-muted)]">
                <Pause className="h-2.5 w-2.5" />
                Paused
              </span>
            )}
          </div>

          <div className="surface-inset relative inline-flex items-center rounded-[8px] p-0.5 text-[11px]">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="log-filter-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Buffered New Events Bar — shadow-safe FoldPanel (zero height:'auto') */}
        <FoldPanel open={buffered.length > 0}>
          <div className="pb-2">
            <button
              type="button"
              onClick={flushBuffer}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] bg-sky-500/10 py-1 text-[11px] font-medium text-sky-700 transition-colors duration-150 hover:bg-sky-500/15 dark:text-sky-300"
            >
              <ArrowDown className="h-3 w-3" />
              {buffered.length} new {buffered.length === 1 ? 'event' : 'events'} buffered
            </button>
          </div>
        </FoldPanel>

        {/* Flat Hairline Event Stream (zero nested card shadow, zero row icon tiles) */}
        <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((entry) => {
              const isOpen = expandedId === entry.id;
              return (
                <motion.div
                  key={entry.id}
                  layout="position"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
                  transition={{ layout: SPRING_CRISP, duration: 0.18, ease: EASE_OUT_FAST }}
                  className="py-2 first:pt-2.5 last:pb-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : entry.id)}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-center gap-2 text-left outline-none"
                  >
                    <ChevronRight
                      className={cn(
                        'h-3 w-3 shrink-0 text-[var(--fg-subtle)] transition-transform duration-150',
                        isOpen && 'rotate-90'
                      )}
                    />
                    <span className="font-mono-num w-[50px] shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                      {entry.ts}
                    </span>
                    <span className="w-[74px] shrink-0 truncate text-[11.5px] font-medium text-[var(--fg)]">
                      {entry.agent}
                    </span>
                    <span
                      className={cn(
                        'font-mono-code shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px]',
                        entry.kind === 'error'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                      )}
                    >
                      {entry.toolTag}
                    </span>
                    <span
                      className={cn(
                        'min-w-0 flex-1 truncate text-[12px]',
                        entry.kind === 'error'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-[var(--fg-muted)]'
                      )}
                    >
                      {entry.message}
                    </span>
                  </button>

                  <FoldPanel open={isOpen}>
                    <div className="mt-2 ml-[68px] flex items-center justify-between gap-2 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5">
                      <pre className="font-mono-code min-w-0 flex-1 overflow-x-auto text-[11px] text-[var(--fg-muted)]">
                        {entry.payload}
                      </pre>
                      <CopyMorphButton text={entry.payload} />
                    </div>
                  </FoldPanel>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
