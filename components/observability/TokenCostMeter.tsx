import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Gauge, Minimize2, RotateCcw } from 'lucide-react';
import { cn, EASE_CHART, EASE_OUT_FAST, laggedStagger } from '../../foundations/lib/utils';
import { AnimatedCost, AnimatedCount, Button } from '../../foundations/components/ui/primitives';

interface Segment {
  id: string;
  label: string;
  tokens: number;
  color: string;
  dot: string;
}

const MAX_CTX = 200_000;

export const TokenCostMeter: React.FC<{ className?: string }> = ({ className }) => {
  const [compacted, setCompacted] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [shineKey, setShineKey] = useState(0);

  const segments: Segment[] = [
    { id: 'sys', label: 'System', tokens: 6_400, color: 'bg-zinc-500/75', dot: 'bg-zinc-500' },
    { id: 'tools', label: 'Tools', tokens: 18_200, color: 'bg-violet-500/75', dot: 'bg-violet-500' },
    {
      id: 'hist',
      label: 'History',
      tokens: compacted ? 21_500 : 108_400,
      color: 'bg-sky-500/80',
      dot: 'bg-sky-500',
    },
    { id: 'out', label: 'Output', tokens: 14_800, color: 'bg-emerald-500/80', dot: 'bg-emerald-500' },
  ];

  const totalTokens = segments.reduce((s, x) => s + x.tokens, 0);
  const usedPct = Math.round((totalTokens / MAX_CTX) * 100);
  const costUsd = compacted ? 0.64 : 1.84;
  const cacheHitPct = compacted ? 91 : 78;

  const toggleCompact = (next: boolean) => {
    setCompacted(next);
    setShineKey((k) => k + 1);
  };

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gauge className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Token &amp; Cost Meter
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {compacted ? (
            <Button size="xs" variant="ghost" onClick={() => toggleCompact(false)}>
              <RotateCcw className="h-3 w-3" />
              Restore full
            </Button>
          ) : (
            <Button size="xs" variant="secondary" onClick={() => toggleCompact(true)}>
              <Minimize2 className="h-3 w-3" />
              Compact context
            </Button>
          )}
        </div>
      </div>

      {/* Primary KPI Strip (quiet gray counts & summaries) */}
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">
              <AnimatedCount value={Math.round(totalTokens / 1000)} suffix="k" />
            </span>
            <span className="font-mono-num text-[12px] text-[var(--fg-subtle)]">
              / 200k tokens ({usedPct}%)
            </span>
          </div>
          <div className="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
            {compacted
              ? 'Summarized 28 older turns · 86.9k tokens freed'
              : 'Approaching 75% soft compaction threshold'}
          </div>
        </div>

        <div className="text-right">
          <div className="text-[16px] font-medium text-[var(--fg)]">
            <AnimatedCost value={costUsd} />
          </div>
          <div className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            <AnimatedCount value={cacheHitPct} suffix="% cached" />
          </div>
        </div>
      </div>

      {/* Smooth Proportional Stacked Bar */}
      <div className="relative flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
        {segments.map((seg) => {
          const pct = (seg.tokens / MAX_CTX) * 100;
          const dimmed = hoveredId !== null && hoveredId !== seg.id;
          return (
            <motion.div
              key={seg.id}
              animate={{ width: `${pct}%`, opacity: dimmed ? 0.35 : 1 }}
              transition={{ duration: 0.42, ease: EASE_CHART }}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'h-full cursor-pointer rounded-full first:rounded-l-full last:rounded-r-full',
                seg.color
              )}
            />
          );
        })}
        {shineKey > 0 && (
          <span
            key={shineKey}
            aria-hidden="true"
            className="ui-bar-shine pointer-events-none absolute inset-0"
          />
        )}
      </div>

      {/* Flat Hairline-Separated Segment Breakdown (zero nested card shadows) */}
      <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-[var(--hairline)] pt-3 sm:grid-cols-4">
        {segments.map((seg, idx) => {
          const active = hoveredId === seg.id;
          const timing = laggedStagger(idx, segments.length);
          return (
            <motion.div
              key={seg.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: timing.duration, delay: timing.delay, ease: EASE_OUT_FAST }}
              onMouseEnter={() => setHoveredId(seg.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'cursor-default rounded-[7px] px-2.5 py-2 transition-colors duration-150',
                active ? 'bg-[var(--surface-hover)]' : 'bg-[var(--surface-subtle)]'
              )}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                <span className={cn('h-2 w-2 rounded-full', seg.dot)} />
                <span>{seg.label}</span>
              </div>
              <div className="font-mono-num mt-1 text-[12.5px] font-medium text-[var(--fg)]">
                <AnimatedCount value={Number((seg.tokens / 1000).toFixed(1))} suffix="k" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
