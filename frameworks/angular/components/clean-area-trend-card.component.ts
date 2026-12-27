import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import { buildSmoothPath, createOlaSignal } from '../foundation/motion';

type RangeKey = '7D' | '30D';
interface DataPoint {
  label: string;
  value: number;
}

const DATA: Record<RangeKey, { delta: string; points: DataPoint[] }> = {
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

let nextGradId = 0;

@Component({
  selector: 'aui-clean-area-trend-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame font-mono-num p-5">
      <div class="flex flex-wrap items-start justify-between gap-3 pb-3.5" style="border-bottom: 0.5px solid var(--hairline)">
        <div>
          <div class="text-[11.5px] font-medium text-[var(--fg-muted)]">Daily completed runs</div>
          <div class="mt-1 flex items-baseline gap-2.5">
            <span class="text-[22px] font-semibold tracking-[-0.025em] text-[var(--fg-strong)]">
              {{ activePoint().value.toLocaleString('en-US') }}
            </span>
            <span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1.5px] text-[11px] font-medium text-[#1e9e68] dark:text-emerald-300">
              {{ series().delta }}
            </span>
            <span class="text-[11.5px] text-[var(--fg-muted)]">
              {{ hoverIdx() !== null ? activePoint().label : 'Latest · ' + activePoint().label }}
            </span>
          </div>
        </div>

        <div role="tablist" aria-label="Timeframe" class="surface-inset inline-flex p-0.5 text-[11px]">
          @for (r of ranges; track r) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="range() === r"
              (click)="selectRange(r)"
              class="relative cursor-pointer rounded-[6px] px-2.5 py-1 font-medium text-[var(--fg-muted)] transition-all duration-150 outline-none hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/40 aria-selected:bg-[var(--surface)] aria-selected:text-[var(--fg-strong)] aria-selected:shadow-[var(--shadow-hairline)]"
            >
              {{ r }}
            </button>
          }
        </div>
      </div>

      <div
        #chartWrap
        tabindex="0"
        role="group"
        [attr.aria-label]="'Daily completed runs ' + range() + ' area trend'"
        (pointermove)="onPointerMove($event)"
        (pointerleave)="hoverIdx.set(null)"
        (keydown)="onKeyDown($event)"
        class="surface-inset relative mt-3.5 select-none px-2.5 pt-2.5 pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
      >
        <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="block h-auto w-full overflow-visible">
          <defs>
            <linearGradient [attr.id]="gradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--chart-blue)" stop-opacity="0.22" />
              <stop offset="100%" stop-color="var(--chart-blue)" stop-opacity="0.01" />
            </linearGradient>
          </defs>

          @for (tick of yTicks; track tick.val) {
            <g>
              <line
                [attr.x1]="PAD.left"
                [attr.x2]="W - PAD.right"
                [attr.y1]="tick.y"
                [attr.y2]="tick.y"
                [attr.stroke]="tick.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'"
                stroke-width="0.75"
                shape-rendering="crispEdges"
              />
              <text [attr.x]="PAD.left - 8" [attr.y]="tick.y + 3.5" text-anchor="end" fill="var(--fg-muted)" font-size="10">
                {{ tick.label }}
              </text>
            </g>
          }

          @for (activeRange of [range()]; track activeRange) {
            <path class="ui-area-fade" [attr.d]="geometry().areaPath" [attr.fill]="'url(#' + gradId + ')'" />
            <path
              class="ui-path-draw"
              [attr.d]="geometry().linePath"
              pathLength="1"
              fill="none"
              stroke="var(--chart-blue)"
              stroke-width="2"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          }

          @if (hoverIdx() !== null) {
            <g>
              <line
                [attr.x1]="smoothX()"
                [attr.x2]="smoothX()"
                [attr.y1]="PAD.top"
                [attr.y2]="PAD.top + PH"
                stroke="var(--hairline-strong)"
                stroke-width="1"
                stroke-dasharray="2.5 2.5"
              />
              <circle
                [attr.cx]="smoothX()"
                [attr.cy]="smoothY()"
                r="4"
                fill="var(--chart-blue)"
                stroke="var(--surface)"
                stroke-width="2"
              />
            </g>
          }

          @for (tick of xTicks(); track tick.label) {
            <text [attr.x]="tick.x" [attr.y]="H - 4" [attr.text-anchor]="tick.anchor" fill="var(--fg-muted)" font-size="10">
              {{ tick.label }}
            </text>
          }
        </svg>
      </div>
    </div>
  `,
})
export class CleanAreaTrendCardComponent {
  readonly chartWrap = viewChild<ElementRef<HTMLDivElement>>('chartWrap');
  readonly gradId = `aui-clean-area-${++nextGradId}`;
  readonly ranges: RangeKey[] = ['7D', '30D'];
  readonly W = W;
  readonly H = H;
  readonly PAD = PAD;
  readonly PH = PH;

  readonly yTicks = [0, 3500, 7000].map((val) => ({
    val,
    y: PAD.top + PH - (val / Y_MAX) * PH,
    label: val === 0 ? '0' : `${(val / 1000).toFixed(1)}k`,
  }));

  readonly range = signal<RangeKey>('7D');
  readonly hoverIdx = signal<number | null>(null);

  readonly series = computed(() => DATA[this.range()]);
  readonly geometry = computed(() => {
    const raw = this.series().points;
    const pts = raw.map((d, i) => ({
      ...d,
      x: PAD.left + (i / (raw.length - 1)) * PW,
      y: PAD.top + PH - (d.value / Y_MAX) * PH,
    }));
    const linePath = buildSmoothPath(pts);
    const baseY = PAD.top + PH;
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${baseY} L ${pts[0].x.toFixed(2)} ${baseY} Z`;
    return { pts, linePath, areaPath };
  });

  readonly activePoint = computed(() => {
    const pts = this.geometry().pts;
    const idx = this.hoverIdx();
    return pts[idx !== null ? Math.min(idx, pts.length - 1) : pts.length - 1];
  });

  readonly smoothX = createOlaSignal(computed(() => this.activePoint().x), 85, 0.05);
  readonly smoothY = createOlaSignal(computed(() => this.activePoint().y), 85, 0.05);

  readonly xTicks = computed(() => {
    const pts = this.geometry().pts;
    const indices = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
    return indices.map((idx, pos) => ({
      x: pts[idx].x,
      label: pts[idx].label,
      anchor: pos === 0 ? 'start' : pos === 2 ? 'end' : 'middle',
    }));
  });

  selectRange(r: RangeKey): void {
    this.range.set(r);
    this.hoverIdx.set(null);
  }

  onPointerMove(event: PointerEvent): void {
    const rect = this.chartWrap()?.nativeElement.getBoundingClientRect();
    if (!rect) return;
    const pts = this.geometry().pts;
    const ratio = Math.max(0, Math.min(1, (((event.clientX - rect.left) / rect.width) * W - PAD.left) / PW));
    this.hoverIdx.set(Math.round(ratio * (pts.length - 1)));
  }

  onKeyDown(event: KeyboardEvent): void {
    const max = this.geometry().pts.length - 1;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.hoverIdx.update((p) => (p === null ? 0 : Math.min(max, p + 1)));
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.hoverIdx.update((p) => (p === null ? max : Math.max(0, p - 1)));
    } else if (event.key === 'Escape') {
      this.hoverIdx.set(null);
    }
  }
}
