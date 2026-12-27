import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Bell,
  CheckCircle2,
  Database,
  X,
  RotateCcw,
  ChevronDown,
  Inbox,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, EXIT_RATIO, perceptualSpring } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { Button, AnimatedCount } from '../../foundations/components/ui/primitives';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  source: string;
  Icon: React.ComponentType<{ className?: string }>;
  dotTone: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Writer awaiting copy approval',
    body: 'Annual Pro tier pricing hero diff is staged for final sign-off.',
    time: '2m ago',
    source: 'Pricing Launch',
    Icon: Bell,
    dotTone: 'bg-amber-500',
  },
  {
    id: 'notif-2',
    title: 'Checkout regression passed',
    body: '42/42 Playwright specs passed across Chromium and WebKit.',
    time: '6m ago',
    source: 'Tester',
    Icon: CheckCircle2,
    dotTone: 'bg-emerald-500',
  },
  {
    id: 'notif-3',
    title: 'Postgres snapshot verified',
    body: 'Pre-migration schema checkpoint #18 stored in us-east-1.',
    time: '14m ago',
    source: 'API Migration',
    Icon: Database,
    dotTone: 'bg-sky-500',
  },
];

const CARD_HEIGHT = 76;
const STACK_PEEK = 10;
const EXPANDED_GAP = 8;

const STACK_OPEN_DURATION = 0.48;
const STACK_EXPAND_SPRING = perceptualSpring(STACK_OPEN_DURATION, 0);
const STACK_COLLAPSE_SPRING = perceptualSpring(0.44, 0);
const STACK_DISMISS_EXIT = {
  duration: 0.28,
  ease: EASE_OUT_FAST,
};
const EMPTY_ENTER = { duration: 0.24, ease: EASE_OUT_FAST };
const EMPTY_EXIT = {
  duration: Number((0.24 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};

export const NotificationStack: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [hovered, setHovered] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [demoBeat, setDemoBeat] = useState(0);

  useEffect(() => {
    if (!active || hovered) return;

    const delay = demoBeat === 0 ? 1200 : demoBeat === 4 ? 2600 : 2400;
    const timer = window.setTimeout(() => {
      if (demoBeat === 0 || demoBeat === 4) {
        // Gently fan out deck
        setPinnedOpen(true);
        setDemoBeat(1);
      } else if (demoBeat === 1) {
        // Smoothly dismiss top notice
        setItems((prev) => (prev.length > 1 ? prev.slice(1) : prev));
        setDemoBeat(2);
      } else if (demoBeat === 2) {
        // Collapse remaining stack
        setPinnedOpen(false);
        setDemoBeat(3);
      } else if (demoBeat === 3) {
        // Restore cleanly to full stack
        setItems(INITIAL_NOTIFICATIONS);
        setDemoBeat(4);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active, hovered, demoBeat]);

  const isExpanded = (hovered || pinnedOpen) && items.length > 0;
  const deckTransition = isExpanded ? STACK_EXPAND_SPRING : STACK_COLLAPSE_SPRING;

  const dismiss = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        setPinnedOpen(false);
        setHovered(false);
      }
      return next;
    });
  };

  const resetStack = () => {
    setItems(INITIAL_NOTIFICATIONS);
    setPinnedOpen(false);
  };

  const containerHeight =
    items.length === 0
      ? 112
      : isExpanded
        ? items.length * CARD_HEIGHT + (items.length - 1) * EXPANDED_GAP
        : CARD_HEIGHT + (items.length - 1) * STACK_PEEK;

  return (
    <LayoutGroup id={`notification-stack-${uid}`}>
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Notification Stack
            </span>
            <span className="font-mono-num inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[5px] bg-[var(--surface-subtle)] px-1.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
              <AnimatedCount value={items.length} />
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {items.length > 1 && (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => setPinnedOpen((p) => !p)}
              >
                <ChevronDown
                  className={cn(
                    'h-3 w-3 transition-transform duration-150',
                    isExpanded && 'rotate-180'
                  )}
                />
                {pinnedOpen ? 'Collapse' : 'Fan out'}
              </Button>
            )}
            {items.length < INITIAL_NOTIFICATIONS.length && items.length > 0 && (
              <Button size="xs" variant="ghost" onClick={resetStack}>
                <RotateCcw className="h-3 w-3" />
                Restore
              </Button>
            )}
          </div>
        </div>

        {/* Interactive Deck Stage (14px frame -> 8px inset) */}
        <div className="flex min-h-[272px] flex-col items-center justify-center rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]">
          <motion.div
            animate={{ height: containerHeight }}
            transition={deckTransition}
            onMouseEnter={() => items.length > 0 && setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onClick={() => {
              if (items.length > 1) setPinnedOpen((p) => !p);
            }}
            className={cn(
              'relative w-full max-w-[368px]',
              items.length > 1 && 'cursor-pointer'
            )}
          >
            <AnimatePresence initial={false}>
              {items.length === 0 ? (
                <motion.div
                  key="stack-empty"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: EMPTY_ENTER,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.98,
                    transition: EMPTY_EXIT,
                  }}
                  className="flex h-full flex-col items-center justify-center rounded-[8px] bg-[var(--surface)] px-4 py-5 text-center shadow-[var(--shadow-hairline)]"
                >
                  <Inbox className="h-4 w-4 text-[var(--fg-subtle)]" />
                  <p className="mt-1.5 text-[12px] font-medium text-[var(--fg)]">
                    All caught up
                  </p>
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetStack();
                    }}
                    className="mt-2.5"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset stack
                  </Button>
                </motion.div>
              ) : (
                items.map((item, depth) => {
                  const Icon = item.Icon;
                  const collapsedY = depth * STACK_PEEK;
                  const expandedY = depth * (CARD_HEIGHT + EXPANDED_GAP);
                  const collapsedScale = 1 - depth * 0.042;
                  const hideBehindContent = !isExpanded && depth > 0;

                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{
                        opacity: 1,
                        y: isExpanded ? expandedY : collapsedY,
                        scale: isExpanded ? 1 : collapsedScale,
                        transition: deckTransition,
                      }}
                      exit={{
                        opacity: 0,
                        x: 34,
                        scale: 0.98,
                        transition: STACK_DISMISS_EXIT,
                      }}
                      style={{
                        zIndex: items.length - depth,
                        height: CARD_HEIGHT,
                        transformOrigin: 'bottom center',
                      }}
                      className={cn(
                        'absolute inset-x-0 top-0 overflow-hidden rounded-[8px] bg-[var(--surface-elevated)] px-3.5 py-3 transition-[box-shadow] duration-200',
                        depth === 0 && !isExpanded
                          ? 'shadow-[var(--shadow-floating)]'
                          : 'shadow-[var(--shadow-card)]'
                      )}
                    >
                      {/* Fade inner content when depth > 0 in collapsed stack so only crisp 0.5px bottom edge peeks */}
                      <div
                        className={cn(
                          'flex h-full items-start gap-2.5 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          hideBehindContent
                            ? 'pointer-events-none opacity-0'
                            : 'opacity-100'
                        )}
                        aria-hidden={hideBehindContent}
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--fg-muted)]">
                          <Icon className="h-3.5 w-3.5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                              {item.title}
                            </p>
                            <span className="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[var(--fg-muted)]">
                            {item.body}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--fg-subtle)]">
                            <span className={cn('h-1.5 w-1.5 rounded-full', item.dotTone)} />
                            {item.source}
                          </span>
                        </div>

                        <button
                          type="button"
                          aria-label={`Dismiss ${item.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            dismiss(item.id);
                          }}
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-[opacity,background-color,color] duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                            isExpanded || depth === 0
                              ? 'opacity-100'
                              : 'pointer-events-none opacity-0'
                          )}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </motion.div>

          {items.length > 0 && (
            <p className="mt-4 text-[11px] text-[var(--fg-subtle)]">
              {items.length === 1
                ? 'Dismiss the last notification to view empty state'
                : isExpanded
                  ? 'Click × to dismiss individually · Leave or click to collapse'
                  : 'Hover or click the stack to fan out notifications'}
            </p>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
};
