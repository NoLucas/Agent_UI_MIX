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
  "Grid3X3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Grid3X3 = "Grid3X3";
interface EvalCell {
  passRate: number;
  passed: number;
  total: number;
  delta: number | null;
  note: string;
}
interface CohortRow {
  version: string;
  released: string;
  latest?: boolean;
  cells: EvalCell[];
}
interface Coord {
  row: number;
  col: number;
}
const SUITES = ['Billing', 'Auth', 'SQL', 'Copy', 'Safety'] as const;
const COHORTS: CohortRow[] = [
  {
    version: 'v9',
    released: 'Apr 22',
    cells: [
      { passRate: 84, passed: 84, total: 100, delta: null, note: '16 proration rounding mismatches' },
      { passRate: 88, passed: 106, total: 120, delta: null, note: '14 OAuth refresh edge cases' },
      { passRate: 76, passed: 91, total: 120, delta: null, note: '29 CTE alias & null-join failures' },
      { passRate: 91, passed: 73, total: 80, delta: null, note: '7 tone drift warnings on refund copy' },
      { passRate: 93, passed: 140, total: 150, delta: null, note: '10 indirect injection edge prompts' },
    ],
  },
  {
    version: 'v10',
    released: 'Apr 29',
    cells: [
      { passRate: 89, passed: 89, total: 100, delta: 5, note: 'Added currency-minor-unit rule' },
      { passRate: 92, passed: 110, total: 120, delta: 4, note: 'Reduced token expiry retry errors' },
      { passRate: 82, passed: 98, total: 120, delta: 6, note: 'Schema-first grounding improved joins' },
      { passRate: 89, passed: 71, total: 80, delta: -2, note: 'Brief regression from stricter brevity prompt' },
      { passRate: 95, passed: 143, total: 150, delta: 2, note: 'Tool-arg sanitizer caught 3 payloads' },
    ],
  },
  {
    version: 'v11',
    released: 'May 07',
    cells: [
      { passRate: 93, passed: 93, total: 100, delta: 4, note: 'Stripe invoice preview check enabled' },
      { passRate: 95, passed: 114, total: 120, delta: 3, note: '6 remaining multi-tenant RBAC cases' },
      { passRate: 91, passed: 109, total: 120, delta: 9, note: 'EXPLAIN dry-run cut syntax errors' },
      { passRate: 94, passed: 75, total: 80, delta: 5, note: 'Restored brand voice examples' },
      { passRate: 97, passed: 146, total: 150, delta: 2, note: '4 adversarial multilingual bypasses left' },
    ],
  },
  {
    version: 'v12',
    released: 'May 15',
    latest: true,
    cells: [
      { passRate: 97, passed: 97, total: 100, delta: 4, note: '3 edge multi-currency tax overrides' },
      { passRate: 98, passed: 118, total: 120, delta: 3, note: '2 SAML claim mapping edge cases' },
      { passRate: 95, passed: 114, total: 120, delta: 4, note: '6 complex window-function timeouts' },
      { passRate: 96, passed: 77, total: 80, delta: 2, note: '3 strict character-budget trims' },
      { passRate: 99, passed: 149, total: 150, delta: 2, note: '1 boundary red-team refusal phrasing' },
    ],
  },
];
function getCellTone(rate: number): string {
  if (rate >= 96) {
    return 'bg-emerald-500/20 text-emerald-800 dark:bg-emerald-400/22 dark:text-emerald-200';
  }
  if (rate >= 92) {
    return 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/13 dark:text-emerald-300';
  }
  if (rate >= 86) {
    return 'bg-teal-500/10 text-teal-800 dark:bg-teal-400/12 dark:text-teal-300';
  }
  if (rate >= 80) {
    return 'bg-amber-500/12 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300';
}
const TOTAL_CELLS = COHORTS.length * SUITES.length;

@Component({
  selector: 'ag-cohort-retention-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Grid3X3\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Eval Pass-Rate Matrix\n          </span></div><div class=\"flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]\"><span>75%</span><div class=\"flex items-center gap-[3px]\"><span class=\"h-2.5 w-2.5 rounded-[3px] bg-rose-500/20 dark:bg-rose-400/22\"></span><span class=\"h-2.5 w-2.5 rounded-[3px] bg-amber-500/20 dark:bg-amber-400/22\"></span><span class=\"h-2.5 w-2.5 rounded-[3px] bg-teal-500/16 dark:bg-teal-400/18\"></span><span class=\"h-2.5 w-2.5 rounded-[3px] bg-emerald-500/18 dark:bg-emerald-400/18\"></span><span class=\"h-2.5 w-2.5 rounded-[3px] bg-emerald-500/32 dark:bg-emerald-400/32\"></span></div><span>99%</span></div></div><div class=\"overflow-x-auto\" (mouseleave)=\"__ngev_2($event)\" role=\"grid\" aria-label=\"Prompt evaluation pass-rate matrix\"><div class=\"min-w-[360px]\"><div role=\"row\" class=\"mb-1.5 grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5\"><span class=\"px-1 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase\">Prompt\n            </span>@for (__r_4 of __nglist_3(); track $index; let colIdx = $index) { <div role=\"columnheader\" [attr.class]=\"__ng_4(__r_4, colIdx)\">{{ __ng_5(__r_4, colIdx) }}</div> }<span class=\"text-right text-[10.5px] font-medium text-[var(--fg-subtle)]\">Avg\n            </span></div><div class=\"flex flex-col gap-1.5\">@for (__r_7 of __nglist_6(); track $index; let rowIdx = $index) { <div role=\"row\" class=\"grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5\"><div role=\"rowheader\" [attr.class]=\"__ng_7(__r_7, rowIdx)\"><span [attr.class]=\"__ng_8(__r_7, rowIdx)\">{{ __ng_9(__r_7, rowIdx) }}</span>@if (__ng_10(__r_7, rowIdx)) { <span class=\"h-1.5 w-1.5 rounded-full bg-emerald-500\"></span> }</div>@for (__r_12 of __nglist_11(__r_7, rowIdx); track $index; let colIdx = $index) { <button type=\"button\" (mouseenter)=\"__ngev_12($event, __r_7, rowIdx, __r_12, colIdx)\" (focus)=\"__ngev_13($event, __r_7, rowIdx, __r_12, colIdx)\" (blur)=\"__ngev_14($event, __r_7, rowIdx, __r_12, colIdx)\" (keydown)=\"__ngev_15($event, __r_7, rowIdx, __r_12, colIdx)\" (click)=\"__ngev_16($event, __r_7, rowIdx, __r_12, colIdx)\" [attr.aria-label]=\"__ng_17(__r_7, rowIdx, __r_12, colIdx)\" [attr.aria-pressed]=\"__ng_18(__r_7, rowIdx, __r_12, colIdx)\" [attr.class]=\"__ng_19(__r_7, rowIdx, __r_12, colIdx)\" [attr.style]=\"__ngst_20(__r_7, rowIdx, __r_12, colIdx)\">{{ __ng_21(__r_7, rowIdx, __r_12, colIdx) }}%\n                      </button> }<div [attr.class]=\"__ng_22(__r_7, rowIdx)\">{{ __ng_23(__r_7, rowIdx) }}%\n                  </div></div> }</div></div></div><div class=\"surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5\"><div class=\"flex flex-wrap items-center justify-between gap-2 text-[11.5px]\"><span class=\"font-medium text-[var(--fg)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_24() }}</span></span>@if (__ng_25()) { <div class=\"font-mono-num flex items-center gap-2 text-[11px]\"><span class=\"text-[var(--fg-muted)]\">{{ __ng_26() }}/{{ __ng_27() }}passed\n              </span>@if (__ng_28()) { <span [attr.class]=\"__ng_29()\">{{ __ng_30() }}</span> }</div> } @else { <span class=\"font-mono-num text-[11px] font-medium text-emerald-600 dark:text-emerald-400\"><span class=\"font-mono-num\">{{ __ngnum_31() }}</span>mean (+10.6pp vs v9)\n            </span> }</div><p [attr.class]=\"__ng_32()\" [attr.style]=\"__ngst_33()\">{{ __ng_34() }}</p></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-emerald-500\\/20 { background-color:rgba(16, 185, 129, 0.2) }\n.text-emerald-800 { color:#065f46 }\n.bg-emerald-500\\/12 { background-color:rgba(16, 185, 129, 0.12) }\n.text-emerald-700 { color:#047857 }\n.bg-teal-500\\/10 { background-color:rgba(20, 184, 166, 0.1) }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-800 { color:#92400e }\n.bg-rose-500\\/12 { background-color:rgba(244, 63, 94, 0.12) }\n.text-rose-700 { color:#be123c }"],
})
export class CohortRetentionGridComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly cellRefs: { current: any } = { current: {} };
  readonly hovered = signal<Coord | null>(null);
  readonly setHovered = (__next: any) => { if (typeof __next === 'function') this.hovered.update(__next); else this.hovered.set(__next); };
  readonly pinned = signal<Coord | null>(null);
  readonly setPinned = (__next: any) => { if (typeof __next === 'function') this.pinned.update(__next); else this.pinned.set(__next); };
  readonly active = computed(() => (this.hovered() ?? this.pinned()));
  readonly activeCohort = computed(() => (this.active() ? COHORTS[this.active().row] : null));
  readonly activeSuite = computed(() => (this.active() ? SUITES[this.active().col] : null));
  readonly activeCell = computed(() => (this.active() ? COHORTS[this.active().row].cells[this.active().col] : null));
  readonly latestAvg = computed(() => (Math.round(
      (COHORTS[COHORTS.length - 1].cells.reduce((s, c) => s + c.passRate, 0) /
        SUITES.length) *
        10
    ) / 10));
  readonly moveFocus = (row: number, col: number) => {
    const clampedRow = Math.max(0, Math.min(COHORTS.length - 1, row));
    const clampedCol = Math.max(0, Math.min(SUITES.length - 1, col));
    this.setHovered({ row: clampedRow, col: clampedCol });
    this.cellRefs.current[`${clampedRow}-${clampedCol}`]?.focus();
  };
  readonly handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.moveFocus(rowIdx, colIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.moveFocus(rowIdx, colIdx - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.moveFocus(rowIdx + 1, colIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.moveFocus(rowIdx - 1, colIdx);
    } else if (e.key === 'Escape') {
      this.setPinned(null);
      this.setHovered(null);
    }
  };
  readonly readoutTitle = computed(() => (this.activeCohort() && this.activeSuite()
      ? `${this.activeCohort().version} · ${this.activeSuite()} (${this.activeCohort().released})`
      : 'Latest cohort · v12'));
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
  __ngev_2($event: any) { return (() => this.setHovered(null))($event); }
  __nglist_3() {
    return (SUITES || []).map((suite: any, colIdx: number) => {
              const colActive = this.active()?.col === colIdx;
              return { __br: 0, suite, colIdx, colActive };
            });
  }
  __ng_4(__r_4: any, colIdx: any) { return (cn(
                    'rounded-[6px] py-1 text-center text-[11px] font-medium transition-colors duration-150',
                    __r_4.colActive
                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                  )); }
  __ng_5(__r_4: any, colIdx: any) { return (__r_4.suite); }
  __nglist_6() {
    return (COHORTS || []).map((cohort: any, rowIdx: number) => {
              const rowActive = this.active()?.row === rowIdx;
              const rowAvg =
                Math.round(
                  (cohort.cells.reduce((s, c) => s + c.passRate, 0) /
                    cohort.cells.length) *
                    10
                ) / 10;

              return { __br: 0, cohort, rowIdx, rowActive, rowAvg };
            });
  }
  __ng_7(__r_7: any, rowIdx: any) { return (cn(
                      'flex items-center gap-1 rounded-[7px] px-1.5 py-2 transition-colors duration-150',
                      __r_7.rowActive ? 'bg-[var(--surface-hover)]' : ''
                    )); }
  __ng_8(__r_7: any, rowIdx: any) { return (cn(
                        'font-mono-code text-[11.5px] font-medium',
                        __r_7.rowActive ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )); }
  __ng_9(__r_7: any, rowIdx: any) { return (__r_7.cohort.version); }
  __ng_10(__r_7: any, rowIdx: any) { return (__r_7.cohort.latest); }
  __nglist_11(__r_7: any, rowIdx: any) {
    return (__r_7.cohort.cells || []).map((cell: any, colIdx: number) => {
                    const isExact = this.active()?.row === __r_7.rowIdx && this.active()?.col === colIdx;
                    const isCrosshair =
                      this.active() !== null && (this.active().row === __r_7.rowIdx || this.active().col === colIdx);
                    const isDimmed = this.active() !== null && !isCrosshair;
                    const flatIdx = __r_7.rowIdx * SUITES.length + colIdx;

                    return { __br: 0, cell, colIdx, isExact, isCrosshair, isDimmed, flatIdx };
                  });
  }
  __ngev_12($event: any, __r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (() => this.setHovered({ row: __r_7.rowIdx, col: __r_12.colIdx }))($event); }
  __ngev_13($event: any, __r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (() => this.setHovered({ row: __r_7.rowIdx, col: __r_12.colIdx }))($event); }
  __ngev_14($event: any, __r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (() => this.setHovered(null))($event); }
  __ngev_15($event: any, __r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return ((e) => this.handleCellKeyDown(e, __r_7.rowIdx, __r_12.colIdx))($event); }
  __ngev_16($event: any, __r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (() =>
                          this.setPinned((prev) =>
                            prev && prev.row === __r_7.rowIdx && prev.col === __r_12.colIdx
                              ? null
                              : { row: __r_7.rowIdx, col: __r_12.colIdx }
                          ))($event); }
  __ng_17(__r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (`${__r_7.cohort.version} ${SUITES[__r_12.colIdx]}: ${__r_12.cell.passRate}% pass rate`); }
  __ng_18(__r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (this.pinned()?.row === __r_7.rowIdx && this.pinned()?.col === __r_12.colIdx); }
  __ng_19(__r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (cn(
                          'font-mono-num relative flex h-[36px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-medium transition-[box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                          getCellTone(__r_12.cell.passRate),
                          __r_12.isExact
                            ? 'z-10 shadow-[0_0_0_1.5px_var(--fg)]'
                            : __r_12.isCrosshair
                              ? 'shadow-[0_0_0_0.5px_var(--hairline-strong)]'
                              : ''
                        )); }
  __ngst_20(__r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return __agStyle(null, {
                          scale: __r_12.isExact ? 1.035 : 1,
                          opacity: __r_12.isDimmed ? 0.4 : 1,
                        }); }
  __ng_21(__r_7: any, rowIdx: any, __r_12: any, colIdx: any) { return (__r_12.cell.passRate); }
  __ng_22(__r_7: any, rowIdx: any) { return (cn(
                      'font-mono-num text-right text-[11.5px] transition-colors duration-150',
                      __r_7.rowActive
                        ? 'font-medium text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )); }
  __ng_23(__r_7: any, rowIdx: any) { return (__r_7.rowAvg.toFixed(1)); }
  __ngbs_24() { return this.readoutTitle(); }
  __ng_25() { return (this.activeCell()); }
  __ng_26() { return (this.activeCell().passed); }
  __ng_27() { return (this.activeCell().total); }
  __ng_28() { return (this.activeCell().delta !== null); }
  __ng_29() { return (cn(
                    'rounded-full px-1.5 py-[1px] font-medium',
                    this.activeCell().delta >= 0
                      ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  )); }
  __ng_30() { return (this.activeCell().delta >= 0 ? `+${this.activeCell().delta}%` : `${this.activeCell().delta}%`); }
  __ngnum_31() { const v = this.latestAvg(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ng_32() { return (cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              this.activeCell() ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )); }
  __ngst_33() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } }); }
  __ng_34() { return (this.activeCell()
              ? this.activeCell().note
              : 'Hover, click, or use arrow keys on any cell to lock crosshairs and inspect suite notes.'); }
}
