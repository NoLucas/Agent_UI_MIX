import React, { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Layers3, Pause, Play } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP, laggedStagger } from '../../foundations/lib/utils';
import { StatusPill } from '../../foundations/components/ToolIcons';
import { AnimatedCost } from '../../foundations/components/ui/primitives';
import type { AgentNodeStatus } from '../../foundations/types/agent';

interface FleetRun {
  id: string;
  name: string;
  agents: number;
  status: AgentNodeStatus;
  cost: number;
  bars: number[];
}

const INITIAL_FLEET: FleetRun[] = [
  {
    id: 'f1',
    name: 'Pricing page launch',
    agents: 8,
    status: 'running',
    cost: 2.15,
    bars: [3, 6, 9, 8, 10, 7, 9],
  },
  {
    id: 'f2',
    name: 'Postgres 16 migration',
    agents: 3,
    status: 'running',
    cost: 0.84,
    bars: [2, 4, 5, 7, 6, 8, 6],
  },
  {
    id: 'f3',
    name: 'Enterprise billing triage',
    agents: 4,
    status: 'needs-you',
    cost: 0.49,
    bars: [5, 7, 4, 2, 2, 2, 1],
  },
  {
    id: 'f4',
    name: 'Weekly security audit',
    agents: 5,
    status: 'done',
    cost: 1.12,
    bars: [4, 8, 10, 9, 7, 4, 2],
  },
];

export const AgentFleet: React.FC<{ className?: string }> = ({ className }) => {
  const [runs, setRuns] = useState<FleetRun[]>(INITIAL_FLEET);
  const [filter, setFilter] = useState<'all' | 'running' | 'needs-you'>('all');

  const toggleRun = (id: string) => {
    setRuns((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (r.status === 'running') return { ...r, status: 'stopped' };
        if (r.status === 'stopped' || r.status === 'needs-you') return { ...r, status: 'running' };
        return r;
      })
    );
  };

  const visible = runs.filter((r) => filter === 'all' || r.status === filter);
  const totalSpend = runs.reduce((s, r) => s + r.cost, 0);

  return (
    <LayoutGroup id="agent-fleet">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers3 className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Fleet
            </span>
            <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCost value={totalSpend} />
            </span>
          </div>

          <div className="surface-inset relative inline-flex items-center rounded-[8px] p-0.5 text-[11px]">
            {(['all', 'running', 'needs-you'] as const).map((id) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="fleet-filter-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  {id === 'all' ? 'All' : id === 'running' ? 'Running' : 'Needs you'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Flat Hairline Fleet Rows (zero nested card shadow) */}
        <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {visible.map((run, idx) => {
            const toggleable = run.status !== 'done';
            const timing = laggedStagger(idx, visible.length);

            return (
              <motion.div
                key={run.id}
                layout="position"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  layout: SPRING_CRISP,
                  duration: timing.duration,
                  delay: timing.delay,
                  ease: EASE_OUT_FAST,
                }}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-3 last:pb-0.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] font-medium text-[var(--fg)]">
                    {run.name}
                  </div>
                  <div className="font-mono-num mt-0.5 text-[11px] text-[var(--fg-subtle)]">
                    {run.agents} agents · <AnimatedCost value={run.cost} />
                  </div>
                </div>

                {/* Calm Mini Activity Sparkline */}
                <div className="hidden h-5 items-end gap-[2px] sm:flex" aria-hidden="true">
                  {run.bars.map((h, barIdx) => (
                    <span
                      key={`${run.id}-bar-${barIdx}`}
                      style={{ height: `${Math.max(18, h * 10)}%` }}
                      className={cn(
                        'w-[3px] rounded-full transition-colors duration-200',
                        run.status === 'running'
                          ? 'bg-sky-500/65'
                          : run.status === 'needs-you'
                            ? 'bg-amber-500/65'
                            : run.status === 'done'
                              ? 'bg-emerald-500/55'
                              : 'bg-zinc-400/45'
                      )}
                    />
                  ))}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <StatusPill status={run.status} />
                  {toggleable && (
                    <button
                      type="button"
                      onClick={() => toggleRun(run.id)}
                      aria-label={run.status === 'running' ? 'Pause run' : 'Resume run'}
                      className="relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] transition-[background-color,color] duration-150 after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                    >
                      {run.status === 'running' ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3 translate-x-[0.5px]" />
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
