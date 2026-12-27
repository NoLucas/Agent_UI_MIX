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
  "ArrowRightLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Package": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const ArrowRightLeft = "ArrowRightLeft";
const ArrowRight = "ArrowRight";
const RotateCcw = "RotateCcw";
const Package = "Package";
interface HandoffStage {
  id: string;
  agent: string;
  model: string;
  role: string;
  tools: string[];
  handoffNote: string;
  contextTokens: number;
  artifacts: string[];
}
const STAGES: HandoffStage[] = [
  {
    id: 'triage',
    agent: 'Triage',
    model: 'Gemini 3.8 Flash',
    role: 'Classified enterprise billing issue & extracted account ID',
    tools: ['slack', 'crm'],
    handoffNote: 'High-priority annual seat proration mismatch for Acme Corp.',
    contextTokens: 1840,
    artifacts: ['ticket-4821.json'],
  },
  {
    id: 'researcher',
    agent: 'Researcher',
    model: 'Sonnet 5.5',
    role: 'Audited Stripe invoices and located coupon stacking edge case',
    tools: ['stripe', 'postgres'],
    handoffNote: 'Found bug in proration_calc.ts line 114 when annual discount stacks.',
    contextTokens: 4320,
    artifacts: ['invoice_trace.sql', 'repro_case.md'],
  },
  {
    id: 'coder',
    agent: 'Coder',
    model: 'GPT-6 Sui',
    role: 'Patched proration ordering and added 4 regression unit tests',
    tools: ['code', 'shell'],
    handoffNote: 'All 42 billing specs pass; ready for security & edge-case review.',
    contextTokens: 6180,
    artifacts: ['proration_calc.ts', 'billing.spec.ts'],
  },
  {
    id: 'reviewer',
    agent: 'Reviewer',
    model: 'Opus 5.5',
    role: 'Verified idempotency keys and approved PR #489 for merge',
    tools: ['github', 'auth'],
    handoffNote: 'Clean diff, zero regression risk — queued for production deploy.',
    contextTokens: 2940,
    artifacts: ['PR #489 Approved'],
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);

@Component({
  selector: 'ag-agent-handoff',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"ArrowRightLeft\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Handoff\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">·</span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span></div><button type=\"button\" [attr.class]=\"__ngb_4()\" (pointerdown)=\"__ngev_5($event)\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Replay\n          </button></div><div class=\"grid grid-cols-2 gap-2 sm:grid-cols-4\">@for (__r_9 of __nglist_8(); track $index; let idx = $index) { <button type=\"button\" (click)=\"__ngev_9($event, __r_9, idx)\" [attr.class]=\"__ng_10(__r_9, idx)\" [attr.style]=\"__ngst_11(__r_9, idx)\"><div class=\"flex items-center justify-between gap-1.5\"><span class=\"text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_12(__r_9, idx) }}</span>@if (__ng_13(__r_9, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { @if (__ng_14(__r_9, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700\"></span> } }</div><div class=\"mt-0.5 text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_15(__r_9, idx) }}</div><div class=\"mt-2.5 flex flex-wrap gap-1\">@for (tool of (__ng_16(__r_9, idx) || []); track $index; let __i_16 = $index) { <span class=\"font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]\">{{ __ng_17(__r_9, idx, tool, __i_16) }}</span> }</div>@if (__ng_18(__r_9, idx)) { <div class=\"mt-3 flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_19(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"Package\")\"></span>Holding context\n                  </div> } @else { <div class=\"mt-3 h-[19px] text-[10px] leading-[19px] text-[var(--fg-subtle)]\">{{ __ng_20(__r_9, idx) }}</div> }</button> }</div><div class=\"mt-3.5 overflow-hidden border-t border-[var(--hairline)] pt-3.5\"><div [attr.style]=\"__ngst_21()\"><div class=\"flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-1.5 text-[12px] font-medium text-[var(--fg)]\"><span>{{ __ng_22() }}</span>@if (__ng_23()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24())\" [innerHTML]=\"__lucideSvg(\"ArrowRight\")\"></span><span class=\"text-[var(--fg-muted)]\">{{ __ng_25() }}</span> }</div><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_26() }}</span></span></div><p class=\"mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_27() }}</p><div class=\"mt-2.5 flex flex-wrap items-center gap-1.5\">@for (art of (__ng_28() || []); track $index; let __i_28 = $index) { <span class=\"font-mono-code rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-muted)]\">{{ __ng_29(art, __i_28) }}</span> }</div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentHandoffComponent {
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
  readonly resumeAutoPlay = this.__resumeAutoPlay;
  readonly activeIdx = signal(0);
  readonly setActiveIdx = (__next: any) => { if (typeof __next === 'function') this.activeIdx.update(__next); else this.activeIdx.set(__next); };
  readonly completedAll = signal(false);
  readonly setCompletedAll = (__next: any) => { if (typeof __next === 'function') this.completedAll.update(__next); else this.completedAll.set(__next); };
  readonly runKey = signal(0);
  readonly setRunKey = (__next: any) => { if (typeof __next === 'function') this.runKey.update(__next); else this.runKey.set(__next); };
  readonly replay = () => {
    this.setActiveIdx(0);
    this.setCompletedAll(false);
    this.setRunKey((k) => k + 1);
    this.resumeAutoPlay();
  };
  readonly selectStage = (idx: number) => {
    this.yieldToUser();
    this.setCompletedAll(false);
    this.setActiveIdx(idx);
  };
  readonly current = computed(() => (STAGES[this.activeIdx()]));
  readonly statusSummary = computed(() => (this.completedAll()
    ? '4 of 4 complete'
    : `Baton ${this.activeIdx() + 1} of ${STAGES.length}`));
  constructor() {
    effect((onCleanup) => {
      void ([this.active(), this.activeIdx(), this.completedAll(), this.runKey()]); const __cleanup = (() => {
    if (!this.active()) return;

    if (this.completedAll()) {
      const holdTimer = window.setTimeout(() => {
        this.setCompletedAll(false);
        this.setActiveIdx(0);
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = this.activeIdx() === STAGES.length - 1 ? 2900 : 2700;
    const timer = window.setTimeout(() => {
      if (this.activeIdx() < STAGES.length - 1) {
        this.setActiveIdx((i) => i + 1);
      } else {
        this.setCompletedAll(true);
      }
    }, stepDelay);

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
  __ngbs_3() { return this.statusSummary(); }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return ((e) => e.stopPropagation())($event); }
  __ngev_6($event: any) { return (this.replay)($event); }
  __ngic_7() { return "h-3 w-3"; }
  __nglist_8() {
    return (STAGES || []).map((stage: any, idx: number) => {
            const isDone = this.completedAll() || idx < this.activeIdx();
            const isActive = !this.completedAll() && idx === this.activeIdx();
            const timing = laggedStagger(idx, STAGES.length, { itemDuration: 0.42 });

            return { __br: 0, stage, idx, isDone, isActive, timing };
          });
  }
  __ngev_9($event: any, __r_9: any, idx: any) { return (() => this.selectStage(__r_9.idx))($event); }
  __ng_10(__r_9: any, idx: any) { return (cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] p-3 text-left transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_9.isActive
                    ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.4)]'
                    : 'surface-inset hover:bg-[var(--surface-hover)]'
                )); }
  __ngst_11(__r_9: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_12(__r_9: any, idx: any) { return (__r_9.stage.agent); }
  __ng_13(__r_9: any, idx: any) { return (__r_9.isDone); }
  __ng_14(__r_9: any, idx: any) { return (__r_9.isActive); }
  __ng_15(__r_9: any, idx: any) { return (__r_9.stage.model); }
  __ng_16(__r_9: any, idx: any) { return (__r_9.stage.tools); }
  __ng_17(__r_9: any, idx: any, tool: any, __i_16: any) { return (tool); }
  __ng_18(__r_9: any, idx: any) { return (__r_9.isActive); }
  __ngic_19(__r_9: any, idx: any) { return "h-2.5 w-2.5 shrink-0"; }
  __ng_20(__r_9: any, idx: any) { return (__r_9.isDone ? 'Passed →' : 'Waiting'); }
  __ngst_21() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE_OUT_FAST } }); }
  __ng_22() { return (this.current().agent); }
  __ng_23() { return (this.activeIdx() < STAGES.length - 1); }
  __ngic_24() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_25() { return (STAGES[this.activeIdx() + 1].agent); }
  __ngnum_26() { const v = this.current().contextTokens; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" ctx tokens"}`; }
  __ng_27() { return (this.current().handoffNote); }
  __ng_28() { return (this.current().artifacts); }
  __ng_29(art: any, __i_28: any) { return (art); }
}
