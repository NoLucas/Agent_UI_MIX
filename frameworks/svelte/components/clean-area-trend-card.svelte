<script module lang="ts">
  let chartIdSeed = 0;
</script>

<script lang="ts">
  import { draw, fade } from 'svelte/transition';
  import {
    buildSmoothPath,
    easeChartGlide,
    OlaScalar,
    prefersReducedMotion,
  } from '../foundation/motion';

  type RangeKey = '7D' | '30D';
  interface Point {
    label: string;
    value: number;
  }

  interface Props {
    class?: string;
  }

  let { class: className = '' }: Props = $props();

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
  const Y_TICKS = [0, 3500, 7000];
  const RANGES: RangeKey[] = ['7D', '30D'];

  const gradId = `clean-area-${++chartIdSeed}`;
  let range = $state<RangeKey>('7D');
  let hoverIdx = $state<number | null>(null);
  let wrapEl: HTMLDivElement | undefined;

  const series = $derived(DATA[range]);

  const chart = $derived.by(() => {
    const mapped = series.points.map((d, i) => ({
      ...d,
      x: PAD.left + (i / (series.points.length - 1)) * PW,
      y: PAD.top + PH - (d.value / Y_MAX) * PH,
    }));
    const linePath = buildSmoothPath(mapped);
    const baseY = PAD.top + PH;
    const areaPath = `${linePath} L ${mapped[mapped.length - 1].x.toFixed(2)} ${baseY} L ${mapped[0].x.toFixed(2)} ${baseY} Z`;
    return { pts: mapped, linePath, areaPath };
  });

  const active = $derived(
    chart.pts[hoverIdx !== null ? Math.min(hoverIdx, chart.pts.length - 1) : chart.pts.length - 1]
  );

  const labelIndices = $derived([
    0,
    Math.floor((chart.pts.length - 1) / 2),
    chart.pts.length - 1,
  ]);

  // Velocity-preserving C¹ Hermite crosshair interpolation (0 idle CPU)
  const olaX = new OlaScalar(PAD.left + PW, 85);
  const olaY = new OlaScalar(PAD.top + PH * 0.2, 85);
  let smoothX = $state(PAD.left + PW);
  let smoothY = $state(PAD.top + PH * 0.2);

  $effect(() => {
    const tx = active.x;
    const ty = active.y;
    if (prefersReducedMotion()) {
      olaX.snap(tx);
      olaY.snap(ty);
      smoothX = tx;
      smoothY = ty;
      return;
    }

    const now = performance.now();
    olaX.set(tx, 85, now);
    olaY.set(ty, 85, now);
    let raf = 0;

    const tick = (ts: number) => {
      smoothX = olaX.get(ts);
      smoothY = olaY.get(ts);
      if (!olaX.isSettled(ts, 0.05) || !olaY.isSettled(ts, 0.05)) {
        raf = window.requestAnimationFrame(tick);
      } else {
        smoothX = tx;
        smoothY = ty;
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  });

  function handlePointerMove(e: PointerEvent) {
    if (!wrapEl) return;
    const rect = wrapEl.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (((e.clientX - rect.left) / rect.width) * W - PAD.left) / PW));
    hoverIdx = Math.round(ratio * (chart.pts.length - 1));
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      hoverIdx = hoverIdx === null ? 0 : Math.min(chart.pts.length - 1, hoverIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      hoverIdx = hoverIdx === null ? chart.pts.length - 1 : Math.max(0, hoverIdx - 1);
    } else if (e.key === 'Escape') {
      hoverIdx = null;
    }
  }
</script>

<div class="surface-frame font-mono-num p-5 {className}">
  <div
    class="flex flex-wrap items-start justify-between gap-3 pb-3.5"
    style="border-bottom: 0.5px solid var(--hairline)"
  >
    <div>
      <div class="text-[11.5px] font-medium text-[var(--fg-muted)]">Daily completed runs</div>
      <div class="mt-1 flex items-baseline gap-2.5">
        <span class="text-[22px] font-semibold tracking-[-0.025em] text-[var(--fg-strong)]">
          {active.value.toLocaleString('en-US')}
        </span>
        <span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1.5px] text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
          {series.delta}
        </span>
        <span class="text-[11.5px] text-[var(--fg-muted)]">
          {hoverIdx !== null ? active.label : `Latest · ${active.label}`}
        </span>
      </div>
    </div>

    <div role="tablist" aria-label="Timeframe" class="surface-inset inline-flex p-0.5 text-[11px]">
      {#each RANGES as r}
        <button
          type="button"
          role="tab"
          aria-selected={range === r}
          onclick={() => { range = r; hoverIdx = null; }}
          class="cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 {range === r ? 'bg-[var(--surface)] text-[var(--fg-strong)] shadow-[var(--shadow-hairline)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg)]'}"
        >
          {r}
        </button>
      {/each}
    </div>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    bind:this={wrapEl}
    tabindex="0"
    role="group"
    aria-label="Daily completed runs {range} area trend"
    onpointermove={handlePointerMove}
    onpointerleave={() => (hoverIdx = null)}
    onkeydown={handleKeyDown}
    class="surface-inset relative mt-3.5 px-2.5 pt-2.5 pb-1.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
  >
    <svg viewBox="0 0 {W} {H}" class="block h-auto w-full overflow-visible">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--chart-blue)" stop-opacity="0.22" />
          <stop offset="100%" stop-color="var(--chart-blue)" stop-opacity="0.01" />
        </linearGradient>
      </defs>

      {#each Y_TICKS as tick}
        {@const y = PAD.top + PH - (tick / Y_MAX) * PH}
        <g>
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={y}
            y2={y}
            stroke={tick === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'}
            stroke-width="0.75"
            shape-rendering="crispEdges"
          />
          <text x={PAD.left - 8} y={y + 3.5} text-anchor="end" fill="var(--fg-muted)" font-size="10">
            {tick === 0 ? '0' : `${(tick / 1000).toFixed(1)}k`}
          </text>
        </g>
      {/each}

      {#key range}
        <path
          d={chart.areaPath}
          fill="url(#{gradId})"
          in:fade={{ duration: prefersReducedMotion() ? 0 : 340, easing: easeChartGlide }}
        />
        <path
          d={chart.linePath}
          fill="none"
          stroke="var(--chart-blue)"
          stroke-width="2"
          stroke-linecap="round"
          vector-effect="non-scaling-stroke"
          in:draw={{ duration: prefersReducedMotion() ? 0 : 520, easing: easeChartGlide }}
        />
      {/key}

      {#if hoverIdx !== null}
        <g>
          <line
            x1={smoothX}
            x2={smoothX}
            y1={PAD.top}
            y2={PAD.top + PH}
            stroke="var(--hairline-strong)"
            stroke-width="1"
            stroke-dasharray="2.5 2.5"
          />
          <circle cx={smoothX} cy={smoothY} r="4" fill="var(--chart-blue)" stroke="var(--surface)" stroke-width="2" />
        </g>
      {/if}

      {#each labelIndices as idx}
        <text
          x={chart.pts[idx].x}
          y={H - 4}
          text-anchor={idx === 0 ? 'start' : idx === chart.pts.length - 1 ? 'end' : 'middle'}
          fill="var(--fg-muted)"
          font-size="10"
        >
          {chart.pts[idx].label}
        </text>
      {/each}
    </svg>
  </div>
</div>
