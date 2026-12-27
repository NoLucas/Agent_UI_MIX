import { For, Show, createMemo, createSignal, type Component } from 'solid-js';
import { createOlaSignal } from '../foundation/motion';

interface Segment {
  id: string;
  label: string;
  tokens: number;
  barColor: string;
  dotColor: string;
}

const MAX_CTX = 200_000;

export const TokenCostMeter: Component<{ class?: string }> = (props) => {
  const [compacted, setCompacted] = createSignal(false);
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);
  const [shineTick, setShineTick] = createSignal(0);

  const segments = createMemo<Segment[]>(() => [
    { id: 'sys', label: 'System', tokens: 6_400, barColor: 'bg-zinc-500/75', dotColor: 'bg-zinc-500' },
    { id: 'tools', label: 'Tools', tokens: 18_200, barColor: 'bg-violet-500/75', dotColor: 'bg-violet-500' },
    { id: 'hist', label: 'History', tokens: compacted() ? 21_500 : 108_400, barColor: 'bg-[#0190fe]/80', dotColor: 'bg-[#0190fe]' },
    { id: 'out', label: 'Output', tokens: 14_800, barColor: 'bg-[#1e9e68]/80', dotColor: 'bg-[#1e9e68]' },
  ]);

  const totalTokens = createMemo(() => segments().reduce((sum, s) => sum + s.tokens, 0));
  const usedPct = createMemo(() => Math.round((totalTokens() / MAX_CTX) * 100));
  const costUsd = createMemo(() => (compacted() ? 0.64 : 1.84));
  const cacheHitPct = createMemo(() => (compacted() ? 91 : 78));

  const smoothK = createOlaSignal(() => totalTokens() / 1000, 340, 0.05);
  const smoothCost = createOlaSignal(() => costUsd(), 340, 0.005);
  const smoothCache = createOlaSignal(() => cacheHitPct(), 320, 0.2);

  const toggleCompact = (next: boolean) => {
    setCompacted(next);
    setShineTick((k) => k + 1);
  };

  return (
    <div class={`surface-frame flex flex-col p-5 ${props.class ?? ''}`}>
      {/* Header */}
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="text-[var(--fg-subtle)]" aria-hidden="true">
            <path d="m12 14 4-4" />
            <path d="M3.34 19a10 10 0 1 1 17.32 0" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
            Token &amp; Cost Meter
          </span>
        </div>

        <Show
          when={compacted()}
          fallback={
            <button
              type="button"
              onClick={() => toggleCompact(true)}
              class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-[background-color,transform] hover:bg-[var(--surface-hover)] active:scale-[0.975]"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="14" y1="10" x2="21" y2="3" /><line x1="3" y1="21" x2="10" y2="14" />
              </svg>
              Compact context
            </button>
          }
        >
          <button
            type="button"
            onClick={() => toggleCompact(false)}
            class="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
            </svg>
            Restore full
          </button>
        </Show>
      </div>

      {/* Primary KPI Strip */}
      <div class="mb-3.5 flex items-baseline justify-between gap-3">
        <div>
          <div class="flex items-baseline gap-1.5">
            <span class="font-mono-num text-[22px] font-medium tracking-[-0.03em] text-[var(--fg-strong)]">
              {Math.round(smoothK())}k
            </span>
            <span class="font-mono-num text-[12px] text-[var(--fg-subtle)]">
              / 200k tokens ({usedPct()}%)
            </span>
          </div>
          <div class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
            {compacted()
              ? 'Summarized 28 older turns · 86.9k tokens freed'
              : 'Approaching 75% soft compaction threshold'}
          </div>
        </div>

        <div class="text-right">
          <div class="font-mono-num text-[16px] font-medium text-[var(--fg-strong)]">
            ${smoothCost().toFixed(2)}
          </div>
          <div class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
            {Math.round(smoothCache())}% cached
          </div>
        </div>
      </div>

      {/* Proportional Stacked Bar */}
      <div class="relative flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
        <For each={segments()}>
          {(seg) => {
            const pct = () => (seg.tokens / MAX_CTX) * 100;
            const dimmed = () => hoveredId() !== null && hoveredId() !== seg.id;
            return (
              <div
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  width: `${pct()}%`,
                  opacity: dimmed() ? 0.35 : 1,
                  transition: 'width 420ms var(--ease-chart), opacity 180ms ease',
                }}
                class={`h-full cursor-pointer rounded-full ${seg.barColor}`}
              />
            );
          }}
        </For>
        <Show when={shineTick()} keyed>
          {() => <span aria-hidden="true" class="ui-bar-shine pointer-events-none absolute inset-0" />}
        </Show>
      </div>

      {/* Hairline-Separated Segment Breakdown */}
      <div class="surface-hairline-row mt-4 grid grid-cols-2 gap-1.5 pt-3 sm:grid-cols-4">
        <For each={segments()}>
          {(seg) => {
            const active = () => hoveredId() === seg.id;
            return (
              <div
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                class="cursor-default rounded-[7px] px-2.5 py-2 transition-colors duration-150"
                classList={{
                  'bg-[var(--surface-hover)]': active(),
                  'bg-[var(--surface-subtle)]': !active(),
                }}
              >
                <div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                  <span class={`h-2 w-2 rounded-full ${seg.dotColor}`} />
                  <span>{seg.label}</span>
                </div>
                <div class="font-mono-num mt-1 text-[12.5px] font-medium text-[var(--fg)]">
                  {(seg.tokens / 1000).toFixed(1)}k
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
};
