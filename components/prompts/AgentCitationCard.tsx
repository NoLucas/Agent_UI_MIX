import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { BookOpen, ExternalLink, Globe } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import { AnimatedCount, CopyMorphButton } from '../../foundations/components/ui/primitives';

interface CitationSource {
  id: 1 | 2 | 3;
  title: string;
  domain: string;
  section: string;
  excerptPrefix: string;
  excerptHighlight: string;
  excerptSuffix: string;
  relevance: number;
}

const SOURCES: CitationSource[] = [
  {
    id: 1,
    title: 'Stripe Billing — Proration & Mid-Cycle Plan Changes',
    domain: 'docs.stripe.com',
    section: '§ Subscriptions / Prorations',
    excerptPrefix: 'When a subscription moves to a lower seat count mid-period, ',
    excerptHighlight: 'unused time is credited as a prorated invoice line item',
    excerptSuffix: ' calculated to the exact second of the plan update.',
    relevance: 98,
  },
  {
    id: 2,
    title: 'Acme Enterprise MSA — Amendment 4.2 (Seat True-Downs)',
    domain: 'vault.acme.internal',
    section: '§4.2 Billing Adjustments',
    excerptPrefix: 'Annual Enterprise accounts may reduce committed seats once per term; ',
    excerptHighlight: 'credits above $500 require finance sign-off before issuance',
    excerptSuffix: ' to preserve revenue recognition schedules.',
    relevance: 95,
  },
  {
    id: 3,
    title: 'Checkout Idempotency & Webhook Reconciliation Guide',
    domain: 'engineering.acme.dev',
    section: 'Runbook #19',
    excerptPrefix: 'Attach a deterministic key derived from org and invoice ID so ',
    excerptHighlight: 'automatic retries never emit duplicate credit notes',
    excerptSuffix: ' during transient gateway timeouts.',
    relevance: 92,
  },
];

export const AgentCitationCard: React.FC<{ className?: string }> = ({ className }) => {
  const [pinnedId, setPinnedId] = useState<1 | 2 | 3>(1);
  const [hoveredId, setHoveredId] = useState<1 | 2 | 3 | null>(null);

  const activeId = hoveredId ?? pinnedId;
  const activeSource = SOURCES.find((s) => s.id === activeId) ?? SOURCES[0];

  const citationCopyText = useMemo(
    () =>
      `[${activeSource.id}] ${activeSource.title} (${activeSource.domain}, ${activeSource.section}): "${activeSource.excerptPrefix}${activeSource.excerptHighlight}${activeSource.excerptSuffix}"`,
    [activeSource]
  );

  const renderPill = (id: 1 | 2 | 3) => {
    const active = activeId === id;
    const pinned = pinnedId === id;
    return (
      <button
        type="button"
        onMouseEnter={() => setHoveredId(id)}
        onMouseLeave={() => setHoveredId(null)}
        onFocus={() => setHoveredId(id)}
        onBlur={() => setHoveredId(null)}
        onClick={() => setPinnedId(id)}
        aria-label={`Inspect citation ${id}`}
        aria-pressed={pinned}
        className={cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )}
      >
        [{id}]
      </button>
    );
  };

  const claimClass = (id: 1 | 2 | 3) =>
    cn(
      'rounded-[4px] px-0.5 transition-colors duration-150',
      activeId === id
        ? 'bg-sky-500/[0.11] text-[var(--fg)] dark:bg-sky-400/[0.15]'
        : 'text-[var(--fg)]'
    );

  return (
    <LayoutGroup id="agent-citation-card">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Grounded Answer
            </span>
          </div>

          <div className="flex items-center gap-1">
            {SOURCES.map((src) => {
              const active = activeId === src.id;
              return (
                <button
                  key={src.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(src.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setPinnedId(src.id)}
                  className={cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="citation-index-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 rounded-[6px] bg-[var(--surface-muted)]"
                    />
                  )}
                  <span className="relative z-10">[{src.id}]</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grounded AI Answer Paragraph */}
        <p className="text-[12.5px] leading-[1.68] text-[var(--fg-muted)]">
          <span className={claimClass(1)}>
            Downgrading seats mid-cycle generates an exact-second prorated credit line item on the
            customer&apos;s upcoming statement
          </span>
          {renderPill(1)}{' '}
          <span className={claimClass(2)}>
            Because this adjustment totals $1,180.00—above the $500 autonomous threshold—it requires
            human sign-off under Amendment 4.2 before posting
          </span>
          {renderPill(2)}{' '}
          <span className={claimClass(3)}>
            Once approved, passing a deterministic org-and-invoice idempotency key ensures retries
            cannot issue duplicate credit notes
          </span>
          {renderPill(3)}
        </p>

        {/* Flat Inset Source Excerpt Panel (Zero Layout Jump) */}
        <div className="relative mt-3.5 min-h-[126px] rounded-[10px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]">
          {/* Persistent relevance badge & CopyMorphButton */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <span className="font-mono-num inline-flex items-center rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
              <AnimatedCount value={activeSource.relevance} suffix="% match" />
            </span>
            <CopyMorphButton
              text={citationCopyText}
              label="Cite"
              copiedLabel="Copied"
              size="xs"
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSource.id}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, y: -3, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
              className="flex flex-col justify-between"
            >
              <div className="min-w-0 pr-36">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-num inline-flex h-[17px] shrink-0 items-center rounded-[5px] bg-sky-500/12 px-1.5 text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">
                    [{activeSource.id}]
                  </span>
                  <span className="truncate text-[12px] font-medium text-[var(--fg)]">
                    {activeSource.title}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                  <Globe className="h-2.5 w-2.5 shrink-0" />
                  <span className="font-mono-code truncate">{activeSource.domain}</span>
                  <span>·</span>
                  <span className="truncate">{activeSource.section}</span>
                  <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
                </div>
              </div>

              <blockquote className="mt-2.5 border-l-2 border-sky-500/35 pl-2.5 text-[11.5px] leading-[1.55] text-[var(--fg-muted)]">
                “{activeSource.excerptPrefix}
                <mark className="rounded-[3px] bg-sky-500/12 px-0.5 text-[var(--fg)] dark:bg-sky-400/18">
                  {activeSource.excerptHighlight}
                </mark>
                {activeSource.excerptSuffix}”
              </blockquote>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
