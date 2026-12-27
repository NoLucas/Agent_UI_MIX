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
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Flame": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Zap": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Flame = "Flame";
const Layers = "Layers";
const Zap = "Zap";
interface PrefixBlock {
  id: string;
  label: string;
  tokens: number;
  hash: string;
  cacheable: boolean;
}
const PREFIX_BLOCKS: PrefixBlock[] = [
  { id: 'system', label: 'System prompt', tokens: 8_400, hash: '4a9c', cacheable: true },
  { id: 'tools', label: 'Tool schemas', tokens: 24_600, hash: '7e12', cacheable: true },
  { id: 'repo', label: 'Repo context', tokens: 36_200, hash: '9b04', cacheable: true },
  { id: 'history', label: 'Turn history', tokens: 13_200, hash: '2f8a', cacheable: true },
  { id: 'turn', label: 'Live prompt', tokens: 15_600, hash: 'e3d1', cacheable: false },
];
const CACHEABLE_COUNT = PREFIX_BLOCKS.filter((b) => b.cacheable).length;
const TOTAL_TOKENS = PREFIX_BLOCKS.reduce((sum, b) => sum + b.tokens, 0);
const COST_PER_TOKEN = 15 / 1_000_000;
const CACHE_DISCOUNT = 0.9;

@Component({
  selector: 'ag-context-cache-inspector',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Layers\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Context Cache Inspector\n            </span><span [attr.class]=\"__ng_2()\" [attr.style]=\"__ngst_3()\">@if (__ng_4()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Warming prefix</span> } @else { @if (__ng_5()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span class=\"font-mono-num\">TTL {{ __ng_6() }}</span> } @else { {{ __ng_7() }} } }</span></div><div class=\"flex items-center gap-1.5\">@if (__ng_8()) { <button type=\"button\" [attr.class]=\"__ngb_9()\" (click)=\"__ngev_10($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"Flame\")\"></span>Invalidate\n              </button> } @else { @if (__ng_12()) { <button type=\"button\" [attr.class]=\"__ngb_13()\" (click)=\"__ngev_14($event)\">Invalidate\n                  </button> }<button type=\"button\" [attr.class]=\"__ngb_15()\" [disabled]=\"__ng_16()\" (click)=\"__ngev_17($event)\">@if (__ng_18()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_19())\" [innerHTML]=\"__lucideSvg(\"Zap\")\"></span> }Warm cache\n                </button> }</div></div><div class=\"mb-3.5 flex flex-wrap items-end justify-between gap-3\"><div><div class=\"flex items-baseline gap-1.5\"><span class=\"text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_20() }}</span></span><span class=\"text-[12px] text-[var(--fg-subtle)]\">prefix hit rate</span></div><div class=\"font-mono-num mt-0.5 flex items-center gap-2 text-[11px] text-[var(--fg-muted)]\"><span class=\"inline-flex items-center gap-1\"><span class=\"h-1.5 w-1.5 rounded-full bg-emerald-500\"></span><span class=\"font-mono-num\">{{ __ngnum_21() }}</span></span><span class=\"text-[var(--fg-subtle)]\">·</span><span class=\"inline-flex items-center gap-1 text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500\"></span><span class=\"font-mono-num\">{{ __ngnum_22() }}</span></span></div></div><div class=\"text-right\"><div class=\"flex items-baseline justify-end gap-1.5\"><span class=\"rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\">−90% prefix\n              </span><span class=\"text-[15px] font-medium tracking-[-0.02em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_23() }}</span></span><span class=\"text-[11px] text-[var(--fg-subtle)]\">saved</span></div><div class=\"font-mono-num mt-0.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_24() }}</span>/ turn · 98.0k prompt\n            </div></div></div><div class=\"flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]\">@for (__r_26 of __nglist_25(); track $index; let idx = $index) { <span><div (mouseenter)=\"__ngev_26($event, __r_26, idx)\" (mouseleave)=\"__ngev_27($event, __r_26, idx)\" (click)=\"__ngev_28($event, __r_26, idx)\" [attr.class]=\"__ng_29(__r_26, idx)\" [attr.style]=\"__ngst_30(__r_26, idx)\"></div></span> }</div><div class=\"surface-inset mt-3.5 grid grid-cols-1 divide-y divide-[var(--hairline)] overflow-hidden sm:grid-cols-5 sm:divide-x sm:divide-y-0\">@for (__r_32 of __nglist_31(); track $index; let idx = $index) { <button type=\"button\" [attr.disabled]=\"__ng_32(__r_32, idx)\" (click)=\"__ngev_33($event, __r_32, idx)\" (mouseenter)=\"__ngev_34($event, __r_32, idx)\" (mouseleave)=\"__ngev_35($event, __r_32, idx)\" [attr.class]=\"__ng_36(__r_32, idx)\"><div class=\"flex items-center justify-between gap-1\"><span [attr.class]=\"__ng_37(__r_32, idx)\">{{ __ng_38(__r_32, idx) }}</span><span class=\"font-mono-code text-[9.5px] text-[var(--fg-subtle)]\">#{{ __ng_39(__r_32, idx) }}</span></div><span class=\"mt-1.5 truncate text-[11.5px] font-medium text-[var(--fg)]\">{{ __ng_40(__r_32, idx) }}</span><span class=\"font-mono-num mt-0.5 text-[11px] text-[var(--fg-muted)]\">{{ __ng_41(__r_32, idx) }}k tok\n                </span></button> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-emerald-600 { color:#059669 }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.rounded-\\[5px\\] { border-radius:5px }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[1\\.5px\\] { padding-top:1.5px;padding-bottom:1.5px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.bg-sky-500\\/\\[0\\.09\\] { background-color:#0ea5e9 }\n.text-sky-600 { color:#0284c7 }\n.bg-emerald-500\\/\\[0\\.09\\] { background-color:#10b981 }\n.text-emerald-700 { color:#047857 }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.bg-emerald-500 { background-color:#10b981 }\n.gap-1\\.5 { gap:6px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.mb-3\\.5 { margin-bottom:14px }\n.items-end { align-items:flex-end }\n.gap-3 { gap:12px }\n.items-baseline { align-items:baseline }\n.text-\\[22px\\] { font-size:22px }\n.tracking-\\[-0\\.03em\\] { letter-spacing:-0.03em }\n.text-\\[12px\\] { font-size:12px }\n.mt-0\\.5 { margin-top:2px }\n.text-\\[11px\\] { font-size:11px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.rounded-full { border-radius:9999px }\n.bg-zinc-400 { background-color:#a1a1aa }\n.text-right { text-align:right }\n.justify-end { justify-content:flex-end }\n.py-\\[1px\\] { padding-top:1px;padding-bottom:1px }\n.text-\\[10px\\] { font-size:10px }\n.text-\\[15px\\] { font-size:15px }\n.tracking-\\[-0\\.02em\\] { letter-spacing:-0.02em }\n.h-\\[9px\\] { height:9px }\n.w-full { width:100% }\n.gap-\\[2px\\] { gap:2px }\n.overflow-hidden { overflow:hidden }\n.p-\\[1\\.5px\\] { padding:1.5px }"],
})
export class ContextCacheInspectorComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly warmTimersRef: { current: any } = { current: [] };
  readonly cachedPrefixCount = signal<number>(CACHEABLE_COUNT);
  readonly setCachedPrefixCount = (__next: any) => { if (typeof __next === 'function') this.cachedPrefixCount.update(__next); else this.cachedPrefixCount.set(__next); };
  readonly isWarming = signal(false);
  readonly setIsWarming = (__next: any) => { if (typeof __next === 'function') this.isWarming.update(__next); else this.isWarming.set(__next); };
  readonly ttlSec = signal(284);
  readonly setTtlSec = (__next: any) => { if (typeof __next === 'function') this.ttlSec.update(__next); else this.ttlSec.set(__next); };
  readonly hoveredId = signal<string | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly clearWarmTimers = () => {
    this.warmTimersRef.current.forEach((id) => window.clearTimeout(id));
    this.warmTimersRef.current = [];
  };
  readonly handleInvalidate = () => {
    this.clearWarmTimers();
    this.setIsWarming(false);
    this.setCachedPrefixCount(0);
    this.setTtlSec(0);
  };
  readonly handleWarm = () => {
    this.clearWarmTimers();
    this.setIsWarming(true);
    const start = this.cachedPrefixCount();
    const steps = CACHEABLE_COUNT - start;

    if (steps <= 0) {
      this.setIsWarming(false);
      this.setTtlSec(300);
      return;
    }

    for (let i = 1; i <= steps; i++) {
      const timer = window.setTimeout(() => {
        this.setCachedPrefixCount(start + i);
        if (i === steps) {
          this.setIsWarming(false);
          this.setTtlSec(300);
        }
      }, i * 165);
      this.warmTimersRef.current.push(timer);
    }
  };
  readonly handleBlockClick = (index: number, cacheable: boolean) => {
    if (!cacheable || this.isWarming()) return;
    if (index < this.cachedPrefixCount()) {
      this.setCachedPrefixCount(index);
      if (index === 0) this.setTtlSec(0);
    } else {
      this.setCachedPrefixCount(index + 1);
      this.setTtlSec(300);
    }
  };
  readonly cachedTokens = computed(() => (PREFIX_BLOCKS.reduce(
    (sum, block, idx) => sum + (block.cacheable && idx < this.cachedPrefixCount() ? block.tokens : 0),
    0
  )));
  readonly uncachedTokens = computed(() => (TOTAL_TOKENS - this.cachedTokens()));
  readonly hitRatePct = computed(() => (Math.round((this.cachedTokens() / TOTAL_TOKENS) * 100)));
  readonly baselineCost = computed(() => (TOTAL_TOKENS * COST_PER_TOKEN));
  readonly savedPerTurn = computed(() => (this.cachedTokens() * COST_PER_TOKEN * CACHE_DISCOUNT));
  readonly effectiveCost = computed(() => (this.baselineCost() - this.savedPerTurn()));
  readonly isFullyWarm = computed(() => (this.cachedPrefixCount() === CACHEABLE_COUNT && !this.isWarming()));
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => this.clearWarmTimers();
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.cachedPrefixCount(), this.isWarming()]); const __cleanup = (() => {
    if (this.cachedPrefixCount() === 0 || this.isWarming()) return;
    const id = window.setInterval(() => {
      this.setTtlSec((s) => (s > 1 ? s - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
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
  __ngic_1() { return "h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"; }
  __ng_2() { return (cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  this.isWarming()
                    ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                    : this.cachedPrefixCount() > 0
                      ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                      : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                )); }
  __ngst_3() { return __agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.15, ease: EASE_OUT_FAST },
                }); }
  __ng_4() { return (this.isWarming()); }
  __ng_5() { return (this.cachedPrefixCount() > 0); }
  __ng_6() { return (formatDuration(this.ttlSec())); }
  __ng_7() { return ('Cold miss'); }
  __ng_8() { return (this.isFullyWarm()); }
  __ngb_9() { return this.__btnCls("danger", "xs", ""); }
  __ngev_10($event: any) { return (this.handleInvalidate)($event); }
  __ngic_11() { return "h-3 w-3"; }
  __ng_12() { return (this.cachedPrefixCount() > 0 && !this.isWarming()); }
  __ngb_13() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_14($event: any) { return (this.handleInvalidate)($event); }
  __ngb_15() { return this.__btnCls("sky", "xs", ""); }
  __ng_16() { return (this.isWarming()); }
  __ngev_17($event: any) { return (this.handleWarm)($event); }
  __ng_18() { return (this.isWarming()); }
  __ngic_19() { return "h-3 w-3"; }
  __ngnum_20() { const v = this.hitRatePct(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngnum_21() { const v = Number((this.cachedTokens() / 1000).toFixed(1)); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"k cached"}`; }
  __ngnum_22() { const v = Number((this.uncachedTokens() / 1000).toFixed(1)); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"k uncached"}`; }
  __ngnum_23() { const v = this.savedPerTurn(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngnum_24() { const v = this.effectiveCost(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __nglist_25() {
    return (PREFIX_BLOCKS || []).map((block: any, idx: number) => {
            const isCached = block.cacheable && idx < this.cachedPrefixCount();
            const widthPct = (block.tokens / TOTAL_TOKENS) * 100;
            const dimmed = this.hoveredId() !== null && this.hoveredId() !== block.id;

            return { __br: 0, block, idx, isCached, widthPct, dimmed };
          });
  }
  __ngev_26($event: any, __r_26: any, idx: any) { return (() => this.setHoveredId(__r_26.block.id))($event); }
  __ngev_27($event: any, __r_26: any, idx: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_28($event: any, __r_26: any, idx: any) { return (() => this.handleBlockClick(__r_26.idx, __r_26.block.cacheable))($event); }
  __ng_29(__r_26: any, idx: any) { return (cn(
                    'h-full rounded-full transition-colors duration-200',
                    __r_26.block.cacheable ? 'cursor-pointer' : 'cursor-default',
                    __r_26.isCached
                      ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                      : __r_26.block.cacheable
                        ? 'bg-amber-500/55 dark:bg-amber-400/50'
                        : 'bg-zinc-400/60 dark:bg-zinc-500/55'
                  )); }
  __ngst_30(__r_26: any, idx: any) { return __agStyle({ width: `${__r_26.widthPct}%` }, { opacity: __r_26.dimmed ? 0.35 : 1 }); }
  __nglist_31() {
    return (PREFIX_BLOCKS || []).map((block: any, idx: number) => {
            const isCached = block.cacheable && idx < this.cachedPrefixCount();
            const isHovered = this.hoveredId() === block.id;

            return { __br: 0, block, idx, isCached, isHovered };
          });
  }
  __ng_32(__r_32: any, idx: any) { return (!__r_32.block.cacheable || this.isWarming()); }
  __ngev_33($event: any, __r_32: any, idx: any) { return (() => this.handleBlockClick(__r_32.idx, __r_32.block.cacheable))($event); }
  __ngev_34($event: any, __r_32: any, idx: any) { return (() => this.setHoveredId(__r_32.block.id))($event); }
  __ngev_35($event: any, __r_32: any, idx: any) { return (() => this.setHoveredId(null))($event); }
  __ng_36(__r_32: any, idx: any) { return (cn(
                  'flex flex-col px-2.5 py-2.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  __r_32.block.cacheable ? 'cursor-pointer' : 'cursor-default',
                  __r_32.isHovered && 'bg-[var(--surface-hover)]'
                )); }
  __ng_37(__r_32: any, idx: any) { return (cn(
                      'inline-flex items-center rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium tracking-[0.02em] uppercase',
                      __r_32.isCached
                        ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400'
                        : __r_32.block.cacheable
                          ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )); }
  __ng_38(__r_32: any, idx: any) { return (__r_32.isCached ? 'Hit' : __r_32.block.cacheable ? 'Miss' : 'Live'); }
  __ng_39(__r_32: any, idx: any) { return (__r_32.block.hash); }
  __ng_40(__r_32: any, idx: any) { return (__r_32.block.label); }
  __ng_41(__r_32: any, idx: any) { return ((__r_32.block.tokens / 1000).toFixed(1)); }
}
