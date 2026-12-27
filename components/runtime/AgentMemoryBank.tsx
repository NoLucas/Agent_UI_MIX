import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Brain, Pin, PinOff, RotateCcw, Trash2, X } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import { AnimatedCount, Button, FoldPanel, Tooltip } from '../../foundations/components/ui/primitives';

type MemoryCategory = 'all' | 'pinned' | 'episodic' | 'semantic';
type MemoryKind = 'episodic' | 'semantic';

interface MemoryEntry {
  id: string;
  kind: MemoryKind;
  content: string;
  source: string;
  relevance: number; // 0..100
  pinned: boolean;
  updatedAt: string;
}

interface ForgottenRecord {
  entry: MemoryEntry;
  originalIndex: number;
}

const INITIAL_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-stripe-idempotency',
    kind: 'semantic',
    content:
      'Workspace enforces Stripe API v2025-11 with deterministic idempotency keys on every invoice mutation.',
    source: 'PR #489',
    relevance: 96,
    pinned: true,
    updatedAt: '4m ago',
  },
  {
    id: 'mem-acme-signoff',
    kind: 'episodic',
    content:
      'Acme Corp enterprise renewals require Finance approval whenever stacked discounts exceed 18%.',
    source: 'Slack #revops',
    relevance: 92,
    pinned: true,
    updatedAt: '19m ago',
  },
  {
    id: 'mem-pg-replica-lag',
    kind: 'semantic',
    content:
      'Production Postgres read-replica lags primary by ~180ms during daily billing rollup windows.',
    source: 'Runbook',
    relevance: 87,
    pinned: false,
    updatedAt: '2h ago',
  },
  {
    id: 'mem-diff-preference',
    kind: 'episodic',
    content:
      'User prefers minimal unified diffs under 40 lines paired with focused regression tests before merge.',
    source: 'Session #142',
    relevance: 82,
    pinned: false,
    updatedAt: '5h ago',
  },
  {
    id: 'mem-design-tokens',
    kind: 'semantic',
    content:
      'UI kit follows quiet achromatic zinc luminance steps with critically damped spring motion.',
    source: 'AGENTS.md',
    relevance: 76,
    pinned: false,
    updatedAt: '1d ago',
  },
  {
    id: 'mem-eu-webhook-burst',
    kind: 'episodic',
    content:
      'Prior rate-limit alert traced to unbatched webhook retries originating from eu-west-2 worker.',
    source: 'Incident #91',
    relevance: 69,
    pinned: false,
    updatedAt: '2d ago',
  },
];

const TABS: { id: MemoryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'episodic', label: 'Episodic' },
  { id: 'semantic', label: 'Semantic' },
];

export const AgentMemoryBank: React.FC<{ className?: string }> = ({ className }) => {
  const [memories, setMemories] = useState<MemoryEntry[]>(INITIAL_MEMORIES);
  const [activeTab, setActiveTab] = useState<MemoryCategory>('all');
  const [forgottenStack, setForgottenStack] = useState<ForgottenRecord[]>([]);
  const [showUndoStrip, setShowUndoStrip] = useState<boolean>(false);
  const [lastNoticeText, setLastNoticeText] = useState<string>('');

  const counts = useMemo(
    () => ({
      all: memories.length,
      pinned: memories.filter((m) => m.pinned).length,
      episodic: memories.filter((m) => m.kind === 'episodic').length,
      semantic: memories.filter((m) => m.kind === 'semantic').length,
    }),
    [memories]
  );

  const visibleMemories = useMemo(() => {
    if (activeTab === 'all') return memories;
    if (activeTab === 'pinned') return memories.filter((m) => m.pinned);
    return memories.filter((m) => m.kind === activeTab);
  }, [memories, activeTab]);

  const togglePin = (id: string) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };

  const forgetEntry = (id: string) => {
    const idx = memories.findIndex((m) => m.id === id);
    if (idx === -1) return;
    const target = memories[idx];
    setMemories((prev) => prev.filter((m) => m.id !== id));
    setForgottenStack((stack) => [{ entry: target, originalIndex: idx }, ...stack]);
    setLastNoticeText(target.content);
    setShowUndoStrip(true);
  };

  const undoLastForget = () => {
    if (forgottenStack.length === 0) return;
    const [latest, ...rest] = forgottenStack;
    setForgottenStack(rest);
    setMemories((prev) => {
      if (prev.some((m) => m.id === latest.entry.id)) return prev;
      const insertAt = Math.min(latest.originalIndex, prev.length);
      return [...prev.slice(0, insertAt), latest.entry, ...prev.slice(insertAt)];
    });
    if (rest.length === 0) {
      setShowUndoStrip(false);
    } else {
      setLastNoticeText(rest[0].entry.content);
    }
  };

  const restoreAll = () => {
    setMemories(INITIAL_MEMORIES);
    setForgottenStack([]);
    setShowUndoStrip(false);
  };

  const latestForgotten = forgottenStack[0] ?? null;
  const undoOpen = showUndoStrip && latestForgotten !== null;

  return (
    <LayoutGroup id="agent-memory-bank">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Brain className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Memory Bank
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={memories.length} suffix=" stored" />
            </span>
          </div>

          {forgottenStack.length > 0 && (
            <Button size="xs" variant="ghost" onClick={restoreAll}>
              <RotateCcw className="h-3 w-3" />
              Restore all
            </Button>
          )}
        </div>

        {/* Scoped layoutId Category Tabs */}
        <div
          role="tablist"
          aria-label="Memory categories"
          className="mb-3 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="memory-bank-active-tab"
                    transition={SPRING_CRISP}
                    className="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span className="font-mono-num relative z-10 text-[10px] text-[var(--fg-subtle)]">
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Shadow-Safe FoldPanel Undo Strip (replaces height: 'auto') */}
        <FoldPanel open={undoOpen}>
          <div className="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-muted)] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]">
            <div className="flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]">
              <span className="shrink-0 font-medium text-[var(--fg)]">Forgot</span>
              <span className="truncate">
                &ldquo;{latestForgotten?.entry.content ?? lastNoticeText}&rdquo;
              </span>
              {forgottenStack.length > 1 && (
                <span className="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                  (+{forgottenStack.length - 1})
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button size="xs" variant="secondary" onClick={undoLastForget}>
                Undo
              </Button>
              <button
                type="button"
                aria-label="Dismiss undo bar"
                onClick={() => setShowUndoStrip(false)}
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        </FoldPanel>

        {/* Flat Hairline-Divided Memory Entries List */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="divide-y divide-[var(--hairline)]">
            <AnimatePresence mode="popLayout" initial={false}>
              {visibleMemories.length > 0 ? (
                visibleMemories.map((entry) => {
                  const scoreTone =
                    entry.relevance >= 90
                      ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                      : entry.relevance >= 80
                        ? 'bg-sky-500/75 dark:bg-sky-400/75'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75';

                  return (
                    <motion.div
                      key={entry.id}
                      layout="position"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      }}
                      exit={{
                        opacity: 0,
                        x: -18,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      }}
                      transition={SPRING_ZERO_BOUNCE}
                      className="group px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--surface-hover)]"
                    >
                      {/* Metadata & Actions Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                              entry.kind === 'semantic'
                                ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300'
                                : 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                            )}
                          >
                            {entry.kind}
                          </span>

                          <span className="font-mono-code rounded-[5px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
                            {entry.source}
                          </span>

                          <span className="text-[10.5px] text-[var(--fg-subtle)]">
                            {entry.updatedAt}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Tooltip content={entry.pinned ? 'Unpin memory' : 'Pin memory'}>
                            <button
                              type="button"
                              onClick={() => togglePin(entry.id)}
                              aria-label={entry.pinned ? 'Unpin memory' : 'Pin memory'}
                              className={cn(
                                'flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                                entry.pinned
                                  ? 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                              )}
                            >
                              {entry.pinned ? (
                                <PinOff className="h-3 w-3" />
                              ) : (
                                <Pin className="h-3 w-3" />
                              )}
                            </button>
                          </Tooltip>

                          <Tooltip content="Forget memory">
                            <button
                              type="button"
                              onClick={() => forgetEntry(entry.id)}
                              aria-label="Forget memory"
                              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 outline-none hover:bg-rose-500/10 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-sky-500/35 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>

                      {/* Content */}
                      <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--fg)]">
                        {entry.content}
                      </p>

                      {/* Relevance Bar */}
                      <div className="mt-2.5 flex items-center gap-2.5">
                        <span className="text-[10px] font-medium text-[var(--fg-subtle)]">
                          Relevance
                        </span>
                        <div className="h-[3.5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${entry.relevance}%` }}
                            transition={{ duration: 0.32, ease: EASE_OUT_FAST }}
                            className={cn('h-full rounded-full', scoreTone)}
                          />
                        </div>
                        <span className="font-mono-num w-8 text-right text-[10.5px] font-medium text-[var(--fg-muted)]">
                          {entry.relevance}%
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <motion.div
                  key="empty-state"
                  layout="position"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.18, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
                  className="flex flex-col items-center justify-center px-4 py-8 text-center"
                >
                  <p className="text-[12px] font-medium text-[var(--fg-muted)]">
                    No {activeTab === 'all' ? '' : `${activeTab} `}memories in view
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
                    {activeTab === 'pinned'
                      ? 'Pin any entry from All to keep it prioritized in prompt context.'
                      : 'Use Restore all or switch categories to inspect stored entries.'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
