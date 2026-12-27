import React, { useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Activity, Bell, Check, Clock, X, AlertTriangle } from 'lucide-react';
import type { AgentLane, AgentLanesProps, LaneTask } from '../../foundations/types/agent';
import { cn, SPRING_CRISP, useOlaValue } from '../../foundations/lib/utils';
import { SpinnerRing, ToolBadgeCluster, defaultFormatCost } from '../../foundations/components/ToolIcons';
import { AnimatedCost, AnimatedCount, Button, FoldPanel, Tooltip } from '../../foundations/components/ui/primitives';

const WINDOWS = [15, 30, 60];
const LABEL_COL_W = 144;

export interface StandaloneAgentLanesProps extends Partial<AgentLanesProps> {
  lanes?: AgentLane[];
  windowMinutes?: number;
  onWindowChange?: (minutes: number) => void;
  onSelectTask?: (lane: AgentLane, task: LaneTask) => void;
  onResolveTask?: (lane: AgentLane, task: LaneTask, action: 'approve' | 'dismiss') => void;
  title?: string;
  className?: string;
}

const DEFAULT_LANES: AgentLane[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Opus 5.5',
    tasks: [
      {
        id: 't1',
        title: 'Competitor pricing',
        startMin: -25,
        endMin: -14,
        status: 'done',
        tools: ['search', 'browser'],
        cost: 0.24,
        summary: 'Compared 5 SaaS competitors across 3 tiers.',
      },
      {
        id: 't2',
        title: 'Customer interviews',
        startMin: -9,
        endMin: 0,
        status: 'running',
        tools: ['doc', 'chart'],
        cost: 0.18,
        summary: 'Extracting willingness-to-pay quotes from 18 transcripts.',
      },
    ],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    tasks: [
      {
        id: 't3',
        title: 'Draft pricing page',
        startMin: -13,
        endMin: 0,
        status: 'running',
        tools: ['doc'],
        cost: 0.19,
        summary: 'Writing hero headline, feature matrix, and FAQ.',
      },
    ],
  },
  {
    id: 'reviewer',
    name: 'Reviewer',
    model: 'GPT-6 Sui',
    tasks: [
      {
        id: 't4',
        title: 'PR #482 billing',
        startMin: -26,
        endMin: -18,
        status: 'done',
        tools: ['github', 'code'],
        cost: 0.11,
        summary: 'Approved after checking Stripe proration edge cases.',
      },
    ],
  },
  {
    id: 'ops',
    name: 'Ops',
    model: 'Gemini 3.8 Flash',
    tasks: [
      {
        id: 't5',
        title: 'Sync CRM',
        startMin: -28,
        endMin: -20,
        status: 'done',
        tools: ['crm'],
        cost: 0.05,
        summary: 'Synced 1,420 accounts with updated plan metadata.',
      },
      {
        id: 't6',
        title: 'Rotate API keys',
        startMin: -11,
        endMin: -2,
        status: 'needs-you',
        tools: ['shield'],
        cost: 0.02,
        ask: 'Confirm rotating production Stripe webhook secret in 2 regions.',
      },
    ],
  },
];

function formatOffsetLabel(offsetMin: number): string {
  if (Math.abs(offsetMin) < 0.2) return 'Now';
  const absSec = Math.round(Math.abs(offsetMin) * 60);
  const m = Math.floor(absSec / 60);
  const s = absSec % 60;
  return s === 0 ? `-${m}m` : `-${m}m ${s.toString().padStart(2, '0')}s`;
}

export const AgentLanes: React.FC<StandaloneAgentLanesProps> = ({
  lanes: controlledLanes = undefined,
  windowMinutes: controlledWindowMinutes = undefined,
  onWindowChange,
  onSelectTask,
  onResolveTask,
  title = 'Agents',
  className,
} = {}) => {
  const [internalLanes, setInternalLanes] = useState<AgentLane[]>(DEFAULT_LANES);
  const [internalWindowMinutes, setInternalWindowMinutes] = useState<number>(30);
  const lanes = controlledLanes ?? internalLanes;
  const windowMinutes = controlledWindowMinutes ?? internalWindowMinutes;

  const [selected, setSelected] = useState<{ lane: AgentLane; task: LaneTask } | null>(null);
  const [scrubPct, setScrubPct] = useState<number | null>(null);
  const lastScrubRef = useRef<number>(50);
  const gridRef = useRef<HTMLDivElement | null>(null);

  if (scrubPct !== null) {
    lastScrubRef.current = scrubPct;
  }

  /* Ola C¹ cubic Hermite velocity-preserving crosshair interpolation */
  const smoothScrubPct = useOlaValue(scrubPct ?? lastScrubRef.current, 110, 0.02);

  const summary = useMemo(() => {
    let running = 0;
    let needsYou = 0;
    for (const lane of lanes) {
      for (const task of lane.tasks) {
        if (task.status === 'running') running += 1;
        if (task.status === 'needs-you') needsYou += 1;
      }
    }
    return { running, needsYou };
  }, [lanes]);

  const ticks = useMemo(() => {
    const step = windowMinutes / 3;
    return [
      { label: `-${windowMinutes}m`, min: -windowMinutes },
      { label: `-${Math.round(step * 2)}m`, min: -step * 2 },
      { label: `-${Math.round(step)}m`, min: -step },
      { label: 'Now', min: 0 },
    ];
  }, [windowMinutes]);

  const toPct = (min: number) => {
    const clamped = Math.max(-windowMinutes, Math.min(0, min));
    return 2 + ((clamped + windowMinutes) / windowMinutes) * 94;
  };

  const nowPct = toPct(0);

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;
    const trackX = e.clientX - rect.left - LABEL_COL_W;
    const trackW = rect.width - LABEL_COL_W;
    if (trackW <= 0 || trackX < 0 || trackX > trackW) {
      setScrubPct(null);
      return;
    }
    const pct = (trackX / trackW) * 100;
    setScrubPct(Math.max(2, Math.min(96, pct)));
  };

  const scrubOffsetMin =
    scrubPct !== null ? ((smoothScrubPct - 2) / 94) * windowMinutes - windowMinutes : null;

  return (
    <LayoutGroup id="agent-lanes">
      <div className={cn('surface-frame p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="inline-flex items-center gap-1.5 font-medium tracking-[-0.01em] text-[var(--fg)]">
              <Activity className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
              {title}
            </span>
            <span className="text-[var(--fg-subtle)]">·</span>
            <span className="font-mono-num text-[12px] text-sky-600 dark:text-sky-400">
              <AnimatedCount value={summary.running} suffix=" running" />
            </span>
            {summary.needsYou > 0 && (
              <>
                <span className="text-[var(--fg-subtle)]">·</span>
                <span className="font-mono-num text-[12px] text-amber-600 dark:text-amber-400">
                  <AnimatedCount value={summary.needsYou} suffix=" needs you" />
                </span>
              </>
            )}
          </div>

          <div className="relative inline-flex items-center rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]">
            {WINDOWS.map((win) => {
              const active = win === windowMinutes;
              return (
                <button
                  key={win}
                  type="button"
                  onClick={() => {
                    if (controlledWindowMinutes === undefined) {
                      setInternalWindowMinutes(win);
                    }
                    onWindowChange?.(win);
                  }}
                  className={cn(
                    'font-mono-num relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors',
                    active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lanes-window-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  {win === 60 ? '1h' : `${win}m`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timeline Grid with Ola-Smoothed Pointer Crosshair Scrubbing */}
        <div className="overflow-x-auto">
          <div
            ref={gridRef}
            onPointerMove={handleGridPointerMove}
            onPointerLeave={() => setScrubPct(null)}
            className="min-w-[540px]"
          >
            {/* Axis Ruler */}
            <div className="mb-2 flex items-center">
              <div className="w-[144px] shrink-0 pr-3 text-[11px] text-[var(--fg-subtle)]">
                Last {windowMinutes === 60 ? '1h' : `${windowMinutes}m`}
              </div>
              <div className="relative h-5 flex-1">
                {ticks.map((tick) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return (
                    <span
                      key={tick.label}
                      style={{ left: `${left}%` }}
                      className={cn(
                        'font-mono-num absolute top-0 -translate-x-1/2 text-[10.5px] transition-opacity duration-150',
                        isNow ? 'font-medium text-sky-600 dark:text-sky-400' : 'text-[var(--fg-subtle)]',
                        scrubPct !== null && Math.abs(smoothScrubPct - left) < 11 && 'opacity-20'
                      )}
                    >
                      {tick.label}
                    </span>
                  );
                })}

                {scrubPct !== null && scrubOffsetMin !== null && (
                  <span
                    style={{ left: `${smoothScrubPct}%` }}
                    className="font-mono-num pointer-events-none absolute -top-0.5 z-20 -translate-x-1/2 rounded-[5px] bg-zinc-900 px-1.5 py-[1px] text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                  >
                    {formatOffsetLabel(scrubOffsetMin)}
                  </span>
                )}
              </div>
            </div>

            {/* Flat Inset Lanes Container (zero nested-card shadow stacking) */}
            <div className="surface-inset relative divide-y divide-[var(--hairline)] border border-[var(--hairline)]">
              <div className="pointer-events-none absolute inset-y-0 left-[144px] right-0">
                {ticks.map((tick) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return (
                    <div
                      key={tick.label}
                      style={{ left: `${left}%` }}
                      className={
                        isNow
                          ? 'absolute inset-y-0 z-10 w-[1.5px] bg-sky-400/75'
                          : 'absolute inset-y-0 border-l border-dashed border-[var(--hairline)]'
                      }
                    >
                      {isNow && (
                        <span className="absolute -left-[2.75px] -top-[3px] h-[7px] w-[7px] rounded-full bg-sky-500" />
                      )}
                    </div>
                  );
                })}

                {scrubPct !== null && (
                  <div
                    style={{ left: `${smoothScrubPct}%` }}
                    className="absolute inset-y-0 z-20 w-[1px] bg-zinc-900/20 dark:bg-white/25"
                  />
                )}
              </div>

              {lanes.map((lane) => {
                const hasRunning = lane.tasks.some((t) => t.status === 'running');
                const hasNeedsYou = lane.tasks.some((t) => t.status === 'needs-you');
                const isIdle = !hasRunning && !hasNeedsYou;

                return (
                  <div
                    key={lane.id}
                    className="relative flex min-h-[54px] items-center transition-colors duration-150 hover:bg-black/[0.012] dark:hover:bg-white/[0.015]"
                  >
                    <div className="w-[144px] shrink-0 border-r border-[var(--hairline)] px-3 py-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-[12.5px] font-medium text-[var(--fg)]">
                          {lane.name}
                        </span>
                        {hasNeedsYou ? (
                          <span className="shrink-0 rounded-full bg-amber-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-amber-700 dark:text-amber-300">
                            Needs you
                          </span>
                        ) : isIdle ? (
                          <span className="shrink-0 text-[10px] text-[var(--fg-subtle)]">Idle</span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 truncate text-[10.5px] text-[var(--fg-subtle)]">
                        {lane.model}
                      </div>
                    </div>

                    <div className="relative h-[54px] flex-1 overflow-hidden">
                      {lane.tasks.map((task) => {
                        if (task.endMin < -windowMinutes) return null;
                        const startPct = toPct(task.startMin);
                        const endPct = task.status === 'running' ? nowPct : toPct(task.endMin);
                        const widthPct = Math.max(8, endPct - startPct);
                        const isSelected = selected?.task.id === task.id;
                        const durMin = Math.max(1, Math.round(task.endMin - task.startMin));

                        const barCls =
                          task.status === 'running'
                            ? 'border-sky-500/20 bg-sky-500/[0.08] text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/[0.12] dark:text-sky-100'
                            : task.status === 'needs-you'
                              ? 'border-amber-500/30 bg-amber-500/[0.1] text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/[0.12] dark:text-amber-100'
                              : task.status === 'failed'
                                ? 'border-rose-500/25 bg-rose-500/[0.08] text-rose-900 dark:border-rose-400/30 dark:text-rose-100'
                                : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--fg)]';

                        return (
                          <Tooltip
                            key={task.id}
                            content={
                              <div className="flex items-center gap-1.5">
                                <span>{task.title}</span>
                                <span className="opacity-55">·</span>
                                <span className="font-mono-num opacity-80">{durMin}m</span>
                                {task.cost != null && (
                                  <>
                                    <span className="opacity-55">·</span>
                                    <span className="font-mono-num opacity-80">
                                      {defaultFormatCost(task.cost)}
                                    </span>
                                  </>
                                )}
                              </div>
                            }
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelected((prev) =>
                                  prev?.task.id === task.id ? null : { lane, task }
                                );
                                onSelectTask?.(lane, task);
                              }}
                              style={{
                                left: `${startPct}%`,
                                width: `${widthPct}%`,
                                transition:
                                  'left 1s linear, width 1s linear, box-shadow 150ms ease, border-color 150ms ease',
                              }}
                              className={cn(
                                'group absolute top-1/2 flex h-[30px] -translate-y-1/2 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[6px] border px-2 text-left text-[11.5px] font-medium hover:z-20',
                                barCls,
                                isSelected ? 'z-20 ring-2 ring-sky-500/35' : 'z-[5]'
                              )}
                            >
                              {task.status === 'running' && (
                                <span
                                  aria-hidden="true"
                                  className="animate-calm-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-sky-400/15 to-transparent"
                                />
                              )}

                              {task.status === 'running' ? (
                                <SpinnerRing className="h-2.5 w-2.5 shrink-0 text-sky-500" />
                              ) : task.status === 'needs-you' ? (
                                <Bell className="h-2.5 w-2.5 shrink-0 text-amber-600 dark:text-amber-400" />
                              ) : task.status === 'failed' ? (
                                <AlertTriangle className="h-2.5 w-2.5 shrink-0 text-rose-500" />
                              ) : (
                                <ToolBadgeCluster
                                  tools={task.tools?.slice(0, 1)}
                                  size="xs"
                                  withTooltips={false}
                                />
                              )}

                              <span className="relative truncate">{task.title}</span>
                            </button>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Zero-Measure FoldPanel Detail Drawer */}
        <FoldPanel open={Boolean(selected)} className={selected ? 'mt-3' : 'mt-0'}>
          {selected && (
            <div className="surface-inset flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] px-3.5 py-2.5 text-[12px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <ToolBadgeCluster tools={selected.task.tools} size="sm" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[var(--fg)]">{selected.task.title}</span>
                    <span className="text-[11px] text-[var(--fg-subtle)]">
                      {selected.lane.name} · {selected.lane.model}
                    </span>
                  </div>
                  <div className="font-mono-num mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--fg-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {Math.max(1, Math.round(selected.task.endMin - selected.task.startMin))}m
                    </span>
                    {selected.task.cost !== undefined && (
                      <>
                        <span>·</span>
                        <AnimatedCost value={selected.task.cost} />
                      </>
                    )}
                    {selected.task.ask ? (
                      <>
                        <span>·</span>
                        <span className="text-amber-700 dark:text-amber-300">
                          {selected.task.ask}
                        </span>
                      </>
                    ) : selected.task.summary ? (
                      <>
                        <span>·</span>
                        <span>{selected.task.summary}</span>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {selected.task.status === 'needs-you' &&
                  (Boolean(onResolveTask) || controlledLanes === undefined) && (
                    <Button
                      size="xs"
                      variant="primary"
                      onClick={() => {
                        if (controlledLanes === undefined) {
                          setInternalLanes((prev) =>
                            prev.map((l) =>
                              l.id !== selected.lane.id
                                ? l
                                : {
                                    ...l,
                                    tasks: l.tasks.map((t) =>
                                      t.id === selected.task.id
                                        ? {
                                            ...t,
                                            status: 'done',
                                            ask: undefined,
                                            summary: 'Approved and verified with zero downtime.',
                                          }
                                        : t
                                    ),
                                  }
                            )
                          );
                        }
                        onResolveTask?.(selected.lane, selected.task, 'approve');
                        setSelected(null);
                      }}
                    >
                      <Check className="h-3 w-3" />
                      Approve &amp; resume
                    </Button>
                  )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="relative cursor-pointer rounded-md p-1 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                  aria-label="Close detail"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </FoldPanel>
      </div>
    </LayoutGroup>
  );
};
