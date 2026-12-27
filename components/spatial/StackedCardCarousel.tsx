import React, { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Layers, ChevronLeft, ChevronRight, Clock, ArrowUpRight } from 'lucide-react';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';
import { cn, EASE_OUT_FAST, SPRING_CRISP, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import { AnimatedCount, Button, CopyMorphButton } from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';

interface DigestCard {
  id: string;
  workflow: string;
  agent: string;
  status: AgentNodeStatus;
  summary: string;
  metric: string;
  cost: string;
  time: string;
  tools: ToolKind[];
}

const DIGEST_CARDS: DigestCard[] = [
  {
    id: 'digest-pricing',
    workflow: 'Pricing Launch',
    agent: 'Copywriter · Opus 4.6',
    status: 'done',
    summary:
      'Staged annual Pro tier hero copy across 4 landing modules and cleared tone and contrast assertions.',
    metric: '4 diffs',
    cost: '$0.42',
    time: '2m ago',
    tools: ['doc', 'github'],
  },
  {
    id: 'digest-migration',
    workflow: 'Schema Migration',
    agent: 'Architect · Sonnet 4.5',
    status: 'needs-you',
    summary:
      'Verified rollback snapshot #18 in us-east-1 replica; awaiting approval to acquire brief table lock.',
    metric: '18 tables',
    cost: '$1.18',
    time: '6m ago',
    tools: ['database', 'shield'],
  },
  {
    id: 'digest-checkout',
    workflow: 'Checkout Regression',
    agent: 'Verifier · Haiku 4.5',
    status: 'done',
    summary:
      'Completed 42/42 Playwright checkout & Stripe webhook assertions across Chromium and WebKit.',
    metric: '42/42 pass',
    cost: '$0.31',
    time: '11m ago',
    tools: ['terminal', 'browser', 'stripe'],
  },
  {
    id: 'digest-telemetry',
    workflow: 'Edge Latency Audit',
    agent: 'Analyst · Opus 4.6',
    status: 'running',
    summary:
      'Comparing 24h p95 edge worker cold starts against v4.11 baseline across 14 regional POPs.',
    metric: 'p95 142ms',
    cost: '$0.64',
    time: 'Live',
    tools: ['chart', 'search'],
  },
];

const CARD_HEIGHT = 156;
const DEPTH_Y_STEP = 12;
const DEPTH_SCALE_STEP = 0.044;

interface GlidePhase {
  id: string;
  dir: 'next' | 'prev';
}

export const StackedCardCarousel: React.FC<{ className?: string }> = ({ className }) => {
  const [order, setOrder] = useState<string[]>(() => DIGEST_CARDS.map((c) => c.id));
  const [glide, setGlide] = useState<GlidePhase | null>(null);
  const orderRef = useRef<string[]>(order);
  const timerRef = useRef<number | null>(null);
  const pendingCommitRef = useRef<(() => void) | null>(null);

  orderRef.current = order;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const flushPending = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingCommitRef.current) {
      const fn = pendingCommitRef.current;
      pendingCommitRef.current = null;
      fn();
    }
  };

  const cycleNext = () => {
    flushPending();
    const current = orderRef.current;
    if (current.length <= 1) return;

    const frontId = current[0];
    setGlide({ id: frontId, dir: 'next' });

    const commit = () => {
      const nextOrder = [...orderRef.current.slice(1), orderRef.current[0]];
      orderRef.current = nextOrder;
      setOrder(nextOrder);
      setGlide(null);
    };

    pendingCommitRef.current = commit;
    timerRef.current = window.setTimeout(() => {
      pendingCommitRef.current = null;
      timerRef.current = null;
      commit();
    }, 155);
  };

  const cyclePrev = () => {
    flushPending();
    const current = orderRef.current;
    if (current.length <= 1) return;

    const backId = current[current.length - 1];
    setGlide({ id: backId, dir: 'prev' });

    const commit = () => {
      const cur = orderRef.current;
      const nextOrder = [cur[cur.length - 1], ...cur.slice(0, cur.length - 1)];
      orderRef.current = nextOrder;
      setOrder(nextOrder);
      setGlide(null);
    };

    pendingCommitRef.current = commit;
    timerRef.current = window.setTimeout(() => {
      pendingCommitRef.current = null;
      timerRef.current = null;
      commit();
    }, 145);
  };

  const jumpToCard = (targetId: string) => {
    flushPending();
    const cur = orderRef.current;
    const idx = cur.indexOf(targetId);
    if (idx <= 0) {
      setGlide(null);
      return;
    }
    const nextOrder = [...cur.slice(idx), ...cur.slice(0, idx)];
    orderRef.current = nextOrder;
    setOrder(nextOrder);
    setGlide(null);
  };

  const frontId = order[0];
  const activeLogicalIndex = DIGEST_CARDS.findIndex((c) => c.id === frontId);

  return (
    <LayoutGroup id="stacked-card-carousel">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Digest Deck
            </span>
            <span className="font-mono-num inline-flex h-[18px] items-center rounded-full bg-[var(--surface-muted)] px-2 text-[10.5px] font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={activeLogicalIndex + 1} />
              <span className="mx-0.5 text-[var(--fg-subtle)]">/</span>
              <span>{DIGEST_CARDS.length}</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="secondary"
              onClick={cyclePrev}
              aria-label="Previous digest card"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              onClick={cycleNext}
              aria-label="Next digest card"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Tactile Deck Stage */}
        <div className="surface-inset flex flex-col items-center justify-center rounded-[10px] px-4 pb-4 pt-8 shadow-[var(--shadow-hairline)]">
          <div
            className="relative w-full max-w-[388px]"
            style={{ height: CARD_HEIGHT + (DIGEST_CARDS.length - 1) * DEPTH_Y_STEP + 6 }}
          >
            {DIGEST_CARDS.map((card) => {
              const depth = order.indexOf(card.id);
              const isFront = depth === 0;
              const isGlidingNext = glide?.id === card.id && glide.dir === 'next';
              const isGlidingPrev = glide?.id === card.id && glide.dir === 'prev';
              const showContent = isFront || isGlidingNext || isGlidingPrev;

              const targetY = isGlidingNext
                ? -36
                : isGlidingPrev
                  ? -28
                  : depth * DEPTH_Y_STEP;

              const targetX = isGlidingNext ? 16 : isGlidingPrev ? -16 : 0;

              const targetScale = isGlidingNext
                ? 1.015
                : isGlidingPrev
                  ? 0.94
                  : 1 - depth * DEPTH_SCALE_STEP;

              const targetRotate = isGlidingNext ? 0.65 : isGlidingPrev ? -0.65 : 0;

              const targetOpacity = isGlidingNext
                ? 0.94
                : isGlidingPrev
                  ? 0.92
                  : depth === 0
                    ? 1
                    : Math.max(0.54, 1 - depth * 0.14);

              const zIndex = isGlidingNext || isGlidingPrev ? 30 : DIGEST_CARDS.length - depth;

              return (
                <motion.article
                  key={card.id}
                  onClick={() => {
                    if (isFront) {
                      cycleNext();
                    } else {
                      jumpToCard(card.id);
                    }
                  }}
                  animate={{
                    y: targetY,
                    x: targetX,
                    scale: targetScale,
                    rotate: targetRotate,
                    opacity: targetOpacity,
                  }}
                  whileHover={isFront && !glide ? { y: -2 } : undefined}
                  transition={
                    isGlidingNext || isGlidingPrev
                      ? { duration: 0.15, ease: EASE_OUT_FAST }
                      : SPRING_ZERO_BOUNCE
                  }
                  style={{
                    zIndex,
                    height: CARD_HEIGHT,
                    transformOrigin: 'top center',
                  }}
                  role="button"
                  tabIndex={isFront ? 0 : -1}
                  aria-label={`${card.workflow} digest — click to cycle deck`}
                  onKeyDown={(e) => {
                    if (isFront && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      cycleNext();
                    }
                  }}
                  className={cn(
                    'surface-card absolute inset-x-0 top-0 cursor-pointer p-4 select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isFront && 'hover:shadow-[var(--shadow-card-hover)]'
                  )}
                >
                  {/* Per affectUI notification-stack-clean: behind cards fade inner text to opacity-0 */}
                  <div
                    aria-hidden={!showContent}
                    className={cn(
                      'flex h-full flex-col justify-between transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      showContent ? 'opacity-100' : 'pointer-events-none opacity-0'
                    )}
                  >
                    {/* Card Top Row */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                            {card.workflow}
                          </h3>
                          {isFront && (
                            <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">
                          {card.agent}
                        </p>
                      </div>
                      <StatusPill status={card.status} />
                    </div>

                    {/* Card Digest Summary */}
                    <p className="line-clamp-2 text-[12px] leading-[1.45] text-[var(--fg-muted)]">
                      {card.summary}
                    </p>

                    {/* Card Footer Metadata */}
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2">
                      <div className="flex items-center gap-2">
                        <ToolBadgeCluster tools={card.tools} size="xs" />
                        <span className="font-mono-num text-[11px] font-medium text-[var(--fg-muted)]">
                          {card.metric}
                        </span>
                      </div>

                      <div className="font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                        <span>{card.cost}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {card.time}
                        </span>
                        <CopyMorphButton
                          text={`${card.workflow} (${card.agent}): ${card.summary}`}
                          size="xs"
                        />
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Pagination Indicator & Hint */}
          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Digest card selector">
              {DIGEST_CARDS.map((card, idx) => {
                const isActive = card.id === frontId;
                return (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${card.workflow}`}
                    onClick={() => jumpToCard(card.id)}
                    className="relative flex h-4 cursor-pointer items-center justify-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"
                  >
                    <motion.span
                      layout="position"
                      animate={{
                        width: isActive ? 20 : 6,
                        opacity: isActive ? 1 : 0.45,
                      }}
                      transition={SPRING_CRISP}
                      className={cn(
                        'block h-1.5 rounded-full transition-colors duration-150',
                        isActive ? 'bg-[var(--fg)]' : 'bg-[var(--fg-subtle)] hover:opacity-80'
                      )}
                    />
                    <span className="sr-only">Card {idx + 1}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[var(--fg-subtle)]">
              Click the front card or use arrows to glide cleanly to the back
            </p>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
