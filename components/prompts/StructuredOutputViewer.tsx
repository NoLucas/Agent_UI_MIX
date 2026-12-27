import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Braces, ChevronRight, Code2, ListTree } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { CopyMorphButton, FoldPanel, Tooltip } from '../../foundations/components/ui/primitives';
import { AnimatedCheck } from '../../foundations/components/ToolIcons';

interface AuditIssue {
  id: string;
  severity: 'medium' | 'low';
  file: string;
  line: number;
  note: string;
}

interface AuditPayload {
  schema: string;
  verdict: 'approved_with_notes';
  confidence: number;
  summary: string;
  issues: AuditIssue[];
  strict_mode: boolean;
  latency_ms: number;
}

const PAYLOAD: AuditPayload = {
  schema: 'AuditSummaryV2',
  verdict: 'approved_with_notes',
  confidence: 0.94,
  summary: 'Idempotency keys are enforced across checkout routes; two non-blocking retry edge cases noted.',
  issues: [
    {
      id: 'ISS-14',
      severity: 'medium',
      file: 'src/billing/webhook.ts',
      line: 84,
      note: 'Add jitter to exponential retry backoff to prevent burst contention.',
    },
    {
      id: 'ISS-19',
      severity: 'low',
      file: 'src/billing/prorate.ts',
      line: 41,
      note: 'Round intermediate cents explicitly before currency formatting.',
    },
  ],
  strict_mode: true,
  latency_ms: 412,
};

const RAW_JSON = JSON.stringify(PAYLOAD, null, 2);

type ViewMode = 'formatted' | 'json';

function renderJsonLine(line: string): React.ReactNode {
  const keyMatch = line.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch;
    return (
      <>
        <span>{indent}</span>
        <span className="text-zinc-800 dark:text-zinc-200">{key}</span>
        <span className="text-[var(--fg-subtle)]">{colon}</span>
        {renderJsonValue(rest)}
      </>
    );
  }
  return <span className="text-[var(--fg-subtle)]">{line}</span>;
}

function renderJsonValue(val: string): React.ReactNode {
  const trimmed = val.trim();
  const hasComma = trimmed.endsWith(',');
  const core = hasComma ? trimmed.slice(0, -1) : trimmed;
  const trailing = hasComma ? ',' : '';

  if (core.startsWith('"') && core.endsWith('"')) {
    return (
      <>
        <span className="text-emerald-700 dark:text-emerald-400">{core}</span>
        <span className="text-[var(--fg-subtle)]">{trailing}</span>
      </>
    );
  }
  if (core === 'true' || core === 'false' || core === 'null') {
    return (
      <>
        <span className="text-amber-700 dark:text-amber-400">{core}</span>
        <span className="text-[var(--fg-subtle)]">{trailing}</span>
      </>
    );
  }
  if (/^-?\d+(\.\d+)?$/.test(core)) {
    return (
      <>
        <span className="text-sky-700 dark:text-sky-400">{core}</span>
        <span className="text-[var(--fg-subtle)]">{trailing}</span>
      </>
    );
  }
  return <span className="text-[var(--fg-subtle)]">{val}</span>;
}

export const StructuredOutputViewer: React.FC<{ className?: string }> = ({ className }) => {
  const [view, setView] = useState<ViewMode>('formatted');
  const [expandedIssue, setExpandedIssue] = useState<string | null>('ISS-14');

  const jsonLines = RAW_JSON.split('\n');

  return (
    <LayoutGroup id="structured-output-viewer">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Braces className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Structured Output
            </span>
            <Tooltip content="Validated against Zod schema AuditSummaryV2 (strict)">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                <AnimatedCheck className="h-2.5 w-2.5" />
                Schema valid
              </span>
            </Tooltip>
          </div>

          <CopyMorphButton
            text={RAW_JSON}
            label="Copy JSON"
            copiedLabel="Copied"
            size="sm"
            className="bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
          />
        </div>

        {/* Scoped Segmented View Switcher */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Output format"
            className="inline-flex items-center rounded-[9px] bg-[var(--surface-muted)] p-[3px] shadow-[var(--shadow-hairline)]"
          >
            {(
              [
                { id: 'formatted', label: 'Formatted', Icon: ListTree },
                { id: 'json', label: 'Raw JSON', Icon: Code2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = view === id;
              return (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setView(id)}
                  className={cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="structured-output-tab"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                    />
                  )}
                  <Icon className="relative z-10 h-3 w-3" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            {PAYLOAD.schema} · {PAYLOAD.latency_ms}ms
          </span>
        </div>

        {/* Body Stage (flat inset with hairline rows, zero nested cards) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          <AnimatePresence mode="wait" initial={false}>
            {view === 'formatted' ? (
              <motion.div
                key="formatted"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -3, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
                className="divide-y divide-[var(--hairline)] text-[12px]"
              >
                {/* Verdict & Confidence Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">verdict</span>
                    <span className="font-mono-code rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">
                      {PAYLOAD.verdict}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">confidence</span>
                    <div className="flex items-center gap-1.5">
                      <div className="h-[4px] w-14 overflow-hidden rounded-full bg-[var(--surface-muted)]">
                        <div
                          className="h-full rounded-full bg-emerald-500/80 dark:bg-emerald-400/80"
                          style={{ width: `${Math.round(PAYLOAD.confidence * 100)}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-[11.5px] font-medium text-[var(--fg)]">
                        {PAYLOAD.confidence.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Summary Row */}
                <div className="px-3.5 py-2.5">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">summary</span>
                    <span className="font-mono-code text-[10px] text-[var(--fg-subtle)]">string</span>
                  </div>
                  <p className="leading-[1.5] text-[var(--fg)]">{PAYLOAD.summary}</p>
                </div>

                {/* Issues Array — hairline-divided rows + FoldPanel */}
                <div>
                  <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1.5">
                    <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">issues</span>
                    <span className="font-mono-code text-[10px] text-[var(--fg-subtle)]">
                      Issue[{PAYLOAD.issues.length}]
                    </span>
                  </div>
                  <div>
                    {PAYLOAD.issues.map((issue, idx) => {
                      const isOpen = expandedIssue === issue.id;
                      return (
                        <div
                          key={issue.id}
                          className={cn(idx > 0 && 'surface-hairline-row')}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setExpandedIssue(isOpen ? null : issue.id)}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)]/60"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <ChevronRight
                                className={cn(
                                  'h-3 w-3 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                  isOpen && 'rotate-90'
                                )}
                              />
                              <span
                                className={cn(
                                  'rounded-[4px] px-1.5 py-[1px] text-[10px] font-medium uppercase tracking-[0.02em]',
                                  issue.severity === 'medium'
                                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                    : 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-400'
                                )}
                              >
                                {issue.severity}
                              </span>
                              <span className="font-mono-code truncate text-[11px] text-[var(--fg)]">
                                {issue.file}
                                <span className="text-[var(--fg-subtle)]">:{issue.line}</span>
                              </span>
                            </div>
                            <span className="font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]">
                              {issue.id}
                            </span>
                          </button>

                          <FoldPanel open={isOpen}>
                            <p className="bg-[var(--surface)]/55 px-3.5 py-2 pl-8 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]">
                              {issue.note}
                            </p>
                          </FoldPanel>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Flags */}
                <div className="flex items-center justify-between px-3.5 py-2 text-[11px]">
                  <span className="font-mono-code text-[var(--fg-subtle)]">
                    strict_mode:{' '}
                    <span className="text-amber-700 dark:text-amber-400">
                      {String(PAYLOAD.strict_mode)}
                    </span>
                  </span>
                  <span className="font-mono-num text-[var(--fg-subtle)]">7 fields · 184 tok</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="json"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -3, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
                className="max-h-[268px] overflow-auto px-3 py-2.5"
              >
                <pre className="font-mono-code text-[11px] leading-[1.6]">
                  {jsonLines.map((line, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="font-mono-num w-5 shrink-0 select-none text-right text-[10px] text-[var(--fg-subtle)] opacity-60">
                        {i + 1}
                      </span>
                      <span className="whitespace-pre">{renderJsonLine(line)}</span>
                    </div>
                  ))}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
