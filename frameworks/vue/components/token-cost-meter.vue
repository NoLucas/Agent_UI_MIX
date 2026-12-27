<script setup lang="ts">
import { computed, ref } from 'vue';
import { Gauge, Minimize2, RotateCcw } from 'lucide-vue-next';
import { useOlaRef } from '../foundation/motion';

interface Segment {
  id: string;
  label: string;
  tokens: number;
  color: string;
  dot: string;
}

const MAX_CTX = 200_000;

const compacted = ref(false);
const hoveredId = ref<string | null>(null);
const shineKey = ref(0);

const segments = computed<Segment[]>(() => [
  { id: 'sys', label: 'System', tokens: 6_400, color: 'bg-zinc-500/75', dot: 'bg-zinc-500' },
  { id: 'tools', label: 'Tools', tokens: 18_200, color: 'bg-violet-500/75', dot: 'bg-violet-500' },
  {
    id: 'hist',
    label: 'History',
    tokens: compacted.value ? 21_500 : 108_400,
    color: 'bg-sky-500/80',
    dot: 'bg-sky-500',
  },
  { id: 'out', label: 'Output', tokens: 14_800, color: 'bg-emerald-500/80', dot: 'bg-emerald-500' },
]);

const totalTokens = computed(() => segments.value.reduce((sum, s) => sum + s.tokens, 0));
const usedPct = computed(() => Math.round((totalTokens.value / MAX_CTX) * 100));
const costUsd = computed(() => (compacted.value ? 0.64 : 1.84));
const cacheHitPct = computed(() => (compacted.value ? 91 : 78));

const smoothTotalK = useOlaRef(() => Math.round(totalTokens.value / 1000), 320, 0.2);
const smoothCost = useOlaRef(() => costUsd.value, 340, 0.005);
const smoothCacheHit = useOlaRef(() => cacheHitPct.value, 320, 0.2);
const smoothHistoryK = useOlaRef(() => (compacted.value ? 21.5 : 108.4), 320, 0.05);

const toggleCompact = (next: boolean) => {
  compacted.value = next;
  shineKey.value += 1;
};

const formatSegmentK = (seg: Segment) => {
  if (seg.id === 'hist') return `${smoothHistoryK.value.toFixed(1)}k`;
  return `${(seg.tokens / 1000).toFixed(1)}k`;
};
</script>

<template>
  <div class="surface-frame flex flex-col p-5">
    <!-- Header -->
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <Gauge class="h-3.5 w-3.5 text-[var(--fg-subtle)]" />
        <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
          Token &amp; Cost Meter
        </span>
      </div>

      <button
        v-if="compacted"
        type="button"
        class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.975]"
        @click="toggleCompact(false)"
      >
        <RotateCcw class="h-3 w-3" />
        Restore full
      </button>
      <button
        v-else
        type="button"
        class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] transition hover:bg-[var(--surface-hover)] active:scale-[0.975]"
        @click="toggleCompact(true)"
      >
        <Minimize2 class="h-3 w-3" />
        Compact context
      </button>
    </div>

    <!-- Primary KPI Strip -->
    <div class="mb-3.5 flex items-baseline justify-between gap-3">
      <div>
        <div class="flex items-baseline gap-1.5">
          <span class="font-mono-num text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">
            {{ Math.round(smoothTotalK) }}k
          </span>
          <span class="font-mono-num text-[12px] text-[var(--fg-subtle)]">
            / 200k tokens ({{ usedPct }}%)
          </span>
        </div>
        <div class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">
          {{
            compacted
              ? 'Summarized 28 older turns · 86.9k tokens freed'
              : 'Approaching 75% soft compaction threshold'
          }}
        </div>
      </div>

      <div class="text-right">
        <div class="font-mono-num text-[16px] font-medium text-[var(--fg)]">
          ${{ smoothCost.toFixed(2) }}
        </div>
        <div class="font-mono-num text-[11px] text-[var(--fg-subtle)]">
          {{ Math.round(smoothCacheHit) }}% cached
        </div>
      </div>
    </div>

    <!-- Proportional Stacked Bar -->
    <div class="relative flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]">
      <div
        v-for="seg in segments"
        :key="seg.id"
        class="h-full cursor-pointer rounded-full transition-[width,opacity] duration-[420ms] ease-[cubic-bezier(0.32,0.72,0.24,1)]"
        :class="seg.color"
        :style="{
          width: `${(seg.tokens / MAX_CTX) * 100}%`,
          opacity: hoveredId !== null && hoveredId !== seg.id ? 0.35 : 1,
        }"
        @mouseenter="hoveredId = seg.id"
        @mouseleave="hoveredId = null"
      />
      <span
        v-if="shineKey > 0"
        :key="shineKey"
        aria-hidden="true"
        class="ui-bar-shine pointer-events-none absolute inset-0"
      />
    </div>

    <!-- Hairline-Separated Segment Breakdown -->
    <div class="mt-4 grid grid-cols-2 gap-1.5 border-t border-[var(--hairline)] pt-3 sm:grid-cols-4">
      <div
        v-for="seg in segments"
        :key="seg.id"
        class="cursor-default rounded-[7px] px-2.5 py-2 transition-colors duration-150"
        :class="hoveredId === seg.id ? 'bg-[var(--surface-hover)]' : 'bg-[var(--surface-subtle)]'"
        @mouseenter="hoveredId = seg.id"
        @mouseleave="hoveredId = null"
      >
        <div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
          <span class="h-2 w-2 rounded-full" :class="seg.dot" />
          <span>{{ seg.label }}</span>
        </div>
        <div class="font-mono-num mt-1 text-[12.5px] font-medium text-[var(--fg)]">
          {{ formatSegmentK(seg) }}
        </div>
      </div>
    </div>
  </div>
</template>
