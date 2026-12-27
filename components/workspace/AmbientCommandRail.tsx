import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Archive,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Tag,
  Undo2,
  X,
} from 'lucide-react';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';
import {
  cn,
  EASE_OUT_FAST,
  SPRING_ZERO_BOUNCE,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  FoldPanel,
  Kbd,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../foundations/components/ui/primitives';
import {
  AnimatedCheck,
  StatusPill,
  ToolBadgeCluster,
  defaultFormatCost,
  formatDuration,
} from '../../foundations/components/ToolIcons';

interface AgentRunRow {
  id: string;
  name: string;
  task: string;
  status: AgentNodeStatus;
  tools: ToolKind[];
  tags: string[];
  durationSec: number;
  cost: number;
}

const INITIAL_RUNS: AgentRunRow[] = [
  {
    id: 'run-01',
    name: 'billing-reconcile-04',
    task: 'Match Stripe payouts against Postgres ledger',
    status: 'running',
    tools: ['stripe', 'database'],
    tags: ['prod'],
    durationSec: 142,
    cost: 0.42,
  },
  {
    id: 'run-02',
    name: 'pr-review-worker-12',
    task: 'Audit migration safety on PR #1842',
    status: 'running',
    tools: ['github', 'code'],
    tags: ['ci'],
    durationSec: 68,
    cost: 0.19,
  },
  {
    id: 'run-03',
    name: 'support-triage-eu',
    task: 'Draft replies for 9 enterprise billing tickets',
    status: 'needs-you',
    tools: ['mail', 'crm'],
    tags: ['queue'],
    durationSec: 215,
    cost: 0.31,
  },
  {
    id: 'run-04',
    name: 'schema-drift-audit',
    task: 'Compare staging views with production schema',
    status: 'done',
    tools: ['database', 'terminal'],
    tags: [],
    durationSec: 94,
    cost: 0.14,
  },
  {
    id: 'run-05',
    name: 'docs-sync-pipeline',
    task: 'Refresh OpenAPI examples from SDK exports',
    status: 'stopped',
    tools: ['doc', 'github'],
    tags: ['docs'],
    durationSec: 51,
    cost: 0.08,
  },
];

const AVAILABLE_TAGS = ['priority', 'audited', 'canary'] as const;

interface UndoSnapshot {
  message: string;
  runs: AgentRunRow[];
  selectedIds: string[];
}

export const AmbientCommandRail: React.FC<{ className?: string }> = ({ className }) => {
  const [runs, setRuns] = useState<AgentRunRow[]>(INITIAL_RUNS);
  const [selectedIds, setSelectedIds] = useState<string[]>(['run-01', 'run-02']);
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const [undoState, setUndoState] = useState<UndoSnapshot | null>(null);
  const [lastUndoMsg, setLastUndoMsg] = useState('');

  const lastClickedIndexRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedSet = new Set(selectedIds);
  const selectedRuns = runs.filter((r) => selectedSet.has(r.id));
  const selectedCount = selectedRuns.length;
  const allSelected = runs.length > 0 && selectedCount === runs.length;
  const allSelectedStopped =
    selectedCount > 0 && selectedRuns.every((r) => r.status === 'stopped');

  const toggleRow = (id: string, index: number, shiftKey: boolean) => {
    if (shiftKey && lastClickedIndexRef.current !== null) {
      const start = Math.min(lastClickedIndexRef.current, index);
      const end = Math.max(lastClickedIndexRef.current, index);
      const rangeIds = runs.slice(start, end + 1).map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
      return;
    }

    lastClickedIndexRef.current = index;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(runs.map((r) => r.id));
    }
  };

  const recordUndo = (snapshot: UndoSnapshot) => {
    setLastUndoMsg(snapshot.message);
    setUndoState(snapshot);
  };

  const handlePauseOrResume = () => {
    if (selectedCount === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: allSelectedStopped
        ? `Resumed ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`
        : `Paused ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`,
      runs,
      selectedIds,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.has(run.id)) return run;
        return { ...run, status: allSelectedStopped ? 'running' : 'stopped' };
      })
    );
    recordUndo(prevSnapshot);
  };

  const handleApplyTag = (tag: string) => {
    if (selectedCount === 0) return;
    const allHaveTag = selectedRuns.every((r) => r.tags.includes(tag));
    const prevSnapshot: UndoSnapshot = {
      message: allHaveTag
        ? `Removed "${tag}" from ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`
        : `Tagged ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'} with "${tag}"`,
      runs,
      selectedIds,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.has(run.id)) return run;
        const nextTags = allHaveTag
          ? run.tags.filter((t) => t !== tag)
          : Array.from(new Set([...run.tags, tag]));
        return { ...run, tags: nextTags };
      })
    );
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };

  const handleArchive = () => {
    if (selectedCount === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: `Archived ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`,
      runs,
      selectedIds,
    };

    setRuns((prev) => prev.filter((run) => !selectedSet.has(run.id)));
    setSelectedIds([]);
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };

  const handleUndo = () => {
    if (!undoState) return;
    setRuns(undoState.runs);
    setSelectedIds(undoState.selectedIds);
    setUndoState(null);
  };

  const handleResetDemo = () => {
    setRuns(INITIAL_RUNS);
    setSelectedIds([]);
    setUndoState(null);
  };

  // Scoped keyboard shortcuts when interacting inside this component
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'escape' && selectedCount > 0) {
        e.preventDefault();
        setSelectedIds([]);
        setTagMenuOpen(false);
      } else if (key === 'p' && selectedCount > 0) {
        e.preventDefault();
        handlePauseOrResume();
      } else if (key === 't' && selectedCount > 0) {
        e.preventDefault();
        handleApplyTag('priority');
      } else if (key === 'e' && selectedCount > 0) {
        e.preventDefault();
        handleArchive();
      } else if (key === 'z' && undoState) {
        e.preventDefault();
        handleUndo();
      }
    };

    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  });

  const isMutated =
    runs.length !== INITIAL_RUNS.length ||
    runs.some(
      (r, idx) =>
        INITIAL_RUNS[idx]?.id !== r.id ||
        INITIAL_RUNS[idx]?.status !== r.status ||
        INITIAL_RUNS[idx]?.tags.join(',') !== r.tags.join(',')
    );

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={cn(
        'surface-frame relative flex flex-col p-5 pb-6 outline-none',
        className
      )}
    >
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Agent Runs &amp; Ambient Rail
          </span>
          <span className="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">
            <AnimatedCount value={runs.length} /> active
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="ghost" onClick={toggleAll} disabled={runs.length === 0}>
            {allSelected ? 'Clear all' : 'Select all'}
          </Button>
          {isMutated && (
            <Button size="xs" variant="secondary" onClick={handleResetDemo}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Shadow-Safe FoldPanel Undo Bar (replaces height: 'auto') */}
      <FoldPanel open={Boolean(undoState)}>
        <div className="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[12px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
          <span className="truncate">{undoState?.message ?? lastUndoMsg}</span>
          <div className="flex shrink-0 items-center gap-1.5">
            <Button size="xs" variant="secondary" onClick={handleUndo}>
              <Undo2 className="h-3 w-3" />
              Undo
              <Kbd className="ml-0.5">Z</Kbd>
            </Button>
            <button
              type="button"
              onClick={() => setUndoState(null)}
              aria-label="Dismiss notice"
              className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      </FoldPanel>

      {/* Multi-Select Agent Run List (single flat hairline container) */}
      <LayoutGroup id="ambient-command-rail-list">
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="divide-y divide-[var(--hairline)]">
            <AnimatePresence initial={false}>
              {runs.map((run, idx) => {
                const checked = selectedSet.has(run.id);
                return (
                  <motion.div
                    key={run.id}
                    layout="position"
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, transition: TRANSITION_EXIT }}
                    transition={{ duration: 0.19, ease: EASE_OUT_FAST }}
                    onClick={(e) => toggleRow(run.id, idx, e.shiftKey)}
                    role="checkbox"
                    aria-checked={checked}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggleRow(run.id, idx, e.shiftKey);
                      }
                    }}
                    className={cn(
                      'group flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                      checked
                        ? 'bg-sky-500/[0.06] dark:bg-sky-400/[0.08]'
                        : 'hover:bg-[var(--surface-hover)]'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* Tactile Custom Checkbox */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150',
                          checked
                            ? 'bg-zinc-900 text-white shadow-none dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong)] group-hover:shadow-[0_0_0_1px_rgba(113,113,122,0.5)]'
                        )}
                      >
                        {checked && <AnimatedCheck className="h-2.5 w-2.5" />}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-code truncate text-[12px] font-medium text-[var(--fg)]">
                            {run.name}
                          </span>
                          <ToolBadgeCluster tools={run.tools} size="xs" withTooltips={false} />
                          {run.tags.map((tag) => (
                            <span
                              key={tag}
                              className={cn(
                                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                                tag === 'priority'
                                  ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                              )}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <p className="mt-0.5 truncate text-[11.5px] text-[var(--fg-subtle)]">
                          {run.task}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <StatusPill status={run.status} />
                      <div className="font-mono-num hidden text-right text-[11px] text-[var(--fg-subtle)] sm:block">
                        <div>{formatDuration(run.durationSec)}</div>
                        <div className="text-[10.5px]">{defaultFormatCost(run.cost)}</div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {runs.length === 0 && (
              <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                <p className="text-[12.5px] font-medium text-[var(--fg)]">All agent runs archived</p>
                <p className="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
                  Use Undo above or restore the sample queue.
                </p>
                <Button size="xs" variant="secondary" onClick={handleResetDemo} className="mt-3">
                  <RotateCcw className="h-3 w-3" />
                  Restore runs
                </Button>
              </div>
            )}
          </div>
        </div>
      </LayoutGroup>

      {/* Ambient Floating Bottom Contextual Rail */}
      <div className="mt-4 flex min-h-[44px] items-center justify-center">
        <AnimatePresence mode="wait">
          {selectedCount > 0 ? (
            <motion.div
              key="command-rail"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98, transition: TRANSITION_EXIT }}
              transition={SPRING_ZERO_BOUNCE}
              style={{ boxShadow: 'var(--shadow-floating)' }}
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-1.5"
            >
              {/* Selection Count Pill */}
              <div className="flex items-center gap-1.5 pl-2 pr-1 text-[12px] font-medium text-[var(--fg)]">
                <span className="font-mono-num">
                  <AnimatedCount value={selectedCount} />
                </span>
                <span className="text-[var(--fg-muted)]">selected</span>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  aria-label="Clear selection"
                  className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>

              <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[var(--hairline-strong)]" />

              {/* Pause / Resume Action */}
              <Button
                size="xs"
                variant="ghost"
                onClick={handlePauseOrResume}
                className="rounded-full px-2.5 text-[var(--fg)]"
              >
                {allSelectedStopped ? (
                  <Play className="h-3 w-3" />
                ) : (
                  <Pause className="h-3 w-3" />
                )}
                <span>{allSelectedStopped ? 'Resume' : 'Pause'}</span>
                <Kbd>P</Kbd>
              </Button>

              {/* Tag Popover Action */}
              <Popover open={tagMenuOpen} onOpenChange={setTagMenuOpen}>
                <PopoverTrigger asChild>
                  <Button
                    size="xs"
                    variant="ghost"
                    className="rounded-full px-2.5 text-[var(--fg)]"
                  >
                    <Tag className="h-3 w-3" />
                    <span>Tag</span>
                    <Kbd>T</Kbd>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="center" side="top">
                  <div className="w-full">
                    <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--fg-subtle)]">
                      <span>
                        Toggle tag on {selectedCount} {selectedCount === 1 ? 'run' : 'runs'}
                      </span>
                      <Kbd>T</Kbd>
                    </div>
                    <div className="flex flex-col gap-1">
                      {AVAILABLE_TAGS.map((tag) => {
                        const applied = selectedRuns.every((r) => r.tags.includes(tag));
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleApplyTag(tag)}
                            className="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-[12px] text-[var(--fg)] transition-colors duration-150 hover:bg-[var(--surface-hover)]"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  tag === 'priority'
                                    ? 'bg-amber-500'
                                    : tag === 'audited'
                                      ? 'bg-emerald-500'
                                      : 'bg-sky-500'
                                )}
                              />
                              {tag}
                            </span>
                            {applied && <AnimatedCheck className="h-3 w-3 text-sky-500" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>

              {/* Archive Action */}
              <Button
                size="xs"
                variant="ghost"
                onClick={handleArchive}
                className="rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400"
              >
                <Archive className="h-3 w-3" />
                <span>Archive</span>
                <Kbd>E</Kbd>
              </Button>
            </motion.div>
          ) : (
            <motion.p
              key="empty-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: TRANSITION_EXIT }}
              transition={{ duration: 0.16, ease: EASE_OUT_FAST }}
              className="text-[11.5px] text-[var(--fg-subtle)]"
            >
              Select one or more runs (Shift+click for range) to lift the contextual command rail.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
