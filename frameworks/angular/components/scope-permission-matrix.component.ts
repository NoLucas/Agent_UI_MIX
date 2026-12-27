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
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldAlert": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const RotateCcw = "RotateCcw";
const Shield = "Shield";
const ShieldAlert = "ShieldAlert";
const ShieldCheck = "ShieldCheck";
type ResourceId = 'repo' | 'database' | 'stripe' | 'slack';
type CapabilityId = 'read' | 'write' | 'execute';
interface ResourceDef {
  id: ResourceId;
  label: string;
  scopeHint: string;
  multiplier: number;
}
type MatrixState = Record<ResourceId, Record<CapabilityId, boolean>>;
type RiskLevel = 'low' | 'elevated' | 'high';
const RESOURCES: ResourceDef[] = [
  { id: 'repo', label: 'Repo', scopeHint: 'acme/billing', multiplier: 1.0 },
  { id: 'database', label: 'Database', scopeHint: 'postgres-prod', multiplier: 1.6 },
  { id: 'stripe', label: 'Stripe', scopeHint: 'live_acct', multiplier: 1.8 },
  { id: 'slack', label: 'Slack', scopeHint: '#eng-ops', multiplier: 0.7 },
];
const CAPABILITIES: { id: CapabilityId; label: string; weight: number }[] = [
  { id: 'read', label: 'Read', weight: 1 },
  { id: 'write', label: 'Write', weight: 3 },
  { id: 'execute', label: 'Execute', weight: 4.5 },
];
const DEFAULT_MATRIX: MatrixState = {
  repo: { read: true, write: true, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: true, write: false, execute: false },
  slack: { read: true, write: true, execute: false },
};
const PRESET_MINIMAL: MatrixState = {
  repo: { read: true, write: false, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: false, write: false, execute: false },
  slack: { read: true, write: false, execute: false },
};

@Component({
  selector: 'ag-scope-permission-matrix',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_2())\" [innerHTML]=\"__ngDynIcon(__ng_1())\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Scope Permissions\n            </span><span [attr.class]=\"__ng_3()\" [attr.style]=\"__ngst_4()\">{{ __ng_5() }}</span></div><div class=\"flex items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_6()\" (click)=\"__ngev_7($event)\">Read-only\n            </button>@if (__ng_8()) { <button type=\"button\" [attr.class]=\"__ngb_9()\" (click)=\"__ngev_10($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }</div></div><div class=\"border-y border-[var(--hairline)]\"><div class=\"grid grid-cols-[1.45fr_repeat(3,1fr)] items-center border-b border-[var(--hairline)] py-2\"><span class=\"text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase\">Resource\n            </span>@for (cap of (__ng_12() || []); track $index; let __i_12 = $index) { <span class=\"text-center text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase\">{{ __ng_13(cap, __i_12) }}</span> }</div><div class=\"divide-y divide-[var(--hairline)]\">@for (res of (__ng_14() || []); track $index; let __i_14 = $index) { <div class=\"grid grid-cols-[1.45fr_repeat(3,1fr)] items-center py-2.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]\"><div class=\"min-w-0 pr-2\"><div class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_15(res, __i_14) }}</div><div class=\"font-mono-code truncate text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_16(res, __i_14) }}</div></div>@for (__r_18 of __nglist_17(res, __i_14); track $index; let __i_18 = $index) { <div class=\"flex justify-center\"><button type=\"button\" role=\"switch\" [attr.aria-checked]=\"__ng_18(res, __i_14, __r_18, __i_18)\" [attr.aria-label]=\"__ng_19(res, __i_14, __r_18, __i_18)\" (click)=\"__ngev_20($event, res, __i_14, __r_18, __i_18)\" [attr.class]=\"__ng_21(res, __i_14, __r_18, __i_18)\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span></button></div> }</div> }</div></div><div class=\"mt-3.5 space-y-1.5\"><div class=\"flex items-center justify-between text-[11.5px]\"><span class=\"text-[var(--fg-muted)]\">{{ __ng_22() }}</span><span class=\"font-mono-num shrink-0 pl-2 font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_23() }}</span></span></div><div class=\"h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_24()\" [attr.style]=\"__ngst_25()\"></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-rose-500\\/12 { background-color:rgba(244, 63, 94, 0.12) }\n.text-rose-700 { color:#be123c }\n.bg-rose-500\\/85 { background-color:rgba(244, 63, 94, 0.85) }"],
})
export class ScopePermissionMatrixComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly matrix = signal<MatrixState>(DEFAULT_MATRIX);
  readonly setMatrix = (__next: any) => { if (typeof __next === 'function') this.matrix.update(__next); else this.matrix.set(__next); };
  readonly __memo_15 = computed(() => ((() => {
    let count = 0;
    let score = 0;
    let highImpact = 0;

    for (const res of RESOURCES) {
      for (const cap of CAPABILITIES) {
        if (this.matrix()[res.id][cap.id]) {
          count += 1;
          const cellRisk = cap.weight * res.multiplier;
          score += cellRisk;
          if (cellRisk >= 4.8) highImpact += 1;
        }
      }
    }

    let level: RiskLevel = 'low';
    if (score >= 17 || highImpact >= 2 || (this.matrix().stripe.execute && this.matrix().stripe.write)) {
      level = 'high';
    } else if (score >= 9 || highImpact >= 1) {
      level = 'elevated';
    }

    return {
      grantedCount: count,
      riskScore: Math.round(score),
      riskLevel: level,
      highImpactCount: highImpact,
    };
  })()));
  readonly grantedCount = computed(() => (this.__memo_15() as any).grantedCount);
  readonly riskScore = computed(() => (this.__memo_15() as any).riskScore);
  readonly riskLevel = computed(() => (this.__memo_15() as any).riskLevel);
  readonly highImpactCount = computed(() => (this.__memo_15() as any).highImpactCount);
  readonly isDefault = computed(() => ((RESOURCES.every((r) =>
        CAPABILITIES.every((c) => this.matrix()[r.id][c.id] === DEFAULT_MATRIX[r.id][c.id])
      ))));
  readonly toggleCell = (resource: ResourceId, capability: CapabilityId) => {
    this.setMatrix((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [capability]: !prev[resource][capability],
      },
    }));
  };
  readonly riskMeta = computed(() => (this.riskLevel() === 'high'
      ? {
          label: 'High risk',
          cls: 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
          barCls: 'bg-rose-500/85',
          Icon: ShieldAlert,
          summary: `${this.highImpactCount() > 0 ? `${this.highImpactCount()} sensitive mutation scope${this.highImpactCount() > 1 ? 's' : ''} granted` : 'Broad production write/execute access'} · Human approval required`,
        }
      : this.riskLevel() === 'elevated'
        ? {
            label: 'Elevated',
            cls: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
            barCls: 'bg-amber-500/85',
            Icon: Shield,
            summary: 'Scoped write permissions active · Audit logging enabled',
          }
        : {
            label: 'Low risk',
            cls: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
            barCls: 'bg-emerald-500/85',
            Icon: ShieldCheck,
            summary: 'Read-first posture · Safe for autonomous runs',
          }));
  readonly RiskIcon = computed(() => (this.riskMeta().Icon));
  readonly maxRiskScore = computed(() => (44));
  readonly riskBarPct = computed(() => (Math.min(100, Math.round((this.riskScore() / this.maxRiskScore()) * 100))));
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
  __ng_1() { return (this.RiskIcon()); }
  __ngdic_2() { return cn(
                'h-3.5 w-3.5 transition-colors duration-150',
                this.riskLevel() === 'high'
                  ? 'text-rose-500'
                  : this.riskLevel() === 'elevated'
                    ? 'text-amber-500'
                    : 'text-emerald-500'
              ); }
  __ng_3() { return (cn(
                  'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  this.riskMeta().cls
                )); }
  __ngst_4() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_5() { return (this.riskMeta().label); }
  __ngb_6() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_7($event: any) { return (() => this.setMatrix(PRESET_MINIMAL))($event); }
  __ng_8() { return (!this.isDefault()); }
  __ngb_9() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_10($event: any) { return (() => this.setMatrix(DEFAULT_MATRIX))($event); }
  __ngic_11() { return "h-3 w-3"; }
  __ng_12() { return (CAPABILITIES); }
  __ng_13(cap: any, __i_12: any) { return (cap.label); }
  __ng_14() { return (RESOURCES); }
  __ng_15(res: any, __i_14: any) { return (res.label); }
  __ng_16(res: any, __i_14: any) { return (res.scopeHint); }
  __nglist_17(res: any, __i_14: any) {
    return (CAPABILITIES || []).map((cap: any, __idx: number) => {
                  const granted = this.matrix()[res.id][cap.id];
                  const isSensitive = cap.weight * res.multiplier >= 4.8;
                  const circleTint = granted
                    ? isSensitive
                      ? 'bg-rose-500 dark:bg-rose-500'
                      : cap.id === 'write'
                        ? 'bg-amber-500 dark:bg-amber-500'
                        : 'bg-[var(--chart-blue)]'
                    : undefined;

                  return { __br: 0, cap, granted, isSensitive, circleTint, __idx };
                });
  }
  __ng_18(res: any, __i_14: any, __r_18: any, __i_18: any) { return (__r_18.granted); }
  __ng_19(res: any, __i_14: any, __r_18: any, __i_18: any) { return (`${res.label} ${__r_18.cap.label}`); }
  __ngev_20($event: any, res: any, __i_14: any, __r_18: any, __i_18: any) { return (() => this.toggleCell(res.id, __r_18.cap.id))($event); }
  __ng_21(res: any, __i_14: any, __r_18: any, __i_18: any) { return (cn(
                          'flex h-7 w-11 cursor-pointer items-center justify-center rounded-[7px] transition-[background-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.95]',
                          __r_18.granted
                            ? __r_18.isSensitive
                              ? 'bg-rose-500/[0.08] hover:bg-rose-500/[0.13]'
                              : __r_18.cap.id === 'write'
                                ? 'bg-amber-500/[0.08] hover:bg-amber-500/[0.13]'
                                : 'bg-sky-500/[0.08] hover:bg-sky-500/[0.13]'
                            : 'hover:bg-[var(--surface-hover)]'
                        )); }
  __ng_22() { return (this.riskMeta().summary); }
  __ngnum_23() { const v = this.grantedCount(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"/12"}`; }
  __ng_24() { return (cn('h-full rounded-full transition-colors duration-200', this.riskMeta().barCls)); }
  __ngst_25() { return __agStyle(null, { width: `${Math.max(4, this.riskBarPct())}%` }); }
}
