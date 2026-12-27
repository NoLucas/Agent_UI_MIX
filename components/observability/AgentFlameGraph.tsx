import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, laggedStagger } from '../../foundations/lib/utils';
import { Button } from '../../foundations/components/ui/primitives';

interface TraceSpan {
  id: string;
  label: string;
  category: 'orchestrator' | 'llm' | 'tool' | 'retrieval';
  depth: number;
  startMs: number;
  durationMs: number;
  detail: string;
}

const SPANS: TraceSpan[] = [
  {
    id: 'root',
    label: 'Orchestrator.run',
    category: 'orchestrator',
    depth: 0,
    startMs: 0,
    durationMs: 2420,
    detail: 'End-to-end pricing launch turn · 3 tool invocations',
  },
  {
    id: 'plan',
    label: 'Opus · Plan & route',
    category: 'llm',
    depth: 1,
    startMs: 40,
    durationMs: 460,
    detail: 'Selected parallel research + billing audit tools',
  },
  {
    id: 'rag',
    label: 'Parallel retrieval',
    category: 'retrieval',
    depth: 1,
    startMs: 520,
    durationMs: 920,
    detail: '2 concurrent retrieval calls',
  },
  {
    id: 'vec',
    label: 'pgvector.search (520 reviews)',
    category: 'retrieval',
    depth: 2,
    startMs: 540,
    durationMs: 410,
    detail: 'Top-24 semantic chunks · cosine > 0.81',
  },
  {
    id: 'rerank',
    label: 'cross-encoder.rerank',
    category: 'llm',
    depth: 2,
    startMs: 960,
    durationMs: 450,
    detail: 'Pruned to 8 highest-signal quotes',
  },
  {
    id: 'stripe',
    label: 'tool: stripe.prices.list',
    category: 'tool',
    depth: 3,
    startMs: 600,
    durationMs: 620,
    detail: 'HTTP 200 · 14 active price IDs fetched',
  },
  {
    id: 'synth',
    label: 'Sonnet · Stream synthesis',
    category: 'llm',
    depth: 1,
    startMs: 1470,
    durationMs: 910,
    detail: '1,180 output tokens · TTFT 180ms (bottleneck: 38%)',
  },
];

const CAT_STYLES: Record<TraceSpan['category'], string> = {
  orchestrator: 'bg-zinc-900/10 text-zinc-800 dark:bg-white/12 dark:text-zinc-100',
  llm: 'bg-sky-500/14 text-sky-900 dark:bg-sky-400/18 dark:text-sky-100',
  tool: 'bg-amber-500/15 text-amber-900 dark:bg-amber-400/18 dark:text-amber-100',
  retrieval: 'bg-emerald-500/14 text-emerald-900 dark:bg-emerald-400/18 dark:text-emerald-100',
};

export const AgentFlameGraph: React.FC<{ className?: string }> = ({ className }) => {
  const [zoomSpanId, setZoomSpanId] = useState<string>('root');
  const [hoveredSpan, setHoveredSpan] = useState<TraceSpan | null>(null);

  const zoomSpan = useMemo(
    () => SPANS.find((s) => s.id === zoomSpanId) ?? SPANS[0],
    [zoomSpanId]
  );

  const viewStart = zoomSpan.startMs;
  const viewDur = zoomSpan.durationMs;
  const maxDepth = 3;

  const inspected = hoveredSpan ?? zoomSpan;
  const pctOfTotal = Math.round((inspected.durationMs / SPANS[0].durationMs) * 100);

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Agent Flame Graph
          </span>
          <span className="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">
            · {viewDur}ms view
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {zoomSpanId !== 'root' && (
            <Button size="xs" variant="ghost" onClick={() => setZoomSpanId('root')}>
              <RotateCcw className="h-3 w-3" />
              Reset zoom
            </Button>
          )}
          <div className="hidden items-center gap-2.5 text-[10.5px] text-[var(--fg-subtle)] sm:flex">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-500/70" />
              LLM
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500/70" />
              Retrieval
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500/75" />
              Tool
            </span>
          </div>
        </div>
      </div>

      {/* Time Scale Header */}
      <div className="font-mono-num mb-1.5 flex justify-between text-[10px] text-[var(--fg-subtle)]">
        <span>{viewStart}ms</span>
        <span>{Math.round(viewStart + viewDur * 0.5)}ms</span>
        <span>{viewStart + viewDur}ms</span>
      </div>

      {/* Flat Inset Stacked Flame Rows (zero nested card shadow) */}
      <div className="surface-inset space-y-1.5 rounded-[8px] p-2.5">
        {Array.from({ length: maxDepth + 1 }, (_, depth) => {
          const rowSpans = SPANS.filter((s) => s.depth === depth);
          const timing = laggedStagger(depth, maxDepth + 1);
          return (
            <motion.div
              key={depth}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST }}
              className="relative h-[28px] w-full overflow-hidden"
            >
              {rowSpans.map((span) => {
                const end = span.startMs + span.durationMs;
                if (end <= viewStart || span.startMs >= viewStart + viewDur) return null;

                const clampedStart = Math.max(span.startMs, viewStart);
                const clampedEnd = Math.min(end, viewStart + viewDur);
                const leftPct = ((clampedStart - viewStart) / viewDur) * 100;
                const widthPct = Math.max(2, ((clampedEnd - clampedStart) / viewDur) * 100);
                const isZoomed = zoomSpanId === span.id;

                return (
                  <motion.button
                    key={span.id}
                    type="button"
                    layout
                    transition={{ duration: 0.24, ease: EASE_OUT_FAST }}
                    onClick={() => setZoomSpanId(span.id)}
                    onMouseEnter={() => setHoveredSpan(span)}
                    onMouseLeave={() => setHoveredSpan(null)}
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    className={cn(
                      'absolute inset-y-0 flex cursor-pointer items-center justify-between gap-1.5 overflow-hidden rounded-[5px] px-2 text-left text-[11px] font-medium transition-[filter,box-shadow] duration-150 hover:brightness-95 dark:hover:brightness-110',
                      CAT_STYLES[span.category],
                      isZoomed && 'shadow-[inset_0_0_0_1px_rgba(14,165,233,0.5)]'
                    )}
                  >
                    <span className="truncate">{span.label}</span>
                    {widthPct > 18 && (
                      <span className="font-mono-num shrink-0 text-[10px] opacity-65">
                        {span.durationMs}ms
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          );
        })}
      </div>

      {/* Live Inspected Span Footer separated by quiet hairline */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]">
        <div className="min-w-0">
          <span className="font-medium text-[var(--fg)]">{inspected.label}</span>
          <span className="mx-1.5 text-[var(--fg-subtle)]">·</span>
          <span className="text-[var(--fg-muted)]">{inspected.detail}</span>
        </div>
        <span className="font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]">
          {inspected.durationMs}ms ({pctOfTotal}%)
        </span>
      </div>
    </div>
  );
};
