<script lang="ts">
  import { Database, RotateCcw, Trash2 } from 'lucide-svelte';
  import {
    prefersReducedMotion,
    silkyFly,
    stepCriticallyDampedSpring,
    type SpringDamperState,
  } from '../foundation/motion';

  interface CacheBucket {
    id: string;
    label: string;
    sizeMb: number;
    entries: number;
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

  const HOLD_DURATION_MS = 1000;
  const CACHE_BUCKETS: CacheBucket[] = [
    { id: 'kv', label: 'KV Embeddings', sizeMb: 248, entries: 860 },
    { id: 'tools', label: 'Tool Outputs', sizeMb: 112, entries: 410 },
    { id: 'prompts', label: 'Prompt Prefix', sizeMb: 58, entries: 150 },
  ];
  const TOTAL_MB = CACHE_BUCKETS.reduce((acc, b) => acc + b.sizeMb, 0);
  const TOTAL_ENTRIES = CACHE_BUCKETS.reduce((acc, b) => acc + b.entries, 0);

  let holding = $state(false);
  let progress = $state(0);
  let visualProgress = $state(0);
  let purged = $state(false);
  let releasedEarly = $state(false);

  // Plain non-reactive refs for RAF & timers
  let holdRaf: number | null = null;
  let springRaf: number | null = null;
  let startTime = 0;
  let lastSpringTs = 0;
  let hintTimer: number | null = null;
  let springState: SpringDamperState = { x: 0, v: 0 };

  const fillScale = $derived(purged ? 1 : Math.max(0, Math.min(1, visualProgress)));
  const remainingSeconds = $derived(Math.max(0, ((1 - progress) * HOLD_DURATION_MS) / 1000));
  const progressPct = $derived(Math.round(progress * 100));

  // Frame-rate-independent critically damped fill tracking & release recoil (0 idle CPU)
  function ensureSpringLoop() {
    if (prefersReducedMotion()) {
      const goal = holding ? progress : 0;
      springState = { x: goal, v: 0 };
      visualProgress = goal;
      return;
    }
    if (springRaf !== null) return;
    lastSpringTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (ts - lastSpringTs) / 1000));
      lastSpringTs = ts;
      const goal = holding ? progress : 0;
      const halfLife = holding ? 0.014 : 0.055;

      springState = stepCriticallyDampedSpring(springState, goal, halfLife, dt);
      visualProgress = springState.x;

      if (!holding && Math.abs(springState.x - goal) < 0.001 && Math.abs(springState.v) < 0.01) {
        springState = { x: goal, v: 0 };
        visualProgress = goal;
        springRaf = null;
        return;
      }
      springRaf = window.requestAnimationFrame(tick);
    };

    springRaf = window.requestAnimationFrame(tick);
  }

  $effect(() => {
    return () => {
      stopHoldRaf();
      stopSpringRaf();
      clearHintTimer();
    };
  });

  function stopHoldRaf() {
    if (holdRaf !== null) {
      window.cancelAnimationFrame(holdRaf);
      holdRaf = null;
    }
  }

  function stopSpringRaf() {
    if (springRaf !== null) {
      window.cancelAnimationFrame(springRaf);
      springRaf = null;
    }
  }

  function clearHintTimer() {
    if (hintTimer !== null) {
      window.clearTimeout(hintTimer);
      hintTimer = null;
    }
  }

  function completeHold() {
    stopHoldRaf();
    stopSpringRaf();
    clearHintTimer();
    holding = false;
    progress = 1;
    visualProgress = 1;
    releasedEarly = false;
    purged = true;
  }

  function beginHold() {
    if (purged || holding) return;
    clearHintTimer();
    releasedEarly = false;
    holding = true;
    startTime = performance.now();
    ensureSpringLoop();

    const tick = (now: number) => {
      const next = Math.min(1, (now - startTime) / HOLD_DURATION_MS);
      progress = next;
      if (prefersReducedMotion()) visualProgress = next;
      if (next >= 1) {
        completeHold();
        return;
      }
      holdRaf = window.requestAnimationFrame(tick);
    };

    holdRaf = window.requestAnimationFrame(tick);
  }

  function cancelHold() {
    if (!holding) return;
    stopHoldRaf();
    const elapsed = performance.now() - startTime;
    holding = false;
    progress = 0;
    ensureSpringLoop();

    if (elapsed > 30 && elapsed < HOLD_DURATION_MS) {
      releasedEarly = true;
      clearHintTimer();
      hintTimer = window.setTimeout(() => (releasedEarly = false), 2000);
    }
  }

  function handlePointerDown(e: PointerEvent) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    beginHold();
  }

  function handlePointerUp(e: PointerEvent) {
    const el = e.currentTarget as HTMLButtonElement;
    try {
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    cancelHold();
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      beginHold();
    }
  }

  function handleKeyUp(e: KeyboardEvent) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      cancelHold();
    }
  }

  function handleReset() {
    stopHoldRaf();
    stopSpringRaf();
    clearHintTimer();
    purged = false;
    holding = false;
    progress = 0;
    visualProgress = 0;
    springState = { x: 0, v: 0 };
    releasedEarly = false;
  }
</script>

<div class="surface-frame flex flex-col p-5 {className}">
  <!-- Header -->
  <div class="mb-3.5 flex items-center justify-between gap-2">
    <div class="flex items-center gap-2">
      <Database class="h-3.5 w-3.5 text-[var(--fg-muted)]" />
      <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
        Agent Runtime Cache
      </span>
    </div>

    <span
      class="font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium transition-colors duration-200 {purged ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400' : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'}"
    >
      {purged ? 0 : TOTAL_MB} MB
    </span>
  </div>

  <!-- Unified Flat Cache Footprint Strip -->
  <div class="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px]">
    {#each CACHE_BUCKETS as bucket (bucket.id)}
      <div class="px-3 py-2">
        <div class="truncate text-[10.5px] text-[var(--fg-subtle)]">{bucket.label}</div>
        <div class="font-mono-num mt-0.5 text-[12px] font-medium text-[var(--fg-strong)]">
          {purged ? 0 : bucket.sizeMb} MB
        </div>
      </div>
    {/each}
  </div>

  <!-- Hold-to-Confirm Button vs Completed State -->
  {#if !purged}
    <div in:silkyFly={{ y: 4, duration: 220 }} class="space-y-2.5">
      <button
        type="button"
        onpointerdown={handlePointerDown}
        onpointerup={handlePointerUp}
        onpointercancel={cancelHold}
        onkeydown={handleKeyDown}
        onkeyup={handleKeyUp}
        onblur={cancelHold}
        aria-label="Hold 1 second to purge agent cache"
        class="group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[10px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-rose-500/35 {holding ? 'scale-[0.975] bg-rose-500/[0.06] shadow-[0_0_0_1px_rgba(225,29,72,0.34)] dark:bg-rose-500/[0.1] dark:shadow-[0_0_0_1px_rgba(251,113,133,0.34)]' : 'bg-[var(--surface-subtle)] shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:bg-rose-500/[0.035] hover:shadow-[0_0_0_1px_rgba(225,29,72,0.26)] dark:hover:bg-rose-500/[0.07]'}"
      >
        <!-- GPU Composite Critically Damped Fill -->
        <div
          aria-hidden="true"
          style:transform="scaleX({fillScale})"
          class="pointer-events-none absolute inset-0 origin-left bg-rose-500/[0.16] will-change-transform dark:bg-rose-500/[0.26]"
        ></div>

        <!-- Leading Rose Hairline Edge -->
        <div
          aria-hidden="true"
          style:transform="translateX({(fillScale - 1) * 100}%)"
          style:opacity={fillScale > 0.01 ? 1 : 0}
          class="pointer-events-none absolute inset-0 border-r-[1.5px] border-rose-500/75 transition-opacity duration-100 will-change-transform dark:border-rose-400/85"
        ></div>

        <span class="relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300">
          <Trash2 class="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-105" />
          <span class={holding ? 'ui-shimmer-text' : ''}>
            {holding ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache'}
          </span>
        </span>

        <span class="font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90">
          {#if holding}
            <span>{progressPct}%</span>
            <span class="text-rose-500/60">·</span>
            <span>{remainingSeconds.toFixed(1)}s</span>
          {:else}
            <kbd class="font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] font-medium text-[var(--fg-subtle)] shadow-[0_0_0_0.5px_var(--hairline)]">
              Space
            </kbd>
          {/if}
        </span>
      </button>

      <div class="flex min-h-[16px] items-center justify-between text-[11px]">
        {#if releasedEarly}
          <span in:silkyFly={{ y: 2, duration: 150 }} class="font-medium text-amber-700 dark:text-amber-300">
            Released early — hold continuously for 1.0s to confirm
          </span>
        {:else}
          <span class="font-mono-num text-[var(--fg-subtle)]">
            Clears {TOTAL_ENTRIES.toLocaleString('en-US')} cached items · Release anytime to cancel
          </span>
        {/if}
      </div>
    </div>
  {:else}
    <div
      in:silkyFly={{ y: 4, duration: 220 }}
      class="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-emerald-500/[0.07] py-1.5 pr-1.5 pl-3.5 ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
    >
      <div class="flex min-w-0 items-center gap-2.5 py-1">
        <span data-checked="true" class="ui-check-circle inline-grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
          </svg>
        </span>
        <div class="min-w-0">
          <div class="text-[12.5px] font-medium text-emerald-800 dark:text-emerald-200">
            Agent cache purged
          </div>
          <div class="font-mono-num text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
            {TOTAL_MB} MB reclaimed · {TOTAL_ENTRIES.toLocaleString('en-US')} entries evicted
          </div>
        </div>
      </div>

      <button
        type="button"
        onclick={handleReset}
        class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)]"
      >
        <RotateCcw class="h-3 w-3" />
        Reset
      </button>
    </div>
  {/if}
</div>
