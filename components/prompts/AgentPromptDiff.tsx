import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { GitCompare, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  CopyMorphButton,
} from '../../foundations/components/ui/primitives';

const SPLIT_OPTIONS = [0, 20, 50, 100] as const;
type SplitPct = (typeof SPLIT_OPTIONS)[number];

interface PromptLine {
  num: string;
  type: 'ctx' | 'del' | 'add';
  text: string;
}

const DIFF_LINES: PromptLine[] = [
  { num: '14', type: 'ctx', text: 'Verify workspace permissions before invoking write tools.' },
  {
    num: '15',
    type: 'del',
    text: 'Always summarize full SQL rows in markdown tables when replying.',
  },
  {
    num: '15',
    type: 'add',
    text: 'Return concise delta summaries; attach raw SQL rows only on request.',
  },
  {
    num: '16',
    type: 'add',
    text: 'Cite verified tool receipts inline using [n] markers.',
  },
  { num: '17', type: 'ctx', text: 'Escalate to a human reviewer when impact exceeds $500.' },
];

export const AgentPromptDiff: React.FC<{ className?: string }> = ({ className }) => {
  const [candidatePct, setCandidatePct] = useState<SplitPct>(20);
  const stablePct = 100 - candidatePct;

  const candidatePromptText = useMemo(
    () =>
      DIFF_LINES.filter((l) => l.type !== 'del')
        .map((l) => l.text)
        .join('\n'),
    []
  );

  // Blended live fleet telemetry based on v12 (91.4% eval, 1240ms p50) vs v13 (95.2% eval, 1060ms p50)
  const weight = candidatePct / 100;
  const evalPass = Number((91.4 + weight * 3.8).toFixed(1));
  const evalDelta = Number((weight * 3.8).toFixed(1));
  const latencyMs = Math.round(1240 - weight * 180);
  const latencySavedMs = Math.round(weight * 180);

  return (
    <LayoutGroup id="agent-prompt-diff">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitCompare className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              System Prompt Rollout
            </span>
            <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-muted)]">
              v12 → v13
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {candidatePct === 100 ? (
              <Button size="xs" variant="ghost" onClick={() => setCandidatePct(0)}>
                <RotateCcw className="h-3 w-3" />
                Rollback v12
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[10.5px] font-medium text-sky-700 dark:bg-sky-400/12 dark:text-sky-300">
                <SlidersHorizontal className="h-2.5 w-2.5" />
                <BlurSwapLabel text={candidatePct === 0 ? 'Shadow only' : 'A/B active'} />
              </span>
            )}
          </div>
        </div>

        {/* Inline System Prompt Diff Block with CopyMorphButton */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] px-3 py-1.5 text-[11px]">
            <span className="font-mono-code truncate text-[var(--fg-muted)]">
              prompts/billing-ops.system.md
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <span className="font-mono-num flex items-center gap-1.5">
                <span className="text-emerald-600 dark:text-emerald-400">+2</span>
                <span className="text-rose-600 dark:text-rose-400">−1</span>
              </span>
              <CopyMorphButton
                text={candidatePromptText}
                label="Copy v13"
                copiedLabel="Copied"
                size="xs"
              />
            </div>
          </div>

          <div className="font-mono-code py-1.5 text-[11.5px] leading-[1.6]">
            {DIFF_LINES.map((line, idx) => (
              <div
                key={`${line.num}-${line.type}-${idx}`}
                className={cn(
                  'flex items-start px-3',
                  line.type === 'add' &&
                    'bg-emerald-500/[0.08] text-emerald-800 dark:bg-emerald-400/[0.1] dark:text-emerald-300',
                  line.type === 'del' &&
                    'bg-rose-500/[0.08] text-rose-800 line-through decoration-rose-400/50 dark:bg-rose-400/[0.1] dark:text-rose-300',
                  line.type === 'ctx' && 'text-[var(--fg-muted)]'
                )}
              >
                <span className="font-mono-num w-5 shrink-0 text-[10.5px] opacity-40 select-none">
                  {line.num}
                </span>
                <span className="w-4 shrink-0 opacity-60 select-none">
                  {line.type === 'add' ? '+' : line.type === 'del' ? '−' : ' '}
                </span>
                <span className="min-w-0 break-words">{line.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Split Allocation Controller */}
        <div className="mt-3 rounded-[10px] bg-[var(--surface-subtle)] p-3 shadow-[var(--shadow-hairline)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11.5px]">
              <span className="font-medium text-[var(--fg)]">Traffic split</span>
              <span className="font-mono-num text-[var(--fg-subtle)]">
                v12 {stablePct}% · v13 {candidatePct}%
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="v13 traffic percentage"
              className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-[2.5px]"
            >
              {SPLIT_OPTIONS.map((pct) => {
                const active = candidatePct === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCandidatePct(pct)}
                    className={cn(
                      'font-mono-num relative cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="prompt-split-pill"
                        transition={SPRING_CRISP}
                        className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                      />
                    )}
                    <span className="relative z-10">{pct}%</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Dual Allocation Bar */}
          <div
            className={cn(
              'mt-2.5 flex h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1px]',
              stablePct > 0 && candidatePct > 0 ? 'gap-[2px]' : 'gap-0'
            )}
          >
            <motion.div
              initial={false}
              animate={{ width: `${stablePct}%`, opacity: stablePct > 0 ? 1 : 0 }}
              transition={{ duration: 0.36, ease: EASE_OUT_FAST }}
              className="h-full rounded-full bg-zinc-400/75 dark:bg-zinc-600"
            />
            <motion.div
              initial={false}
              animate={{ width: `${candidatePct}%`, opacity: candidatePct > 0 ? 1 : 0 }}
              transition={{ duration: 0.36, ease: EASE_OUT_FAST }}
              className="h-full rounded-full bg-sky-500/85"
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
              v12 stable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              v13 candidate
            </span>
          </div>
        </div>

        {/* Unified Hairline-Divided Telemetry Strip */}
        <div className="mt-3 grid grid-cols-2 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--fg-subtle)]">
              <span>Eval pass rate</span>
              <span
                className={cn(
                  'font-mono-num font-medium',
                  evalDelta > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--fg-subtle)]'
                )}
              >
                {evalDelta > 0 ? '+' : ''}
                <AnimatedCount value={evalDelta} suffix="%" />
              </span>
            </div>
            <div className="mt-1 text-[16px] font-medium tracking-[-0.02em] text-[var(--fg)]">
              <AnimatedCount value={evalPass} suffix="%" />
            </div>
          </div>

          <div className="px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--fg-subtle)]">
              <span>P50 latency</span>
              <span
                className={cn(
                  'font-mono-num font-medium',
                  latencySavedMs > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--fg-subtle)]'
                )}
              >
                {latencySavedMs > 0 ? '−' : ''}
                <AnimatedCount value={latencySavedMs} suffix="ms" />
              </span>
            </div>
            <div className="mt-1 text-[16px] font-medium tracking-[-0.02em] text-[var(--fg)]">
              <AnimatedCount value={latencyMs} suffix="ms" />
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
