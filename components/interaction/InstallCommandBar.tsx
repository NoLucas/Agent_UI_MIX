import React, { useId, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Terminal } from 'lucide-react';
import { BlurSwapLabel, CopyMorphButton } from '../../foundations/components/ui/primitives';
import { cn, SPRING_CRISP } from '../../foundations/lib/utils';

type RunnerKey = 'npx' | 'pnpm' | 'bun';

interface RunnerSpec {
  key: RunnerKey;
  label: string;
  baseCmd: string;
  hint: string;
}

const RUNNERS: RunnerSpec[] = [
  { key: 'npx', label: 'npx', baseCmd: 'npx @acme/agent-kit init', hint: 'Node 20+ · Zero global install' },
  { key: 'pnpm', label: 'pnpm', baseCmd: 'pnpm dlx @acme/agent-kit init', hint: 'Content-addressable store cache' },
  { key: 'bun', label: 'bun', baseCmd: 'bunx @acme/agent-kit init', hint: 'Fastest local cold start' },
];

export const InstallCommandBar: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [runner, setRunner] = useState<RunnerKey>('npx');
  const [skipPrompts, setSkipPrompts] = useState(false);

  const active = RUNNERS.find((r) => r.key === runner) ?? RUNNERS[0];
  const command = skipPrompts ? `${active.baseCmd} --yes` : active.baseCmd;

  return (
    <div className={cn('surface-frame p-5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" />
          <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
            Install CLI
          </span>
        </div>

        <LayoutGroup id={`install-runner-${uid}`}>
          <div
            role="tablist"
            aria-label="Package runner"
            className="surface-inset inline-flex items-center gap-0.5 p-0.5"
          >
            {RUNNERS.map((item) => {
              const isActive = item.key === runner;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setRunner(item.key)}
                  className={cn(
                    'font-mono-code relative z-10 cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isActive ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`install-runner-pill-${uid}`}
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-10 rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-card)]"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
      </div>

      {/* Sleek CLI command pill with CopyMorphButton */}
      <div className="surface-inset mt-3.5 flex items-center justify-between gap-2 border-[0.5px] border-[var(--hairline)] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2 overflow-hidden">
          <span aria-hidden="true" className="font-mono-code select-none text-[12px] text-[var(--fg-subtle)]">
            $
          </span>
          <code className="font-mono-code min-w-0 truncate text-[12px] text-[var(--fg-strong)]">
            <BlurSwapLabel text={command} className="font-mono-code text-[12px] text-[var(--fg-strong)]" />
          </code>
        </div>

        <CopyMorphButton
          text={command}
          label="Copy"
          copiedLabel="Copied"
          size="sm"
          className="shrink-0 text-[var(--fg)]"
        />
      </div>

      {/* Runner hint & non-interactive --yes flag */}
      <div className="surface-hairline-row mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-3">
        <span className="text-[11.5px] text-[var(--fg-muted)]">
          <BlurSwapLabel text={active.hint} />
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={skipPrompts}
          onClick={() => setSkipPrompts((v) => !v)}
          className={cn(
            'font-mono-code cursor-pointer rounded-[6px] border-[0.5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
            skipPrompts
              ? 'border-[var(--hairline-strong)] bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]'
              : 'border-[var(--hairline)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
          )}
        >
          --yes
        </button>
      </div>
    </div>
  );
};
