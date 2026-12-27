import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Cpu, Minus, Pause, Play, Plus, X } from 'lucide-react';
import { cn, EASE_OUT_FAST, staggerFrom } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCount,
  Button,
  CopyMorphButton,
  DrawCheckCircle,
  FoldPanel,
  RaySpinner,
} from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';

type WorkerState = 'active' | 'idle' | 'done' | 'standby';

interface WorkerBlueprint {
  id: string;
  shard: string;
  model: string;
  tools: ToolKind[];
  baseLatencyMs: number;
  baseTokSec: number;
}

const WORKER_BLUEPRINTS: WorkerBlueprint[] = [
  { id: 'w-01', shard: 'Index A1', model: 'Flash 3.8', tools: ['search', 'database'], baseLatencyMs: 118, baseTokSec: 184 },
  { id: 'w-02', shard: 'Index A2', model: 'Flash 3.8', tools: ['search', 'doc'], baseLatencyMs: 126, baseTokSec: 172 },
  { id: 'w-03', shard: 'Parse B1', model: 'Haiku 4.5', tools: ['code', 'terminal'], baseLatencyMs: 142, baseTokSec: 196 },
  { id: 'w-04', shard: 'Parse B2', model: 'Haiku 4.5', tools: ['code', 'github'], baseLatencyMs: 134, baseTokSec: 204 },
  { id: 'w-05', shard: 'Embed C1', model: 'Flash 3.8', tools: ['database', 'sparkle'], baseLatencyMs: 96, baseTokSec: 238 },
  { id: 'w-06', shard: 'Embed C2', model: 'Flash 3.8', tools: ['database', 'chart'], baseLatencyMs: 104, baseTokSec: 221 },
  { id: 'w-07', shard: 'Verify D1', model: 'Sonnet 5.5', tools: ['shield', 'code'], baseLatencyMs: 188, baseTokSec: 148 },
  { id: 'w-08', shard: 'Verify D2', model: 'Sonnet 5.5', tools: ['terminal', 'shield'], baseLatencyMs: 176, baseTokSec: 156 },
  { id: 'w-09', shard: 'Diff E1', model: 'Haiku 4.5', tools: ['github', 'doc'], baseLatencyMs: 131, baseTokSec: 188 },
  { id: 'w-10', shard: 'Diff E2', model: 'Haiku 4.5', tools: ['code', 'sheet'], baseLatencyMs: 129, baseTokSec: 191 },
  { id: 'w-11', shard: 'Synth F1', model: 'Sonnet 5.5', tools: ['doc', 'sparkle'], baseLatencyMs: 164, baseTokSec: 162 },
  { id: 'w-12', shard: 'Synth F2', model: 'Sonnet 5.5', tools: ['chart', 'slack'], baseLatencyMs: 158, baseTokSec: 169 },
];

interface ComputedWorker extends WorkerBlueprint {
  state: WorkerState;
  load: number;
  tokSec: number;
  latencyMs: number;
  completedJobs: number;
}

function mapToNodeStatus(state: WorkerState): AgentNodeStatus {
  if (state === 'active') return 'running';
  if (state === 'done') return 'done';
  if (state === 'standby') return 'stopped';
  return 'queued';
}

export const AgentSwarmGrid: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [tick, setTick] = useState(2);
  const [paused, setPaused] = useState(false);
  const [capacity, setCapacity] = useState<6 | 12>(12);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (paused || !viewportActive) return;
    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setTick((t) => (t + 1) % 16);
    }, 1950);
    return () => window.clearInterval(interval);
  }, [paused, viewportActive]);

  const workers: ComputedWorker[] = useMemo(() => {
    return WORKER_BLUEPRINTS.map((bp, idx) => {
      if (idx >= capacity) {
        return {
          ...bp,
          state: 'standby',
          load: 0,
          tokSec: 0,
          latencyMs: 0,
          completedJobs: 4 + (idx % 3),
        };
      }

      const waveHead = tick % capacity;
      const dist = (idx - waveHead + capacity) % capacity;
      const activeSpan = capacity === 12 ? 4 : 3;
      const doneSpan = capacity === 12 ? 5 : 2;

      let state: WorkerState;
      let load: number;

      if (dist < activeSpan) {
        state = 'active';
        const peak = 88 - dist * 11 + ((tick + idx * 3) % 9);
        load = Math.min(98, Math.max(46, peak));
      } else if (dist < activeSpan + doneSpan) {
        state = 'done';
        load = 100;
      } else {
        state = 'idle';
        load = 10 + ((idx * 7 + tick * 2) % 12);
      }

      const tokSec =
        state === 'active'
          ? Math.round(bp.baseTokSec * (0.85 + (load / 100) * 0.28))
          : state === 'done'
            ? bp.baseTokSec
            : 0;

      const latencyMs =
        state === 'active'
          ? bp.baseLatencyMs + ((tick * 11 + idx * 7) % 24)
          : state === 'done'
            ? bp.baseLatencyMs
            : 0;

      const completedJobs = 6 + ((idx * 2 + Math.floor((tick + idx) / 3)) % 9);

      return {
        ...bp,
        state,
        load,
        tokSec,
        latencyMs,
        completedJobs,
      };
    });
  }, [tick, capacity]);

  const counts = useMemo(() => {
    let active = 0;
    let done = 0;
    let idle = 0;
    let totalTokSec = 0;
    for (const w of workers) {
      if (w.state === 'active') {
        active += 1;
        totalTokSec += w.tokSec;
      } else if (w.state === 'done') {
        done += 1;
      } else if (w.state === 'idle') {
        idle += 1;
      }
    }
    return { active, done, idle, totalTokSec };
  }, [workers]);

  const selectedWorker = useMemo(
    () => workers.find((w) => w.id === selectedId) ?? null,
    [workers, selectedId]
  );

  return (
    <LayoutGroup id="agent-swarm-grid">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Swarm Grid
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              · <AnimatedCount value={counts.active} /> active / {capacity} pool
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Button size="xs" variant="secondary" onClick={() => setCapacity((c) => (c === 12 ? 6 : 12))}>
              {capacity === 12 ? (
                <>
                  <Minus className="h-3 w-3" />
                  Scale down
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" />
                  Scale up
                </>
              )}
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3" />
                  Resume
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" />
                  Pause
                </>
              )}
            </Button>
          </div>
        </div>

        {/* 12 Flat Micro-Worker Tiles (zero nested card shadows) */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
          {workers.map((worker, idx) => {
            const isSelected = worker.id === selectedId;
            const isActive = worker.state === 'active';
            const isDone = worker.state === 'done';
            const isStandby = worker.state === 'standby';

            return (
              <motion.button
                key={worker.id}
                type="button"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: isStandby ? 0.48 : 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: staggerFrom(idx, workers.length, { from: 'center', step: 0.02 }),
                  ease: EASE_OUT_FAST,
                }}
                onClick={() => setSelectedId((curr) => (curr === worker.id ? null : worker.id))}
                className={cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-[background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isSelected
                    ? 'bg-[var(--surface-hover)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.45)]'
                    : isActive
                      ? 'bg-[var(--surface-subtle)] shadow-[inset_0_0_0_0.5px_var(--hairline-strong)] hover:bg-[var(--surface-hover)]'
                      : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)]'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono-code text-[11px] font-medium text-[var(--fg)]">
                    {worker.id}
                  </span>

                  {isActive ? (
                    <RaySpinner size={12} className="text-sky-500" />
                  ) : isDone ? (
                    <DrawCheckCircle
                      checked
                      size={13}
                      className="bg-emerald-500 dark:bg-emerald-500"
                    />
                  ) : (
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        isStandby
                          ? 'bg-zinc-300 dark:bg-zinc-700'
                          : 'bg-zinc-400/70 dark:bg-zinc-500/70'
                      )}
                    />
                  )}
                </div>

                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[10.5px] text-[var(--fg-muted)]">
                    {isStandby ? 'Standby' : worker.shard}
                  </span>
                  <span className="font-mono-num text-[10px] text-[var(--fg-subtle)]">
                    {isStandby ? '—' : `${worker.load}%`}
                  </span>
                </div>

                {/* Live Load Wave Bar */}
                <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                  <motion.div
                    initial={false}
                    animate={{ scaleX: worker.load / 100 }}
                    transition={{ duration: 0.36, ease: EASE_OUT_FAST }}
                    className={cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      isActive
                        ? 'bg-sky-500/90'
                        : isDone
                          ? 'bg-emerald-500/75'
                          : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* FoldPanel Worker Telemetry Drawer */}
        <FoldPanel open={selectedWorker !== null}>
          {selectedWorker && (
            <div className="surface-inset mt-3 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--fg)]">
                    {selectedWorker.id}
                  </span>
                  <span className="text-[12px] font-medium text-[var(--fg)]">
                    {selectedWorker.shard}
                  </span>
                  <span className="text-[11px] text-[var(--fg-subtle)]">
                    {selectedWorker.model}
                  </span>
                  <ToolBadgeCluster tools={selectedWorker.tools} size="xs" />
                </div>

                <div className="flex items-center gap-1.5">
                  <StatusPill status={mapToNodeStatus(selectedWorker.state)} />
                  <CopyMorphButton text={`${selectedWorker.id}:${selectedWorker.shard}`} size="xs" />
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close telemetry"
                    className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-2 border-t border-[var(--hairline)] pt-2">
                <div className="flex flex-col">
                  <span className="text-[10px] text-[var(--fg-subtle)]">Load</span>
                  <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                    <AnimatedCount value={selectedWorker.load} suffix="%" />
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-[var(--fg-subtle)]">Throughput</span>
                  <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                    <AnimatedCount value={selectedWorker.tokSec} suffix=" t/s" />
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-[var(--fg-subtle)]">Latency</span>
                  <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                    <AnimatedCount value={selectedWorker.latencyMs} suffix=" ms" />
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-[var(--fg-subtle)]">Shards done</span>
                  <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                    <AnimatedCount value={selectedWorker.completedJobs} />
                  </span>
                </div>
              </div>
            </div>
          )}
        </FoldPanel>

        {/* Quiet Hairline Summary Strip */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11.5px]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              <AnimatedCount value={counts.active} /> active
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <AnimatedCount value={counts.done} /> done
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--fg-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
              <AnimatedCount value={counts.idle} /> idle
            </span>
          </div>

          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            <AnimatedCount value={counts.totalTokSec} suffix=" tok/s" />
          </span>
        </div>
      </div>
    </LayoutGroup>
  );
};
