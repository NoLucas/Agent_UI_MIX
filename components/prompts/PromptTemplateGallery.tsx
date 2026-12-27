import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { FileCode2, Shuffle, SlidersHorizontal } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  BlurSwapLabel,
  Button,
  CopyMorphButton,
  Tooltip,
} from '../../foundations/components/ui/primitives';

type VarKey = 'repo' | 'focus' | 'budget';

interface TemplateVar {
  key: VarKey;
  label: string;
  options: readonly string[];
}

const TEMPLATE_VARS: Record<VarKey, TemplateVar> = {
  repo: {
    key: 'repo',
    label: 'repo',
    options: [
      'acme/billing-api',
      'core/auth-gateway',
      'web/checkout-v3',
      'infra/edge-router',
    ],
  },
  focus: {
    key: 'focus',
    label: 'focus',
    options: [
      'race conditions & idempotency',
      'SQL injection & RBAC leaks',
      'p99 latency regressions',
      'unbounded token spend',
    ],
  },
  budget: {
    key: 'budget',
    label: 'budget',
    options: [
      '$0.50 & 12k tokens',
      '$1.25 & 32k tokens',
      '$0.15 & 4k tokens',
      '$2.50 & 64k tokens',
    ],
  },
};

const VAR_ORDER: VarKey[] = ['repo', 'focus', 'budget'];

function estimateTokens(text: string): number {
  return Math.max(1, Math.round(text.trim().length / 3.8));
}

export const PromptTemplateGallery: React.FC<{ className?: string }> = ({ className }) => {
  const [indices, setIndices] = useState<Record<VarKey, number>>({
    repo: 0,
    focus: 0,
    budget: 0,
  });

  const cycleVar = (key: VarKey) => {
    setIndices((prev) => ({
      ...prev,
      [key]: (prev[key] + 1) % TEMPLATE_VARS[key].options.length,
    }));
  };

  const shuffleAll = () => {
    setIndices((prev) => ({
      repo: (prev.repo + 1) % TEMPLATE_VARS.repo.options.length,
      focus: (prev.focus + 2) % TEMPLATE_VARS.focus.options.length,
      budget: (prev.budget + 1) % TEMPLATE_VARS.budget.options.length,
    }));
  };

  const values = {
    repo: TEMPLATE_VARS.repo.options[indices.repo],
    focus: TEMPLATE_VARS.focus.options[indices.focus],
    budget: TEMPLATE_VARS.budget.options[indices.budget],
  };

  const compiledPrompt = useMemo(
    () =>
      `Audit ${values.repo} for ${values.focus} under ${values.budget}. Prioritize concrete file paths, reproduction steps, and minimal patch diffs.`,
    [values.repo, values.focus, values.budget]
  );

  const tokenCount = useMemo(() => estimateTokens(compiledPrompt), [compiledPrompt]);

  const renderChip = (key: VarKey) => {
    const meta = TEMPLATE_VARS[key];
    const current = meta.options[indices[key]];
    return (
      <Tooltip
        key={key}
        content={`Click to cycle {{${meta.label}}} (${indices[key] + 1}/${meta.options.length})`}
      >
        <motion.button
          layout="position"
          transition={SPRING_CRISP}
          type="button"
          onClick={() => cycleVar(key)}
          className="mx-1 my-0.5 inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-[var(--surface)] px-2 py-[3px] align-baseline text-[12px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow,transform] duration-150 outline-none hover:bg-[var(--surface-hover)] focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.98]"
        >
          <span className="font-mono-code text-[10px] text-[var(--fg-subtle)]">{`{{${meta.label}}}`}</span>
          <BlurSwapLabel text={current} className="text-[var(--fg)]" />
        </motion.button>
      </Tooltip>
    );
  };

  return (
    <LayoutGroup id="prompt-template-gallery">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Prompt Template Builder
            </span>
          </div>
          <Button size="xs" variant="ghost" onClick={shuffleAll}>
            <Shuffle className="h-3 w-3" />
            Cycle all
          </Button>
        </div>

        {/* Single Unified Flat Inset Surface (zero nested cards) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          {/* Top Half: Interactive Template Sentence */}
          <div className="p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[var(--fg-subtle)]">
                Template · Click chips to cycle
              </span>
              <div className="flex items-center gap-1">
                {VAR_ORDER.map((k) => (
                  <span
                    key={k}
                    className="font-mono-num rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]"
                  >
                    {indices[k] + 1}/{TEMPLATE_VARS[k].options.length}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-[13.5px] leading-[2.1] text-[var(--fg)]">
              <span>Audit</span>
              {renderChip('repo')}
              <span>for</span>
              {renderChip('focus')}
              <span>under</span>
              {renderChip('budget')}
              <span>.</span>
            </div>
          </div>

          {/* Hairline-Separated Live Compiled Prompt Preview */}
          <div className="surface-hairline-row bg-[var(--surface)]/55">
            <div className="flex items-center justify-between border-b border-[var(--hairline)] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <FileCode2 className="h-3 w-3 text-[var(--fg-muted)]" />
                <span className="text-[11.5px] font-medium text-[var(--fg-muted)]">
                  Compiled prompt
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
                  ~<AnimatedCount value={tokenCount} suffix=" tok" />
                </span>
                <CopyMorphButton
                  text={compiledPrompt}
                  label="Copy"
                  copiedLabel="Copied"
                  size="xs"
                />
              </div>
            </div>

            <div className="px-3.5 py-3 text-[12px] leading-[1.65] text-[var(--fg-muted)]">
              <span>Audit </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`p-repo-${values.repo}`}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
                  className="font-mono-code rounded-[4px] bg-[var(--surface-muted)] px-1 py-[1px] text-[11.5px] font-medium text-[var(--fg)]"
                >
                  {values.repo}
                </motion.span>
              </AnimatePresence>
              <span> for </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`p-focus-${values.focus}`}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
                  className="rounded-[4px] bg-[var(--surface-muted)] px-1 py-[1px] font-medium text-[var(--fg)]"
                >
                  {values.focus}
                </motion.span>
              </AnimatePresence>
              <span> under </span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`p-budget-${values.budget}`}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18, ease: EASE_OUT_FAST }}
                  className="font-mono-num rounded-[4px] bg-[var(--surface-muted)] px-1 py-[1px] font-medium text-[var(--fg)]"
                >
                  {values.budget}
                </motion.span>
              </AnimatePresence>
              <span>
                . Prioritize concrete file paths, reproduction steps, and minimal patch diffs.
              </span>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
