import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string' || typeof v === 'number') out.push(String(v));
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, ok]) => { if (ok) out.push(k); });
  };
  inputs.forEach(push);
  return out.join(' ');
}
const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_AFFECTUI = EASE_OUT_FAST;
const EASE_AFFECTUI_TEXT = EASE_OUT_FAST;
const EASE_AFFECTUI_SWEEP: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_CHART: [number, number, number, number] = [0.32, 0.72, 0.24, 1];
const EASE_CHART_GLIDE = EASE_CHART;
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];
const EXIT_RATIO = 0.72;
const DECELERATION_NORMAL = 0.998;
const DECELERATION_FAST = 0.992;
function perceptualSpring(duration = 0.32, bounce = 0) { return { type: 'spring' as const, duration, bounce }; }
const SPRING_CRISP = perceptualSpring(0.28, 0.04);
const SPRING_SNAPPY = SPRING_CRISP;
const SPRING_MICRO_POP = perceptualSpring(0.22, 0.12);
const SPRING_SHEET = perceptualSpring(0.36, 0);
const SPRING_ZERO_BOUNCE = SPRING_SHEET;
const SPRING_SOFT = perceptualSpring(0.42, 0.04);
const SPRING_GENTLE = perceptualSpring(0.56, 0);
const TRANSITION_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const TRANSITION_EXIT = { duration: 0.14, ease: EASE_OUT_FAST };
function clamp01(v: number) { return Math.max(0, Math.min(1, v)); }
function interpolateRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number) { const t = clamp01((v - inMin) / ((inMax - inMin) || 1)); return outMin + t * (outMax - outMin); }
function perceptualScale(t: number) { return 0.96 + 0.04 * clamp01(t); }
function prefersReducedMotion() { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; }
function opticalDuration(px: number) { return Math.min(0.42, Math.max(0.16, 0.14 + Math.sqrt(Math.abs(px)) * 0.012)); }
function projectVelocity(v: number, decel = 0.995) { return (v / 1000) * decel / (1 - decel); }
function rubberBandClamp(v: number, min: number, max: number, dim = 180, coeff = 0.55) {
  if (v >= min && v <= max) return v;
  const over = v < min ? min - v : v - max;
  const safeDim = Math.max(1e-3, dim);
  const damped = (1 - 1 / ((over * coeff) / safeDim + 1)) * safeDim;
  return v < min ? min - damped : max + damped;
}
function laggedStagger(i: number, total: number, opts?: any) {
  const dur = opts?.itemDuration ?? 0.28;
  const step = total <= 1 ? 0 : Math.min(dur * (opts?.lagRatio ?? 0.14), (opts?.maxTotalDelay ?? 0.36) / Math.max(1, total - 1));
  return { delayMs: Math.round(i * step * 1000), durationMs: Math.round(dur * 1000), delay: i * step, duration: dur };
}
function staggerFrom(i: number, origin = 0, step = 0.035) { return Math.abs(i - origin) * step; }
const __UNITLESS = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','scale','scaleX','scaleY','pathLength','fillOpacity','strokeOpacity','stopOpacity','columnCount','gridRow','gridColumn']);
function __agStyle(base?: Record<string, any> | null, anim?: Record<string, any> | null): string {
  const merged: Record<string, any> = { ...(base || {}) };
  const tf: string[] = [];
  if (merged.transform) tf.push(String(merged.transform));
  if (anim && typeof anim === 'object') {
    for (const [k, raw] of Object.entries(anim)) {
      const v = Array.isArray(raw) ? raw[raw.length - 1] : raw;
      if (v === undefined || v === null) continue;
      if (k === 'x') tf.push(`translateX(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'y') tf.push(`translateY(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'scale') tf.push(`scale(${v})`);
      else if (k === 'scaleX') tf.push(`scaleX(${v})`);
      else if (k === 'scaleY') tf.push(`scaleY(${v})`);
      else if (k === 'rotate' || k === 'rotateZ') tf.push(`rotate(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateX') tf.push(`rotateX(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateY') tf.push(`rotateY(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'pathLength') { merged.strokeDasharray = '1 1'; merged.strokeDashoffset = String(1 - Number(v)); }
      else merged[k] = v;
    }
    if (!merged.transition) merged.transition = 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)';
  }
  if (tf.length > 0) merged.transform = tf.join(' ');
  const parts: string[] = [];
  for (const [k, raw] of Object.entries(merged)) {
    if (raw === undefined || raw === null || raw === false) continue;
    if (k === 'cssText') { parts.push(String(raw)); continue; }
    const val = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    const cssKey = k.startsWith('--') ? k : k.replace(/^Webkit/, '-webkit-').replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    const cssVal = typeof val === 'number' && !__UNITLESS.has(k) && !k.startsWith('--') ? `${val}px` : String(val);
    parts.push(`${cssKey}:${cssVal}`);
  }
  return parts.join(';');
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "SlidersHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const SlidersHorizontal = "SlidersHorizontal";
interface DetentPreset {
  value: number;
  label: string;
  title: string;
  effort: string;
  topP: string;
  description: string;
}
const DETENTS: DetentPreset[] = [
  {
    value: 0.0,
    label: '0.0',
    title: 'Deterministic',
    effort: 'Exact',
    topP: '0.10',
    description:
      'Greedy decoding with zero sampling variance. Best for SQL generation, structured JSON, and repeatable code diffs.',
  },
  {
    value: 0.2,
    label: '0.2',
    title: 'Focused',
    effort: 'Strict',
    topP: '0.85',
    description:
      'Tight token distribution with minimal drift. Reliable default for tool calling, patching, and code review.',
  },
  {
    value: 0.5,
    label: '0.5',
    title: 'Balanced',
    effort: 'Standard',
    topP: '0.92',
    description:
      'Natural phrasing with disciplined instruction adherence across multi-step reasoning and summaries.',
  },
  {
    value: 0.7,
    label: '0.7',
    title: 'Exploratory',
    effort: 'Adaptive',
    topP: '0.95',
    description:
      'Broader candidate sampling for architecture tradeoffs, product copy, and edge-case discovery.',
  },
  {
    value: 1.0,
    label: '1.0',
    title: 'Creative',
    effort: 'Unbounded',
    topP: '1.00',
    description:
      'Full logit entropy across completions. Suited for divergent ideation and synthetic test generation.',
  },
];
const SPRING_PILL = perceptualSpring(0.22, 0);
function findNearestDetentIndex(ratio: number): number {
  const clamped = Math.max(0, Math.min(1, ratio));
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < DETENTS.length; i += 1) {
    const dist = Math.abs(DETENTS[i].value - clamped);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

@Component({
  selector: 'ag-stepped-range-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-2 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"SlidersHorizontal\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]\">Model Temperature\n            </span></div><span class=\"font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[11px] font-medium text-[var(--fg-muted)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_2() }}</span><span class=\"text-[var(--fg-subtle)]\">·</span><span class=\"text-[var(--fg-strong)]\">{{ __ng_3() }}</span></span></div><div class=\"relative px-2.5 pt-9 pb-2 select-none\" (pointerenter)=\"__ngev_4($event)\" (pointerleave)=\"__ngev_5($event)\"><div class=\"pointer-events-none relative mx-0 h-0\"><div class=\"absolute -top-8 flex w-0 justify-center will-change-transform\" [attr.style]=\"__ngst_6()\"><div class=\"flex flex-col items-center\" [attr.style]=\"__ngst_7()\"><div class=\"font-mono-num flex items-center gap-1 rounded-[7px] bg-zinc-900 px-2 py-[3px] text-[11px] font-medium whitespace-nowrap text-zinc-50 shadow-[0_2px_8px_rgba(0,0,0,0.16)] dark:bg-zinc-100 dark:text-zinc-950\"><span class=\"opacity-65\">t=</span><span>{{ __ng_8() }}</span></div><div class=\"-mt-[3px] h-1.5 w-1.5 rotate-45 bg-zinc-900 dark:bg-zinc-100\"></div></div></div></div><div role=\"slider\" [attr.tabIndex]=\"__ng_9()\" aria-label=\"Model temperature\" [attr.aria-valuemin]=\"__ng_10()\" [attr.aria-valuemax]=\"__ng_11()\" [attr.aria-valuenow]=\"__ng_12()\" [attr.aria-valuetext]=\"__ng_13()\" (pointerdown)=\"__ngev_14($event)\" (pointermove)=\"__ngev_15($event)\" (pointerup)=\"__ngev_16($event)\" (pointercancel)=\"__ngev_17($event)\" (keydown)=\"__ngev_18($event)\" class=\"relative flex h-7 cursor-pointer touch-none items-center outline-none focus-visible:rounded-[8px] focus-visible:ring-2 focus-visible:ring-sky-500/35\"><div class=\"relative h-[6px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] will-change-transform\" [attr.style]=\"__ngst_19()\"><div class=\"absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-200\" [attr.style]=\"__ngst_20()\"></div>@for (__r_22 of __nglist_21(); track $index; let __i_22 = $index) { <span aria-hidden=\"true\" [attr.class]=\"__ng_22(__r_22, __i_22)\" [attr.style]=\"__ngst_23(__r_22, __i_22)\"></span> }</div><div class=\"pointer-events-none absolute top-1/2 -mt-[9px] -ml-[9px] h-[18px] w-[18px] will-change-transform\" [attr.style]=\"__ngst_24()\"><div [attr.class]=\"__ng_25()\" [attr.style]=\"__ngst_26()\"><span class=\"h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100\"></span></div></div></div><div class=\"relative mt-1 h-5\">@for (__r_28 of __nglist_27(); track $index; let idx = $index) { <button type=\"button\" (click)=\"__ngev_28($event, __r_28, idx)\" [attr.class]=\"__ng_29(__r_28, idx)\" [attr.style]=\"__ngst_30(__r_28, idx)\">{{ __ng_31(__r_28, idx) }}</button> }</div></div><div class=\"surface-inset mt-3 rounded-[10px] px-3.5 py-3\"><div class=\"flex items-center justify-between gap-2\"><span class=\"text-[12px] font-medium text-[var(--fg-strong)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_32() }}</span></span><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\">top_p {{ __ng_33() }}· reasoning {{ __ng_34() }}</span></div><p class=\"mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]\" [attr.style]=\"__ngst_35()\">{{ __ng_36() }}</p></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class SteppedRangeSliderComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly trackRef: { current: any } = { current: null };
  readonly selectedIndex = signal<number>(1);
  readonly setSelectedIndex = (__next: any) => { if (typeof __next === 'function') this.selectedIndex.update(__next); else this.selectedIndex.set(__next); };
  readonly dragging = signal(false);
  readonly setDragging = (__next: any) => { if (typeof __next === 'function') this.dragging.update(__next); else this.dragging.set(__next); };
  readonly dragPct = signal<number | null>(null);
  readonly setDragPct = (__next: any) => { if (typeof __next === 'function') this.dragPct.update(__next); else this.dragPct.set(__next); };
  readonly hovered = signal(false);
  readonly setHovered = (__next: any) => { if (typeof __next === 'function') this.hovered.update(__next); else this.hovered.set(__next); };
  readonly updateFromClientX = (clientX: number) => {
    const track = this.trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const elasticPct = rubberBandClamp(rawPct, 0, 100, 4.5, 0.35);
    this.setDragPct(elasticPct);
    this.setSelectedIndex(findNearestDetentIndex(rawPct / 100));
  };
  readonly smoothPercent = computed(() => (this.targetPercent()));
  readonly active = computed(() => (DETENTS[this.selectedIndex()]));
  readonly snappedPercent = computed(() => (this.active().value * 100));
  readonly targetPercent = computed(() => (this.dragging() && this.dragPct() !== null ? this.dragPct() : this.snappedPercent()));
  readonly clampedSmooth = computed(() => (Math.max(0, Math.min(100, this.smoothPercent()))));
  readonly overscrollPx = computed(() => ((this.smoothPercent() - this.clampedSmooth()) * 1.4));
  readonly handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    this.setDragging(true);
    this.updateFromClientX(e.clientX);
  };
  readonly handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.dragging()) return;
    this.updateFromClientX(e.clientX);
  };
  readonly handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.dragging()) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    this.setDragging(false);
    this.setDragPct(null);
  };
  readonly handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.setSelectedIndex((prev) => Math.min(DETENTS.length - 1, prev + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      this.setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.setSelectedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.setSelectedIndex(DETENTS.length - 1);
    }
  };
  constructor() {
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngbs_2() { return this.active().effort; }
  __ng_3() { return (this.active().label); }
  __ngev_4($event: any) { return (() => this.setHovered(true))($event); }
  __ngev_5($event: any) { return (() => this.setHovered(false))($event); }
  __ngst_6() { return __agStyle({
                left: `${this.clampedSmooth()}%`,
                transform: `translateX(${this.overscrollPx().toFixed(2)}px)`,
              }, null); }
  __ngst_7() { return __agStyle(null, {
                  y: this.dragging() ? -3 : this.hovered() ? -1.5 : 0,
                  scale: this.dragging() ? 1.04 : 1,
                }); }
  __ng_8() { return (this.active().label); }
  __ng_9() { return (0); }
  __ng_10() { return (0); }
  __ng_11() { return (1); }
  __ng_12() { return (this.active().value); }
  __ng_13() { return (`${this.active().label} ${this.active().title}`); }
  __ngev_14($event: any) { return (this.handleTrackPointerDown)($event); }
  __ngev_15($event: any) { return (this.handleTrackPointerMove)($event); }
  __ngev_16($event: any) { return (this.handleTrackPointerUp)($event); }
  __ngev_17($event: any) { return (() => {
              this.setDragging(false);
              this.setDragPct(null);
            })($event); }
  __ngev_18($event: any) { return (this.handleKeyDown)($event); }
  __ngst_19() { return __agStyle({ transform: `translateX(${(this.overscrollPx() * 0.35).toFixed(2)}px)` }, null); }
  __ngst_20() { return __agStyle({
                  transform: `scaleX(${this.clampedSmooth() / 100})`,
                  transformOrigin: 'left center',
                }, null); }
  __nglist_21() {
    return (DETENTS || []).map((detent: any, __idx: number) => {
                const pos = detent.value * 100;
                const passed = pos <= this.clampedSmooth() + 0.5;
                return { __br: 0, detent, pos, passed, __idx };
              });
  }
  __ng_22(__r_22: any, __i_22: any) { return (cn(
                      'pointer-events-none absolute top-1/2 h-2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150',
                      __r_22.passed
                        ? 'bg-white/65 dark:bg-zinc-950/60'
                        : 'bg-[var(--fg-subtle)]/40'
                    )); }
  __ngst_23(__r_22: any, __i_22: any) { return __agStyle({ left: `${__r_22.pos}%` }, null); }
  __ngst_24() { return __agStyle({
                left: `${this.clampedSmooth()}%`,
                transform: `translateX(${this.overscrollPx().toFixed(2)}px)`,
              }, null); }
  __ng_25() { return (cn(
                  'flex h-full w-full items-center justify-center rounded-full bg-[var(--surface-elevated)] transition-shadow duration-150',
                  this.dragging()
                    ? 'shadow-[0_0_0_1.5px_rgba(24,24,27,0.42),0_4px_12px_rgba(0,0,0,0.16)] dark:shadow-[0_0_0_1.5px_rgba(244,244,245,0.6),0_4px_12px_rgba(0,0,0,0.45)]'
                    : 'shadow-[0_0_0_1px_rgba(24,24,27,0.22),0_2px_6px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_2px_6px_rgba(0,0,0,0.4)]'
                )); }
  __ngst_26() { return __agStyle(null, { scale: this.dragging() ? 1.12 : 1 }); }
  __nglist_27() {
    return (DETENTS || []).map((detent: any, idx: number) => {
              const isSelected = idx === this.selectedIndex();
              const pos = detent.value * 100;
              return { __br: 0, detent, idx, isSelected, pos };
            });
  }
  __ngev_28($event: any, __r_28: any, idx: any) { return (() => this.setSelectedIndex(__r_28.idx))($event); }
  __ng_29(__r_28: any, idx: any) { return (cn(
                    'font-mono-num absolute top-0 -translate-x-1/2 cursor-pointer rounded-[5px] px-1.5 py-0.5 text-[10.5px] transition-[color,background-color,transform] duration-150 active:scale-[0.975] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_28.isSelected
                      ? 'font-semibold text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ngst_30(__r_28: any, idx: any) { return __agStyle({ left: `${__r_28.pos}%` }, null); }
  __ng_31(__r_28: any, idx: any) { return (__r_28.detent.label); }
  __ngbs_32() { return this.active().title; }
  __ng_33() { return (this.active().topP); }
  __ng_34() { return (this.active().effort.toLowerCase()); }
  __ngst_35() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ng_36() { return (this.active().description); }
}
