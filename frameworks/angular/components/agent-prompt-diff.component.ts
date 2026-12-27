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
  "GitCompare": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SlidersHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const GitCompare = "GitCompare";
const RotateCcw = "RotateCcw";
const SlidersHorizontal = "SlidersHorizontal";
type SplitPct = (typeof SPLIT_OPTIONS)[number];
interface PromptLine {
  num: string;
  type: 'ctx' | 'del' | 'add';
  text: string;
}
const SPLIT_OPTIONS = [0, 20, 50, 100] as const;
const DIFF_LINES: PromptLine[] = [
  { num: '14', type: 'ctx', text: 'Verify workspace permissions before invoking write tools.' },
  {
    num: '15',
    type: 'del',
    text: 'Always summarize full SQL rows in markdown tables when replying.',
  },
  {
    num: '15',
    type: 'add',
    text: 'Return concise delta summaries; attach raw SQL rows only on request.',
  },
  {
    num: '16',
    type: 'add',
    text: 'Cite verified tool receipts inline using [n] markers.',
  },
  { num: '17', type: 'ctx', text: 'Escalate to a human reviewer when impact exceeds $500.' },
];

@Component({
  selector: 'ag-agent-prompt-diff',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"GitCompare\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">System Prompt Rollout\n            </span><span class=\"font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-muted)]\">v12 → v13\n            </span></div><div class=\"flex items-center gap-1.5\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Rollback v12\n              </button> } @else { <span class=\"inline-flex items-center gap-1.5 rounded-[5px] bg-sky-500/[0.08] px-2 py-[2px] text-[10.5px] font-medium text-sky-700 dark:bg-sky-400/12 dark:text-sky-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"SlidersHorizontal\")\"></span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_7() }}</span></span> }</div></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center justify-between gap-2 border-b border-[var(--hairline)] px-3 py-1.5 text-[11px]\"><span class=\"font-mono-code truncate text-[var(--fg-muted)]\">prompts/billing-ops.system.md\n            </span><div class=\"flex shrink-0 items-center gap-2\"><span class=\"font-mono-num flex items-center gap-1.5\"><span class=\"text-emerald-600 dark:text-emerald-400\">+2</span><span class=\"text-rose-600 dark:text-rose-400\">−1</span></span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_8($event)\">{{ __ngcpl_9() }}</button></div></div><div class=\"font-mono-code py-1.5 text-[11.5px] leading-[1.6]\">@for (line of (__ng_10() || []); track $index; let idx = $index) { <div [attr.class]=\"__ng_11(line, idx)\"><span class=\"font-mono-num w-5 shrink-0 text-[10.5px] opacity-40 select-none\">{{ __ng_12(line, idx) }}</span><span class=\"w-4 shrink-0 opacity-60 select-none\">{{ __ng_13(line, idx) }}</span><span class=\"min-w-0 break-words\">{{ __ng_14(line, idx) }}</span></div> }</div></div><div class=\"mt-3 rounded-[10px] bg-[var(--surface-subtle)] p-3 shadow-[var(--shadow-hairline)]\"><div class=\"flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2 text-[11.5px]\"><span class=\"font-medium text-[var(--fg)]\">Traffic split</span><span class=\"font-mono-num text-[var(--fg-subtle)]\">v12 {{ __ng_15() }}% · v13 {{ __ng_16() }}%\n              </span></div><div role=\"radiogroup\" aria-label=\"v13 traffic percentage\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-[2.5px]\">@for (__r_18 of __nglist_17(); track $index; let __i_18 = $index) { <button type=\"button\" role=\"radio\" [attr.aria-checked]=\"__ng_18(__r_18, __i_18)\" (click)=\"__ngev_19($event, __r_18, __i_18)\" [attr.class]=\"__ng_20(__r_18, __i_18)\">@if (__ng_21(__r_18, __i_18)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">{{ __ng_22(__r_18, __i_18) }}%</span></button> }</div></div><div [attr.class]=\"__ng_23()\"><div class=\"h-full rounded-full bg-zinc-400/75 dark:bg-zinc-600\" [attr.style]=\"__ngst_24()\"></div><div class=\"h-full rounded-full bg-sky-500/85\" [attr.style]=\"__ngst_25()\"></div></div><div class=\"mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"inline-flex items-center gap-1.5\"><span class=\"h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500\"></span>v12 stable\n            </span><span class=\"inline-flex items-center gap-1.5\"><span class=\"h-1.5 w-1.5 rounded-full bg-sky-500\"></span>v13 candidate\n            </span></div></div><div class=\"mt-3 grid grid-cols-2 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"px-3.5 py-2.5\"><div class=\"flex items-center justify-between text-[11px] text-[var(--fg-subtle)]\"><span>Eval pass rate</span><span [attr.class]=\"__ng_26()\">{{ __ng_27() }}<span class=\"font-mono-num\">{{ __ngnum_28() }}</span></span></div><div class=\"mt-1 text-[16px] font-medium tracking-[-0.02em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_29() }}</span></div></div><div class=\"px-3.5 py-2.5\"><div class=\"flex items-center justify-between text-[11px] text-[var(--fg-subtle)]\"><span>P50 latency</span><span [attr.class]=\"__ng_30()\">{{ __ng_31() }}<span class=\"font-mono-num\">{{ __ngnum_32() }}</span></span></div><div class=\"mt-1 text-[16px] font-medium tracking-[-0.02em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_33() }}</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentPromptDiffComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly candidatePct = signal<SplitPct>(20);
  readonly setCandidatePct = (__next: any) => { if (typeof __next === 'function') this.candidatePct.update(__next); else this.candidatePct.set(__next); };
  readonly candidatePromptText = computed(() => ((DIFF_LINES.filter((l) => l.type !== 'del')
        .map((l) => l.text)
        .join('\n'))));
  readonly stablePct = computed(() => (100 - this.candidatePct()));
  readonly weight = computed(() => (this.candidatePct() / 100));
  readonly evalPass = computed(() => (Number((91.4 + this.weight() * 3.8).toFixed(1))));
  readonly evalDelta = computed(() => (Number((this.weight() * 3.8).toFixed(1))));
  readonly latencyMs = computed(() => (Math.round(1240 - this.weight() * 180)));
  readonly latencySavedMs = computed(() => (Math.round(this.weight() * 180)));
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
  __ng_2() { return (this.candidatePct() === 100); }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (() => this.setCandidatePct(0))($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ngic_6() { return "h-2.5 w-2.5"; }
  __ngbs_7() { return this.candidatePct() === 0 ? 'Shadow only' : 'A/B active'; }
  __ngcp_8(e: any) { e?.stopPropagation?.(); this.__copyText(this.candidatePromptText()); }
  __ngcpl_9() { return this.__copiedKey() === (this.candidatePromptText()) ? 'Copied' : ("Copy v13"); }
  __ng_10() { return (DIFF_LINES); }
  __ng_11(line: any, idx: any) { return (cn(
                  'flex items-start px-3',
                  line.type === 'add' &&
                    'bg-emerald-500/[0.08] text-emerald-800 dark:bg-emerald-400/[0.1] dark:text-emerald-300',
                  line.type === 'del' &&
                    'bg-rose-500/[0.08] text-rose-800 line-through decoration-rose-400/50 dark:bg-rose-400/[0.1] dark:text-rose-300',
                  line.type === 'ctx' && 'text-[var(--fg-muted)]'
                )); }
  __ng_12(line: any, idx: any) { return (line.num); }
  __ng_13(line: any, idx: any) { return (line.type === 'add' ? '+' : line.type === 'del' ? '−' : ' '); }
  __ng_14(line: any, idx: any) { return (line.text); }
  __ng_15() { return (this.stablePct()); }
  __ng_16() { return (this.candidatePct()); }
  __nglist_17() {
    return (SPLIT_OPTIONS || []).map((pct: any, __idx: number) => {
                const active = this.candidatePct() === pct;
                return { __br: 0, pct, active, __idx };
              });
  }
  __ng_18(__r_18: any, __i_18: any) { return (__r_18.active); }
  __ngev_19($event: any, __r_18: any, __i_18: any) { return (() => this.setCandidatePct(__r_18.pct))($event); }
  __ng_20(__r_18: any, __i_18: any) { return (cn(
                      'font-mono-num relative cursor-pointer rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      __r_18.active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )); }
  __ng_21(__r_18: any, __i_18: any) { return (__r_18.active); }
  __ng_22(__r_18: any, __i_18: any) { return (__r_18.pct); }
  __ng_23() { return (cn(
              'mt-2.5 flex h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1px]',
              this.stablePct() > 0 && this.candidatePct() > 0 ? 'gap-[2px]' : 'gap-0'
            )); }
  __ngst_24() { return __agStyle(null, { width: `${this.stablePct()}%`, opacity: this.stablePct() > 0 ? 1 : 0 }); }
  __ngst_25() { return __agStyle(null, { width: `${this.candidatePct()}%`, opacity: this.candidatePct() > 0 ? 1 : 0 }); }
  __ng_26() { return (cn(
                  'font-mono-num font-medium',
                  this.evalDelta() > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--fg-subtle)]'
                )); }
  __ng_27() { return (this.evalDelta() > 0 ? '+' : ''); }
  __ngnum_28() { const v = this.evalDelta(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngnum_29() { const v = this.evalPass(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ng_30() { return (cn(
                  'font-mono-num font-medium',
                  this.latencySavedMs() > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-[var(--fg-subtle)]'
                )); }
  __ng_31() { return (this.latencySavedMs() > 0 ? '−' : ''); }
  __ngnum_32() { const v = this.latencySavedMs(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
  __ngnum_33() { const v = this.latencyMs(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
}
