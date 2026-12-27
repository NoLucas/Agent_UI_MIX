import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { BarChart3, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { Button, CopyMorphButton } from '../../foundations/components/ui/primitives';

interface CandidateToken {
  token: string;
  prob: number;
  logprob: number;
}

interface SentenceToken {
  id: string;
  text: string;
  candidates: readonly CandidateToken[];
}

const TOKENS: readonly SentenceToken[] = [
  {
    id: 't0',
    text: 'Run',
    candidates: [
      { token: 'Run', prob: 0.914, logprob: -0.09 },
      { token: 'Execute', prob: 0.052, logprob: -2.96 },
      { token: 'Apply', prob: 0.023, logprob: -3.77 },
      { token: 'Wrap', prob: 0.011, logprob: -4.51 },
    ],
  },
  {
    id: 't1',
    text: 'the',
    candidates: [
      { token: 'the', prob: 0.962, logprob: -0.04 },
      { token: 'each', prob: 0.021, logprob: -3.86 },
      { token: 'this', prob: 0.012, logprob: -4.42 },
      { token: 'all', prob: 0.005, logprob: -5.3 },
    ],
  },
  {
    id: 't2',
    text: 'migration',
    candidates: [
      { token: 'migration', prob: 0.846, logprob: -0.17 },
      { token: 'schema', prob: 0.091, logprob: -2.4 },
      { token: 'backfill', prob: 0.044, logprob: -3.12 },
      { token: 'cutover', prob: 0.019, logprob: -3.96 },
    ],
  },
  {
    id: 't3',
    text: 'inside',
    candidates: [
      { token: 'inside', prob: 0.724, logprob: -0.32 },
      { token: 'within', prob: 0.198, logprob: -1.62 },
      { token: 'under', prob: 0.051, logprob: -2.98 },
      { token: 'as', prob: 0.027, logprob: -3.61 },
    ],
  },
  {
    id: 't4',
    text: 'an',
    candidates: [
      { token: 'an', prob: 0.885, logprob: -0.12 },
      { token: 'a', prob: 0.096, logprob: -2.34 },
      { token: 'one', prob: 0.014, logprob: -4.27 },
      { token: 'our', prob: 0.005, logprob: -5.3 },
    ],
  },
  {
    id: 't5',
    text: 'atomic',
    candidates: [
      { token: 'atomic', prob: 0.642, logprob: -0.44 },
      { token: 'idempotent', prob: 0.218, logprob: -1.52 },
      { token: 'isolated', prob: 0.094, logprob: -2.36 },
      { token: 'explicit', prob: 0.046, logprob: -3.08 },
    ],
  },
  {
    id: 't6',
    text: 'transaction',
    candidates: [
      { token: 'transaction', prob: 0.938, logprob: -0.06 },
      { token: 'block', prob: 0.034, logprob: -3.38 },
      { token: 'batch', prob: 0.019, logprob: -3.96 },
      { token: 'step', prob: 0.009, logprob: -4.71 },
    ],
  },
  {
    id: 't7',
    text: 'before',
    candidates: [
      { token: 'before', prob: 0.781, logprob: -0.25 },
      { token: 'prior', prob: 0.118, logprob: -2.14 },
      { token: 'then', prob: 0.067, logprob: -2.7 },
      { token: 'to', prob: 0.034, logprob: -3.38 },
    ],
  },
  {
    id: 't8',
    text: 'shifting',
    candidates: [
      { token: 'shifting', prob: 0.486, logprob: -0.72 },
      { token: 'routing', prob: 0.274, logprob: -1.29 },
      { token: 'cutting', prob: 0.158, logprob: -1.85 },
      { token: 'serving', prob: 0.082, logprob: -2.5 },
    ],
  },
  {
    id: 't9',
    text: 'traffic.',
    candidates: [
      { token: 'traffic.', prob: 0.903, logprob: -0.1 },
      { token: 'reads.', prob: 0.056, logprob: -2.88 },
      { token: 'writes.', prob: 0.029, logprob: -3.54 },
      { token: 'load.', prob: 0.012, logprob: -4.42 },
    ],
  },
];

function confidenceTone(prob: number): {
  chip: string;
  bar: string;
  badge: string;
} {
  if (prob >= 0.8) {
    return {
      chip: 'bg-emerald-500/[0.1] text-emerald-900 dark:bg-emerald-400/14 dark:text-emerald-200',
      bar: 'bg-emerald-500/75 dark:bg-emerald-400/75',
      badge: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (prob >= 0.55) {
    return {
      chip: 'bg-amber-500/[0.12] text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
      bar: 'bg-amber-500/80 dark:bg-amber-400/80',
      badge: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    chip: 'bg-rose-500/[0.11] text-rose-900 dark:bg-rose-400/16 dark:text-rose-200',
    bar: 'bg-rose-500/75 dark:bg-rose-400/75',
    badge: 'text-rose-700 dark:text-rose-300',
  };
}

export const TokenProbabilityBar: React.FC<{ className?: string }> = ({ className }) => {
  const [selectedId, setSelectedId] = useState<string>('t5');
  const [overrides, setOverrides] = useState<Record<string, number>>({});

  const selectedToken = TOKENS.find((t) => t.id === selectedId) ?? TOKENS[5];
  const chosenCandidateIdx = overrides[selectedToken.id] ?? 0;
  const chosenCandidate = selectedToken.candidates[chosenCandidateIdx];
  const hasOverrides = Object.keys(overrides).length > 0;

  const decodedSentence = useMemo(
    () => TOKENS.map((tok) => tok.candidates[overrides[tok.id] ?? 0].token).join(' '),
    [overrides]
  );

  return (
    <LayoutGroup id="token-probability-bar">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Token Logprobs
            </span>
            <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]">
              top-4 · T=0.2
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasOverrides ? (
              <Button size="xs" variant="ghost" onClick={() => setOverrides({})}>
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            ) : (
              <div className="hidden items-center gap-2 text-[10.5px] text-[var(--fg-subtle)] sm:flex">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/75" />
                  &ge;80%
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80" />
                  55–79%
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500/75" />
                  &lt;55%
                </span>
              </div>
            )}
            <CopyMorphButton text={decodedSentence} size="xs" />
          </div>
        </div>

        {/* Single Unified Flat Inset Surface (zero nested cards) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          {/* Interactive Sentence Tokens */}
          <div className="p-3.5">
            <div className="flex flex-wrap items-center gap-x-1 gap-y-1.5 leading-normal">
              {TOKENS.map((tok) => {
                const active = tok.id === selectedToken.id;
                const candIdx = overrides[tok.id] ?? 0;
                const currentCand = tok.candidates[candIdx];
                const tone = confidenceTone(currentCand.prob);

                return (
                  <button
                    key={tok.id}
                    type="button"
                    onClick={() => setSelectedId(tok.id)}
                    className={cn(
                      'relative cursor-pointer rounded-[6px] px-1.5 py-[2px] text-[13px] font-medium transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.98]',
                      tone.chip
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="token-prob-active-ring"
                        transition={SPRING_CRISP}
                        className="pointer-events-none absolute -inset-[2px] rounded-[7px] shadow-[0_0_0_1.5px_var(--fg)]"
                      />
                    )}
                    <span className="relative z-10">{currentCand.token}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hairline-Separated Top-4 Candidate Distribution */}
          <div className="surface-hairline-row bg-[var(--surface)]/55 p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--fg-subtle)]">Selected token</span>
                <span className="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11.5px] font-medium text-[var(--fg)]">
                  ·{chosenCandidate.token}
                </span>
              </div>
              <div className="font-mono-num flex items-center gap-2 text-[11px] text-[var(--fg-subtle)]">
                <span>
                  p=
                  <strong className={cn('font-medium', confidenceTone(chosenCandidate.prob).badge)}>
                    {(chosenCandidate.prob * 100).toFixed(1)}%
                  </strong>
                </span>
                <span>logp {chosenCandidate.logprob.toFixed(2)}</span>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedToken.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -3, transition: { duration: 0.1, ease: EASE_OUT_FAST } }}
                className="flex flex-col gap-1"
              >
                {selectedToken.candidates.map((cand, idx) => {
                  const isChosen = idx === chosenCandidateIdx;
                  const pct = cand.prob * 100;
                  const tone = confidenceTone(cand.prob);

                  return (
                    <button
                      key={cand.token}
                      type="button"
                      onClick={() =>
                        setOverrides((prev) => {
                          if (idx === 0) {
                            const next = { ...prev };
                            delete next[selectedToken.id];
                            return next;
                          }
                          return { ...prev, [selectedToken.id]: idx };
                        })
                      }
                      className={cn(
                        'group flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                        isChosen
                          ? 'bg-[var(--surface)] shadow-[var(--shadow-hairline)]'
                          : 'hover:bg-[var(--surface-hover)]'
                      )}
                    >
                      <span className="font-mono-num w-3.5 text-[10.5px] text-[var(--fg-subtle)]">
                        {idx + 1}
                      </span>
                      <span className="font-mono-code w-[92px] shrink-0 truncate text-[11.5px] font-medium text-[var(--fg)]">
                        ·{cand.token}
                      </span>

                      <div className="relative h-[5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(2, pct)}%` }}
                          transition={SPRING_CRISP}
                          className={cn(
                            'h-full rounded-full',
                            isChosen ? tone.bar : 'bg-zinc-400/50 dark:bg-zinc-500/55'
                          )}
                        />
                      </div>

                      <span className="font-mono-num w-11 shrink-0 text-right text-[11.5px] font-medium text-[var(--fg)]">
                        {pct.toFixed(1)}%
                      </span>
                      <span className="font-mono-num hidden w-11 shrink-0 text-right text-[10.5px] text-[var(--fg-subtle)] sm:inline">
                        {cand.logprob.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
