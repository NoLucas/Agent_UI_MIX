import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Table2,
  Check,
  Pencil,
  RotateCcw,
  AlertCircle,
  SignalHigh,
  SignalMedium,
  SignalLow,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  AnimatedCost,
  AnimatedCount,
} from '../../foundations/components/ui/primitives';
import { StatusPill } from '../../foundations/components/ToolIcons';
import type { AgentNodeStatus } from '../../foundations/types/agent';

type Priority = 'urgent' | 'high' | 'medium' | 'low';
type FilterTab = 'all' | 'active' | 'done';

interface TaskRow {
  id: string;
  key: string;
  title: string;
  status: AgentNodeStatus;
  priority: Priority;
  agent: string;
  cost: number;
}

const INITIAL_ROWS: TaskRow[] = [
  {
    id: 'row-1',
    key: 'AGT-104',
    title: 'Audit Stripe webhook idempotency keys',
    status: 'running',
    priority: 'high',
    agent: 'Coder',
    cost: 0.64,
  },
  {
    id: 'row-2',
    key: 'AGT-105',
    title: 'Draft Q3 enterprise pricing copy diff',
    status: 'needs-you',
    priority: 'urgent',
    agent: 'Writer',
    cost: 0.42,
  },
  {
    id: 'row-3',
    key: 'AGT-106',
    title: 'Run Playwright checkout regression suite',
    status: 'done',
    priority: 'medium',
    agent: 'Tester',
    cost: 0.38,
  },
  {
    id: 'row-4',
    key: 'AGT-107',
    title: 'Profile Postgres read-replica slow queries',
    status: 'queued',
    priority: 'low',
    agent: 'Analyst',
    cost: 0.15,
  },
  {
    id: 'row-5',
    key: 'AGT-108',
    title: 'Verify OAuth token rotation in staging',
    status: 'done',
    priority: 'high',
    agent: 'Security',
    cost: 0.51,
  },
];

const STATUS_CYCLE: AgentNodeStatus[] = ['queued', 'running', 'needs-you', 'done'];

const PRIORITY_META: Record<
  Priority,
  {
    label: string;
    hint: string;
    color: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  urgent: {
    label: 'Urgent',
    hint: 'Interrupt active queue',
    color: 'text-amber-600 dark:text-amber-400',
    Icon: AlertCircle,
  },
  high: {
    label: 'High',
    hint: 'Next available worker',
    color: 'text-zinc-800 dark:text-zinc-200',
    Icon: SignalHigh,
  },
  medium: {
    label: 'Medium',
    hint: 'Standard priority',
    color: 'text-[var(--fg-muted)]',
    Icon: SignalMedium,
  },
  low: {
    label: 'Low',
    hint: 'Background sweep',
    color: 'text-[var(--fg-subtle)]',
    Icon: SignalLow,
  },
};

const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];

export const InlineEditableTable: React.FC<{ className?: string }> = ({ className }) => {
  const [rows, setRows] = useState<TaskRow[]>(INITIAL_ROWS);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [openPriorityRowId, setOpenPriorityRowId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusRafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    };
  }, []);

  const counts = useMemo(() => {
    const done = rows.filter((r) => r.status === 'done').length;
    return {
      all: rows.length,
      active: rows.length - done,
      done,
    };
  }, [rows]);

  const visibleRows = useMemo(() => {
    if (filter === 'active') return rows.filter((r) => r.status !== 'done');
    if (filter === 'done') return rows.filter((r) => r.status === 'done');
    return rows;
  }, [rows, filter]);

  const visibleSpend = useMemo(
    () => visibleRows.reduce((sum, r) => sum + r.cost, 0),
    [visibleRows]
  );

  const isModified = useMemo(
    () =>
      rows.some(
        (r, i) =>
          r.title !== INITIAL_ROWS[i].title ||
          r.status !== INITIAL_ROWS[i].status ||
          r.priority !== INITIAL_ROWS[i].priority
      ),
    [rows]
  );

  const startEdit = (row: TaskRow) => {
    setEditingId(row.id);
    setDraftTitle(row.title);
    if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    focusRafRef.current = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };

  const commitEdit = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, title: trimmed } : r)));
    }
    setEditingId(null);
  };

  const cycleStatus = (id: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = STATUS_CYCLE.indexOf(r.status);
        const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        return { ...r, status: nextStatus };
      })
    );
  };

  const setPriority = (id: string, priority: Priority) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, priority } : r)));
    setOpenPriorityRowId(null);
  };

  const tabs: { id: FilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'active', label: 'Active', count: counts.active },
    { id: 'done', label: 'Done', count: counts.done },
  ];

  return (
    <LayoutGroup id="inline-editable-table">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header + Filter Tabs */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Inline Editable Table
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isModified && (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setRows(INITIAL_ROWS);
                  setEditingId(null);
                }}
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}

            <div className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]">
              {tabs.map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={cn(
                      'relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                      isActive
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="table-filter-tab"
                        transition={SPRING_CRISP}
                        className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                      />
                    )}
                    <span>{tab.label}</span>
                    <AnimatedCount
                      value={tab.count}
                      className="text-[10.5px] text-[var(--fg-subtle)]"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Unified Flat Table Surface */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          {/* Column Header */}
          <div className="grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[var(--hairline)] px-3.5 py-2 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase sm:grid-cols-[68px_1fr_92px_94px_56px]">
            <span>ID</span>
            <span>Task</span>
            <span className="hidden sm:block">Priority</span>
            <span>Status</span>
            <span className="hidden text-right sm:block">Spend</span>
          </div>

          {/* Animated Rows */}
          <div className="divide-y divide-[var(--hairline)] bg-[var(--surface)]">
            <AnimatePresence initial={false} mode="popLayout">
              {visibleRows.map((row) => {
                const isEditing = editingId === row.id;
                const isDone = row.status === 'done';
                const pMeta = PRIORITY_META[row.priority];
                const PIcon = pMeta.Icon;

                return (
                  <motion.div
                    key={row.id}
                    layout="position"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.18, ease: EASE_OUT_FAST },
                    }}
                    exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
                    transition={SPRING_ZERO_BOUNCE}
                    className="group grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-100 hover:bg-[var(--surface-subtle)] sm:grid-cols-[68px_1fr_92px_94px_56px]"
                  >
                    {/* Key */}
                    <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">
                      {row.key}
                    </span>

                    {/* Inline Click-to-Edit Title with affectUI Animated Strikethrough */}
                    <div className="min-w-0">
                      {isEditing ? (
                        <input
                          ref={inputRef}
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onBlur={() => commitEdit(row.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(row.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          aria-label={`Edit task ${row.key}`}
                          className="w-full rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[12.5px] font-medium text-[var(--fg)] shadow-[0_0_0_1.5px_rgba(14,165,233,0.45)] outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(row)}
                          className="flex w-full cursor-text items-center gap-1.5 truncate rounded-[5px] py-0.5 text-left text-[12.5px] font-medium text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                        >
                          <span
                            data-done={isDone ? 'true' : 'false'}
                            className={cn(
                              'ui-strike-line truncate',
                              isDone && 'text-[var(--fg-muted)]'
                            )}
                          >
                            {row.title}
                          </span>
                          <Pencil className="h-2.5 w-2.5 shrink-0 text-[var(--fg-subtle)] opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
                        </button>
                      )}
                    </div>

                    {/* Priority Selector Popover */}
                    <div className="hidden sm:block">
                      <Popover
                        open={openPriorityRowId === row.id}
                        onOpenChange={(open) => setOpenPriorityRowId(open ? row.id : null)}
                      >
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-[var(--fg-muted)] transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35"
                          >
                            <PIcon className={cn('h-3.5 w-3.5 shrink-0', pMeta.color)} />
                            <span>{pMeta.label}</span>
                          </button>
                        </PopoverTrigger>
                        <PopoverContent align="start">
                          <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">
                            <span>Set priority</span>
                            <span className="font-mono-code normal-case">{row.key}</span>
                          </div>
                          <div className="space-y-0.5">
                            {PRIORITY_ORDER.map((level) => {
                              const meta = PRIORITY_META[level];
                              const LevelIcon = meta.Icon;
                              const isSelected = row.priority === level;
                              return (
                                <button
                                  key={level}
                                  type="button"
                                  onClick={() => setPriority(row.id, level)}
                                  className={cn(
                                    'flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150',
                                    isSelected
                                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )}
                                >
                                  <span className="flex items-center gap-2">
                                    <LevelIcon className={cn('h-3.5 w-3.5 shrink-0', meta.color)} />
                                    <span>
                                      <span className="block text-[12px] leading-tight font-medium">
                                        {meta.label}
                                      </span>
                                      <span className="block text-[10.5px] text-[var(--fg-subtle)]">
                                        {meta.hint}
                                      </span>
                                    </span>
                                  </span>
                                  {isSelected && <Check className="h-3.5 w-3.5 text-[var(--fg)]" />}
                                </button>
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    {/* Cycling Status Pill */}
                    <div className="flex justify-start">
                      <Tooltip content="Click to cycle status">
                        <StatusPill
                          status={row.status}
                          interactive
                          onClick={() => cycleStatus(row.id)}
                        />
                      </Tooltip>
                    </div>

                    {/* Spend */}
                    <div className="hidden text-right sm:block">
                      <AnimatedCost
                        value={row.cost}
                        className="text-[11.5px] text-[var(--fg-muted)]"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {visibleRows.length === 0 && (
              <div className="px-4 py-8 text-center text-[12px] text-[var(--fg-subtle)]">
                No tasks match the{' '}
                <span className="font-medium text-[var(--fg-muted)]">{filter}</span> filter.
              </div>
            )}
          </div>
        </div>

        {/* Quiet Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]">
          <span>Click any title to edit inline · Click status to cycle</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Visible spend</span>
            <AnimatedCost value={visibleSpend} className="font-medium text-[var(--fg)]" />
          </span>
        </div>
      </div>
    </LayoutGroup>
  );
};
