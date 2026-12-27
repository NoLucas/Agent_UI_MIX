import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Layers,
  X,
  CreditCard,
  GitBranch,
  CheckCircle2,
  ArrowUpRight,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  EXIT_RATIO,
  perceptualSpring,
} from '../../foundations/lib/utils';
import { Button, Kbd, AnimatedCost } from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';

interface WorkspaceCardData {
  id: string;
  title: string;
  subtitle: string;
  status: AgentNodeStatus;
  cost: number;
  duration: string;
  tools: ToolKind[];
  Icon: React.ComponentType<{ className?: string }>;
  summary: string;
  agents: { name: string; role: string; status: AgentNodeStatus }[];
  actionLabel?: string;
}

const INITIAL_CARDS: WorkspaceCardData[] = [
  {
    id: 'pricing',
    title: 'Pricing Launch',
    subtitle: '4 agents · 18 tasks',
    status: 'running',
    cost: 1.84,
    duration: '2m 14s',
    tools: ['stripe', 'doc', 'chart'],
    Icon: CreditCard,
    summary:
      'Updating Stripe annual plan tiers, drafting enterprise comparison matrix, and validating upgrade proration logic.',
    agents: [
      { name: 'Researcher', role: 'Benchmarked 6 SaaS plans', status: 'done' },
      { name: 'Coder', role: 'Patching Stripe price IDs', status: 'running' },
      { name: 'Writer', role: 'Refining hero copy diff', status: 'running' },
    ],
    actionLabel: 'Complete run',
  },
  {
    id: 'api',
    title: 'API Migration',
    subtitle: '3 agents · v2 schema',
    status: 'needs-you',
    cost: 0.92,
    duration: '1m 42s',
    tools: ['github', 'code', 'database'],
    Icon: GitBranch,
    summary:
      'Generated backward-compatible GraphQL resolvers and Postgres index migration. Waiting on approval to open PR #418.',
    agents: [
      { name: 'Schema Diff', role: 'Verified zero breaking fields', status: 'done' },
      { name: 'Migrator', role: 'Awaiting PR approval', status: 'needs-you' },
      { name: 'Typecheck', role: 'Queued after PR creation', status: 'queued' },
    ],
    actionLabel: 'Approve PR #418',
  },
  {
    id: 'checkout',
    title: 'Checkout Tests',
    subtitle: '2 agents · 42 specs',
    status: 'done',
    cost: 0.46,
    duration: '54s',
    tools: ['terminal', 'browser', 'shield'],
    Icon: CheckCircle2,
    summary:
      'Executed full Playwright checkout matrix across 3DS, Apple Pay, and coupon edge cases with zero regressions.',
    agents: [
      { name: 'Browser Grid', role: '42/42 Playwright specs passed', status: 'done' },
      { name: 'Security Lint', role: 'PCI headers & CSP verified', status: 'done' },
    ],
    actionLabel: 'Re-run suite',
  },
];

const MORPH_OPEN_DURATION = 0.32;
const MORPH_OPEN_SPRING = perceptualSpring(MORPH_OPEN_DURATION, 0);
const MORPH_CLOSE_SPRING = perceptualSpring(MORPH_OPEN_DURATION * EXIT_RATIO, 0);

const BACKDROP_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const BACKDROP_EXIT = {
  duration: Number((0.22 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};

const BODY_ENTER = { duration: 0.22, ease: EASE_OUT_FAST, delay: 0.05 };
const BODY_EXIT = {
  duration: Number((0.22 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};

export const FluidMorphModal: React.FC<{ className?: string }> = ({ className }) => {
  const [cards, setCards] = useState<WorkspaceCardData[]>(INITIAL_CARDS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCard = cards.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const handleCardAction = (cardId: string) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        if (card.status === 'done') {
          return {
            ...card,
            status: 'running',
            cost: Number((card.cost + 0.14).toFixed(2)),
            agents: card.agents.map((a, idx) =>
              idx === 0 ? { ...a, status: 'running', role: 'Re-running verification specs...' } : a
            ),
            actionLabel: 'Mark passed',
          };
        }
        return {
          ...card,
          status: 'done',
          agents: card.agents.map((a) => ({ ...a, status: 'done' })),
          actionLabel: 'Re-run suite',
        };
      })
    );
  };

  const isModified = cards.some((c, i) => c.status !== INITIAL_CARDS[i].status);

  return (
    <LayoutGroup id="fluid-morph-modal">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Fluid Morph Modal
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isModified && (
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setCards(INITIAL_CARDS);
                  setSelectedId(null);
                }}
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
              {selectedCard ? (
                <>
                  Press <Kbd>Esc</Kbd> to close
                </>
              ) : (
                'Select a workspace to expand'
              )}
            </span>
          </div>
        </div>

        {/* Interactive Stage (14px frame -> 8px inset) */}
        <div className="relative flex min-h-[276px] flex-col justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]">
          {/* Compact 3-Tile Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.Icon;
              const isSelected = selectedId === card.id;

              if (isSelected) {
                return (
                  <div
                    key={card.id}
                    aria-hidden="true"
                    className="pointer-events-none flex flex-col justify-between rounded-[8px] p-3.5 opacity-0 select-none"
                  >
                    <div>
                      <div className="h-5" />
                      <div className="mt-3">
                        <div className="text-[13px] font-medium">{card.title}</div>
                        <div className="mt-0.5 text-[11.5px]">{card.subtitle}</div>
                      </div>
                    </div>
                    <div className="mt-4 h-[29px] pt-2.5" />
                  </div>
                );
              }

              return (
                <motion.button
                  key={card.id}
                  type="button"
                  layoutId={`morph-card-${card.id}`}
                  transition={MORPH_CLOSE_SPRING}
                  style={{ borderRadius: 8 }}
                  onClick={() => setSelectedId(card.id)}
                  className="group relative flex cursor-pointer flex-col justify-between bg-[var(--surface)] p-3.5 text-left shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] duration-150 outline-none hover:shadow-[var(--shadow-card-hover)] focus-visible:ring-2 focus-visible:ring-sky-500/35"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <motion.div
                        layout="position"
                        layoutId={`morph-icon-${card.id}`}
                        transition={MORPH_CLOSE_SPRING}
                        className="flex h-5 w-5 items-center justify-center text-[var(--fg-muted)]"
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </motion.div>

                      <motion.div
                        layout="position"
                        layoutId={`morph-status-${card.id}`}
                        transition={MORPH_CLOSE_SPRING}
                      >
                        <StatusPill status={card.status} />
                      </motion.div>
                    </div>

                    <div className="mt-3">
                      <motion.h3
                        layout="position"
                        layoutId={`morph-title-${card.id}`}
                        transition={MORPH_CLOSE_SPRING}
                        className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]"
                      >
                        {card.title}
                      </motion.h3>
                      <motion.p
                        layout="position"
                        layoutId={`morph-sub-${card.id}`}
                        transition={MORPH_CLOSE_SPRING}
                        className="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]"
                      >
                        {card.subtitle}
                      </motion.p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5">
                    <ToolBadgeCluster tools={card.tools} size="xs" withTooltips={false} />
                    <div className="flex items-center gap-1 text-[11px] text-[var(--fg-muted)]">
                      <AnimatedCost value={card.cost} className="text-[11px]" />
                      <ArrowUpRight className="h-3 w-3 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Scoped Backdrop + Shared-LayoutId Elevated Detail Modal */}
          <AnimatePresence>
            {selectedCard && (
              <>
                <motion.div
                  key="morph-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: BACKDROP_ENTER }}
                  exit={{ opacity: 0, transition: BACKDROP_EXIT }}
                  onClick={() => setSelectedId(null)}
                  className="absolute inset-0 z-10 bg-zinc-950/12 backdrop-blur-[2px] dark:bg-black/48"
                />

                <div className="pointer-events-none absolute inset-3 z-20 flex items-center justify-center">
                  <motion.div
                    layoutId={`morph-card-${selectedCard.id}`}
                    transition={MORPH_OPEN_SPRING}
                    style={{ borderRadius: 12, boxShadow: 'var(--shadow-floating)' }}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedCard.title}
                    className="pointer-events-auto flex max-h-full w-full max-w-[480px] flex-col overflow-hidden bg-[var(--surface-elevated)] p-4"
                  >
                    {/* Expanded Top Row — shared layoutId elements use layout="position" for zero stretch */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <motion.div
                          layout="position"
                          layoutId={`morph-icon-${selectedCard.id}`}
                          transition={MORPH_OPEN_SPRING}
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--fg-muted)]"
                        >
                          <selectedCard.Icon className="h-4 w-4" />
                        </motion.div>

                        <div>
                          <div className="flex items-center gap-2">
                            <motion.h3
                              layout="position"
                              layoutId={`morph-title-${selectedCard.id}`}
                              transition={MORPH_OPEN_SPRING}
                              className="text-[13.5px] font-medium tracking-[-0.015em] text-[var(--fg)]"
                            >
                              {selectedCard.title}
                            </motion.h3>
                            <motion.div
                              layout="position"
                              layoutId={`morph-status-${selectedCard.id}`}
                              transition={MORPH_OPEN_SPRING}
                            >
                              <StatusPill status={selectedCard.status} />
                            </motion.div>
                          </div>
                          <motion.p
                            layout="position"
                            layoutId={`morph-sub-${selectedCard.id}`}
                            transition={MORPH_OPEN_SPRING}
                            className="text-[11.5px] text-[var(--fg-subtle)]"
                          >
                            {selectedCard.subtitle} · {selectedCard.duration}
                          </motion.p>
                        </div>
                      </div>

                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Close workspace detail"
                        onClick={() => setSelectedId(null)}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    {/* Expanded Detail Body — fades cleanly independently of outer morph */}
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: BODY_ENTER,
                      }}
                      exit={{ opacity: 0, y: 4, transition: BODY_EXIT }}
                      className="mt-3 space-y-3"
                    >
                      <p className="text-[12px] leading-[1.55] text-[var(--fg-muted)]">
                        {selectedCard.summary}
                      </p>

                      {/* Sub-agent trace strip (12px modal -> 8px inset -> 5px status chip) */}
                      <div className="divide-y divide-[var(--hairline)] rounded-[8px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
                        {selectedCard.agents.map((agent) => (
                          <div
                            key={agent.name}
                            className="flex items-center justify-between gap-3 px-3 py-2 text-[11.5px]"
                          >
                            <div className="min-w-0">
                              <span className="font-medium text-[var(--fg)]">{agent.name}</span>
                              <span className="ml-2 truncate text-[var(--fg-subtle)]">
                                {agent.role}
                              </span>
                            </div>
                            <StatusPill status={agent.status} />
                          </div>
                        ))}
                      </div>

                      {/* Footer Bar */}
                      <div className="flex items-center justify-between pt-0.5">
                        <div className="flex items-center gap-2.5">
                          <ToolBadgeCluster tools={selectedCard.tools} size="sm" />
                          <span className="h-3 w-px bg-[var(--hairline-strong)]" />
                          <AnimatedCost
                            value={selectedCard.cost}
                            className="text-[12px] font-medium text-[var(--fg)]"
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <Button size="xs" variant="ghost" onClick={() => setSelectedId(null)}>
                            Close
                          </Button>
                          {selectedCard.actionLabel && (
                            <Button
                              size="xs"
                              variant={selectedCard.status === 'needs-you' ? 'amber' : 'primary'}
                              onClick={() => handleCardAction(selectedCard.id)}
                            >
                              <Check className="h-3 w-3" />
                              {selectedCard.actionLabel}
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
