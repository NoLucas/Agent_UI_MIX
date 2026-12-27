<script lang="ts">
  import { Gauge, Minimize2, RotateCcw } from 'lucide-svelte';
  import { laggedStagger, silkyFly } from '../foundation/motion';

  interface Segment {
    id: string;
    label: string;
    tokens: number;
    color: string;
    dot: string;
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const MAX_CTX = 200_000;

  let compacted = $state(false);
  let hoveredId = $state<string | null>(null);
  let shineKey = $state(0);

  const segments = $derived<Segment[]>([
    { id: 'sys', label: 'System', tokens: 6_400, color: 'bg-zinc-500/75', dot: 'bg-zinc-500' },
    { id: 'tools', label: 'Tools', tokens: 18_200, color: 'bg-violet-500/75', dot: 'bg-violet-500' },
    {
      id: 'hist',
      label: 'History',
      tokens: compacted ? 21_500 : 108_400,
      color: 'bg-sky-500/80',
      dot: 'bg-sky-500',
    },
    { id: 'out', label: 'Output', tokens: 14_800, color: 'bg-emerald-500/80', dot: 'bg-emerald-500' },
  ]);

  const totalTokens = $derived(segments.reduce((sum, seg) => sum + seg.tokens, 0));
  const usedPct = $derived(Math.round((totalTokens / MAX_CTX) * 100));
  const costUsd = $derived(compacted ? 0.64 : 1.84);
  const cacheHitPct = $derived(compacted ? 91 : 78);

  function toggleCompact(next: boolean) {
    compacted = next;
    shineKey += 1;
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Gauge class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
        Token &amp; Cost Meter
      </span>
    </div>

    <div class="flex items-center gap-1.5">
      {#if compacted}
        <button
          type="button"
          onclick={() => toggleCompact(false)}
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
        >
          <RotateCcw class="h-3 w-3" />
          Restore full
        </button>
      {:else}
        <button
          type="button"
          onclick={() => toggleCompact(true)}
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)]"
        >
          <Minimize2 class="h-3 w-3" />
          Compact context
        </button>
      {/if}
    </div>
  </div>

  <!-- Primary KPI Strip -->
  <div class="mb-3.5 flex items-baseline justify-between gap-3">
    <div>
      <div class="flex items-baseline gap-1.5">
        <span class="font-mono-num text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">
          {Math.round(totalTokens / 1000)}k
        </span>
        <span class="font-mono-num text-[12px] text-[var(--fg-subtle)]">
          / 200k tokens ({usedPct}%)
        </span>
      </div>
      <div class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
        {compacted
          ? 'Summarized 28 older turns · 86.9k tokens freed'
          : 'Approaching 75% soft compaction threshold'}
      </div>
    </div>

    <div class="text-right">
      <div class="font-mono-num text-[16px] font-medium text-[var(--fg)]">
        ${costUsd.toFixed(2)}
      </div>
      <div class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
        {cacheHitPct}% cached
      </div>
    </div>
  </div>

  <!-- Proportional Stacked Bar -->
  <div class="relative flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
    {#each segments as seg (seg.id)}
      {@const pct = (seg.tokens / MAX_CTX) * 100}
      {@const dimmed = hoveredId !== null && hoveredId !== seg.id}
      <div
        role="presentation"
        onmouseenter={() => (hoveredId = seg.id)}
        onmouseleave={() => (hoveredId = null)}
        style:width="{pct}%"
        style:opacity={dimmed ? 0.35 : 1}
        class="h-full cursor-pointer rounded-full transition-[width,opacity] duration-[420ms] ease-[var(--ease-chart)] first:rounded-l-full last:rounded-r-full {seg.color}"
      ></div>
    {/each}
    {#if shineKey > 0}
      {#key shineKey}
        <span aria-hidden="true" class="ui-bar-shine pointer-events-none absolute inset-0"></span>
      {/key}
    {/if}
  </div>

  <!-- Hairline-Separated Segment Breakdown -->
  <div class="mt-4 grid grid-cols-2 gap-1.5 border-t border-[var(--hairline)] pt-3 sm:grid-cols-4">
    {#each segments as seg, idx (seg.id)}
      {@const active = hoveredId === seg.id}
      {@const timing = laggedStagger(idx, segments.length)}
      <div
        role="presentation"
        in:silkyFly={{ y: 4, duration: timing.duration, delay: timing.delay }}
        onmouseenter={() => (hoveredId = seg.id)}
        onmouseleave={() => (hoveredId = null)}
        class="cursor-default rounded-[7px] px-2.5 py-2 transition-colors duration-150 {active ? 'bg-[var(--surface-hover)]' : 'bg-[var(--surface-subtle)]'}"
      >
        <div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
          <span class="h-2 w-2 rounded-full {seg.dot}"></span>
          <span>{seg.label}</span>
        </div>
        <div class="font-mono-num mt-1 text-[12.5px] font-medium text-[var(--fg)]">
          {(seg.tokens / 1000).toFixed(1)}k
        </div>
      </div>
    {/each}
  </div>
</div>
