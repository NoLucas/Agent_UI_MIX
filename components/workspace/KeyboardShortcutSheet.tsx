import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { CheckCircle2, Compass, Keyboard, SlidersHorizontal } from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  SPRING_CRISP,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import { Kbd } from '../../foundations/components/ui/primitives';

type ShortcutCategory = 'Navigation' | 'Agent Control' | 'Review';
type CategoryFilter = 'All' | ShortcutCategory;

interface ShortcutDef {
  id: string;
  category: ShortcutCategory;
  label: string;
  keys: string[];
  matchKey: string;
  requireMod?: boolean;
}

const SHORTCUTS: ShortcutDef[] = [
  {
    id: 'cmd-palette',
    category: 'Navigation',
    label: 'Command palette',
    keys: ['⌘', 'K'],
    matchKey: 'k',
    requireMod: true,
  },
  {
    id: 'next-node',
    category: 'Navigation',
    label: 'Next agent node',
    keys: ['J'],
    matchKey: 'j',
  },
  {
    id: 'prev-node',
    category: 'Navigation',
    label: 'Previous agent node',
    keys: ['K'],
    matchKey: 'k',
  },
  {
    id: 'focus-filter',
    category: 'Navigation',
    label: 'Filter runs & logs',
    keys: ['/'],
    matchKey: '/',
  },
  {
    id: 'pause-resume',
    category: 'Agent Control',
    label: 'Pause / resume run',
    keys: ['P'],
    matchKey: 'p',
  },
  {
    id: 'steer-note',
    category: 'Agent Control',
    label: 'Queue steering note',
    keys: ['S'],
    matchKey: 's',
  },
  {
    id: 'retry-step',
    category: 'Agent Control',
    label: 'Retry failed tool call',
    keys: ['R'],
    matchKey: 'r',
  },
  {
    id: 'rollback',
    category: 'Agent Control',
    label: 'Rollback checkpoint',
    keys: ['X'],
    matchKey: 'x',
  },
  {
    id: 'approve-gate',
    category: 'Review',
    label: 'Approve tool gate',
    keys: ['A'],
    matchKey: 'a',
  },
  {
    id: 'reject-gate',
    category: 'Review',
    label: 'Reject with note',
    keys: ['D'],
    matchKey: 'd',
  },
  {
    id: 'toggle-diff',
    category: 'Review',
    label: 'Toggle inline diff',
    keys: ['F'],
    matchKey: 'f',
  },
  {
    id: 'copy-trace',
    category: 'Review',
    label: 'Copy trace link',
    keys: ['C'],
    matchKey: 'c',
  },
];

const CATEGORIES: ShortcutCategory[] = ['Navigation', 'Agent Control', 'Review'];
const FILTER_TABS: CategoryFilter[] = ['All', 'Navigation', 'Agent Control', 'Review'];

function categoryIcon(category: ShortcutCategory) {
  switch (category) {
    case 'Navigation':
      return Compass;
    case 'Agent Control':
      return SlidersHorizontal;
    case 'Review':
      return CheckCircle2;
  }
}

export const KeyboardShortcutSheet: React.FC<{ className?: string }> = ({ className }) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [litId, setLitId] = useState<string | null>(null);
  const [lastTriggered, setLastTriggered] = useState<ShortcutDef | null>(null);
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const illuminate = useCallback((shortcut: ShortcutDef) => {
    setLitId(shortcut.id);
    setLastTriggered(shortcut);

    if (clearTimerRef.current !== null) {
      clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = setTimeout(() => {
      setLitId(null);
      clearTimerRef.current = null;
    }, 680);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const hasMod = e.metaKey || e.ctrlKey;

      const matched = SHORTCUTS.find((s) => {
        if (s.requireMod) {
          return hasMod && !e.altKey && s.matchKey === key;
        }
        return !hasMod && !e.altKey && s.matchKey === key;
      });

      if (matched) {
        if (matched.requireMod && key === 'k') {
          e.preventDefault();
        }
        illuminate(matched);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (clearTimerRef.current !== null) {
        clearTimeout(clearTimerRef.current);
      }
    };
  }, [illuminate]);

  const visibleCategories =
    filter === 'All' ? CATEGORIES : CATEGORIES.filter((cat) => cat === filter);

  return (
    <LayoutGroup id="keyboard-shortcut-sheet">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Keyboard className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Keyboard Shortcuts
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · Click any row or press key
            </span>
          </div>

          <div className="flex h-6 items-center">
            <AnimatePresence mode="wait" initial={false}>
              {lastTriggered ? (
                <motion.div
                  key={`${lastTriggered.id}-${litId === lastTriggered.id ? 'lit' : 'idle'}`}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
                  exit={{ opacity: 0, y: -3, transition: TRANSITION_EXIT }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] transition-colors duration-200',
                    litId === lastTriggered.id
                      ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
                  )}
                >
                  <span className="max-w-[140px] truncate font-medium">
                    {lastTriggered.label}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    {lastTriggered.keys.map((k) => (
                      <Kbd
                        key={k}
                        className={cn(
                          'h-[16px] min-w-[16px] text-[9.5px]',
                          litId === lastTriggered.id &&
                            'bg-sky-500/15 text-sky-700 shadow-[0_0_0_0.5px_rgba(14,165,233,0.4)] dark:text-sky-300'
                        )}
                      >
                        {k}
                      </Kbd>
                    ))}
                  </span>
                </motion.div>
              ) : (
                <motion.span
                  key="hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-mono-code text-[10.5px] text-[var(--fg-subtle)]"
                >
                  Try P · A · J · /
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-3.5 inline-flex w-fit flex-wrap items-center gap-0.5 rounded-[9px] bg-[var(--surface-subtle)] p-0.5 shadow-[var(--shadow-hairline)]">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  'relative cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  active
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="shortcut-category-pill"
                    transition={SPRING_CRISP}
                    className="pointer-events-none absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        {/* Single Unified Hairline-Divided Shortcut Surface (zero nested cards) */}
        <div
          className={cn(
            'surface-inset grid overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]',
            visibleCategories.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 divide-y divide-[var(--hairline)] md:grid-cols-3 md:divide-x md:divide-y-0'
          )}
        >
          {visibleCategories.map((category) => {
            const Icon = categoryIcon(category);
            const items = SHORTCUTS.filter((s) => s.category === category);
            return (
              <motion.div
                key={category}
                layout="position"
                transition={SPRING_CRISP}
                className="flex flex-col p-3"
              >
                <div className="mb-2 flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                  <div className="flex items-center gap-1.5">
                    <Icon className="h-3 w-3 text-[var(--fg-subtle)]" />
                    <span className="text-[11px] font-medium text-[var(--fg)]">
                      {category}
                    </span>
                  </div>
                  <span className="font-mono-num text-[10px] text-[var(--fg-subtle)]">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-0.5">
                  {items.map((item) => {
                    const isLit = litId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => illuminate(item)}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          isLit
                            ? 'bg-sky-500/[0.08] text-[var(--fg)] dark:bg-sky-400/[0.11]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )}
                      >
                        <span
                          className={cn(
                            'truncate text-[11.5px] transition-colors duration-150',
                            isLit ? 'font-medium text-[var(--fg)]' : ''
                          )}
                        >
                          {item.label}
                        </span>

                        <span className="inline-flex shrink-0 items-center gap-1">
                          {item.keys.map((keycap) => (
                            <motion.span
                              key={`${item.id}-${keycap}`}
                              animate={
                                isLit
                                  ? { scale: [1, 0.92, 1.05, 1] }
                                  : { scale: 1 }
                              }
                              transition={{ duration: 0.22, ease: EASE_OUT_FAST }}
                              className="inline-flex"
                            >
                              <Kbd
                                className={cn(
                                  'h-[20px] min-w-[20px] px-1.5 text-[10.5px] transition-[background-color,color,box-shadow] duration-150',
                                  isLit
                                    ? 'bg-sky-500/16 text-sky-700 shadow-[0_0_0_1px_rgba(14,165,233,0.45),0_2px_8px_-2px_rgba(14,165,233,0.28)] dark:bg-sky-400/20 dark:text-sky-200 dark:shadow-[0_0_0_1px_rgba(56,189,248,0.48),0_2px_10px_-2px_rgba(56,189,248,0.24)]'
                                    : 'bg-[var(--surface)]'
                                )}
                              >
                                {keycap}
                              </Kbd>
                            </motion.span>
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
