<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { buildSmoothPath, useOlaRef } from '../foundation/motion';

type RangeKey = '7D' | '30D';
interface Point {
  label: string;
  value: number;
}

const DATA: Record<RangeKey, { delta: string; points: Point[] }> = {
  '7D': {
    delta: '+11.4%',
    points: [
      { label: 'Mon', value: 4280 },
      { label: 'Tue', value: 4920 },
      { label: 'Wed', value: 4610 },
      { label: 'Thu', value: 5540 },
      { label: 'Fri', value: 6180 },
      { label: 'Sat', value: 5390 },
      { label: 'Sun', value: 5860 },
    ],
  },
  '30D': {
    delta: '+24.8%',
    points: [
      { label: 'May 01', value: 3640 },
      { label: 'May 04', value: 3980 },
      { label: 'May 07', value: 4410 },
      { label: 'May 10', value: 4190 },
      { label: 'May 13', value: 4780 },
      { label: 'May 16', value: 5120 },
      { label: 'May 19', value: 4860 },
      { label: 'May 22', value: 5490 },
      { label: 'May 25', value: 5760 },
      { label: 'May 28', value: 5620 },
      { label: 'May 30', value: 6240 },
    ],
  },
};

const W = 480;
const H = 152;
const PAD = { top: 12, right: 12, bottom: 22, left: 38 };
const PW = W - PAD.left - PAD.right;
const PH = H - PAD.top - PAD.bottom;
const Y_MAX = 7000;
const TICKS = [0, 3500, 7000];
const RANGES: RangeKey[] = ['7D', '30D'];

const gradientId = `clean-area-${useId().replace(/:/g, '')}`;
const range = ref<RangeKey>('7D');
const hoverIdx = ref<number | null>(null);
const wrapRef = ref<HTMLElement | null>(null);

const series = computed(() => DATA[range.value]);

const chart = computed(() => {
  const mapped = series.value.points.map((d, i) => ({
    ...d,
    x: PAD.left + (i / (series.value.points.length - 1)) * PW,
    y: PAD.top + PH - (d.value / Y_MAX) * PH,
  }));
  const linePath = buildSmoothPath(mapped);
  const baseY = PAD.top + PH;
  const areaPath = `${linePath} L ${mapped[mapped.length - 1].x.toFixed(2)} ${baseY} L ${mapped[0].x.toFixed(2)} ${baseY} Z`;
  return { pts: mapped, linePath, areaPath };
});

const activePoint = computed(() => {
  const pts = chart.value.pts;
  const idx = hoverIdx.value !== null ? Math.min(hoverIdx.value, pts.length - 1) : pts.length - 1;
  return pts[idx];
});

const smoothX = useOlaRef(() => activePoint.value.x, 85, 0.05);
const smoothY = useOlaRef(() => activePoint.value.y, 85, 0.05);
const smoothCount = useOlaRef(() => activePoint.value.value, 220, 1);

const xLabelIndices = computed(() => {
  const last = chart.value.pts.length - 1;
  return [0, Math.floor(last / 2), last];
});

const selectRange = (next: RangeKey) => {
  range.value = next;
  hoverIdx.value = null;
};

const onPointerMove = (e: PointerEvent) => {
  const rect = wrapRef.value?.getBoundingClientRect();
  if (!rect) return;
  const ratio = Math.max(0, Math.min(1, (((e.clientX - rect.left) / rect.width) * W - PAD.left) / PW));
  hoverIdx.value = Math.round(ratio * (chart.value.pts.length - 1));
};

const onKeyDown = (e: KeyboardEvent) => {
  const last = chart.value.pts.length - 1;
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    hoverIdx.value = hoverIdx.value === null ? 0 : Math.min(last, hoverIdx.value + 1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    hoverIdx.value = hoverIdx.value === null ? last : Math.max(0, hoverIdx.value - 1);
  } else if (e.key === 'Escape') {
    hoverIdx.value = null;
  }
};
</script>

<template>
  <div class="surface-frame font-mono-num p-5">
    <!-- Header & Timeframe Switcher -->
    <div
      class="flex flex-wrap items-start justify-between gap-3 pb-3.5"
      style="border-bottom: 0.5px solid var(--hairline)"
    >
      <div>
        <div class="text-[11.5px] font-medium text-[var(--fg-muted)]">Daily completed runs</div>
        <div class="mt-1 flex items-baseline gap-2.5">
          <span class="text-[22px] font-semibold tracking-[-0.025em] text-[var(--fg-strong)]">
            {{ Math.round(smoothCount).toLocaleString('en-US') }}
          </span>
          <span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1.5px] text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            {{ series.delta }}
          </span>
          <span class="text-[11.5px] text-[var(--fg-muted)]">
            {{ hoverIdx !== null ? activePoint.label : `Latest · ${activePoint.label}` }}
          </span>
        </div>
      </div>

      <div role="tablist" aria-label="Timeframe" class="surface-inset relative inline-grid grid-cols-2 p-0.5 text-[11px]">
        <span
          aria-hidden="true"
          class="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)] transition-transform duration-260 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :style="{ transform: range === '7D' ? 'translateX(0%)' : 'translateX(100%)' }"
        />
        <button
          v-for="r in RANGES"
          :key="r"
          type="button"
          role="tab"
          :aria-selected="range === r"
          class="relative z-10 cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
          :class="range === r ? 'text-[var(--fg-strong)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'"
          @click="selectRange(r)"
        >
          {{ r }}
        </button>
      </div>
    </div>

    <!-- Interactive Monotone SVG Spline Area Chart -->
    <div
      ref="wrapRef"
      tabindex="0"
      role="group"
      :aria-label="`Daily completed runs ${range} area trend`"
      class="surface-inset relative mt-3.5 select-none px-2.5 pt-2.5 pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
      @pointermove="onPointerMove"
      @pointerleave="hoverIdx = null"
      @keydown="onKeyDown"
    >
      <svg :viewBox="`0 0 ${W} ${H}`" class="block h-auto w-full overflow-visible">
        <defs>
          <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--chart-blue)" stop-opacity="0.22" />
            <stop offset="100%" stop-color="var(--chart-blue)" stop-opacity="0.01" />
          </linearGradient>
        </defs>

        <!-- Horizontal Gridlines & Y Labels -->
        <g v-for="t in TICKS" :key="t">
          <line
            :x1="PAD.left"
            :x2="W - PAD.right"
            :y1="PAD.top + PH - (t / Y_MAX) * PH"
            :y2="PAD.top + PH - (t / Y_MAX) * PH"
            :stroke="t === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'"
            stroke-width="0.75"
            shape-rendering="crispEdges"
          />
          <text
            :x="PAD.left - 8"
            :y="PAD.top + PH - (t / Y_MAX) * PH + 3.5"
            text-anchor="end"
            fill="var(--fg-muted)"
            font-size="10"
          >
            {{ t === 0 ? '0' : `${(t / 1000).toFixed(1)}k` }}
          </text>
        </g>

        <!-- Area Fill & Monotone Curve -->
        <path
          :key="`area-${range}`"
          :d="chart.areaPath"
          :fill="`url(#${gradientId})`"
          class="ui-area-fade"
        />
        <path
          :key="`line-${range}`"
          :d="chart.linePath"
          fill="none"
          stroke="var(--chart-blue)"
          stroke-width="2"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
          pathLength="1"
          class="ui-path-draw"
        />

        <!-- Scrubbing Indicator -->
        <g v-if="hoverIdx !== null">
          <line
            :x1="smoothX"
            :x2="smoothX"
            :y1="PAD.top"
            :y2="PAD.top + PH"
            stroke="var(--hairline-strong)"
            stroke-width="1"
            stroke-dasharray="2.5 2.5"
          />
          <circle
            :cx="smoothX"
            :cy="smoothY"
            r="4"
            fill="var(--chart-blue)"
            stroke="var(--surface)"
            stroke-width="2"
          />
        </g>

        <!-- X-Axis Labels -->
        <text
          v-for="idx in xLabelIndices"
          :key="`${range}-${idx}`"
          :x="chart.pts[idx].x"
          :y="H - 4"
          :text-anchor="idx === 0 ? 'start' : idx === chart.pts.length - 1 ? 'end' : 'middle'"
          fill="var(--fg-muted)"
          font-size="10"
        >
          {{ chart.pts[idx].label }}
        </text>
      </svg>
    </div>
  </div>
</template>
