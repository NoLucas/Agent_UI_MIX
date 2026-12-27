import React, { useId, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Terminal } from 'lucide-react';
import {
  cn,
  SPRING_CRISP,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import { BlurSwapLabel, CopyMorphButton } from '../../foundations/components/ui/primitives';

type RunnerId = 'npm' | 'pnpm' | 'bun' | 'curl';

interface CodeToken {
  text: string;
  tone?: 'plain' | 'cmd' | 'flag' | 'string' | 'comment';
}

interface RunnerSnippet {
  id: RunnerId;
  label: string;
  shell: string;
  lines: CodeToken[][];
}

const SNIPPETS: RunnerSnippet[] = [
  {
    id: 'npm',
    label: 'npm',
    shell: 'bash',
    lines: [
      [{ text: '# Install runtime SDK and local CLI runner', tone: 'comment' }],
      [
        { text: 'npm', tone: 'cmd' },
        { text: ' install ' },
        { text: '@agentkit/runtime', tone: 'string' },
        { text: ' ' },
        { text: '--save-exact', tone: 'flag' },
      ],
      [
        { text: 'npx', tone: 'cmd' },
        { text: ' agentkit init ' },
        { text: '--preset', tone: 'flag' },
        { text: ' ' },
        { text: '"orchestrator"', tone: 'string' },
      ],
    ],
  },
  {
    id: 'pnpm',
    label: 'pnpm',
    shell: 'bash',
    lines: [
      [{ text: '# Add workspace package with strict lockfile', tone: 'comment' }],
      [
        { text: 'pnpm', tone: 'cmd' },
        { text: ' add ' },
        { text: '@agentkit/runtime', tone: 'string' },
        { text: ' ' },
        { text: '-E', tone: 'flag' },
      ],
      [
        { text: 'pnpm', tone: 'cmd' },
        { text: ' dlx agentkit init ' },
        { text: '--preset', tone: 'flag' },
        { text: ' ' },
        { text: '"orchestrator"', tone: 'string' },
      ],
    ],
  },
  {
    id: 'bun',
    label: 'bun',
    shell: 'bash',
    lines: [
      [{ text: '# Fast install and zero-config agent bootstrap', tone: 'comment' }],
      [
        { text: 'bun', tone: 'cmd' },
        { text: ' add ' },
        { text: '@agentkit/runtime', tone: 'string' },
        { text: ' ' },
        { text: '--exact', tone: 'flag' },
      ],
      [
        { text: 'bunx', tone: 'cmd' },
        { text: ' agentkit init ' },
        { text: '--preset', tone: 'flag' },
        { text: ' ' },
        { text: '"orchestrator"', tone: 'string' },
      ],
    ],
  },
  {
    id: 'curl',
    label: 'curl',
    shell: 'sh',
    lines: [
      [{ text: '# Trigger a remote agent run over HTTPS', tone: 'comment' }],
      [
        { text: 'curl', tone: 'cmd' },
        { text: ' ' },
        { text: '-sSL', tone: 'flag' },
        { text: ' ' },
        { text: 'https://api.agentkit.dev/v1/runs', tone: 'string' },
        { text: ' \\' },
      ],
      [
        { text: '  ' },
        { text: '-H', tone: 'flag' },
        { text: ' ' },
        { text: '"Authorization: Bearer $AGENTKIT_KEY"', tone: 'string' },
        { text: ' \\' },
      ],
      [
        { text: '  ' },
        { text: '-d', tone: 'flag' },
        { text: ' ' },
        { text: '\'{"preset":"orchestrator","stream":true}\'', tone: 'string' },
      ],
    ],
  },
];

const TOKEN_TONE_CLASS: Record<NonNullable<CodeToken['tone']>, string> = {
  plain: 'text-[var(--fg)]',
  cmd: 'font-medium text-[var(--fg)]',
  flag: 'text-sky-700 dark:text-sky-300',
  string: 'text-emerald-700 dark:text-emerald-300',
  comment: 'text-[var(--fg-subtle)]',
};

function serializeSnippet(snippet: RunnerSnippet): string {
  return snippet.lines
    .map((tokens) => tokens.map((t) => t.text).join(''))
    .join('\n');
}

export const CopyableCodeBlock: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const [activeRunner, setActiveRunner] = useState<RunnerId>('pnpm');

  const current = SNIPPETS.find((s) => s.id === activeRunner) ?? SNIPPETS[0];
  const rawText = serializeSnippet(current);

  return (
    <LayoutGroup id={`copyable-code-block-${uid}`}>
      <div className={cn('surface-frame flex flex-col p-4', className)}>
        {/* Top bar: runner switcher + affectUI CopyMorphButton (scale 0.6 + blur 2px crossfade) */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
            <div
              role="tablist"
              aria-label="CLI package runner"
              className="inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"
            >
              {SNIPPETS.map((snippet) => {
                const isActive = snippet.id === activeRunner;
                return (
                  <button
                    key={snippet.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveRunner(snippet.id)}
                    className={cn(
                      'font-mono-code relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      isActive
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`copyable-code-block-tab-pill-${uid}`}
                        transition={SPRING_CRISP}
                        className="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                      />
                    )}
                    <span className="relative z-10">{snippet.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <CopyMorphButton
            key={activeRunner}
            text={rawText}
            label="Copy"
            copiedLabel="Copied"
            size="sm"
            className="min-w-[76px] justify-center rounded-[7px] bg-[var(--surface-subtle)] px-2.5 ring-[0.5px] ring-[var(--hairline-strong)]"
          />
        </div>

        {/* Flat inset code surface with line-number gutter */}
        <div className="surface-inset overflow-hidden">
          <div className="overflow-x-auto py-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
                exit={{ opacity: 0, y: -3, transition: TRANSITION_EXIT }}
                className="font-mono-code min-w-max text-[12px] leading-[1.68]"
              >
                {current.lines.map((tokens, idx) => (
                  <div
                    key={idx}
                    className="group flex items-baseline px-3 transition-colors duration-100 hover:bg-[var(--surface-hover)]/70"
                  >
                    <span
                      aria-hidden="true"
                      className="font-mono-num mr-3.5 inline-block w-4 shrink-0 border-r border-[var(--hairline)] pr-3 text-right text-[11px] text-[var(--fg-subtle)]/75 select-none"
                    >
                      {idx + 1}
                    </span>
                    <code className="whitespace-pre">
                      {tokens.map((tok, tokenIdx) => (
                        <span
                          key={tokenIdx}
                          className={TOKEN_TONE_CLASS[tok.tone ?? 'plain']}
                        >
                          {tok.text}
                        </span>
                      ))}
                    </code>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quiet studio metadata footer */}
          <div className="flex items-center justify-between border-t border-[var(--hairline)] px-3.5 py-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span className="font-mono-code">
              <BlurSwapLabel text={`${current.shell} · quickstart`} />
            </span>
            <span className="font-mono-num">
              {current.lines.length} lines · {rawText.length} B
            </span>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
