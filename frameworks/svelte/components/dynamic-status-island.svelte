<script lang="ts">
  import { Bell, Check, ChevronDown, Orbit } from 'lucide-svelte';
  import { prefersReducedMotion, silkyFly } from '../foundation/motion';

  type IslandMode = 'idle' | 'running' | 'approval' | 'done';

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const MODES: { id: IslandMode; label: string }[] = [
    { id: 'idle', label: 'Idle' },
    { id: 'running', label: 'Running' },
    { id: 'approval', label: 'Approval' },
    { id: 'done', label: 'Complete' },
  ];

  const MODE_LABELS: Record<IslandMode, string> = {
    idle: 'All agents idle',
    running: '3 agents running',
    approval: 'Writer needs approval',
    done: 'Pricing launch ready',
  };

  const ISLAND_SEQUENCE: { mode: IslandMode; expanded: boolean; holdMs: number }[] = [
    { mode: 'running', expanded: false, holdMs: 2400 },
    { mode: 'running', expanded: true, holdMs: 2800 },
    { mode: 'approval', expanded: true, holdMs: 3000 },
    { mode: 'done', expanded: true, holdMs: 2600 },
    { mode: 'done', expanded: false, holdMs: 3200 },
    { mode: 'idle', expanded: false, holdMs: 2200 },
  ];

  let autoPlay = $state(!prefersReducedMotion());
  let seqIdx = $state(0);
  let mode = $state<IslandMode>('running');
  let expanded = $state(false);

  const canExpand = $derived(mode !== 'idle');
  const showTray = $derived(expanded && canExpand);

  $effect(() => {
    if (!autoPlay) return;
    const currentBeat = ISLAND_SEQUENCE[seqIdx];
    const timer = window.setTimeout(() => {
      const nextIdx = (seqIdx + 1) % ISLAND_SEQUENCE.length;
      const nextBeat = ISLAND_SEQUENCE[nextIdx];
      seqIdx = nextIdx;
      mode = nextBeat.mode;
      expanded = nextBeat.expanded;
    }, currentBeat.holdMs);

    return () => window.clearTimeout(timer);
  });

  function selectMode(nextMode: IslandMode) {
    autoPlay = false;
    mode = nextMode;
    if (nextMode === 'idle') expanded = false;
  }

  function toggleExpand() {
    if (!canExpand) return;
    autoPlay = false;
    expanded = !expanded;
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Orbit class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
        Dynamic Status Island
      </span>
    </div>

    <div class="surface-inset inline-flex items-center gap-0.5 rounded-[8px] p-[3px] text-[11px]">
      {#each MODES as item}
        <button
          type="button"
          onclick={() => selectMode(item.id)}
          class="cursor-pointer rounded-[5px] px-2 py-0.5 font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 {mode === item.id ? 'bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'}"
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <!-- Flat Concentric Stage with Centered Morphing Island -->
  <div class="surface-inset flex min-h-[172px] flex-col items-center justify-center rounded-[8px] p-5">
    <div
      style="min-width: {showTray ? '304px' : '176px'}; border-radius: {showTray ? '14px' : '20px'}; --shimmer-text-base: rgba(255, 255, 255, 0.54); --shimmer-text-peak: rgba(255, 255, 255, 0.96); --fg-muted: rgba(255, 255, 255, 0.62);"
      class="overflow-hidden bg-zinc-950 text-zinc-100 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.34)] transition-[min-width,border-radius] duration-[460ms] ease-[var(--ease-silky)] dark:bg-zinc-900 dark:ring-1 dark:ring-white/10"
    >
      <!-- Compact Top Pill Row -->
      <button
        type="button"
        onclick={toggleExpand}
        aria-expanded={showTray}
        class="flex w-full items-center justify-between gap-2.5 px-3.5 py-2 text-[12px] font-medium whitespace-nowrap outline-none {canExpand ? 'cursor-pointer' : 'cursor-default'}"
      >
        <span class="inline-flex items-center gap-2">
          <span class="inline-flex h-4 w-4 shrink-0 items-center justify-center">
            {#if mode === 'idle'}
              <span class="h-2 w-2 rounded-full bg-zinc-500"></span>
            {:else if mode === 'running'}
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="ui-ray-spinner text-sky-400">
                {#each [0, 1, 2, 3, 4, 5, 6, 7] as i}
                  <line x1="8" y1="2.2" x2="8" y2="5.1" transform="rotate({i * 45} 8 8)" style="animation-delay: {(i - 8) * 100}ms" />
                {/each}
              </svg>
            {:else if mode === 'approval'}
              <Bell class="h-3.5 w-3.5 text-amber-400" />
            {:else}
              <span data-checked="true" class="ui-check-circle inline-grid h-[15px] w-[15px] place-items-center rounded-full bg-emerald-500">
                <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                </svg>
              </span>
            {/if}
          </span>

          {#key mode}
            <span
              in:silkyFly={{ y: 5, blur: 2, duration: 240 }}
              class="text-[12px] font-medium {mode === 'running' ? 'ui-shimmer-text' : mode === 'approval' ? 'text-amber-200' : mode === 'idle' ? 'text-zinc-400' : 'text-zinc-50'}"
            >
              {MODE_LABELS[mode]}
            </span>
          {/key}
        </span>

        <span class="inline-flex items-center gap-2">
          {#if mode === 'running'}
            <span in:silkyFly={{ y: 0, duration: 220 }} class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-300">
              $1.51
            </span>
          {/if}
          {#if canExpand}
            <ChevronDown
              class="h-3.5 w-3.5 text-zinc-400 transition-transform duration-300 ease-[var(--ease-silky)]"
              style="transform: rotate({showTray ? 180 : 0}deg)"
            />
          {/if}
        </span>
      </button>

      <!-- Shadow-Safe Calm Fold Tray -->
      <div class="ui-fold ui-fold-calm" data-open={showTray ? 'true' : 'false'}>
        <div class="ui-fold-inner" aria-hidden={!showTray}>
          <div class="w-0 min-w-full border-t border-white/10 p-3.5 text-[11.5px] text-zinc-300">
            {#if mode === 'running'}
              <div in:silkyFly={{ y: 4, duration: 240 }} class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-zinc-100">Researcher</span>
                  <span class="rounded-[5px] bg-emerald-500/15 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-400">Done</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-zinc-100">Coder</span>
                  <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 38s</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-zinc-100">Tester</span>
                  <span class="ui-shimmer-text font-mono-num text-[11px]">Running · 12s</span>
                </div>
              </div>
            {:else if mode === 'approval'}
              <div in:silkyFly={{ y: 4, duration: 240 }}>
                <p class="leading-relaxed text-zinc-200">
                  Highlight 20% annual savings in the Pro tier hero headline?
                </p>
                <div class="mt-2.5 flex justify-end gap-1.5">
                  <button
                    type="button"
                    onclick={() => { autoPlay = false; expanded = false; }}
                    class="inline-flex h-6 cursor-pointer items-center rounded-[6px] px-2 text-[11px] font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    Later
                  </button>
                  <button
                    type="button"
                    onclick={() => { autoPlay = false; mode = 'done'; expanded = false; }}
                    class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white px-2 text-[11px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
                  >
                    <Check class="h-3 w-3" />
                    Approve
                  </button>
                </div>
              </div>
            {:else if mode === 'done'}
              <div in:silkyFly={{ y: 4, duration: 240 }} class="flex items-center justify-between gap-2 text-zinc-300">
                <span>8 agents settled · 42/42 specs passed</span>
                <span class="font-mono-num rounded-[5px] bg-white/8 px-1.5 py-[1px] text-[10.5px] text-zinc-400">$2.15</span>
              </div>
            {/if}
          </div>
        </div>
      </div>
    </div>

    <p class="mt-3 text-[11px] text-[var(--fg-subtle)]">
      {mode === 'idle'
        ? 'Standing by — select a live state above'
        : 'Click the pill to expand or switch states above'}
    </p>
  </div>
</div>
