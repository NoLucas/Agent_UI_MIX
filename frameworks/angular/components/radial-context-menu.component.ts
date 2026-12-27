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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Eye": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CircleDot": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Check = "Check";
const Compass = "Compass";
const GitFork = "GitFork";
const Eye = "Eye";
const RotateCcw = "RotateCcw";
const Square = "Square";
const Plus = "Plus";
const CircleDot = "CircleDot";
type RadialActionId = 'approve' | 'steer' | 'fork' | 'inspect' | 'retry' | 'stop';
interface RadialAction {
  id: RadialActionId;
  label: string;
  shortcut: string;
  receipt: string;
  meta: string;
  Icon: React.ComponentType<{ className?: string }>;
  tintBg: string;
  tintFg: string;
  ringTint: string;
  dotColor: string;
}
const RADIAL_ACTIONS: RadialAction[] = [
  {
    id: 'approve',
    label: 'Approve',
    shortcut: 'A',
    receipt: 'Approved staged migration patch · step 4/6',
    meta: 'Signed · 0.4s',
    Icon: Check,
    tintBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    tintFg: 'text-emerald-700 dark:text-emerald-400',
    ringTint: 'rgba(16, 185, 129, 0.34)',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'steer',
    label: 'Steer',
    shortcut: 'S',
    receipt: 'Queued steering note for next tool boundary',
    meta: 'Next step',
    Icon: Compass,
    tintBg: 'bg-sky-500/10 dark:bg-sky-400/14',
    tintFg: 'text-sky-700 dark:text-sky-400',
    ringTint: 'rgba(14, 165, 233, 0.34)',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'fork',
    label: 'Fork',
    shortcut: 'F',
    receipt: 'Branched active run into parallel variant #2',
    meta: 'Branch B',
    Icon: GitFork,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    shortcut: 'I',
    receipt: 'Opened live span waterfall & context window',
    meta: '48.2k tok',
    Icon: Eye,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'retry',
    label: 'Retry',
    shortcut: 'R',
    receipt: 'Replaying tool call from verified checkpoint #12',
    meta: 'Attempt 2',
    Icon: RotateCcw,
    tintBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    tintFg: 'text-amber-700 dark:text-amber-300',
    ringTint: 'rgba(245, 158, 11, 0.34)',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'stop',
    label: 'Stop',
    shortcut: 'X',
    receipt: 'Gracefully paused agent loop after active call',
    meta: 'Halted',
    Icon: Square,
    tintBg: 'bg-rose-500/11 dark:bg-rose-400/15',
    tintFg: 'text-rose-700 dark:text-rose-400',
    ringTint: 'rgba(244, 63, 94, 0.34)',
    dotColor: 'bg-rose-500',
  },
];
const WHEEL_RADIUS = 88;
const STAGE_CENTER = 138;
function getRadialCoords(index: number, total: number, radius: number) {
  const angleRad = ((index * (360 / total) - 90) * Math.PI) / 180;
  return {
    x: Math.round(Math.cos(angleRad) * radius * 10) / 10,
    y: Math.round(Math.sin(angleRad) * radius * 10) / 10,
  };
}

@Component({
  selector: 'ag-radial-context-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"CircleDot\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Radial Context Menu\n            </span></div><div class=\"flex items-center gap-1.5\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }<span class=\"inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span [attr.class]=\"__ng_6()\"></span><span class=\"font-medium text-[var(--fg)]\">{{ __ng_7() }}</span></span></div></div><div class=\"surface-inset flex flex-col items-center justify-between rounded-[10px] px-4 pb-4 pt-3 shadow-[var(--shadow-hairline)]\"><div class=\"relative flex w-full items-center justify-center\" [attr.style]=\"__ngst_8()\"><svg [attr.width]=\"__ng_9()\" [attr.height]=\"__ng_10()\" [attr.viewBox]=\"__ng_11()\" class=\"pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible\" aria-hidden=\"true\"><circle [attr.cx]=\"__ng_12()\" [attr.cy]=\"__ng_13()\" [attr.r]=\"__ng_14()\" fill=\"none\" stroke=\"var(--hairline)\" strokeWidth=\"1\" /><circle [attr.cx]=\"__ng_15()\" [attr.cy]=\"__ng_16()\" [attr.r]=\"__ng_17()\" fill=\"none\" stroke=\"var(--hairline-strong)\" strokeDasharray=\"2 4\" strokeWidth=\"1\" [attr.style]=\"__ngst_18()\" />@if (__ng_19()) { <line [attr.x1]=\"__ng_20()\" [attr.y1]=\"__ng_21()\" [attr.x2]=\"__ng_22()\" [attr.y2]=\"__ng_23()\" [attr.stroke]=\"__ng_24()\" strokeWidth=\"1.5\" strokeLinecap=\"round\" [attr.style]=\"__ngst_25()\" /> }</svg>@if (__ng_26()) { @for (__r_28 of __nglist_27(); track $index; let index = $index) { <div class=\"absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2\" [attr.style]=\"__ngst_28(__r_28, index)\"><button type=\"button\" (click)=\"__ngev_29($event, __r_28, index)\" (mouseenter)=\"__ngev_30($event, __r_28, index)\" (mouseleave)=\"__ngev_31($event, __r_28, index)\" (focus)=\"__ngev_32($event, __r_28, index)\" (blur)=\"__ngev_33($event, __r_28, index)\" [attr.aria-label]=\"__ng_34(__r_28, index)\" class=\"group relative flex cursor-pointer flex-col items-center outline-none\"><span [attr.class]=\"__ng_35(__r_28, index)\"><span [attr.class]=\"__ng_36(__r_28, index)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_38(__r_28, index))\" [innerHTML]=\"__ngDynIcon(__ng_37(__r_28, index))\"></span></span></span><span [attr.class]=\"__ng_39(__r_28, index)\">{{ __ng_40(__r_28, index) }}</span></button></div> } }<button type=\"button\" (click)=\"__ngev_41($event)\" [attr.aria-expanded]=\"__ng_42()\" [attr.aria-label]=\"__ng_43()\" [attr.class]=\"__ng_44()\"><span class=\"flex items-center justify-center\" [attr.style]=\"__ngst_45()\">@if (__ng_46()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_47())\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_49())\" [innerHTML]=\"__ngDynIcon(__ng_48())\"></span> }</span></button></div><div class=\"mt-1 w-full max-w-[388px]\">@if (__ng_50()) { <div class=\"flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_51()\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"__ng_52()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_54())\" [innerHTML]=\"__ngDynIcon(__ng_53())\"></span></span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_55() }}</p><p class=\"truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_56() }}</p></div></div><span>{{ __ng_57() }}</span></div> } @else { @if (__ng_58()) { <div class=\"flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_59()\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"__ng_60()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_62())\" [innerHTML]=\"__ngDynIcon(__ng_61())\"></span></span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_63() }}dispatched\n                      </p><p class=\"truncate text-[11px] text-[var(--fg-muted)]\">{{ __ng_64() }}</p></div></div><span class=\"font-mono-num shrink-0 rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]\">{{ __ng_65() }}</span></div> } @else { <div class=\"flex items-center justify-between gap-2 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_66()\"><span class=\"text-[11.5px] text-[var(--fg-muted)]\">{{ __ng_67() }}</span><span>{{ __ng_68() }}</span></div> } }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-emerald-500\\/12 { background-color:rgba(16, 185, 129, 0.12) }\n.text-emerald-700 { color:#047857 }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-sky-500\\/10 { background-color:rgba(14, 165, 233, 0.1) }\n.text-sky-700 { color:#0369a1 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.bg-zinc-600 { background-color:#52525b }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-700 { color:#b45309 }\n.bg-amber-500 { background-color:#f59e0b }\n.bg-rose-500\\/11 { background-color:rgba(244, 63, 94, 0.11) }\n.text-rose-700 { color:#be123c }\n.bg-rose-500 { background-color:#f43f5e }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.gap-1\\.5 { gap:6px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.inline-flex { display:inline-flex }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[11px\\] { font-size:11px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.bg-zinc-400 { background-color:#a1a1aa }\n.rounded-\\[10px\\] { border-radius:10px }\n.px-4 { padding-left:16px;padding-right:16px }\n.pb-4 { padding-bottom:16px }\n.pt-3 { padding-top:12px }\n.relative { position:relative }\n.w-full { width:100% }\n.justify-center { justify-content:center }"],
})
export class RadialContextMenuComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly stageRef: { current: any } = { current: null };
  readonly open = signal(false);
  readonly setOpen = (__next: any) => { if (typeof __next === 'function') this.open.update(__next); else this.open.set(__next); };
  readonly selectedId = signal<RadialActionId | null>(null);
  readonly setSelectedId = (__next: any) => { if (typeof __next === 'function') this.selectedId.update(__next); else this.selectedId.set(__next); };
  readonly hoveredId = signal<RadialActionId | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly selectedAction = computed(() => (RADIAL_ACTIONS.find((a) => a.id === this.selectedId()) ?? null));
  readonly hoveredAction = computed(() => (RADIAL_ACTIONS.find((a) => a.id === this.hoveredId()) ?? null));
  readonly hoveredIndex = computed(() => (this.hoveredAction() ? RADIAL_ACTIONS.indexOf(this.hoveredAction()) : -1));
  readonly hoveredCoords = computed(() => (this.hoveredIndex() >= 0 ? getRadialCoords(this.hoveredIndex(), RADIAL_ACTIONS.length, WHEEL_RADIUS) : null));
  readonly handleSelect = (action: RadialAction) => {
    this.setSelectedId(action.id);
    this.setHoveredId(null);
    this.setOpen(false);
  };
  readonly handleReset = () => {
    this.setSelectedId(null);
    this.setHoveredId(null);
    this.setOpen(false);
  };
  readonly ActiveIcon = computed(() => (this.selectedAction()?.Icon ?? Plus));
  constructor() {
    effect((onCleanup) => {
      void ([this.open()]); const __cleanup = (() => {
    if (!this.open()) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.setOpen(false);
        this.setHoveredId(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = RADIAL_ACTIONS.find((a) => a.shortcut === key);
      if (matched) {
        e.preventDefault();
        this.setSelectedId(matched.id);
        this.setHoveredId(null);
        this.setOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (this.stageRef.current && !this.stageRef.current.contains(e.target as Node)) {
        this.setOpen(false);
        this.setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_2() { return (this.selectedAction()); }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (this.handleReset)($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ng_6() { return (cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-150',
                  this.open()
                    ? this.hoveredAction()?.dotColor ?? 'bg-sky-500'
                    : this.selectedAction()?.dotColor ?? 'bg-zinc-400 dark:bg-zinc-500'
                )); }
  __ng_7() { return (this.open() ? this.hoveredAction()?.label ?? 'Select action' : this.selectedAction()?.label ?? 'Ready'); }
  __ngst_8() { return __agStyle({ height: STAGE_CENTER * 2 }, null); }
  __ng_9() { return (STAGE_CENTER * 2); }
  __ng_10() { return (STAGE_CENTER * 2); }
  __ng_11() { return (`0 0 ${STAGE_CENTER * 2} ${STAGE_CENTER * 2}`); }
  __ng_12() { return (STAGE_CENTER); }
  __ng_13() { return (STAGE_CENTER); }
  __ng_14() { return (40); }
  __ng_15() { return (STAGE_CENTER); }
  __ng_16() { return (STAGE_CENTER); }
  __ng_17() { return (WHEEL_RADIUS); }
  __ngst_18() { return __agStyle({ transformOrigin: `${STAGE_CENTER}px ${STAGE_CENTER}px` }, {
                  scale: this.open() ? 1 : 0.62,
                  opacity: this.open() ? 0.9 : 0,
                }); }
  __ng_19() { return (this.open() && this.hoveredCoords() && this.hoveredAction()); }
  __ng_20() { return (STAGE_CENTER); }
  __ng_21() { return (STAGE_CENTER); }
  __ng_22() { return (STAGE_CENTER + this.hoveredCoords().x * 0.72); }
  __ng_23() { return (STAGE_CENTER + this.hoveredCoords().y * 0.72); }
  __ng_24() { return (this.hoveredAction().ringTint); }
  __ngst_25() { return __agStyle(null, {
                      opacity: 1,
                      pathLength: 1,
                      transition: { duration: 0.16, ease: EASE_OUT_FAST },
                    }); }
  __ng_26() { return (this.open()); }
  __nglist_27() {
    return (RADIAL_ACTIONS || []).map((action: any, index: number) => {
                  const coords = getRadialCoords(index, RADIAL_ACTIONS.length, WHEEL_RADIUS);
                  const Icon = action.Icon;
                  const isSelected = this.selectedId() === action.id;
                  const isHovered = this.hoveredId() === action.id;

                  return { __br: 0, action, index, coords, Icon, isSelected, isHovered };
                });
  }
  __ngst_28(__r_28: any, index: any) { return __agStyle(null, {
                        opacity: 1,
                        x: __r_28.coords.x,
                        y: __r_28.coords.y,
                        scale: 1,
                        transition: {
                          ...SPRING_CRISP,
                          delay: staggerFrom(__r_28.index, RADIAL_ACTIONS.length, {
                            from: 'first',
                            step: 0.018,
                            maxDelay: 0.1,
                          }),
                        },
                      }); }
  __ngev_29($event: any, __r_28: any, index: any) { return (() => this.handleSelect(__r_28.action))($event); }
  __ngev_30($event: any, __r_28: any, index: any) { return (() => this.setHoveredId(__r_28.action.id))($event); }
  __ngev_31($event: any, __r_28: any, index: any) { return (() => this.setHoveredId((prev) => (prev === __r_28.action.id ? null : prev)))($event); }
  __ngev_32($event: any, __r_28: any, index: any) { return (() => this.setHoveredId(__r_28.action.id))($event); }
  __ngev_33($event: any, __r_28: any, index: any) { return (() => this.setHoveredId((prev) => (prev === __r_28.action.id ? null : prev)))($event); }
  __ng_34(__r_28: any, index: any) { return (__r_28.action.label); }
  __ng_35(__r_28: any, index: any) { return (cn(
                            'flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition-[color,box-shadow] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-sky-500/40',
                            __r_28.isHovered || __r_28.isSelected
                              ? cn(__r_28.action.tintFg, 'shadow-[var(--shadow-floating)]')
                              : 'text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] group-hover:text-[var(--fg)]'
                          )); }
  __ng_36(__r_28: any, index: any) { return (cn(
                              'flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150',
                              __r_28.isHovered || __r_28.isSelected ? cn(__r_28.action.tintBg, __r_28.action.tintFg) : 'bg-transparent'
                            )); }
  __ng_37(__r_28: any, index: any) { return (__r_28.Icon); }
  __ngdic_38(__r_28: any, index: any) { return "h-[15px] w-[15px]"; }
  __ng_39(__r_28: any, index: any) { return (cn(
                            'pointer-events-none mt-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium leading-3 tracking-[-0.01em] transition-colors duration-150',
                            __r_28.isHovered || __r_28.isSelected
                              ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                              : 'text-[var(--fg-subtle)] group-hover:text-[var(--fg)]'
                          )); }
  __ng_40(__r_28: any, index: any) { return (__r_28.action.label); }
  __ngev_41($event: any) { return (() => {
                this.setOpen((prev) => !prev);
                this.setHoveredId(null);
              })($event); }
  __ng_42() { return (this.open()); }
  __ng_43() { return (this.open() ? 'Close quick action wheel' : 'Open quick action wheel'); }
  __ng_44() { return (cn(
                'relative z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                this.open()
                  ? 'bg-zinc-900 text-white shadow-[var(--shadow-floating)] dark:bg-zinc-100 dark:text-zinc-950'
                  : this.selectedAction()
                    ? cn('bg-[var(--surface)] shadow-[var(--shadow-card-hover)]', this.selectedAction().tintFg)
                    : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:shadow-[var(--shadow-card-hover)]'
              )); }
  __ngst_45() { return __agStyle(null, { rotate: this.open() ? 45 : 0 }); }
  __ng_46() { return (this.open()); }
  __ngic_47() { return "h-[18px] w-[18px]"; }
  __ng_48() { return (this.ActiveIcon()); }
  __ngdic_49() { return "h-[17px] w-[17px]"; }
  __ng_50() { return (this.open() && this.hoveredAction()); }
  __ngst_51() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_52() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        this.hoveredAction().tintBg,
                        this.hoveredAction().tintFg
                      )); }
  __ng_53() { return (this.hoveredAction().Icon); }
  __ngdic_54() { return "h-3.5 w-3.5"; }
  __ng_55() { return (this.hoveredAction().label); }
  __ng_56() { return (this.hoveredAction().receipt); }
  __ng_57() { return (this.hoveredAction().shortcut); }
  __ng_58() { return (this.selectedAction()); }
  __ngst_59() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_60() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        this.selectedAction().tintBg,
                        this.selectedAction().tintFg
                      )); }
  __ng_61() { return (this.selectedAction().Icon); }
  __ngdic_62() { return "h-3.5 w-3.5"; }
  __ng_63() { return (this.selectedAction().label); }
  __ng_64() { return (this.selectedAction().receipt); }
  __ng_65() { return (this.selectedAction().meta); }
  __ngst_66() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_67() { return (this.open()
                      ? 'Choose an action around the wheel or press Esc'
                      : 'Click the center node to bloom 6 quick actions'); }
  __ng_68() { return (this.open() ? 'Esc' : 'Click'); }
}
