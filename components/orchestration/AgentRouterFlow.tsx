import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRight, GitFork } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { ToolKind } from '../../foundations/types/agent';

type RouteId = 'code' | 'research' | 'billing' | 'ops';

interface RouteMeta {
  id: RouteId;
  label: string;
  specialist: string;
  endpoint: string;
  tools: ToolKind[];
}

interface SampleQuery {
  id: string;
  shortLabel: string;
  text: string;
  latencyMs: number;
  winner: RouteId;
  rationale: string;
  scores: Record<RouteId, number>;
}

const ROUTES: RouteMeta[] = [
  {
    id: 'code',
    label: 'Code',
    specialist: 'GPT-6 Sui',
    endpoint: 'route://specialist/code',
    tools: ['code', 'github', 'terminal'],
  },
  {
    id: 'research',
    label: 'Research',
    specialist: 'Sonnet 5.5',
    endpoint: 'route://specialist/research',
    tools: ['search', 'doc', 'chart'],
  },
  {
    id: 'billing',
    label: 'Billing',
    specialist: 'Opus 5.5',
    endpoint: 'route://specialist/billing',
    tools: ['stripe', 'database'],
  },
  {
    id: 'ops',
    label: 'Ops',
    specialist: 'Gemini 3.8 Pro',
    endpoint: 'route://specialist/ops',
    tools: ['terminal', 'shield'],
  },
];

const SAMPLE_QUERIES: SampleQuery[] = [
  {
    id: 'q-code',
    shortLabel: 'Concurrency fix',
    text: 'Fix race condition in WebSocket reconnect backoff and add unit tests',
    latencyMs: 12,
    winner: 'code',
    rationale: 'Detected concurrency defect + unit test intent; routed to Code specialist.',
    scores: { code: 93, ops: 4, research: 2, billing: 1 },
  },
  {
    id: 'q-research',
    shortLabel: 'Cohort synthesis',
    text: 'Compare Q3 enterprise churn drivers against our SOC2 audit notes',
    latencyMs: 16,
    winner: 'research',
    rationale: 'Multi-document synthesis and comparative analysis matched Research gate.',
    scores: { research: 91, billing: 5, ops: 2, code: 2 },
  },
  {
    id: 'q-billing',
    shortLabel: 'Invoice dispute',
    text: 'Why did invoice #INV-904 double-charge annual seat prorations?',
    latencyMs: 11,
    winner: 'billing',
    rationale: 'Invoice identifier + proration anomaly matched Stripe Billing ledger.',
    scores: { billing: 96, ops: 2, research: 1, code: 1 },
  },
];

export const AgentRouterFlow: React.FC<{ className?: string }> = ({ className }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [classifying, setClassifying] = useState(false);

  const activeQuery = SAMPLE_QUERIES[selectedIdx];
  const winningRoute = ROUTES.find((r) => r.id === activeQuery.winner) ?? ROUTES[0];

  useEffect(() => {
    setClassifying(true);
    const timer = window.setTimeout(() => setClassifying(false), 200);
    return () => window.clearTimeout(timer);
  }, [selectedIdx]);

  const cycleNext = () => {
    setSelectedIdx((i) => (i + 1) % SAMPLE_QUERIES.length);
  };

  return (
    <LayoutGroup id="agent-router-flow">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitFork className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Router Flow
            </span>
            <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
              · Gate <AnimatedCount value={activeQuery.latencyMs} suffix="ms" />
            </span>
          </div>

          <Button size="xs" variant="ghost" onClick={cycleNext}>
            Next query
            <ArrowRight className="h-3 w-3" />
          </Button>
        </div>

        {/* 3 Sample Query Tabs in Flat Surface-Inset Track */}
        <div className="surface-inset grid grid-cols-1 gap-1 p-1 sm:grid-cols-3">
          {SAMPLE_QUERIES.map((query, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <button
                key={query.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isSelected
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="router-query-pill"
                    transition={SPRING_CRISP}
                    className="pointer-events-none absolute inset-0 rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                  />
                )}
                <span className="relative z-10 text-[10px] font-medium uppercase tracking-[0.03em] text-[var(--fg-subtle)]">
                  {query.shortLabel}
                </span>
                <span className="relative z-10 mt-0.5 line-clamp-2 text-[11.5px] leading-snug">
                  “{query.text}”
                </span>
              </button>
            );
          })}
        </div>

        {/* Gate Telemetry Strip */}
        <div className="my-3 flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
            {classifying ? (
              <RaySpinner size={12} className="text-sky-500" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
            <ShimmerText active={classifying}>
              {classifying ? 'Scoring intent vectors…' : 'Confidence gate · threshold ≥ 70%'}
            </ShimmerText>
          </div>
          <BlurSwapLabel
            text={winningRoute.endpoint}
            className="font-mono-code text-[10.5px] text-[var(--fg-subtle)]"
          />
        </div>

        {/* Hairline-Divided Specialist Confidence List (zero nested cards, zero icon boxes) */}
        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {ROUTES.map((route) => {
            const score = activeQuery.scores[route.id];
            const isWinner = route.id === activeQuery.winner;

            return (
              <div
                key={route.id}
                className={cn(
                  'py-2.5 transition-colors duration-150',
                  isWinner && 'bg-[var(--surface-subtle)]/70 -mx-2 rounded-[8px] px-2'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                        isWinner ? 'bg-sky-500' : 'bg-[var(--hairline-strong)]'
                      )}
                    />
                    <span
                      className={cn(
                        'text-[12.5px] font-medium',
                        isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )}
                    >
                      {route.label}
                    </span>
                    <span className="truncate text-[11px] text-[var(--fg-subtle)]">
                      {route.specialist}
                    </span>
                    <ToolBadgeCluster tools={route.tools} size="xs" className="hidden sm:inline-flex" />
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {isWinner && (
                      <motion.span
                        layoutId="router-winner-badge"
                        transition={SPRING_CRISP}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400"
                      >
                        <DrawCheckCircle
                          checked
                          size={12}
                          className="bg-emerald-500 dark:bg-emerald-500"
                        />
                        Routed
                      </motion.span>
                    )}

                    <span
                      className={cn(
                        'font-mono-num w-9 text-right text-[11.5px] font-medium',
                        isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                      )}
                    >
                      <AnimatedCount value={score} suffix="%" />
                    </span>
                  </div>
                </div>

                <div className="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: Math.max(0.015, score / 100) }}
                    transition={{ duration: 0.34, ease: EASE_OUT_FAST }}
                    className={cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      isWinner ? 'bg-sky-500' : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiet Routing Decision Summary */}
        <div className="mt-3 min-h-[20px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={activeQuery.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -3, transition: { duration: 0.12, ease: EASE_OUT_FAST } }}
              className="text-[11.5px] leading-relaxed text-[var(--fg-muted)]"
            >
              <span className="font-medium text-[var(--fg)]">{winningRoute.label}:</span>{' '}
              {activeQuery.rationale}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
