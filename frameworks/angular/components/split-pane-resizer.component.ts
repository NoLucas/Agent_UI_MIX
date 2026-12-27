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
  "Columns2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Columns2 = "Columns2";
const Cpu = "Cpu";
const FileText = "FileText";
const RotateCcw = "RotateCcw";
const MIN_RATIO = 24;
const MAX_RATIO = 76;
const DEFAULT_RATIO = 50;
const SPEC_CONSTRAINTS = [
  { key: 'schema', value: 'strict_json · v2.4' },
  { key: 'budget_cap', value: '$0.25 / run' },
  { key: 'citations', value: 'inline source refs required' },
  { key: 'fallback', value: 'escalate if confidence < 0.85' },
];
const OUTPUT_CHECKS = [
  { id: 'c1', label: 'Tier delta validated against Stripe catalog', meta: '0 drift' },
  { id: 'c2', label: 'Proration edge cases covered across 4 currencies', meta: '12/12' },
  { id: 'c3', label: 'Migration SQL dry-run verified on replica', meta: '18ms' },
];
const OUTPUT_SUMMARY_JSON = JSON.stringify(
  {
    rollout_readiness: 'approved',
    confidence: 0.96,
    summary:
      'All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.',
  },
  null,
  2
);

@Component({
  selector: 'ag-split-pane-resizer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Columns2\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Split Pane Resizer\n          </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">· Drag divider or double-click to snap 50/50\n          </span></div><div class=\"flex items-center gap-1.5\"><span [attr.class]=\"__ng_2()\"><span>{{ __ng_3() }}%</span><span class=\"text-[var(--fg-subtle)]\">/</span><span>{{ __ng_4() }}%</span></span>@if (__ng_5()) { <button type=\"button\" [attr.class]=\"__ngb_6()\" (click)=\"__ngev_7($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>50/50\n            </button> }</div></div><div [attr.class]=\"__ng_9()\"><section aria-label=\"Prompt Spec\" class=\"flex min-w-0 shrink-0 grow-0 flex-col bg-[var(--surface)]\" [attr.style]=\"__ngst_10()\"><div class=\"flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5\"><div class=\"flex min-w-0 items-center gap-1.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"FileText\")\"></span><span class=\"truncate text-[11.5px] font-medium text-[var(--fg)]\">Prompt Spec\n              </span><span class=\"font-mono-code hidden rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)] sm:inline\">v2.4\n              </span></div><span class=\"font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]\">318 tok\n            </span></div><div class=\"flex flex-1 flex-col gap-3 overflow-y-auto p-3.5\"><div><p class=\"text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase\">System Directive\n              </p><p class=\"mt-1 text-[12px] leading-[1.55] text-[var(--fg-muted)]\">Audit the upcoming{{ __ng_12() }}<span class=\"font-mono-code text-[11px] text-[var(--fg)]\">pricing_v3</span>{{ __ng_13() }}tier table, verify Stripe proration parity, and emit a deterministic rollout summary.\n              </p></div><div><p class=\"mb-1.5 text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase\">Guardrails\n              </p><div class=\"divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]\">@for (item of (__ng_14() || []); track $index; let __i_14 = $index) { <div class=\"flex items-baseline justify-between gap-2 py-1.5\"><span class=\"font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_15(item, __i_14) }}</span><span class=\"font-mono-code truncate text-[10.5px] text-[var(--fg)]\">{{ __ng_16(item, __i_14) }}</span></div> }</div></div></div></section><span><div role=\"separator\" [attr.tabIndex]=\"__ng_17()\" aria-label=\"Resize Prompt Spec and Live Output panes\" aria-orientation=\"vertical\" [attr.aria-valuenow]=\"__ng_18()\" [attr.aria-valuemin]=\"__ng_19()\" [attr.aria-valuemax]=\"__ng_20()\" (pointerdown)=\"__ngev_21($event)\" (pointermove)=\"__ngev_22($event)\" (pointerup)=\"__ngev_23($event)\" (pointercancel)=\"__ngev_24($event)\" (dblclick)=\"__ngev_25($event)\" (keydown)=\"__ngev_26($event)\" class=\"group relative z-20 -mx-[7px] flex w-[15px] shrink-0 cursor-col-resize touch-none items-center justify-center outline-none select-none focus-visible:ring-0\"><div [attr.class]=\"__ng_27()\"></div><div [attr.class]=\"__ng_28()\"></div>@if (__ng_29()) { <div class=\"font-mono-num pointer-events-none absolute top-2.5 rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-zinc-50 shadow-md dark:bg-zinc-100 dark:text-zinc-950\" [attr.style]=\"__ngst_30()\">{{ __ng_31() }}/ {{ __ng_32() }}</div> }</div></span><section aria-label=\"Live Output\" class=\"flex min-w-0 flex-1 flex-col bg-[var(--surface-subtle)]\"><div class=\"flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5\"><div class=\"flex min-w-0 items-center gap-1.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_33())\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span><span class=\"truncate text-[11.5px] font-medium text-[var(--fg)]\">Live Output\n              </span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_34(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span></div><div class=\"flex shrink-0 items-center gap-1.5\"><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_35($event)\">{{ __ngcpl_36() }}</button><span [attr.class]=\"__ngsp_37()\">{{ __ngspl_37() }}</span></div></div><div class=\"flex flex-1 flex-col justify-between gap-3 overflow-y-auto p-3.5\"><div class=\"space-y-3\"><div class=\"border-b border-[var(--hairline)] pb-2.5\"><div class=\"flex items-center justify-between gap-2\"><span class=\"font-mono-code truncate text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\">rollout_readiness: &amp;quot;approved&amp;quot;\n                  </span><span class=\"font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]\">conf 0.96\n                  </span></div><p class=\"mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]\">All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.\n                </p></div><div class=\"space-y-1.5\">@for (check of (__ng_39() || []); track $index; let __i_39 = $index) { <div class=\"flex items-center justify-between gap-2 text-[11.5px]\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span class=\"truncate text-[var(--fg)]\">{{ __ng_40(check, __i_39) }}</span></div><span class=\"font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_41(check, __i_39) }}</span></div> }</div></div><div class=\"flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"font-mono-code truncate\">Opus 4.5 · strict_json</span><span class=\"font-mono-num shrink-0\">1.4s · $0.03</span></div></div></section></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class SplitPaneResizerComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly containerRef: { current: any } = { current: null };
  readonly ratio = signal<number>(DEFAULT_RATIO);
  readonly setRatio = (__next: any) => { if (typeof __next === 'function') this.ratio.update(__next); else this.ratio.set(__next); };
  readonly isDragging = signal(false);
  readonly setIsDragging = (__next: any) => { if (typeof __next === 'function') this.isDragging.update(__next); else this.isDragging.set(__next); };
  readonly clampRatio = (next: number) => {
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, next));
  };
  readonly updateFromClientX = (clientX: number) => {
      const el = this.containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      this.setRatio(this.clampRatio(pct));
    };
  readonly smoothRatio = computed(() => (this.ratio()));
  readonly handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    this.setIsDragging(true);
    this.updateFromClientX(e.clientX);
  };
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.isDragging()) return;
    this.updateFromClientX(e.clientX);
  };
  readonly finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.isDragging()) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    this.setIsDragging(false);
  };
  readonly snapToDefault = () => {
    this.setRatio(DEFAULT_RATIO);
  };
  readonly handleSeparatorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.setRatio((r) => this.clampRatio(r - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.setRatio((r) => this.clampRatio(r + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.setRatio(MIN_RATIO);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.setRatio(MAX_RATIO);
    } else if (e.key === 'Enter' || e.key === '0') {
      e.preventDefault();
      this.snapToDefault();
    }
  };
  readonly leftPct = computed(() => (Math.round(this.smoothRatio())));
  readonly rightPct = computed(() => (100 - this.leftPct()));
  readonly isDefault = computed(() => (Math.round(this.ratio()) === DEFAULT_RATIO));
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
  __ng_2() { return (cn(
              'font-mono-num inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-150',
              this.isDragging()
                ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
            )); }
  __ng_3() { return (this.leftPct()); }
  __ng_4() { return (this.rightPct()); }
  __ng_5() { return (!this.isDefault()); }
  __ngb_6() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_7($event: any) { return (this.snapToDefault)($event); }
  __ngic_8() { return "h-3 w-3"; }
  __ng_9() { return (cn(
          'relative flex h-[272px] w-full overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]',
          this.isDragging() && 'select-none'
        )); }
  __ngst_10() { return __agStyle({ flexBasis: `${this.smoothRatio().toFixed(2)}%` }, null); }
  __ngic_11() { return "h-3 w-3 shrink-0 text-[var(--fg-subtle)]"; }
  __ng_12() { return (' '); }
  __ng_13() { return (' '); }
  __ng_14() { return (SPEC_CONSTRAINTS); }
  __ng_15(item: any, __i_14: any) { return (item.key); }
  __ng_16(item: any, __i_14: any) { return (item.value); }
  __ng_17() { return (0); }
  __ng_18() { return (this.leftPct()); }
  __ng_19() { return (MIN_RATIO); }
  __ng_20() { return (MAX_RATIO); }
  __ngev_21($event: any) { return (this.handlePointerDown)($event); }
  __ngev_22($event: any) { return (this.handlePointerMove)($event); }
  __ngev_23($event: any) { return (this.finishDrag)($event); }
  __ngev_24($event: any) { return (this.finishDrag)($event); }
  __ngev_25($event: any) { return (this.snapToDefault)($event); }
  __ngev_26($event: any) { return (this.handleSeparatorKeyDown)($event); }
  __ng_27() { return (cn(
                'h-full w-px transition-colors duration-150',
                this.isDragging()
                  ? 'bg-sky-500/80'
                  : 'bg-[var(--hairline-strong)] group-hover:bg-sky-500/60 group-focus-visible:bg-sky-500'
              )); }
  __ng_28() { return (cn(
                'pointer-events-none absolute flex h-8 w-[5px] items-center justify-center rounded-full transition-[background-color,box-shadow,transform] duration-150',
                this.isDragging()
                  ? 'scale-y-110 bg-sky-500 shadow-[0_0_0_2px_rgba(14,165,233,0.18)]'
                  : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong),0_1px_2px_rgba(0,0,0,0.06)] group-hover:bg-sky-500/85 group-hover:shadow-[0_0_0_1px_rgba(14,165,233,0.4)] group-focus-visible:bg-sky-500'
              )); }
  __ng_29() { return (this.isDragging()); }
  __ngst_30() { return __agStyle(null, { opacity: 1, scale: 1, y: 0 }); }
  __ng_31() { return (this.leftPct()); }
  __ng_32() { return (this.rightPct()); }
  __ngic_33() { return "h-3 w-3 shrink-0 text-[var(--fg-muted)]"; }
  __ngtb_34() { return (['stripe', 'database']) || []; }
  __ngcp_35(e: any) { e?.stopPropagation?.(); this.__copyText(OUTPUT_SUMMARY_JSON); }
  __ngcpl_36() { return this.__copiedKey() === (OUTPUT_SUMMARY_JSON) ? 'Copied' : ("Copy"); }
  __ngsp_37() { return __statusPillMeta("done").cls; }
  __ngspl_37() { return __statusPillMeta("done").label; }
  __ng_39() { return (OUTPUT_CHECKS); }
  __ng_40(check: any, __i_39: any) { return (check.label); }
  __ng_41(check: any, __i_39: any) { return (check.meta); }
}
