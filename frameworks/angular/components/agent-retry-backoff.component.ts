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
  "AlertTriangle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RefreshCw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
function __ngEsc(s: any): string { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function __ngFlatKids(kids: any[]): string {
  const out: string[] = [];
  const walk = (x: any) => {
    if (x === null || x === undefined || typeof x === 'boolean') return;
    if (Array.isArray(x)) x.forEach(walk);
    else if (typeof x === 'object' && '__agHtml' in x) out.push(x.__agHtml);
    else out.push(__ngEsc(x));
  };
  kids.forEach(walk);
  return out.join('');
}
function __ngH(tag: any, props?: Record<string, any> | null, children: any[] = []): { __agHtml: string } {
  const p = props || {};
  const inner = __ngFlatKids(children);
  if (tag === '#frag') return { __agHtml: inner };
  if (typeof tag === 'string' && (tag.startsWith('lucide:') || __LUCIDE_ICONS[tag])) {
    const ic = tag.startsWith('lucide:') ? tag.slice(7) : tag;
    const nodes = __LUCIDE_ICONS[ic] || [];
    const svgIn = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return { __agHtml: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${__ngEsc(p.class || '')}">${svgIn}</svg>` };
  }
  if (typeof tag === 'string' && tag.startsWith('prim:')) {
    const pn = tag.slice(5);
    if (pn === 'StatusPill') { const s = p.status ?? 'queued'; return { __agHtml: `<span class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-[var(--surface-muted)]">${__ngEsc(s)}</span>` }; }
    if (pn === 'AnimatedCost') return { __agHtml: `<span class="font-mono-num">$${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>` };
    if (pn === 'AnimatedCount') return { __agHtml: `<span class="font-mono-num">${__ngEsc(p.prefix ?? '')}${typeof p.value === 'number' ? p.value.toLocaleString('en-US') : __ngEsc(p.value ?? '')}${__ngEsc(p.suffix ?? '')}</span>` };
    if (pn === 'FoldPanel') return { __agHtml: p.open ? `<div class="${__ngEsc(p.class || '')}">${inner}</div>` : '' };
    if (pn === 'ToolBadgeCluster') return { __agHtml: `<span class="inline-flex items-center gap-1">${(p.tools || []).map((t: any) => `<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">${__ngEsc(t)}</span>`).join('')}</span>` };
    return { __agHtml: `<span class="${__ngEsc(p.class || '')}">${inner || __ngEsc(p.text ?? p.label ?? '')}</span>` };
  }
  const tName = typeof tag === 'string' ? tag : 'span';
  const attrStr = Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== false && typeof v !== 'function').map(([k, v]) => v === true ? k : `${k}="${__ngEsc(v)}"`).join(' ');
  return { __agHtml: `<${tName}${attrStr ? ' ' + attrStr : ''}>${inner}</${tName}>` };
}
const AlertTriangle = "AlertTriangle";
const ChevronRight = "ChevronRight";
const Clock = "Clock";
const RefreshCw = "RefreshCw";
const RotateCcw = "RotateCcw";
type Phase =
  | 'primary-calling'
  | 'primary-429'
  | 'backoff-wait'
  | 'retry-calling'
  | 'retry-429'
  | 'fallback-calling'
  | 'fallback-ok';
interface WaterfallRow {
  id: string;
  label: string;
  model: string;
  detail: string;
  traceHeader: string;
  kind: 'primary' | 'backoff' | 'retry' | 'fallback';
}
const ROWS: WaterfallRow[] = [
  {
    id: 'primary',
    label: 'Primary Request',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · token bucket exhausted',
    traceHeader: 'http=429 · x-ratelimit-remaining-tokens=0 · retry-after=800ms',
    kind: 'primary',
  },
  {
    id: 'backoff',
    label: 'Exponential Backoff',
    model: '0.8s jitter',
    detail: '2^0 × 750ms + 50ms decorrelated jitter',
    traceHeader: 'policy=exp_backoff_v2 · base=750ms · jitter=+50ms',
    kind: 'backoff',
  },
  {
    id: 'retry',
    label: 'Retry Attempt #1',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · quota window still saturated',
    traceHeader: 'http=429 · attempt=2/2 · circuit=open_to_fallback',
    kind: 'retry',
  },
  {
    id: 'fallback',
    label: 'Model Fallback',
    model: 'Sonnet 5.5',
    detail: 'Context preserved · 1,420 tokens streamed cleanly',
    traceHeader: 'http=200 · fallback_route=sonnet-5.5 · ttft=184ms',
    kind: 'fallback',
  },
];
const BACKOFF_MS = 800;

@Component({
  selector: 'ag-agent-retry-backoff',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"RefreshCw\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Retry &amp;amp; Fallback\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">·{{ __ng_2() }}<span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span></span></div><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Simulate 429\n          </button></div><div class=\"surface-inset divide-y divide-[var(--hairline)] overflow-hidden\">@for (__r_8 of __nglist_7(); track $index; let __i_8 = $index) { <div [attr.class]=\"__ng_8(__r_8, __i_8)\"><button type=\"button\" (click)=\"__ngev_9($event, __r_8, __i_8)\" [attr.class]=\"__ng_10(__r_8, __i_8)\"><div class=\"flex min-w-0 items-start gap-2\"><span [attr.class]=\"__ng_11(__r_8, __i_8)\" [attr.style]=\"__ngst_12(__r_8, __i_8)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_13(__r_8, __i_8))\" [innerHTML]=\"__lucideSvg(\"ChevronRight\")\"></span></span><div class=\"min-w-0\"><div class=\"flex items-center gap-2\"><span class=\"text-[12.5px] font-medium text-[var(--fg)]\">@if (__ng_14(__r_8, __i_8)) { <span>{{ __ng_15(__r_8, __i_8) }}</span> } @else { {{ __ng_16(__r_8, __i_8) }} }</span><span class=\"font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)]\">{{ __ng_17(__r_8, __i_8) }}</span></div><p class=\"mt-0.5 truncate text-[11px] text-[var(--fg-muted)]\">{{ __ng_18(__r_8, __i_8) }}</p></div></div><div class=\"flex shrink-0 items-center gap-2.5\">{{ __ng_19(__r_8, __i_8) }}<span class=\"font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]\">{{ __ng_20(__r_8, __i_8) }}</span></div></button>@if (__ng_21(__r_8, __i_8)) { <div class=\"mt-2 pl-5.5\"><div class=\"h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_22(__r_8, __i_8)\" [attr.style]=\"__ngst_23(__r_8, __i_8)\"></div></div></div> }<div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_24(__r_8, __i_8)\"><div class=\"ag-fold-inner\"><div class=\"mt-2 ml-5.5 flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-muted)] px-2.5 py-1.5\"><span class=\"font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]\">{{ __ng_25(__r_8, __i_8) }}</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_26($event, __r_8, __i_8)\">{{ __ngcpl_27(__r_8, __i_8) }}</button></div></div></div></div> }</div><div class=\"mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11px]\"><span class=\"text-[var(--fg-muted)]\">{{ __ng_28() }}</span><span class=\"font-mono-num text-[var(--fg-subtle)]\">Total <span class=\"font-mono-num\">{{ __ngnum_29() }}</span></span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentRetryBackoffComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly phase = signal<Phase>('primary-calling');
  readonly setPhase = (__next: any) => { if (typeof __next === 'function') this.phase.update(__next); else this.phase.set(__next); };
  readonly runId = signal(0);
  readonly setRunId = (__next: any) => { if (typeof __next === 'function') this.runId.update(__next); else this.runId.set(__next); };
  readonly backoffProgress = signal(0);
  readonly setBackoffProgress = (__next: any) => { if (typeof __next === 'function') this.backoffProgress.update(__next); else this.backoffProgress.set(__next); };
  readonly expandedId = signal<string | null>(null);
  readonly setExpandedId = (__next: any) => { if (typeof __next === 'function') this.expandedId.update(__next); else this.expandedId.set(__next); };
  readonly phaseOrder = computed(() => ({
    'primary-calling': 0,
    'primary-429': 1,
    'backoff-wait': 2,
    'retry-calling': 3,
    'retry-429': 4,
    'fallback-calling': 5,
    'fallback-ok': 6,
  }));
  readonly currentIdx = computed(() => (this.phaseOrder()[this.phase()]));
  readonly remainingSec = computed(() => (Math.max(0, ((1 - this.backoffProgress()) * BACKOFF_MS) / 1000)));
  readonly recovered = computed(() => (this.phase() === 'fallback-ok'));
  readonly getRowState = (kind: WaterfallRow['kind']): 'pending' | 'active' | 'failed' | 'done' => {
    if (kind === 'primary') return this.currentIdx() === 0 ? 'active' : 'failed';
    if (kind === 'backoff') {
      if (this.currentIdx() < 2) return 'pending';
      return this.currentIdx() === 2 ? 'active' : 'done';
    }
    if (kind === 'retry') {
      if (this.currentIdx() < 3) return 'pending';
      return this.currentIdx() === 3 ? 'active' : 'failed';
    }
    if (this.currentIdx() < 5) return 'pending';
    return this.currentIdx() === 5 ? 'active' : 'done';
  };
  readonly replay = () => {
    this.setExpandedId(null);
    this.setRunId((k) => k + 1);
  };
  readonly headerStatus = computed(() => (this.recovered()
    ? 'Recovered via Sonnet'
    : this.phase() === 'backoff-wait'
      ? `Backoff ${this.remainingSec().toFixed(1)}s`
      : this.phase() === 'fallback-calling'
        ? 'Routing to fallback…'
        : 'Handling 429 burst…'));
  constructor() {
    effect((onCleanup) => {
      void ([this.runId()]); const __cleanup = (() => {
    this.setPhase('primary-calling');
    this.setBackoffProgress(0);

    const timers: number[] = [];
    let rafId: number | null = null;

    timers.push(window.setTimeout(() => this.setPhase('primary-429'), 360));

    timers.push(
      window.setTimeout(() => {
        this.setPhase('backoff-wait');
        const start = performance.now();
        const stepFrame = (now: number) => {
          const ratio = Math.min(1, (now - start) / BACKOFF_MS);
          this.setBackoffProgress(ratio);
          if (ratio < 1) {
            rafId = window.requestAnimationFrame(stepFrame);
          }
        };
        rafId = window.requestAnimationFrame(stepFrame);
      }, 720)
    );

    timers.push(
      window.setTimeout(() => {
        this.setBackoffProgress(1);
        this.setPhase('retry-calling');
      }, 720 + BACKOFF_MS + 60)
    );

    timers.push(window.setTimeout(() => this.setPhase('retry-429'), 720 + BACKOFF_MS + 460));
    timers.push(window.setTimeout(() => this.setPhase('fallback-calling'), 720 + BACKOFF_MS + 820));
    timers.push(window.setTimeout(() => this.setPhase('fallback-ok'), 720 + BACKOFF_MS + 1320));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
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
  __ngic_1() { return cn(
                'h-3.5 w-3.5 transition-colors duration-200',
                this.recovered()
                  ? 'text-emerald-500'
                  : this.phase() === 'backoff-wait'
                    ? 'text-amber-500'
                    : 'text-sky-500'
              ); }
  __ng_2() { return (' '); }
  __ngbs_3() { return this.headerStatus(); }
  __ngb_4() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_5($event: any) { return (this.replay)($event); }
  __ngic_6() { return "h-3 w-3"; }
  __nglist_7() {
    return (ROWS || []).map((row: any, __idx: number) => {
            const state = this.getRowState(row.kind);
            const isBackoff = row.kind === 'backoff';
            const isExpanded = this.expandedId() === row.id && state !== 'pending';

            const badge =
              state === 'pending' ? (
                __ngH("span", { "class": "font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1.5px] text-[10px] text-[var(--fg-subtle)]" }, ["QUEUED "])
              ) : state === 'active' ? (
                __ngH("span", { "class": "inline-flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-sky-600 dark:text-sky-400" }, [__ngH("prim:RaySpinner", { "size": 11 }, []), isBackoff ? `${this.remainingSec().toFixed(1)}s` : 'Calling'])
              ) : state === 'failed' ? (
                __ngH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-rose-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-rose-600 dark:text-rose-400" }, [__ngH("lucide:AlertTriangle", { "class": "h-2.5 w-2.5" }, []), "429 "])
              ) : isBackoff ? (
                __ngH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-amber-500/12 px-1.5 py-[1.5px] text-[10px] font-medium text-amber-700 dark:text-amber-300" }, [__ngH("lucide:Clock", { "class": "h-2.5 w-2.5" }, []), "0.8s "])
              ) : (
                __ngH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400" }, [__ngH("prim:DrawCheckCircle", { "checked": true, "size": 12, "class": "bg-emerald-500 dark:bg-emerald-500" }, []), "200 OK "])
              );

            const timing =
              state === 'pending'
                ? '—'
                : row.kind === 'primary'
                  ? '142ms'
                  : row.kind === 'backoff'
                    ? state === 'active'
                      ? `${Math.round(this.backoffProgress() * BACKOFF_MS)}ms`
                      : '800ms'
                    : row.kind === 'retry'
                      ? '168ms'
                      : state === 'done'
                        ? '312ms'
                        : '…';

            return { __br: 0, row, state, isBackoff, isExpanded, badge, timing, __idx };
          });
  }
  __ng_8(__r_8: any, __i_8: any) { return (cn(
                  'relative px-3.5 py-2.5 transition-[background-color,opacity] duration-150',
                  __r_8.state === 'pending' && 'opacity-50',
                  __r_8.state === 'active' && 'bg-[var(--surface-hover)]'
                )); }
  __ngev_9($event: any, __r_8: any, __i_8: any) { return (() =>
                    __r_8.state !== 'pending' && this.setExpandedId((id) => (id === __r_8.row.id ? null : __r_8.row.id)))($event); }
  __ng_10(__r_8: any, __i_8: any) { return (cn(
                    'flex w-full items-center justify-between gap-2 text-left outline-none',
                    __r_8.state !== 'pending' ? 'cursor-pointer' : 'cursor-default'
                  )); }
  __ng_11(__r_8: any, __i_8: any) { return (cn(
                        'mt-[3px] inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-[var(--fg-subtle)]',
                        __r_8.state === 'pending' && 'opacity-30'
                      )); }
  __ngst_12(__r_8: any, __i_8: any) { return __agStyle(null, { rotate: __r_8.isExpanded ? 90 : 0 }); }
  __ngic_13(__r_8: any, __i_8: any) { return "h-3 w-3"; }
  __ng_14(__r_8: any, __i_8: any) { return (__r_8.state === 'active'); }
  __ng_15(__r_8: any, __i_8: any) { return (__r_8.row.label); }
  __ng_16(__r_8: any, __i_8: any) { return (__r_8.row.label); }
  __ng_17(__r_8: any, __i_8: any) { return (__r_8.row.model); }
  __ng_18(__r_8: any, __i_8: any) { return (__r_8.row.detail); }
  __ng_19(__r_8: any, __i_8: any) { return (__r_8.badge); }
  __ng_20(__r_8: any, __i_8: any) { return (__r_8.timing); }
  __ng_21(__r_8: any, __i_8: any) { return (__r_8.isBackoff); }
  __ng_22(__r_8: any, __i_8: any) { return (cn(
                          'h-full origin-left rounded-full transition-colors duration-200',
                          __r_8.state === 'done' ? 'bg-amber-500/75' : 'bg-amber-500'
                        )); }
  __ngst_23(__r_8: any, __i_8: any) { return __agStyle(null, {
                          scaleX:
                            __r_8.state === 'pending'
                              ? 0
                              : __r_8.state === 'done'
                                ? 1
                                : this.backoffProgress(),
                        }); }
  __ngfp_24(__r_8: any, __i_8: any) { return (__r_8.isExpanded) ? 'true' : 'false'; }
  __ng_25(__r_8: any, __i_8: any) { return (__r_8.row.traceHeader); }
  __ngcp_26(e: any, __r_8: any, __i_8: any) { e?.stopPropagation?.(); this.__copyText(__r_8.row.traceHeader); }
  __ngcpl_27(__r_8: any, __i_8: any) { return this.__copiedKey() === (__r_8.row.traceHeader) ? 'Copied' : ("Copy"); }
  __ng_28() { return (this.recovered()
              ? 'Zero context lost · fallback circuit verified'
              : 'Automatic fallback armed after 1 primary retry'); }
  __ngnum_29() { const v = this.recovered() ? 1422 : this.currentIdx() >= 3 ? 1110 : 142; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
}
