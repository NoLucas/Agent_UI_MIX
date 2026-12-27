import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Flame, Layers, Zap } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { formatDuration } from '../../foundations/components/ToolIcons';
import {
  AnimatedCost,
  AnimatedCount,
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
  Tooltip,
} from '../../foundations/components/ui/primitives';

interface PrefixBlock {
  id: string;
  label: string;
  tokens: number;
  hash: string;
  cacheable: boolean;
}

const PREFIX_BLOCKS: PrefixBlock[] = [
  { id: 'system', label: 'System prompt', tokens: 8_400, hash: '4a9c', cacheable: true },
  { id: 'tools', label: 'Tool schemas', tokens: 24_600, hash: '7e12', cacheable: true },
  { id: 'repo', label: 'Repo context', tokens: 36_200, hash: '9b04', cacheable: true },
  { id: 'history', label: 'Turn history', tokens: 13_200, hash: '2f8a', cacheable: true },
  { id: 'turn', label: 'Live prompt', tokens: 15_600, hash: 'e3d1', cacheable: false },
];

const CACHEABLE_COUNT = PREFIX_BLOCKS.filter((b) => b.cacheable).length;
const TOTAL_TOKENS = PREFIX_BLOCKS.reduce((sum, b) => sum + b.tokens, 0);
const COST_PER_TOKEN = 15 / 1_000_000;
const CACHE_DISCOUNT = 0.9;

export const ContextCacheInspector: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [cachedPrefixCount, setCachedPrefixCount] = useState<number>(CACHEABLE_COUNT);
  const [isWarming, setIsWarming] = useState(false);
  const [ttlSec, setTtlSec] = useState(284);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const warmTimersRef = useRef<number[]>([]);

  const clearWarmTimers = () => {
    warmTimersRef.current.forEach((id) => window.clearTimeout(id));
    warmTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearWarmTimers();
  }, []);

  useEffect(() => {
    if (cachedPrefixCount === 0 || isWarming || !viewportActive) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setTtlSec((s) => (s > 1 ? s - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cachedPrefixCount, isWarming, viewportActive]);

  const handleInvalidate = () => {
    clearWarmTimers();
    setIsWarming(false);
    setCachedPrefixCount(0);
    setTtlSec(0);
  };

  const handleWarm = () => {
    clearWarmTimers();
    setIsWarming(true);
    const start = cachedPrefixCount;
    const steps = CACHEABLE_COUNT - start;

    if (steps <= 0) {
      setIsWarming(false);
      setTtlSec(300);
      return;
    }

    for (let i = 1; i <= steps; i++) {
      const timer = window.setTimeout(() => {
        setCachedPrefixCount(start + i);
        if (i === steps) {
          setIsWarming(false);
          setTtlSec(300);
        }
      }, i * 165);
      warmTimersRef.current.push(timer);
    }
  };

  const handleBlockClick = (index: number, cacheable: boolean) => {
    if (!cacheable || isWarming) return;
    if (index < cachedPrefixCount) {
      setCachedPrefixCount(index);
      if (index === 0) setTtlSec(0);
    } else {
      setCachedPrefixCount(index + 1);
      setTtlSec(300);
    }
  };

  const cachedTokens = PREFIX_BLOCKS.reduce(
    (sum, block, idx) => sum + (block.cacheable && idx < cachedPrefixCount ? block.tokens : 0),
    0
  );
  const uncachedTokens = TOTAL_TOKENS - cachedTokens;
  const hitRatePct = Math.round((cachedTokens / TOTAL_TOKENS) * 100);
  const baselineCost = TOTAL_TOKENS * COST_PER_TOKEN;
  const savedPerTurn = cachedTokens * COST_PER_TOKEN * CACHE_DISCOUNT;
  const effectiveCost = baselineCost - savedPerTurn;
  const isFullyWarm = cachedPrefixCount === CACHEABLE_COUNT && !isWarming;

  return (
    <LayoutGroup id="context-cache-inspector">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Context Cache Inspector
            </span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isWarming ? 'warming' : cachedPrefixCount > 0 ? 'warm' : 'cold'}
                initial={{ opacity: 0, y: 2 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.15, ease: EASE_OUT_FAST },
                }}
                exit={{
                  opacity: 0,
                  y: -2,
                  transition: { duration: 0.1, ease: EASE_OUT_FAST },
                }}
                className={cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  isWarming
                    ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                    : cachedPrefixCount > 0
                      ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                      : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                )}
              >
                {isWarming ? (
                  <>
                    <RaySpinner size={11} />
                    <ShimmerText active>Warming prefix</ShimmerText>
                  </>
                ) : cachedPrefixCount > 0 ? (
                  <>
                    <DrawCheckCircle
                      checked
                      size={12}
                      className="bg-emerald-500 dark:bg-emerald-500"
                    />
                    <span className="font-mono-num">TTL {formatDuration(ttlSec)}</span>
                  </>
                ) : (
                  'Cold miss'
                )}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1.5">
            {isFullyWarm ? (
              <Button size="xs" variant="danger" onClick={handleInvalidate}>
                <Flame className="h-3 w-3" />
                Invalidate
              </Button>
            ) : (
              <>
                {cachedPrefixCount > 0 && !isWarming && (
                  <Button size="xs" variant="ghost" onClick={handleInvalidate}>
                    Invalidate
                  </Button>
                )}
                <Button size="xs" variant="sky" disabled={isWarming} onClick={handleWarm}>
                  {isWarming ? <RaySpinner size={11} /> : <Zap className="h-3 w-3" />}
                  Warm cache
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Hit-Rate & Cost Readout */}
        <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">
                <AnimatedCount value={hitRatePct} suffix="%" />
              </span>
              <span className="text-[12px] text-[var(--fg-subtle)]">prefix hit rate</span>
            </div>
            <div className="font-mono-num mt-0.5 flex items-center gap-2 text-[11px] text-[var(--fg-muted)]">
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <AnimatedCount value={Number((cachedTokens / 1000).toFixed(1))} suffix="k cached" />
              </span>
              <span className="text-[var(--fg-subtle)]">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--fg-subtle)]">
                <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                <AnimatedCount
                  value={Number((uncachedTokens / 1000).toFixed(1))}
                  suffix="k uncached"
                />
              </span>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-baseline justify-end gap-1.5">
              <span className="rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                −90% prefix
              </span>
              <span className="text-[15px] font-medium tracking-[-0.02em] text-[var(--fg)]">
                <AnimatedCost value={savedPerTurn} />
              </span>
              <span className="text-[11px] text-[var(--fg-subtle)]">saved</span>
            </div>
            <div className="font-mono-num mt-0.5 text-[11px] text-[var(--fg-subtle)]">
              <AnimatedCost value={effectiveCost} /> / turn · 98.0k prompt
            </div>
          </div>
        </div>

        {/* Proportional Hit-Rate Bar */}
        <div className="flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
          {PREFIX_BLOCKS.map((block, idx) => {
            const isCached = block.cacheable && idx < cachedPrefixCount;
            const widthPct = (block.tokens / TOTAL_TOKENS) * 100;
            const dimmed = hoveredId !== null && hoveredId !== block.id;

            return (
              <Tooltip
                key={block.id}
                content={`${block.label} · ${(block.tokens / 1000).toFixed(1)}k tok · ${isCached ? 'Cached HIT' : 'Uncached'}`}
              >
                <motion.div
                  animate={{ opacity: dimmed ? 0.35 : 1 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
                  style={{ width: `${widthPct}%` }}
                  onMouseEnter={() => setHoveredId(block.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleBlockClick(idx, block.cacheable)}
                  className={cn(
                    'h-full rounded-full transition-colors duration-200',
                    block.cacheable ? 'cursor-pointer' : 'cursor-default',
                    isCached
                      ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                      : block.cacheable
                        ? 'bg-amber-500/55 dark:bg-amber-400/50'
                        : 'bg-zinc-400/60 dark:bg-zinc-500/55'
                  )}
                />
              </Tooltip>
            );
          })}
        </div>

        {/* Single Flat Surface-Inset Segmented Prefix Strip (zero nested cards) */}
        <div className="surface-inset mt-3.5 grid grid-cols-1 divide-y divide-[var(--hairline)] overflow-hidden sm:grid-cols-5 sm:divide-x sm:divide-y-0">
          {PREFIX_BLOCKS.map((block, idx) => {
            const isCached = block.cacheable && idx < cachedPrefixCount;
            const isHovered = hoveredId === block.id;

            return (
              <button
                key={block.id}
                type="button"
                disabled={!block.cacheable || isWarming}
                onClick={() => handleBlockClick(idx, block.cacheable)}
                onMouseEnter={() => setHoveredId(block.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  'flex flex-col px-2.5 py-2.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  block.cacheable ? 'cursor-pointer' : 'cursor-default',
                  isHovered && 'bg-[var(--surface-hover)]'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium tracking-[0.02em] uppercase',
                      isCached
                        ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400'
                        : block.cacheable
                          ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )}
                  >
                    {isCached ? 'Hit' : block.cacheable ? 'Miss' : 'Live'}
                  </span>
                  <span className="font-mono-code text-[9.5px] text-[var(--fg-subtle)]">
                    #{block.hash}
                  </span>
                </div>

                <span className="mt-1.5 truncate text-[11.5px] font-medium text-[var(--fg)]">
                  {block.label}
                </span>

                <span className="font-mono-num mt-0.5 text-[11px] text-[var(--fg-muted)]">
                  {(block.tokens / 1000).toFixed(1)}k tok
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );
};
