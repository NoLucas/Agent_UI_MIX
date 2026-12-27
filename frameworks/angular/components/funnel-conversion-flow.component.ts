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
  "ArrowDownRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Filter": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const ArrowDownRight = "ArrowDownRight";
const Filter = "Filter";
const RotateCcw = "RotateCcw";
interface FunnelStage {
  id: string;
  label: string;
  count: number;
  stepRate: number | null;
  dropped: number;
  medianLatency: string;
  barColor: string;
  dotColor: string;
  insight: string;
}
const STAGES: FunnelStage[] = [
  {
    id: 'triggered',
    label: 'Triggered',
    count: 1240,
    stepRate: null,
    dropped: 0,
    medianLatency: '0.1s',
    barColor: 'bg-zinc-800/85 dark:bg-zinc-200/85',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
    insight: 'All incoming webhook, cron, and interactive runs admitted into the queue.',
  },
  {
    id: 'planned',
    label: 'Planned',
    count: 1190,
    stepRate: 96.0,
    dropped: 50,
    medianLatency: '1.4s',
    barColor: 'bg-sky-500/80 dark:bg-sky-400/80',
    dotColor: 'bg-sky-500',
    insight: '50 runs filtered pre-plan due to duplicate idempotency keys or missing scopes.',
  },
  {
    id: 'executed',
    label: 'Executed',
    count: 1105,
    stepRate: 92.9,
    dropped: 85,
    medianLatency: '18.6s',
    barColor: 'bg-indigo-500/80 dark:bg-indigo-400/80',
    dotColor: 'bg-indigo-500',
    insight: '85 runs stopped mid-execution after tool timeouts or human approval declines.',
  },
  {
    id: 'verified',
    label: 'Verified',
    count: 1064,
    stepRate: 96.3,
    dropped: 41,
    medianLatency: '2.3s',
    barColor: 'bg-emerald-500/85 dark:bg-emerald-400/85',
    dotColor: 'bg-emerald-500',
    insight: '41 outputs rejected by post-run schema assertions or safety policy checks.',
  },
];
const TOTAL_COUNT = STAGES[0].count;
const FINAL_COUNT = STAGES[STAGES.length - 1].count;
const OVERALL_PCT = Math.round((FINAL_COUNT / TOTAL_COUNT) * 1000) / 10;

@Component({
  selector: 'ag-funnel-conversion-flow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Filter\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Task Completion Funnel\n          </span></div><div class=\"flex items-center gap-2\"><span class=\"font-mono-num inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span>end-to-end\n          </span><button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Replay\n          </button></div></div><div class=\"flex flex-col\" (mouseleave)=\"__ngev_6($event)\">@for (__r_8 of __nglist_7(); track $index; let idx = $index) { @if (__ng_8(__r_8, idx)) { <div class=\"flex items-center justify-between px-2 py-1\"><div class=\"flex items-center gap-2\"><span class=\"ml-[5px] h-3.5 w-px bg-[var(--hairline-strong)]\"></span><span [attr.class]=\"__ng_9(__r_8, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_10(__r_8, idx))\" [innerHTML]=\"__lucideSvg(\"ArrowDownRight\")\"></span>{{ __ng_11(__r_8, idx) }}%\n                    </span><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\">−{{ __ng_12(__r_8, idx) }}dropped\n                    </span></div><span class=\"font-mono-num text-[10px] text-[var(--fg-subtle)]\">p50 {{ __ng_13(__r_8, idx) }}</span></div> }<button type=\"button\" [attr.aria-pressed]=\"__ng_14(__r_8, idx)\" (mouseenter)=\"__ngev_15($event, __r_8, idx)\" (focus)=\"__ngev_16($event, __r_8, idx)\" (blur)=\"__ngev_17($event, __r_8, idx)\" (click)=\"__ngev_18($event, __r_8, idx)\" [attr.class]=\"__ng_19(__r_8, idx)\"><div class=\"flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"__ng_20(__r_8, idx)\"></span><span class=\"text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_21(__r_8, idx) }}</span>@if (__ng_22(__r_8, idx)) { <span class=\"rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[9.5px] font-medium text-[var(--fg-subtle)]\">Pinned\n                      </span> }</div><div class=\"flex items-baseline gap-2\"><span class=\"font-mono-num text-[13px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_23(__r_8, idx) }}</span></span><span class=\"font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]\">{{ __ng_24(__r_8, idx) }}%\n                    </span></div></div><div class=\"relative h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_25(__r_8, idx)\" [attr.style]=\"__ngst_26(__r_8, idx)\">@if (__ng_27(__r_8, idx)) { <span class=\"ui-bar-shine pointer-events-none absolute inset-0\"></span> }</div></div></button> }</div><div class=\"surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5\"><div class=\"flex items-center justify-between gap-2 text-[11.5px]\"><span class=\"font-medium text-[var(--fg)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_28() }}</span></span><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\">{{ __ng_29() }}</span></div><p [attr.class]=\"__ng_30()\" [attr.style]=\"__ngst_31()\">{{ __ng_32() }}</p></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-zinc-800\\/85 { background-color:rgba(39, 39, 42, 0.85) }\n.bg-zinc-700 { background-color:#3f3f46 }\n.bg-sky-500\\/80 { background-color:rgba(14, 165, 233, 0.8) }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-indigo-500\\/80 { background-color:rgba(99, 102, 241, 0.8) }\n.bg-indigo-500 { background-color:#6366f1 }\n.bg-emerald-500\\/85 { background-color:rgba(16, 185, 129, 0.85) }\n.bg-emerald-500 { background-color:#10b981 }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-emerald-500 { color:#10b981 }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.rounded-full { border-radius:9999px }\n.bg-emerald-500\\/\\[0\\.09\\] { background-color:#10b981 }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-\\[2px\\] { padding-top:2px;padding-bottom:2px }\n.text-\\[11px\\] { font-size:11px }\n.text-emerald-700 { color:#047857 }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.py-1 { padding-top:4px;padding-bottom:4px }\n.ml-\\[5px\\] { margin-left:5px }\n.w-px { width:1px }\n.bg-\\[var\\(--hairline-strong\\)\\] { background-color:var(--hairline-strong) }\n.py-\\[1\\.5px\\] { padding-top:1.5px;padding-bottom:1.5px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.bg-\\[var\\(--surface-hover\\)\\] { background-color:var(--surface-hover) }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[10px\\] { font-size:10px }\n.w-full { width:100% }\n.cursor-pointer { cursor:pointer }\n.gap-1\\.5 { gap:6px }\n.rounded-\\[9px\\] { border-radius:9px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.text-left { text-align:left }\n.outline-none { outline:none }\n.hover\\:bg-\\[var\\(--surface-subtle\\)\\]:hover { background-color:var(--surface-subtle) }\n.opacity-50 { opacity:0.5 }\n.opacity-100 { opacity:1 }\n.h-2 { height:8px }\n.w-2 { width:8px }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.rounded-\\[4px\\] { border-radius:4px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[1px\\] { padding-top:1px;padding-bottom:1px }\n.text-\\[9\\.5px\\] { font-size:9.5px }\n.items-baseline { align-items:baseline }\n.w-11 { width:44px }\n.text-right { text-align:right }\n.relative { position:relative }\n.h-\\[8px\\] { height:8px }\n.overflow-hidden { overflow:hidden }"],
})
export class FunnelConversionFlowComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly hoveredId = signal<string | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly pinnedId = signal<string | null>(null);
  readonly setPinnedId = (__next: any) => { if (typeof __next === 'function') this.pinnedId.update(__next); else this.pinnedId.set(__next); };
  readonly replayNonce = signal(0);
  readonly setReplayNonce = (__next: any) => { if (typeof __next === 'function') this.replayNonce.update(__next); else this.replayNonce.set(__next); };
  readonly activeId = computed(() => (this.hoveredId() ?? this.pinnedId()));
  readonly activeStage = computed(() => (this.activeId() ? STAGES.find((s) => s.id === this.activeId()) ?? null : null));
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
  __ngic_1() { return "h-3.5 w-3.5 text-emerald-500"; }
  __ngnum_2() { const v = OVERALL_PCT; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (() => this.setReplayNonce((n) => n + 1))($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ngev_6($event: any) { return (() => this.setHoveredId(null))($event); }
  __nglist_7() {
    return (STAGES || []).map((stage: any, idx: number) => {
          const ratio = stage.count / TOTAL_COUNT;
          const totalSharePct = Math.round(ratio * 1000) / 10;
          const isActive = this.activeId() === stage.id;
          const isDimmed = this.activeId() !== null && !isActive;
          const { delay, duration } = laggedStagger(idx, STAGES.length, {
            lagRatio: 0.16,
            itemDuration: 0.42,
            maxTotalDelay: 0.22,
          });

          return { __br: 0, stage, idx, ratio, totalSharePct, isActive, isDimmed, delay, duration };
        });
  }
  __ng_8(__r_8: any, idx: any) { return (__r_8.stage.stepRate !== null); }
  __ng_9(__r_8: any, idx: any) { return (cn(
                        'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                        __r_8.isActive
                          ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                      )); }
  __ngic_10(__r_8: any, idx: any) { return "h-2.5 w-2.5 text-[var(--fg-subtle)]"; }
  __ng_11(__r_8: any, idx: any) { return (__r_8.stage.stepRate.toFixed(1)); }
  __ng_12(__r_8: any, idx: any) { return (__r_8.stage.dropped); }
  __ng_13(__r_8: any, idx: any) { return (__r_8.stage.medianLatency); }
  __ng_14(__r_8: any, idx: any) { return (this.pinnedId() === __r_8.stage.id); }
  __ngev_15($event: any, __r_8: any, idx: any) { return (() => this.setHoveredId(__r_8.stage.id))($event); }
  __ngev_16($event: any, __r_8: any, idx: any) { return (() => this.setHoveredId(__r_8.stage.id))($event); }
  __ngev_17($event: any, __r_8: any, idx: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_18($event: any, __r_8: any, idx: any) { return (() => this.setPinnedId((prev) => (prev === __r_8.stage.id ? null : __r_8.stage.id)))($event); }
  __ng_19(__r_8: any, idx: any) { return (cn(
                  'group flex w-full cursor-pointer flex-col gap-1.5 rounded-[9px] px-2.5 py-2 text-left transition-[background-color,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_8.isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-subtle)]',
                  __r_8.isDimmed ? 'opacity-50' : 'opacity-100'
                )); }
  __ng_20(__r_8: any, idx: any) { return (cn('h-2 w-2 rounded-full', __r_8.stage.dotColor)); }
  __ng_21(__r_8: any, idx: any) { return (__r_8.stage.label); }
  __ng_22(__r_8: any, idx: any) { return (this.pinnedId() === __r_8.stage.id); }
  __ngnum_23(__r_8: any, idx: any) { const v = __r_8.stage.count; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_24(__r_8: any, idx: any) { return (__r_8.totalSharePct.toFixed(1)); }
  __ng_25(__r_8: any, idx: any) { return (cn('relative h-full w-full overflow-hidden rounded-full', __r_8.stage.barColor)); }
  __ngst_26(__r_8: any, idx: any) { return __agStyle({ transformOrigin: 'left center' }, { scaleX: __r_8.ratio }); }
  __ng_27(__r_8: any, idx: any) { return (this.replayNonce() > 0); }
  __ngbs_28() { return this.activeStage() ? `${this.activeStage().label} stage insight` : 'Pipeline summary'; }
  __ng_29() { return (this.activeStage()
              ? this.activeStage().stepRate !== null
                ? `${this.activeStage().stepRate.toFixed(1)}% step retention · p50 ${this.activeStage().medianLatency}`
                : `Intake baseline · p50 ${this.activeStage().medianLatency}`
              : '1,064 / 1,240 verified · 176 dropped'); }
  __ng_30() { return (cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              this.activeStage() ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )); }
  __ngst_31() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } }); }
  __ng_32() { return (this.activeStage()
              ? this.activeStage().insight
              : 'Hover or click any stage to inspect drop-off root causes and median gate latency.'); }
}
