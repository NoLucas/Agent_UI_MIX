import { For, Show, createMemo, createSignal, createUniqueId, type Component } from 'solid-js';
import { buildSmoothPath, createOlaSignal } from '../foundation/motion';

type RangeKey = '7D' | '30D';
interface Point { label: string; value: number }

const DATA: Record<RangeKey, { delta: string; points: Point[] }> = {
  '7D': {
    delta: '+11.4%',
    points: [
      { label: 'Mon', value: 4280 }, { label: 'Tue', value: 4920 }, { label: 'Wed', value: 4610 },
      { label: 'Thu', value: 5540 }, { label: 'Fri', value: 6180 }, { label: 'Sat', value: 5390 },
      { label: 'Sun', value: 5860 },
    ],
  },
  '30D': {
    delta: '+24.8%',
    points: [
      { label: 'May 01', value: 3640 }, { label: 'May 04', value: 3980 }, { label: 'May 07', value: 4410 },
      { label: 'May 10', value: 4190 }, { label: 'May 13', value: 4780 }, { label: 'May 16', value: 5120 },
      { label: 'May 19', value: 4860 }, { label: 'May 22', value: 5490 }, { label: 'May 25', value: 5760 },
      { label: 'May 28', value: 5620 }, { label: 'May 30', value: 6240 },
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

export const CleanAreaTrendCard: Component<{ class?: string }> = (props) => {
  const uid = createUniqueId();
  const [range, setRange] = createSignal<RangeKey>('7D');
  const [hoverIdx, setHoverIdx] = createSignal<number | null>(null);
  let wrapRef: HTMLDivElement | undefined;

  const series = createMemo(() => DATA[range()]);
  const chart = createMemo(() => {
    const pts = series().points.map((d, i, arr) => ({
      ...d,
      x: PAD.left + (i / (arr.length - 1)) * PW,
      y: PAD.top + PH - (d.value / Y_MAX) * PH,
    }));
    const linePath = buildSmoothPath(pts);
    const baseY = PAD.top + PH;
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${baseY} L ${pts[0].x.toFixed(2)} ${baseY} Z`;
    return { pts, linePath, areaPath };
  });

  const active = createMemo(() => {
    const pts = chart().pts;
    const idx = hoverIdx();
    return pts[idx !== null ? Math.min(idx, pts.length - 1) : pts.length - 1];
  });

  const smoothX = createOlaSignal(() => active().x, 90, 0.05);
  const smoothY = createOlaSignal(() => active().y, 90, 0.05);
  const smoothValue = createOlaSignal(() => active().value, 200, 1);

  const xLabelIndices = createMemo(() => {
    const len = chart().pts.length;
    return [0, Math.floor((len - 1) / 2), len - 1];
  });

  const handlePointerMove = (e: PointerEvent) => {
    const rect = wrapRef?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.max(0, Math.min(1, (((e.clientX - rect.left) / rect.width) * W - PAD.left) / PW));
    setHoverIdx(Math.round(ratio * (chart().pts.length - 1)));
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const last = chart().pts.length - 1;
    if (e.key === 'ArrowRight') setHoverIdx((p) => (p === null ? 0 : Math.min(last, p + 1)));
    else if (e.key === 'ArrowLeft') setHoverIdx((p) => (p === null ? last : Math.max(0, p - 1)));
    else if (e.key === 'Escape') setHoverIdx(null);
  };

  return (
    <div class={`surface-frame font-mono-num p-5 ${props.class ?? ''}`}>
      <div class="flex flex-wrap items-start justify-between gap-3 pb-3.5" style={{ 'border-bottom': '0.5px solid var(--hairline)' }}>
        <div>
          <div class="text-[11.5px] font-medium text-[var(--fg-muted)]">Daily completed runs</div>
          <div class="mt-1 flex items-baseline gap-2.5">
            <span class="text-[22px] font-semibold tracking-[-0.025em] text-[var(--fg-strong)]">
              {Math.round(smoothValue()).toLocaleString('en-US')}
            </span>
            <span class="rounded-[5px] bg-[#1e9e68]/12 px-1.5 py-[1.5px] text-[11px] font-medium text-[#1e9e68]">
              {series().delta}
            </span>
            <span class="text-[11.5px] text-[var(--fg-muted)]">
              {hoverIdx() !== null ? active().label : `Latest · ${active().label}`}
            </span>
          </div>
        </div>

        <div role="tablist" aria-label="Timeframe" class="surface-inset relative inline-grid grid-cols-2 p-0.5 text-[11px]">
          <span
            aria-hidden="true"
            class="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: range() === '7D' ? 'translateX(0%)' : 'translateX(100%)' }}
          />
          <For each={RANGES}>
            {(r) => (
              <button
                type="button"
                role="tab"
                aria-selected={range() === r}
                onClick={() => { setRange(r); setHoverIdx(null); }}
                class="relative z-10 cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/40"
                classList={{ 'text-[var(--fg-strong)]': range() === r, 'text-[var(--fg-muted)] hover:text-[var(--fg)]': range() !== r }}
              >
                {r}
              </button>
            )}
          </For>
        </div>
      </div>

      <div
        ref={wrapRef}
        tabIndex={0}
        role="group"
        aria-label={`Daily completed runs ${range()} area trend`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHoverIdx(null)}
        onKeyDown={handleKeyDown}
        class="surface-inset relative mt-3.5 px-2.5 pt-2.5 pb-1.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-[#0190fe]/40"
      >
        <svg viewBox={`0 0 ${W} ${H}`} class="block h-auto w-full overflow-visible">
          <defs>
            <linearGradient id={`clean-area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--chart-blue)" stop-opacity="0.22" />
              <stop offset="100%" stop-color="var(--chart-blue)" stop-opacity="0.01" />
            </linearGradient>
          </defs>

          <For each={Y_TICKS}>
            {(t) => {
              const y = PAD.top + PH - (t / Y_MAX) * PH;
              return (
                <g>
                  <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={t === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} stroke-width="0.75" shape-rendering="crispEdges" />
                  <text x={PAD.left - 8} y={y + 3.5} text-anchor="end" fill="var(--fg-muted)" font-size="10">{t === 0 ? '0' : `${(t / 1000).toFixed(1)}k`}</text>
                </g>
              );
            }}
          </For>

          <Show when={range()} keyed>
            {() => (
              <>
                <path d={chart().areaPath} fill={`url(#clean-area-${uid})`} />
                <path d={chart().linePath} fill="none" stroke="var(--chart-blue)" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="1" class="ui-path-draw" />
              </>
            )}
          </Show>

          <Show when={hoverIdx() !== null}>
            <g>
              <line x1={smoothX()} x2={smoothX()} y1={PAD.top} y2={PAD.top + PH} stroke="var(--hairline-strong)" stroke-width="1" stroke-dasharray="2.5 2.5" />
              <circle cx={smoothX()} cy={smoothY()} r="4" fill="var(--chart-blue)" stroke="var(--surface)" stroke-width="2" />
            </g>
          </Show>

          <For each={xLabelIndices()}>
            {(idx) => {
              const pt = () => chart().pts[idx];
              return (
                <text x={pt().x} y={H - 4} text-anchor={idx === 0 ? 'start' : idx === chart().pts.length - 1 ? 'end' : 'middle'} fill="var(--fg-muted)" font-size="10">
                  {pt().label}
                </text>
              );
            }}
          </For>
        </svg>
      </div>
    </div>
  );
};
