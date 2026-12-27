import React, { useId, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRight, Calendar, FileCheck2, Flag, RotateCcw } from 'lucide-react';
import { cn, EASE_CHART, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';

interface MilestoneDeliverable {
  id: string;
  label: string;
  artifact: string;
  metric: string;
}

interface MilestoneDef {
  id: 'spec' | 'prototype' | 'eval-gate' | 'release';
  title: string;
  date: string;
  owner: string;
  summary: string;
  tools: ToolKind[];
  deliverables: MilestoneDeliverable[];
}

const MILESTONES: MilestoneDef[] = [
  {
    id: 'spec',
    title: 'Spec',
    date: 'Apr 02',
    owner: 'Architect Agent',
    summary:
      'Finalized multi-turn tool schema, latency budgets, and deterministic fallback contracts.',
    tools: ['doc', 'sparkle'],
    deliverables: [
      { id: 's1', label: 'Agent contract RFC', artifact: 'rfc-091.md', metric: 'Approved' },
      { id: 's2', label: 'Guardrail boundary matrix', artifact: 'policy.yaml', metric: '14 rules' },
      { id: 's3', label: 'Golden eval rubric', artifact: 'rubric-v4.json', metric: '240 cases' },
    ],
  },
  {
    id: 'prototype',
    title: 'Prototype',
    date: 'Apr 05',
    owner: 'Builder Agent',
    summary:
      'Implemented parallel tool dispatch and streaming cache hooks across staging workers.',
    tools: ['code', 'terminal'],
    deliverables: [
      { id: 'p1', label: 'Async tool dispatcher', artifact: 'runner.ts', metric: '+38% faster' },
      { id: 'p2', label: 'Prompt prefix caching', artifact: 'cache-kv.ts', metric: '74% hit' },
      { id: 'p3', label: 'Integration smoke suite', artifact: 'smoke.log', metric: '68/68 pass' },
    ],
  },
  {
    id: 'eval-gate',
    title: 'Eval Gate',
    date: 'Apr 08',
    owner: 'Evaluator Agent',
    summary:
      'Validating regression threshold (>= 95% pass rate) and p95 latency ceiling on shadow replay.',
    tools: ['chart', 'shield'],
    deliverables: [
      { id: 'e1', label: 'Shadow replay benchmark', artifact: 'eval-run-48.json', metric: '96.4% pass' },
      { id: 'e2', label: 'PII & prompt-injection audit', artifact: 'redteam.pdf', metric: '0 leaks' },
      { id: 'e3', label: 'Token cost variance check', artifact: 'cost-diff.csv', metric: '-11.2%' },
    ],
  },
  {
    id: 'release',
    title: 'Release',
    date: 'Apr 11',
    owner: 'Release Guard',
    summary:
      'Progressive 10% -> 50% -> 100% traffic ramp with automated rollback trigger on error spike.',
    tools: ['github', 'database'],
    deliverables: [
      { id: 'r1', label: 'Signed container attestation', artifact: 'v2.9.0.sig', metric: 'Verified' },
      { id: 'r2', label: 'Canary SLO monitor', artifact: 'slo-guard.json', metric: 'p99 < 420ms' },
      { id: 'r3', label: 'Rollback snapshot', artifact: 'snap-v2.8.4', metric: 'Ready' },
    ],
  },
];

export const TimelineMilestoneRail: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  // completedCount = 2 => Spec & Prototype done, Eval Gate active, Release upcoming
  const [completedCount, setCompletedCount] = useState<number>(2);
  const [selectedIdx, setSelectedIdx] = useState<number>(2);

  const isSprintComplete = completedCount >= MILESTONES.length;

  const getMilestoneStatus = (idx: number): AgentNodeStatus => {
    if (idx < completedCount) return 'done';
    if (idx === completedCount) return 'running';
    return 'queued';
  };

  const advanceSprint = () => {
    if (isSprintComplete) return;
    const nextCompleted = Math.min(MILESTONES.length, completedCount + 1);
    setCompletedCount(nextCompleted);
    setSelectedIdx(Math.min(MILESTONES.length - 1, nextCompleted));
  };

  const resetSprint = () => {
    setCompletedCount(2);
    setSelectedIdx(2);
  };

  const selected = MILESTONES[selectedIdx];
  const selectedStatus = getMilestoneStatus(selectedIdx);

  // Spine extends smoothly from node 0 center to the active (or final) node center
  const spineProgress = Math.min(1, completedCount / Math.max(1, MILESTONES.length - 1));

  return (
    <LayoutGroup id={`timeline-milestone-rail-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="h-3.5 w-3.5" style={{ color: 'var(--chart-blue)' }} />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Sprint Milestones
            </span>
            <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
              · <BlurSwapLabel text={`${completedCount}/${MILESTONES.length} complete`} />
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {!isSprintComplete && (
              <Button size="xs" variant="sky" onClick={advanceSprint}>
                {completedCount === MILESTONES.length - 1 ? 'Ship release' : 'Pass gate'}
                <ArrowRight className="h-3 w-3" />
              </Button>
            )}
            <Button size="xs" variant="ghost" onClick={resetSprint}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          </div>
        </div>

        {/* Horizontal Rail + Animated Completion Spine with Traveling Shine */}
        <div className="relative pt-1 pb-2">
          {/* Spine track anchored cleanly between first and last node centers */}
          <div className="pointer-events-none absolute top-[23px] right-[12.5%] left-[12.5%] h-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <motion.div
              initial={false}
              animate={{ scaleX: spineProgress }}
              transition={{ duration: 0.38, ease: EASE_CHART }}
              style={{ transformOrigin: 'left center' }}
              className={cn(
                'relative h-full w-full overflow-hidden rounded-full transition-colors duration-200',
                isSprintComplete ? 'bg-emerald-500/85' : 'bg-sky-500/80'
              )}
            >
              <span
                key={`spine-shine-${completedCount}`}
                className="ui-bar-shine pointer-events-none absolute inset-0"
              />
            </motion.div>
          </div>

          <div className="relative grid grid-cols-4 gap-1.5">
            {MILESTONES.map((milestone, idx) => {
              const status = getMilestoneStatus(idx);
              const isSelected = idx === selectedIdx;
              const isDone = status === 'done';
              const isRunning = status === 'running';

              return (
                <button
                  key={milestone.id}
                  type="button"
                  aria-current={isSelected ? 'step' : undefined}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    'relative flex cursor-pointer flex-col items-center rounded-[9px] px-1.5 py-2 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isSelected
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]/70'
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={`milestone-active-focus-${uid}`}
                      transition={SPRING_CRISP}
                      className="pointer-events-none absolute inset-0 rounded-[9px] bg-[var(--surface-subtle)]"
                    />
                  )}

                  {/* Milestone Node */}
                  <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] ring-[3px] ring-[var(--surface)]">
                    {isDone ? (
                      <DrawCheckCircle
                        checked
                        size={19}
                        className="!bg-emerald-600 dark:!bg-emerald-500"
                      />
                    ) : isRunning ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400">
                        <RaySpinner size={12} />
                      </span>
                    ) : (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400/70 dark:bg-zinc-600" />
                      </span>
                    )}
                  </span>

                  <span
                    className={cn(
                      'relative z-10 mt-1.5 text-[11.5px] font-medium tracking-[-0.01em]',
                      isSelected || isDone || isRunning
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )}
                  >
                    {milestone.title}
                  </span>

                  <span className="font-mono-num relative z-10 mt-0.5 text-[10px] text-[var(--fg-subtle)]">
                    {milestone.date}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flat Inset Deliverable Summary Panel (zero nested cards) */}
        <div className="surface-inset mt-2.5 overflow-hidden p-3.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${selected.id}-${selectedStatus}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -3, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
            >
              {/* Panel Top Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--fg)]">
                    {selected.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[var(--fg-subtle)]">
                    <Calendar className="h-3 w-3" />
                    {selected.date}
                  </span>
                  <span className="text-[11px] text-[var(--fg-subtle)]">
                    · {selected.owner}
                  </span>
                  <ToolBadgeCluster tools={selected.tools} size="xs" />
                </div>

                <StatusPill status={selectedStatus} />
              </div>

              <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">
                {selected.summary}
              </p>

              {/* Hairline-Divided Deliverable Rows */}
              <div className="mt-3 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
                {selected.deliverables.map((item, itemIdx) => {
                  const itemDone =
                    selectedStatus === 'done' ||
                    (selectedStatus === 'running' && itemIdx < 2);
                  const itemRunning = selectedStatus === 'running' && !itemDone;

                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2 first:pt-2.5 last:pb-0.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {itemDone ? (
                          <DrawCheckCircle
                            checked
                            size={15}
                            className="!bg-emerald-600 dark:!bg-emerald-500"
                          />
                        ) : itemRunning ? (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-500/12 text-sky-600 dark:text-sky-400">
                            <RaySpinner size={11} />
                          </span>
                        ) : (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]">
                            <FileCheck2 className="h-2.5 w-2.5" />
                          </span>
                        )}

                        <span
                          data-done={itemDone ? 'true' : 'false'}
                          className={cn(
                            'ui-strike-line truncate text-[11.5px] font-medium',
                            itemDone ? 'text-[var(--fg-muted)]' : 'text-[var(--fg)]'
                          )}
                        >
                          {itemRunning ? (
                            <ShimmerText active>{item.label}</ShimmerText>
                          ) : (
                            item.label
                          )}
                        </span>

                        <span className="font-mono-code hidden text-[10.5px] text-[var(--fg-subtle)] sm:inline">
                          {item.artifact}
                        </span>
                      </div>

                      <span className="font-mono-num shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-muted)]">
                        {item.metric}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
