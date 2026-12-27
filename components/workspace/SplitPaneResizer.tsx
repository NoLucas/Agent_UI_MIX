import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Columns2, Cpu, FileText, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, useOlaValue } from '../../foundations/lib/utils';
import { Button, CopyMorphButton, DrawCheckCircle, Tooltip } from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';

const MIN_RATIO = 24;
const MAX_RATIO = 76;
const DEFAULT_RATIO = 50;

const SPEC_CONSTRAINTS = [
  { key: 'schema', value: 'strict_json · v2.4' },
  { key: 'budget_cap', value: '$0.25 / run' },
  { key: 'citations', value: 'inline source refs required' },
  { key: 'fallback', value: 'escalate if confidence < 0.85' },
];

const OUTPUT_CHECKS = [
  { id: 'c1', label: 'Tier delta validated against Stripe catalog', meta: '0 drift' },
  { id: 'c2', label: 'Proration edge cases covered across 4 currencies', meta: '12/12' },
  { id: 'c3', label: 'Migration SQL dry-run verified on replica', meta: '18ms' },
];

const OUTPUT_SUMMARY_JSON = JSON.stringify(
  {
    rollout_readiness: 'approved',
    confidence: 0.96,
    summary:
      'All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.',
  },
  null,
  2
);

export const SplitPaneResizer: React.FC<{ className?: string }> = ({ className }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState<number>(DEFAULT_RATIO);
  const [isDragging, setIsDragging] = useState(false);

  // C¹ Hermite smoothing: crisp immediate tracking during drag, silky velocity-preserving glide on snap/arrows
  const smoothRatio = useOlaValue(ratio, isDragging ? 38 : 220, 0.04);

  const clampRatio = useCallback((next: number) => {
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, next));
  }, []);

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setRatio(clampRatio(pct));
    },
    [clampRatio]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const snapToDefault = () => {
    setRatio(DEFAULT_RATIO);
  };

  const handleSeparatorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setRatio((r) => clampRatio(r - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setRatio((r) => clampRatio(r + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setRatio(MIN_RATIO);
    } else if (e.key === 'End') {
      e.preventDefault();
      setRatio(MAX_RATIO);
    } else if (e.key === 'Enter' || e.key === '0') {
      e.preventDefault();
      snapToDefault();
    }
  };

  const leftPct = Math.round(smoothRatio);
  const rightPct = 100 - leftPct;
  const isDefault = Math.round(ratio) === DEFAULT_RATIO;

  return (
    <div className={cn('surface-frame flex flex-col p-5', className)}>
      {/* Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Columns2 className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
            Split Pane Resizer
          </span>
          <span className="text-[11.5px] text-[var(--fg-subtle)]">
            · Drag divider or double-click to snap 50/50
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'font-mono-num inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-150',
              isDragging
                ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
            )}
          >
            <span>{leftPct}%</span>
            <span className="text-[var(--fg-subtle)]">/</span>
            <span>{rightPct}%</span>
          </span>

          {!isDefault && (
            <Button size="xs" variant="ghost" onClick={snapToDefault}>
              <RotateCcw className="h-3 w-3" />
              50/50
            </Button>
          )}
        </div>
      </div>

      {/* Resizable Split Container */}
      <div
        ref={containerRef}
        className={cn(
          'relative flex h-[272px] w-full overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]',
          isDragging && 'select-none'
        )}
      >
        {/* Left Pane: Prompt Spec */}
        <section
          aria-label="Prompt Spec"
          style={{ flexBasis: `${smoothRatio.toFixed(2)}%` }}
          className="flex min-w-0 shrink-0 grow-0 flex-col bg-[var(--surface)]"
        >
          <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <FileText className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
              <span className="truncate text-[11.5px] font-medium text-[var(--fg)]">
                Prompt Spec
              </span>
              <span className="font-mono-code hidden rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)] sm:inline">
                v2.4
              </span>
            </div>
            <span className="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
              318 tok
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3.5">
            <div>
              <p className="text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase">
                System Directive
              </p>
              <p className="mt-1 text-[12px] leading-[1.55] text-[var(--fg-muted)]">
                Audit the upcoming{' '}
                <span className="font-mono-code text-[11px] text-[var(--fg)]">pricing_v3</span>{' '}
                tier table, verify Stripe proration parity, and emit a deterministic rollout summary.
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase">
                Guardrails
              </p>
              <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
                {SPEC_CONSTRAINTS.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-baseline justify-between gap-2 py-1.5"
                  >
                    <span className="font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                      {item.key}
                    </span>
                    <span className="font-mono-code truncate text-[10.5px] text-[var(--fg)]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Center Draggable Hairline Divider */}
        <Tooltip content="Drag to resize · Double-click for 50/50">
          <div
            role="separator"
            tabIndex={0}
            aria-label="Resize Prompt Spec and Live Output panes"
            aria-orientation="vertical"
            aria-valuenow={leftPct}
            aria-valuemin={MIN_RATIO}
            aria-valuemax={MAX_RATIO}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onDoubleClick={snapToDefault}
            onKeyDown={handleSeparatorKeyDown}
            className="group relative z-20 -mx-[7px] flex w-[15px] shrink-0 cursor-col-resize touch-none items-center justify-center outline-none select-none focus-visible:ring-0"
          >
            {/* 1px hairline */}
            <div
              className={cn(
                'h-full w-px transition-colors duration-150',
                isDragging
                  ? 'bg-sky-500/80'
                  : 'bg-[var(--hairline-strong)] group-hover:bg-sky-500/60 group-focus-visible:bg-sky-500'
              )}
            />

            {/* Tactile pill handle */}
            <div
              className={cn(
                'pointer-events-none absolute flex h-8 w-[5px] items-center justify-center rounded-full transition-[background-color,box-shadow,transform] duration-150',
                isDragging
                  ? 'scale-y-110 bg-sky-500 shadow-[0_0_0_2px_rgba(14,165,233,0.18)]'
                  : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong),0_1px_2px_rgba(0,0,0,0.06)] group-hover:bg-sky-500/85 group-hover:shadow-[0_0_0_1px_rgba(14,165,233,0.4)] group-focus-visible:bg-sky-500'
              )}
            />

            {/* Floating live ratio badge while dragging */}
            <AnimatePresence>
              {isDragging && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 2 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 2 }}
                  transition={{ duration: 0.14, ease: EASE_OUT_FAST }}
                  className="font-mono-num pointer-events-none absolute top-2.5 rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-zinc-50 shadow-md dark:bg-zinc-100 dark:text-zinc-950"
                >
                  {leftPct} / {rightPct}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Tooltip>

        {/* Right Pane: Live Output */}
        <section
          aria-label="Live Output"
          className="flex min-w-0 flex-1 flex-col bg-[var(--surface-subtle)]"
        >
          <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <Cpu className="h-3 w-3 shrink-0 text-[var(--fg-muted)]" />
              <span className="truncate text-[11.5px] font-medium text-[var(--fg)]">
                Live Output
              </span>
              <ToolBadgeCluster tools={['stripe', 'database']} size="xs" />
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <CopyMorphButton text={OUTPUT_SUMMARY_JSON} size="xs" />
              <StatusPill status="done" />
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-3 overflow-y-auto p-3.5">
            <div className="space-y-3">
              {/* Hairline-framed summary (no nested card) */}
              <div className="border-b border-[var(--hairline)] pb-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code truncate text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                    rollout_readiness: &quot;approved&quot;
                  </span>
                  <span className="font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]">
                    conf 0.96
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]">
                  All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.
                </p>
              </div>

              <div className="space-y-1.5">
                {OUTPUT_CHECKS.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-center justify-between gap-2 text-[11.5px]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <DrawCheckCircle
                        checked
                        size={14}
                        className="data-[checked=true]:bg-emerald-500"
                      />
                      <span className="truncate text-[var(--fg)]">{check.label}</span>
                    </div>
                    <span className="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                      {check.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]">
              <span className="font-mono-code truncate">Opus 4.5 · strict_json</span>
              <span className="font-mono-num shrink-0">1.4s · $0.03</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
