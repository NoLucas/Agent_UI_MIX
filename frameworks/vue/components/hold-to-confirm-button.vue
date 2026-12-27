<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { Database, RotateCcw, Trash2 } from 'lucide-vue-next';
import { useCriticallyDampedRef, useOlaRef } from '../foundation/motion';

const HOLD_DURATION_MS = 1000;

const CACHE_BUCKETS = [
  { id: 'kv', label: 'KV Embeddings', sizeMb: 248, entries: 860 },
  { id: 'tools', label: 'Tool Outputs', sizeMb: 112, entries: 410 },
  { id: 'prompts', label: 'Prompt Prefix', sizeMb: 58, entries: 150 },
];

const TOTAL_MB = CACHE_BUCKETS.reduce((acc, b) => acc + b.sizeMb, 0);
const TOTAL_ENTRIES = CACHE_BUCKETS.reduce((acc, b) => acc + b.entries, 0);

const holding = ref(false);
const progress = ref(0);
const purged = ref(false);
const releasedEarly = ref(false);

let rafId: number | null = null;
let startTime = 0;
let hintTimer: number | null = null;

// Frame-rate-independent critically damped fill tracking & release recoil
const visualProgress = useCriticallyDampedRef(
  () => (holding.value ? progress.value : 0),
  () => (holding.value ? 0.014 : 0.055),
  0.001
);

const smoothTotalMb = useOlaRef(() => (purged.value ? 0 : TOTAL_MB), 300, 0.5);
const fillScale = computed(() =>
  purged.value ? 1 : Math.max(0, Math.min(1, visualProgress.value))
);
const remainingSeconds = computed(() =>
  Math.max(0, ((1 - progress.value) * HOLD_DURATION_MS) / 1000)
);
const progressPct = computed(() => Math.round(progress.value * 100));

const stopRaf = () => {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
};

const clearHintTimer = () => {
  if (hintTimer !== null) {
    window.clearTimeout(hintTimer);
    hintTimer = null;
  }
};

onUnmounted(() => {
  stopRaf();
  clearHintTimer();
});

const completeHold = () => {
  stopRaf();
  clearHintTimer();
  holding.value = false;
  progress.value = 1;
  releasedEarly.value = false;
  purged.value = true;
};

const beginHold = () => {
  if (purged.value || holding.value) return;
  clearHintTimer();
  releasedEarly.value = false;
  holding.value = true;
  startTime = performance.now();

  const tick = (now: number) => {
    const next = Math.min(1, (now - startTime) / HOLD_DURATION_MS);
    progress.value = next;
    if (next >= 1) {
      completeHold();
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);
};

const cancelHold = () => {
  if (!holding.value) return;
  stopRaf();
  const elapsed = performance.now() - startTime;
  holding.value = false;
  progress.value = 0;

  if (elapsed > 30 && elapsed < HOLD_DURATION_MS) {
    releasedEarly.value = true;
    clearHintTimer();
    hintTimer = window.setTimeout(() => {
      releasedEarly.value = false;
    }, 2000);
  }
};

const onPointerDown = (e: PointerEvent) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  try {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  } catch {
    // Ignore synthetic events without an active pointer id
  }
  beginHold();
};

const onPointerUp = (e: PointerEvent) => {
  try {
    const el = e.currentTarget as HTMLElement;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  } catch {
    // Ignore synthetic events
  }
  cancelHold();
};

const onKeyDown = (e: KeyboardEvent) => {
  if (e.repeat) return;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    beginHold();
  }
};

const onKeyUp = (e: KeyboardEvent) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    cancelHold();
  }
};

const handleReset = () => {
  stopRaf();
  clearHintTimer();
  purged.value = false;
  holding.value = false;
  progress.value = 0;
  releasedEarly.value = false;
};
</script>

<template>
  <div class="surface-frame flex flex-col p-5">
    <!-- Header -->
    <div class="mb-3.5 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Database class="h-3.5 w-3.5 text-[var(--fg-muted)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">
          Agent Runtime Cache
        </span>
      </div>

      <span
        class="font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium transition-colors duration-200"
        :class="
          purged
            ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
            : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
        "
      >
        {{ Math.round(smoothTotalMb) }} MB
      </span>
    </div>

    <!-- Cache Footprint Strip -->
    <div class="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px]">
      <div v-for="bucket in CACHE_BUCKETS" :key="bucket.id" class="px-3 py-2">
        <div class="truncate text-[10.5px] text-[var(--fg-subtle)]">{{ bucket.label }}</div>
        <div class="font-mono-num mt-0.5 text-[12px] font-medium text-[var(--fg-strong)]">
          {{ purged ? 0 : bucket.sizeMb }} MB
        </div>
      </div>
    </div>

    <!-- Hold-to-Confirm Button vs Completed Banner -->
    <Transition name="ui-swap" mode="out-in">
      <div v-if="!purged" key="armed" class="space-y-2.5">
        <button
          type="button"
          aria-label="Hold 1 second to purge agent cache"
          class="group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[10px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-rose-500/35"
          :class="
            holding
              ? 'scale-[0.975] bg-rose-500/[0.06] shadow-[0_0_0_1px_rgba(225,29,72,0.34)] dark:bg-rose-500/[0.1] dark:shadow-[0_0_0_1px_rgba(251,113,133,0.34)]'
              : 'bg-[var(--surface-subtle)] shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:bg-rose-500/[0.035] hover:shadow-[0_0_0_1px_rgba(225,29,72,0.26)] dark:hover:bg-rose-500/[0.07]'
          "
          @pointerdown="onPointerDown"
          @pointerup="onPointerUp"
          @pointercancel="cancelHold"
          @keydown="onKeyDown"
          @keyup="onKeyUp"
          @blur="cancelHold"
        >
          <!-- GPU-Composited Critically Damped Fill -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 origin-left bg-rose-500/[0.16] will-change-transform dark:bg-rose-500/[0.26]"
            :style="{ transform: `scaleX(${fillScale})` }"
          />

          <!-- Leading Edge Hairline -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 border-r-[1.5px] border-rose-500/75 transition-opacity duration-100 will-change-transform dark:border-rose-400/85"
            :style="{
              transform: `translateX(${(fillScale - 1) * 100}%)`,
              opacity: fillScale > 0.01 ? 1 : 0,
            }"
          />

          <span class="relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300">
            <Trash2 class="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-105" />
            <span class="inline-flex overflow-hidden">
              <Transition name="ui-blur-roll" mode="out-in">
                <span :key="holding ? 'holding' : 'idle'" :class="holding ? 'ui-shimmer-text' : ''">
                  {{ holding ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache' }}
                </span>
              </Transition>
            </span>
          </span>

          <span class="font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90">
            <template v-if="holding">
              <span>{{ progressPct }}%</span>
              <span class="text-rose-500/60">·</span>
              <span>{{ remainingSeconds.toFixed(1) }}s</span>
            </template>
            <kbd
              v-else
              class="font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] font-medium text-[var(--fg-subtle)] shadow-[0_0_0_0.5px_var(--hairline)]"
            >
              Space
            </kbd>
          </span>
        </button>

        <div class="flex min-h-[16px] items-center justify-between text-[11px]">
          <Transition name="ui-swap" mode="out-in">
            <span
              v-if="releasedEarly"
              key="canceled"
              class="font-medium text-amber-700 dark:text-amber-300"
            >
              Released early — hold continuously for 1.0s to confirm
            </span>
            <span v-else key="idle" class="font-mono-num text-[var(--fg-subtle)]">
              Clears {{ TOTAL_ENTRIES.toLocaleString('en-US') }} cached items · Release anytime to cancel
            </span>
          </Transition>
        </div>
      </div>

      <div
        v-else
        key="purged"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-emerald-500/[0.07] py-1.5 pr-1.5 pl-3.5 ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]"
      >
        <div class="flex min-w-0 items-center gap-2.5 py-1">
          <span
            data-checked="true"
            class="ui-check-circle relative inline-grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-500"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
            </svg>
          </span>
          <div class="min-w-0">
            <div class="text-[12.5px] font-medium text-emerald-800 dark:text-emerald-200">
              Agent cache purged
            </div>
            <div class="font-mono-num text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
              {{ TOTAL_MB }} MB reclaimed · {{ TOTAL_ENTRIES.toLocaleString('en-US') }} entries evicted
            </div>
          </div>
        </div>

        <button
          type="button"
          class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
          @click="handleReset"
        >
          <RotateCcw class="h-3 w-3" />
          Reset
        </button>
      </div>
    </Transition>
  </div>
</template>
