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
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitMerge": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const GitBranch = "GitBranch";
const GitMerge = "GitMerge";
const RotateCcw = "RotateCcw";
const Check = "Check";
interface BranchRun {
  id: string;
  label: string;
  strategy: string;
  model: string;
  summary: string;
  latencySec: number;
  cost: number;
  score: number;
  tags: string[];
  tradeoff: string;
}
const BRANCHES: BranchRun[] = [
  {
    id: 'br-a',
    label: 'Branch A',
    strategy: 'Conservative SQL migration',
    model: 'Opus 5.5',
    summary: 'Adds nullable columns first, backfills in 5k batches, then enforces NOT NULL.',
    latencySec: 4.8,
    cost: 0.31,
    score: 94,
    tags: ['postgres', 'auth-guard'],
    tradeoff: 'Zero table lock · 2 deploy phases',
  },
  {
    id: 'br-b',
    label: 'Branch B',
    strategy: 'Shadow table dual-write',
    model: 'GPT-6 Sui',
    summary: 'Creates accounts_v2 table with trigger sync and atomic table rename swap.',
    latencySec: 3.9,
    cost: 0.26,
    score: 88,
    tags: ['postgres', 'codegen'],
    tradeoff: 'Single cutover · higher write overhead',
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);
const DEMO_HOLD_MS = [2400, 2400, 2400, 3400] as const;

@Component({
  selector: 'ag-agent-branches',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"GitBranch\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Branches\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">·</span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span></div>@if (__ng_4()) { <div [attr.style]=\"__ngst_5()\"><button type=\"button\" [attr.class]=\"__ngb_6()\" (click)=\"__ngev_7($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Unmerge\n                </button></div> }</div><div class=\"surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"font-mono-code shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--fg-muted)]\">main\n            </span><span class=\"truncate font-medium text-[var(--fg)]\">Split users table without downtime\n            </span></div><span class=\"shrink-0 text-[11px] text-[var(--fg-subtle)]\">Forked at step 2</span></div><div class=\"relative h-6 w-full\" aria-hidden=\"true\"><svg class=\"h-full w-full\" viewBox=\"0 0 400 24\" preserveAspectRatio=\"none\"><path fill=\"none\" stroke=\"var(--ui-agtc-link)\" strokeWidth=\"1.5\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_9()\" /><path d=\"M 200 0 L 200 10 Q 200 14 210 14 L 290 14 Q 300 14 300 18 L 300 24\" fill=\"none\" stroke=\"var(--ui-agtc-link)\" strokeWidth=\"1.5\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_10()\" /></svg></div><div [attr.class]=\"__ng_11()\">@for (__r_13 of __nglist_12(); track $index; let idx = $index) { <div (mouseenter)=\"__ngev_13($event, __r_13, idx)\" (mouseleave)=\"__ngev_14($event, __r_13, idx)\" [attr.class]=\"__ng_15(__r_13, idx)\" [attr.style]=\"__ngst_16(__r_13, idx)\"><div class=\"flex items-start justify-between gap-2\"><div><div class=\"text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_17(__r_13, idx) }}</div><div class=\"mt-0.5 text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_18(__r_13, idx) }}· {{ __ng_19(__r_13, idx) }}</div></div>@if (__ng_20(__r_13, idx)) { <span class=\"inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Merged\n                      </span> } @else { <span class=\"font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[2px] text-[10.5px] font-medium text-[var(--fg-muted)]\">{{ __ng_21(__r_13, idx) }}/100\n                      </span> }</div><p class=\"mt-2 text-[12px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_22(__r_13, idx) }}</p><div class=\"mt-2 flex flex-wrap gap-1\">@for (tag of (__ng_23(__r_13, idx) || []); track $index; let __i_23 = $index) { <span class=\"font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]\">{{ __ng_24(__r_13, idx, tag, __i_23) }}</span> }</div><div class=\"mt-3\"><div class=\"h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_25(__r_13, idx)\" [attr.style]=\"__ngst_26(__r_13, idx)\"></div></div><div class=\"mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]\"><span>{{ __ng_27(__r_13, idx) }}</span><span class=\"font-mono-num\"><span class=\"font-mono-num\">{{ __ngnum_28(__r_13, idx) }}</span>· {{ __ng_29(__r_13, idx) }}s\n                      </span></div></div>@if (__ng_30(__r_13, idx)) { <div class=\"mt-3 flex justify-end border-t border-[var(--hairline)] pt-2.5\"><button type=\"button\" [attr.class]=\"__ngb_31(__r_13, idx)\" (click)=\"__ngev_32($event, __r_13, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_33(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"GitMerge\")\"></span>Merge into main\n                      </button></div> } @else { <div class=\"mt-3 flex items-center gap-1.5 border-t border-emerald-500/15 pt-2 text-[11px] text-emerald-700 dark:text-emerald-400\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_34(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span>Promoted to active execution path · alternate branch archived\n                    </div> }</div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-3 { padding-left:12px;padding-right:12px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.text-\\[12px\\] { font-size:12px }\n.min-w-0 { min-width:0 }\n.shrink-0 { flex-shrink:0 }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[10px\\] { font-size:10px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.text-\\[11px\\] { font-size:11px }\n.relative { position:relative }\n.h-6 { height:24px }\n.w-full { width:100% }\n.h-full { height:100% }\n.grid { display:grid }\n.gap-2\\.5 { gap:10px }\n.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }\n.p-3\\.5 { padding:14px }\n.duration-300 { transition-duration:300ms }\n.bg-emerald-500\\/\\[0\\.05\\] { background-color:#10b981 }\n.shadow-\\[inset_0_0_0_0\\.5px_rgba\\(16\\,185\\,129\\,0\\.34\\)\\] { box-shadow:inset 0 0 0 0.5px rgba(16,185,129,0.34) }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.shadow-\\[inset_0_0_0_1px_rgba\\(14\\,165\\,233\\,0\\.32\\)\\] { box-shadow:inset 0 0 0 1px rgba(14,165,233,0.32) }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.items-start { align-items:flex-start }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.mt-0\\.5 { margin-top:2px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.bg-emerald-500\\/12 { background-color:rgba(16, 185, 129, 0.12) }\n.py-\\[2px\\] { padding-top:2px;padding-bottom:2px }\n.text-emerald-700 { color:#047857 }\n.bg-emerald-500 { background-color:#10b981 }\n.mt-2 { margin-top:8px }\n.leading-relaxed { line-height:1.6 }\n.flex-wrap { flex-wrap:wrap }\n.py-\\[1px\\] { padding-top:1px;padding-bottom:1px }\n.mt-3 { margin-top:12px }\n.h-\\[3px\\] { height:3px }\n.overflow-hidden { overflow:hidden }\n.rounded-full { border-radius:9999px }\n.bg-sky-500\\/80 { background-color:rgba(14, 165, 233, 0.8) }\n.mt-1\\.5 { margin-top:6px }\n.justify-end { justify-content:flex-end }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.pt-2\\.5 { padding-top:10px }\n.gap-1\\.5 { gap:6px }\n.border-emerald-500\\/15 { border-color:rgba(16, 185, 129, 0.15) }\n.pt-2 { padding-top:8px }"],
})
export class AgentBranchesComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly wrapRef: { current: any } = { current: null };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly active = this.__apActive;
  readonly yieldToUser = this.__yieldToUser;
  readonly mergedId = signal<string | null>(null);
  readonly setMergedId = (__next: any) => { if (typeof __next === 'function') this.mergedId.update(__next); else this.mergedId.set(__next); };
  readonly manualHoverId = signal<string | null>(null);
  readonly setManualHoverId = (__next: any) => { if (typeof __next === 'function') this.manualHoverId.update(__next); else this.manualHoverId.set(__next); };
  readonly autoHoverId = signal<string | null>(null);
  readonly setAutoHoverId = (__next: any) => { if (typeof __next === 'function') this.autoHoverId.update(__next); else this.autoHoverId.set(__next); };
  readonly demoBeat = signal(0);
  readonly setDemoBeat = (__next: any) => { if (typeof __next === 'function') this.demoBeat.update(__next); else this.demoBeat.set(__next); };
  readonly hoveredId = computed(() => (this.manualHoverId() ?? (this.active() ? this.autoHoverId() : null)));
  readonly visibleBranches = computed(() => (BRANCHES.filter((b) => !this.mergedId() || b.id === this.mergedId())));
  readonly handleMerge = (id: string) => {
    this.yieldToUser();
    this.setAutoHoverId(null);
    this.setMergedId(id);
  };
  readonly handleUnmerge = () => {
    this.yieldToUser();
    this.setAutoHoverId(null);
    this.setMergedId(null);
  };
  constructor() {
    effect((onCleanup) => {
      void ([this.active(), this.demoBeat()]); const __cleanup = (() => {
    if (!this.active()) {
      this.setAutoHoverId(null);
      return;
    }

    const delay = DEMO_HOLD_MS[this.demoBeat()] ?? 2400;
    const timer = window.setTimeout(() => {
      const next = (this.demoBeat() + 1) % 4;
      this.setDemoBeat(next);
      if (next === 0) {
        this.setMergedId(null);
        this.setAutoHoverId(null);
      } else if (next === 1) {
        this.setMergedId(null);
        this.setAutoHoverId('br-a');
      } else if (next === 2) {
        this.setMergedId(null);
        this.setAutoHoverId('br-b');
      } else {
        this.setAutoHoverId(null);
        this.setMergedId('br-a');
      }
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
  __ngbs_3() { return this.mergedId() ? 'Merged into main' : '2 parallel forks'; }
  __ng_4() { return (this.mergedId()); }
  __ngst_5() { return __agStyle(null, { opacity: 1, scale: 1, transition: CALM_SPRING }); }
  __ngb_6() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_7($event: any) { return (this.handleUnmerge)($event); }
  __ngic_8() { return "h-3 w-3"; }
  __ngst_9() { return __agStyle(null, {
                d: this.mergedId()
                  ? 'M 200 0 L 200 10 Q 200 14 200 14 L 200 14 Q 200 14 200 18 L 200 24'
                  : 'M 200 0 L 200 10 Q 200 14 190 14 L 110 14 Q 100 14 100 18 L 100 24',
              }); }
  __ngst_10() { return __agStyle(null, { opacity: this.mergedId() ? 0 : 1 }); }
  __ng_11() { return (cn('grid gap-2.5', this.mergedId() ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')); }
  __nglist_12() {
    return (this.visibleBranches() || []).map((branch: any, idx: number) => {
              const isWinner = this.mergedId() === branch.id;
              const isHighlighted = this.hoveredId() === branch.id && !this.mergedId();
              const isDimmed = this.hoveredId() !== null && this.hoveredId() !== branch.id && !this.mergedId();
              const timing = laggedStagger(idx, this.visibleBranches().length, { itemDuration: 0.42 });

              return { __br: 0, branch, idx, isWinner, isHighlighted, isDimmed, timing };
            });
  }
  __ngev_13($event: any, __r_13: any, idx: any) { return (() => this.setManualHoverId(__r_13.branch.id))($event); }
  __ngev_14($event: any, __r_13: any, idx: any) { return (() => this.setManualHoverId(null))($event); }
  __ng_15(__r_13: any, idx: any) { return (cn(
                    'flex flex-col rounded-[8px] p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    __r_13.isWinner
                      ? 'bg-emerald-500/[0.05] shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.34)]'
                      : __r_13.isHighlighted
                        ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.32)]'
                        : 'surface-inset hover:bg-[var(--surface-hover)]'
                  )); }
  __ngst_16(__r_13: any, idx: any) { return __agStyle(null, { opacity: __r_13.isDimmed ? 0.58 : 1, y: 0 }); }
  __ng_17(__r_13: any, idx: any) { return (__r_13.branch.strategy); }
  __ng_18(__r_13: any, idx: any) { return (__r_13.branch.label); }
  __ng_19(__r_13: any, idx: any) { return (__r_13.branch.model); }
  __ng_20(__r_13: any, idx: any) { return (__r_13.isWinner); }
  __ng_21(__r_13: any, idx: any) { return (__r_13.branch.score); }
  __ng_22(__r_13: any, idx: any) { return (__r_13.branch.summary); }
  __ng_23(__r_13: any, idx: any) { return (__r_13.branch.tags); }
  __ng_24(__r_13: any, idx: any, tag: any, __i_23: any) { return (tag); }
  __ng_25(__r_13: any, idx: any) { return (cn(
                          'h-full origin-left rounded-full',
                          __r_13.isWinner ? 'bg-emerald-500' : 'bg-sky-500/80'
                        )); }
  __ngst_26(__r_13: any, idx: any) { return __agStyle(null, { scaleX: __r_13.branch.score / 100 }); }
  __ng_27(__r_13: any, idx: any) { return (__r_13.branch.tradeoff); }
  __ngnum_28(__r_13: any, idx: any) { const v = __r_13.branch.cost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_29(__r_13: any, idx: any) { return (__r_13.branch.latencySec); }
  __ng_30(__r_13: any, idx: any) { return (!__r_13.isWinner); }
  __ngb_31(__r_13: any, idx: any) { return this.__btnCls("secondary", "xs", ""); }
  __ngev_32($event: any, __r_13: any, idx: any) { return (() => this.handleMerge(__r_13.branch.id))($event); }
  __ngic_33(__r_13: any, idx: any) { return "h-3 w-3"; }
  __ngic_34(__r_13: any, idx: any) { return "h-3 w-3 shrink-0"; }
}
