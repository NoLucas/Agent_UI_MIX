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
  "History": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileCode2": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const History = "History";
const RotateCcw = "RotateCcw";
const Undo2 = "Undo2";
const FileCode2 = "FileCode2";
interface Checkpoint {
  id: string;
  tag: string;
  label: string;
  time: string;
  files: { path: string; added: number; removed: number }[];
  note: string;
}
const CHECKPOINTS: Checkpoint[] = [
  {
    id: 'cp-1',
    tag: 'cp-1',
    label: 'Initial plan',
    time: '15:52',
    files: [{ path: 'docs/pricing-spec.md', added: 48, removed: 0 }],
    note: 'Baseline workspace snapshot before code edits.',
  },
  {
    id: 'cp-2',
    tag: 'cp-2',
    label: 'Pricing schema',
    time: '15:55',
    files: [
      { path: 'src/plans/tiers.ts', added: 64, removed: 12 },
      { path: 'src/plans/types.ts', added: 22, removed: 4 },
    ],
    note: 'Defined Free, Pro, and Enterprise annual billing objects.',
  },
  {
    id: 'cp-3',
    tag: 'cp-3',
    label: 'Checkout wiring',
    time: '15:59',
    files: [
      { path: 'src/checkout/stripe.ts', added: 91, removed: 18 },
      { path: 'src/checkout/proration.ts', added: 38, removed: 9 },
    ],
    note: 'Wired Stripe Checkout session + coupon stacking.',
  },
  {
    id: 'cp-4',
    tag: 'cp-4',
    label: 'All tests green',
    time: '16:03',
    files: [
      { path: 'src/checkout/proration.ts', added: 11, removed: 5 },
      { path: 'tests/billing.spec.ts', added: 54, removed: 0 },
    ],
    note: 'Fixed WELCOME20 discount ordering; 42/42 specs passing.',
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);

@Component({
  selector: 'ag-agent-checkpoints',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"History\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Checkpoints\n            </span><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">· HEAD at {{ __ng_3() }}</span></div>@if (__ng_4()) { <button type=\"button\" [attr.class]=\"__ngb_5()\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"Undo2\")\"></span>Undo restore\n            </button> }</div><div class=\"relative mb-4 grid grid-cols-4 gap-2\"><div aria-hidden=\"true\" class=\"pointer-events-none absolute left-[12.5%] right-[12.5%] top-[13px] h-[1px] bg-[var(--hairline-strong)]\"><div class=\"h-full origin-left bg-sky-500/45\" [attr.style]=\"__ngst_8()\"></div></div>@for (__r_10 of __nglist_9(); track $index; let idx = $index) { <button type=\"button\" (click)=\"__ngev_10($event, __r_10, idx)\" [attr.class]=\"__ng_11(__r_10, idx)\"><div class=\"relative flex h-[15px] w-[15px] items-center justify-center\">@if (__ng_12(__r_10, idx)) { <span class=\"absolute -inset-1 rounded-full bg-sky-500/15 ring-1 ring-sky-500/45\"></span> }<span [attr.class]=\"__ng_13(__r_10, idx)\"></span></div><span class=\"mt-2 text-[11.5px] font-medium text-[var(--fg)]\">{{ __ng_14(__r_10, idx) }}</span><span class=\"font-mono-num text-[10px] text-[var(--fg-subtle)]\">{{ __ng_15(__r_10, idx) }}</span></button> }</div><div class=\"border-t border-[var(--hairline)] pt-3.5\"><div [attr.style]=\"__ngst_16()\"><div class=\"flex min-h-[24px] items-center justify-between gap-2\"><p class=\"text-[12px] text-[var(--fg-muted)]\">{{ __ng_17() }}</p>@if (__ng_18()) { <button type=\"button\" [attr.class]=\"__ngb_19()\" (click)=\"__ngev_20($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_21())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore {{ __ng_22() }}</button> }</div><div class=\"surface-inset mt-2.5 divide-y divide-[var(--hairline)] rounded-[8px]\">@for (__r_24 of __nglist_23(); track $index; let idx = $index) { <div class=\"flex items-center justify-between px-3 py-2 text-[11.5px]\" [attr.style]=\"__ngst_24(__r_24, idx)\"><span class=\"font-mono-code inline-flex items-center gap-1.5 truncate text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_25(__r_24, idx))\" [innerHTML]=\"__lucideSvg(\"FileCode2\")\"></span>{{ __ng_26(__r_24, idx) }}</span><span class=\"font-mono-num shrink-0 space-x-1.5 text-[11px]\"><span class=\"text-emerald-600 dark:text-emerald-400\">+{{ __ng_27(__r_24, idx) }}</span>@if (__ng_28(__r_24, idx)) { <span class=\"text-rose-600 dark:text-rose-400\">-{{ __ng_29(__r_24, idx) }}</span> }</span></div> }</div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11px\\] { font-size:11px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.relative { position:relative }\n.grid { display:grid }\n.grid-cols-4 { grid-template-columns:repeat(4, minmax(0, 1fr)) }\n.pointer-events-none { pointer-events:none }\n.absolute { position:absolute }\n.left-\\[12\\.5\\%\\] { left:12.5% }\n.right-\\[12\\.5\\%\\] { right:12.5% }\n.top-\\[13px\\] { top:13px }\n.h-\\[1px\\] { height:1px }\n.bg-\\[var\\(--hairline-strong\\)\\] { background-color:var(--hairline-strong) }\n.h-full { height:100% }\n.bg-sky-500\\/45 { background-color:rgba(14, 165, 233, 0.45) }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-1\\.5 { padding-top:6px;padding-bottom:6px }\n.text-center { text-align:center }\n.transition-opacity { transition:opacity 150ms ease }\n.duration-300 { transition-duration:300ms }\n.outline-none { outline:none }\n.opacity-45 { opacity:0.45 }\n.hover\\:opacity-80:hover { opacity:0.8 }\n.h-\\[15px\\] { height:15px }\n.w-\\[15px\\] { width:15px }\n.justify-center { justify-content:center }\n.rounded-full { border-radius:9999px }\n.bg-sky-500\\/15 { background-color:rgba(14, 165, 233, 0.15) }\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-zinc-900 { background-color:#18181b }\n.bg-zinc-300 { background-color:#d4d4d8 }\n.mt-2 { margin-top:8px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.text-\\[10px\\] { font-size:10px }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.pt-3\\.5 { padding-top:14px }\n.min-h-\\[24px\\] { min-height:24px }\n.text-\\[12px\\] { font-size:12px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.mt-2\\.5 { margin-top:10px }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.px-3 { padding-left:12px;padding-right:12px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.shrink-0 { flex-shrink:0 }\n.space-x-1\\.5 > * + * { margin-left:6px }\n.text-emerald-600 { color:#059669 }\n.text-rose-600 { color:#e11d48 }"],
})
export class AgentCheckpointsComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly wrapRef: { current: any } = { current: null };
  readonly hasSteppedRef: { current: any } = { current: false };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly active = this.__apActive;
  readonly yieldToUser = this.__yieldToUser;
  readonly selectedIdx = signal(3);
  readonly setSelectedIdx = (__next: any) => { if (typeof __next === 'function') this.selectedIdx.update(__next); else this.selectedIdx.set(__next); };
  readonly activeHeadIdx = signal(3);
  readonly setActiveHeadIdx = (__next: any) => { if (typeof __next === 'function') this.activeHeadIdx.update(__next); else this.activeHeadIdx.set(__next); };
  readonly previousHeadIdx = signal<number | null>(null);
  readonly setPreviousHeadIdx = (__next: any) => { if (typeof __next === 'function') this.previousHeadIdx.update(__next); else this.previousHeadIdx.set(__next); };
  readonly selected = computed(() => (CHECKPOINTS[this.selectedIdx()]));
  readonly isViewingPast = computed(() => (this.selectedIdx() !== this.activeHeadIdx()));
  readonly selectCheckpoint = (idx: number) => {
    this.yieldToUser();
    this.setSelectedIdx(idx);
  };
  readonly restoreSelected = () => {
    this.yieldToUser();
    this.setPreviousHeadIdx(this.activeHeadIdx());
    this.setActiveHeadIdx(this.selectedIdx());
  };
  readonly undoRestore = () => {
    this.yieldToUser();
    if (this.previousHeadIdx() === null) return;
    this.setActiveHeadIdx(this.previousHeadIdx());
    this.setSelectedIdx(this.previousHeadIdx());
    this.setPreviousHeadIdx(null);
  };
  constructor() {
    effect((onCleanup) => {
      void ([this.active(), this.selectedIdx()]); const __cleanup = (() => {
    if (!this.active()) return;

    const delay = !this.hasSteppedRef.current
      ? 2200
      : this.selectedIdx() === CHECKPOINTS.length - 1
        ? 3400
        : 2600;

    const timer = window.setTimeout(() => {
      this.hasSteppedRef.current = true;
      this.setSelectedIdx((i) => (i + 1) % CHECKPOINTS.length);
    }, delay);

    return () => window.clearTimeout(timer);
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
  __ngev_0($event: any) { return (this.yieldToUser)($event); }
  __ng_1() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_2() { return "h-3.5 w-3.5 text-[var(--fg-subtle)]"; }
  __ng_3() { return (CHECKPOINTS[this.activeHeadIdx()].tag); }
  __ng_4() { return (this.previousHeadIdx() !== null); }
  __ngb_5() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_6($event: any) { return (this.undoRestore)($event); }
  __ngic_7() { return "h-3 w-3"; }
  __ngst_8() { return __agStyle(null, { scaleX: this.selectedIdx() / (CHECKPOINTS.length - 1) }); }
  __nglist_9() {
    return (CHECKPOINTS || []).map((cp: any, idx: number) => {
            const isSelected = idx === this.selectedIdx();
            const isHead = idx === this.activeHeadIdx();
            const isFuture = idx > this.activeHeadIdx();

            return { __br: 0, cp, idx, isSelected, isHead, isFuture };
          });
  }
  __ngev_10($event: any, __r_10: any, idx: any) { return (() => this.selectCheckpoint(__r_10.idx))($event); }
  __ng_11(__r_10: any, idx: any) { return (cn(
                  'relative flex cursor-pointer flex-col items-center rounded-[8px] px-2 py-1.5 text-center transition-opacity duration-300 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_10.isFuture && 'opacity-45 hover:opacity-80'
                )); }
  __ng_12(__r_10: any, idx: any) { return (__r_10.isSelected); }
  __ng_13(__r_10: any, idx: any) { return (cn(
                      'relative h-2.5 w-2.5 rounded-full transition-colors duration-300',
                      __r_10.isHead
                        ? 'bg-sky-500'
                        : __r_10.isSelected
                          ? 'bg-zinc-900 dark:bg-zinc-100'
                          : 'bg-zinc-300 dark:bg-zinc-700'
                    )); }
  __ng_14(__r_10: any, idx: any) { return (__r_10.cp.label); }
  __ng_15(__r_10: any, idx: any) { return (__r_10.cp.time); }
  __ngst_16() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_OUT_FAST } }); }
  __ng_17() { return (this.selected().note); }
  __ng_18() { return (this.isViewingPast()); }
  __ngb_19() { return this.__btnCls("primary", "xs", ""); }
  __ngev_20($event: any) { return (this.restoreSelected)($event); }
  __ngic_21() { return "h-3 w-3"; }
  __ng_22() { return (this.selected().tag); }
  __nglist_23() {
    return (this.selected().files || []).map((f: any, idx: number) => {
                  const timing = laggedStagger(idx, this.selected().files.length, { itemDuration: 0.38 });
                  return { __br: 0, f, idx, timing };
                });
  }
  __ngst_24(__r_24: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ngic_25(__r_24: any, idx: any) { return "h-3 w-3 shrink-0 text-[var(--fg-subtle)]"; }
  __ng_26(__r_24: any, idx: any) { return (__r_24.f.path); }
  __ng_27(__r_24: any, idx: any) { return (__r_24.f.added); }
  __ng_28(__r_24: any, idx: any) { return (__r_24.f.removed > 0); }
  __ng_29(__r_24: any, idx: any) { return (__r_24.f.removed); }
}
