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
  "Rocket": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Server": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Rocket = "Rocket";
const ArrowLeft = "ArrowLeft";
const ArrowRight = "ArrowRight";
const RotateCcw = "RotateCcw";
const ShieldCheck = "ShieldCheck";
const Server = "Server";
const Globe = "Globe";
const Cpu = "Cpu";
const Check = "Check";
interface StepMeta {
  index: number;
  id: string;
  label: string;
  phaseTitle: string;
}
type EnvOption = 'Staging' | 'Canary 10%' | 'Production';
type RegionOption = 'us-east-1' | 'eu-west-1' | 'ap-northeast-1';
type ModelOption = 'Claude Sonnet 4.5' | 'GPT-4.1' | 'o3-mini';
interface DeployConfig {
  env: EnvOption;
  region: RegionOption;
  model: ModelOption;
  requireApproval: boolean;
  sandboxNetwork: boolean;
  autoRollback: boolean;
  spendCap: number;
}
const STEPS: StepMeta[] = [
  { index: 0, id: 'target', label: 'Target', phaseTitle: 'Configure runtime target' },
  { index: 1, id: 'guardrails', label: 'Guardrails', phaseTitle: 'Set execution guardrails' },
  { index: 2, id: 'review', label: 'Review', phaseTitle: 'Verify release manifest' },
  { index: 3, id: 'live', label: 'Live', phaseTitle: 'Deployment healthy' },
];
const INITIAL_CONFIG: DeployConfig = {
  env: 'Canary 10%',
  region: 'us-east-1',
  model: 'Claude Sonnet 4.5',
  requireApproval: true,
  sandboxNetwork: true,
  autoRollback: true,
  spendCap: 15,
};
const STEP_SPRING = perceptualSpring(0.46, 0);
const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: STEP_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -22 : 22,
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_OUT_FAST },
  }),
};

@Component({
  selector: 'ag-segmented-flow-stepper',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"Rocket\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Deploy Flow\n            </span><span class=\"text-[var(--fg-subtle)]\">·</span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span></div><div class=\"flex items-center gap-2\"><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\">Step {{ __ng_4() }}/ {{ __ng_5() }}</span>@if (__ng_6()) { <button type=\"button\" [attr.class]=\"__ngb_7()\" (click)=\"__ngev_8($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }</div></div><div class=\"mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]\">@for (__r_11 of __nglist_10(); track $index; let __i_11 = $index) { <button type=\"button\" [attr.disabled]=\"__ng_11(__r_11, __i_11)\" (click)=\"__ngev_12($event, __r_11, __i_11)\" [attr.class]=\"__ng_13(__r_11, __i_11)\">@if (__ng_14(__r_11, __i_11)) { <span class=\"absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }@if (__ng_15(__r_11, __i_11)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"__ng_16(__r_11, __i_11)\">{{ __ng_17(__r_11, __i_11) }}</span> }<span class=\"hidden truncate sm:inline\">{{ __ng_18(__r_11, __i_11) }}</span></button> }</div><div class=\"relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]\">@if (__ng_19()) { <div [attr.custom]=\"__ng_20()\" [attr.variants]=\"__ng_21()\" animate=\"center\" class=\"space-y-3.5\"><div><label class=\"mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22())\" [innerHTML]=\"__lucideSvg(\"Server\")\"></span>Deployment Environment\n                  </label><div class=\"grid grid-cols-3 gap-1.5\">@for (env of (__ng_23() || []); track $index; let __i_23 = $index) { <button type=\"button\" (click)=\"__ngev_24($event, env, __i_23)\" [attr.class]=\"__ng_25(env, __i_23)\">{{ __ng_26(env, __i_23) }}</button> }</div></div><div class=\"grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2\"><div><label class=\"mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_27())\" [innerHTML]=\"__lucideSvg(\"Globe\")\"></span>Region\n                    </label><div class=\"flex flex-wrap gap-1.5\">@for (region of (__ng_28() || []); track $index; let __i_28 = $index) { <button type=\"button\" (click)=\"__ngev_29($event, region, __i_28)\" [attr.class]=\"__ng_30(region, __i_28)\">{{ __ng_31(region, __i_28) }}</button> }</div></div><div><label class=\"mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32())\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span>Agent Model\n                    </label><div class=\"flex flex-wrap gap-1.5\">@for (model of (__ng_33() || []); track $index; let __i_33 = $index) { <button type=\"button\" (click)=\"__ngev_34($event, model, __i_33)\" [attr.class]=\"__ng_35(model, __i_33)\">{{ __ng_36(model, __i_33) }}</button> }</div></div></div></div> }@if (__ng_37()) { <div [attr.custom]=\"__ng_38()\" [attr.variants]=\"__ng_39()\" animate=\"center\" class=\"divide-y divide-[var(--hairline)]\"><div class=\"flex items-center justify-between gap-3 pb-2.5\"><div><p class=\"text-[12px] font-medium text-[var(--fg)]\">Require human approval for writes\n                    </p><p class=\"text-[11px] text-[var(--fg-subtle)]\">Pause before PR merges or schema changes\n                    </p></div><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_40())\" (click)=\"__ngswt_41()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></div><div class=\"flex items-center justify-between gap-3 py-2.5\"><div><p class=\"text-[12px] font-medium text-[var(--fg)]\">Sandbox outbound egress\n                    </p><p class=\"text-[11px] text-[var(--fg-subtle)]\">Allowlisted API hosts &amp;amp; read-only replicas\n                    </p></div><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_42())\" (click)=\"__ngswt_43()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></div><div class=\"flex items-center justify-between gap-3 py-2.5\"><div><p class=\"text-[12px] font-medium text-[var(--fg)]\">Auto-rollback on error spike\n                    </p><p class=\"text-[11px] text-[var(--fg-subtle)]\">Revert deployment if failure rate exceeds 1%\n                    </p></div><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_44())\" (click)=\"__ngswt_45()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></div><div class=\"flex items-center justify-between pt-2.5\"><div class=\"flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]\"><span>Hourly spend cap</span><span class=\"font-mono-num\">{{ __ngnum_46() }}</span></div><div class=\"flex items-center gap-1\">@for (cap of (__ng_47() || []); track $index; let __i_47 = $index) { <button type=\"button\" (click)=\"__ngev_48($event, cap, __i_47)\" [attr.class]=\"__ng_49(cap, __i_47)\">${{ __ng_50(cap, __i_47) }}</button> }</div></div></div> }@if (__ng_51()) { <div [attr.custom]=\"__ng_52()\" [attr.variants]=\"__ng_53()\" animate=\"center\" class=\"space-y-3\"><div class=\"flex items-center justify-between border-b border-[var(--hairline)] pb-2\"><span class=\"text-[12px] font-medium text-[var(--fg)]\">Deployment Manifest\n                  </span><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">rev · 4a9c2e\n                  </span></div><dl class=\"grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]\"><div><dt class=\"text-[var(--fg-subtle)]\">Environment</dt><dd class=\"mt-0.5 font-medium text-[var(--fg)]\">{{ __ng_54() }}</dd></div><div><dt class=\"text-[var(--fg-subtle)]\">Region</dt><dd class=\"font-mono-code mt-0.5 font-medium text-[var(--fg)]\">{{ __ng_55() }}</dd></div><div><dt class=\"text-[var(--fg-subtle)]\">Model</dt><dd class=\"mt-0.5 font-medium text-[var(--fg)]\">{{ __ng_56() }}</dd></div><div><dt class=\"text-[var(--fg-subtle)]\">Budget Cap</dt><dd class=\"mt-0.5 font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_57() }}</span>/ hr\n                    </dd></div></dl><div class=\"flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_58())\" [innerHTML]=\"__lucideSvg(\"ShieldCheck\")\"></span>@if (__ng_59()) { @for (g of (__ng_60() || []); track $index; let __i_60 = $index) { <span class=\"rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\">{{ __ng_61(g, __i_60) }}</span> } } @else { <span class=\"text-[11px] text-amber-600 dark:text-amber-400\">No guardrails enabled\n                    </span> }</div></div> }@if (__ng_62()) { <div [attr.custom]=\"__ng_63()\" [attr.variants]=\"__ng_64()\" animate=\"center\" class=\"flex min-h-[180px] flex-col items-center justify-center text-center\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><h4 class=\"mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent live in {{ __ng_65() }}</h4><p class=\"mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]\">Serving <span class=\"text-[var(--fg-muted)]\">{{ __ng_66() }}</span>in{{ __ng_67() }}<span class=\"font-mono-code text-[var(--fg-muted)]\">{{ __ng_68() }}</span>{{ __ng_69() }}with {{ __ng_70() }}active guardrails.\n                </p><div class=\"mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]\"><div class=\"text-left\"><span class=\"block text-[10.5px] text-[var(--fg-subtle)]\">Workers</span><span class=\"font-mono-num\">{{ __ngnum_71() }}</span></div><span class=\"h-5 w-px bg-[var(--hairline)]\"></span><div class=\"text-left\"><span class=\"block text-[10.5px] text-[var(--fg-subtle)]\">Latency</span><span class=\"font-mono-num\">{{ __ngnum_72() }}</span></div><span class=\"h-5 w-px bg-[var(--hairline)]\"></span><div class=\"text-left\"><span class=\"block text-[10.5px] text-[var(--fg-subtle)]\">Spend Cap</span><span class=\"font-mono-num\">{{ __ngnum_73() }}</span></div></div></div> }</div><div class=\"mt-3.5 flex items-center justify-between\">@if (__ng_74()) { <button type=\"button\" [attr.class]=\"__ngb_75()\" [disabled]=\"__ng_76()\" (click)=\"__ngev_77($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_78())\" [innerHTML]=\"__lucideSvg(\"ArrowLeft\")\"></span>Back\n              </button><button type=\"button\" [attr.class]=\"__ngb_79()\" (click)=\"__ngev_80($event)\">@if (__ng_81()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_82())\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span>Deploy Agent\n                   } @else { Next\n                    <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_83())\" [innerHTML]=\"__lucideSvg(\"ArrowRight\")\"></span> }</button> } @else { <span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">dep_9f4a2c · healthy\n              </span><button type=\"button\" [attr.class]=\"__ngb_84()\" (click)=\"__ngev_85($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_86())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>New Deployment\n              </button> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.space-y-3 > * + * { margin-top:12px }\n.flex { display:flex }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.border-b { border-bottom:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.pb-2 { padding-bottom:8px }\n.text-\\[12px\\] { font-size:12px }\n.font-medium { font-weight:500 }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11px\\] { font-size:11px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.grid { display:grid }\n.grid-cols-2 { grid-template-columns:repeat(2, minmax(0, 1fr)) }\n.gap-x-4 { column-gap:16px }\n.gap-y-2\\.5 { row-gap:10px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.mt-0\\.5 { margin-top:2px }\n.flex-wrap { flex-wrap:wrap }\n.gap-1\\.5 { gap:6px }\n.border-t { border-top:1px solid var(--hairline) }\n.pt-2\\.5 { padding-top:10px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-emerald-600 { color:#059669 }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.text-amber-600 { color:#d97706 }\n.min-h-\\[180px\\] { min-height:180px }\n.flex-col { flex-direction:column }\n.justify-center { justify-content:center }\n.text-center { text-align:center }\n.mt-2\\.5 { margin-top:10px }\n.text-\\[13\\.5px\\] { font-size:13.5px }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.mt-1 { margin-top:4px }\n.max-w-\\[320px\\] { max-width:320px }\n.mt-4 { margin-top:16px }\n.gap-4 { gap:16px }\n.pt-3 { padding-top:12px }\n.text-left { text-align:left }\n.block { display:block }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.h-5 { height:20px }\n.w-px { width:1px }\n.bg-\\[var\\(--hairline\\)\\] { background-color:var(--hairline) }\n.mt-3\\.5 { margin-top:14px }\n.h-3 { height:12px }\n.w-3 { width:12px }"],
})
export class SegmentedFlowStepperComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly wrapRef: { current: any } = { current: null };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly active = this.__apActive;
  readonly yieldToUser = this.__yieldToUser;
  readonly step = signal(0);
  readonly setStep = (__next: any) => { if (typeof __next === 'function') this.step.update(__next); else this.step.set(__next); };
  readonly direction = signal(1);
  readonly setDirection = (__next: any) => { if (typeof __next === 'function') this.direction.update(__next); else this.direction.set(__next); };
  readonly config = signal<DeployConfig>(INITIAL_CONFIG);
  readonly setConfig = (__next: any) => { if (typeof __next === 'function') this.config.update(__next); else this.config.set(__next); };
  readonly goTo = (nextStep: number) => {
    if (nextStep === this.step() || nextStep < 0 || nextStep >= STEPS.length) return;
    this.setDirection(nextStep > this.step() ? 1 : -1);
    this.setStep(nextStep);
  };
  readonly handleReset = () => {
    this.setDirection(-1);
    this.setStep(0);
    this.setConfig(INITIAL_CONFIG);
  };
  readonly enabledGuardrails = computed(() => ([
    this.config().requireApproval && 'Human approval',
    this.config().sandboxNetwork && 'Network sandbox',
    this.config().autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[]));
  readonly activeStep = computed(() => (STEPS[this.step()]));
  constructor() {
    effect((onCleanup) => {
      void ([this.active(), this.step()]); const __cleanup = (() => {
    if (!this.active()) return;

    const delay = this.step() === STEPS.length - 1 ? 3600 : 2600;
    const timer = window.setTimeout(() => {
      if (this.step() === STEPS.length - 1) {
        this.setDirection(-1);
        this.setStep(0);
      } else {
        this.setDirection(1);
        this.setStep((s) => s + 1);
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
  __ngic_2() { return "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"; }
  __ngbs_3() { return this.activeStep().phaseTitle; }
  __ng_4() { return (this.step() + 1); }
  __ng_5() { return (STEPS.length); }
  __ng_6() { return (this.step() > 0); }
  __ngb_7() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_8($event: any) { return (this.handleReset)($event); }
  __ngic_9() { return "h-3 w-3"; }
  __nglist_10() {
    return (STEPS || []).map((s: any, __idx: number) => {
            const isActive = this.step() === s.index;
            const isCompleted = this.step() > s.index;
            const isReachable = s.index <= this.step() || (this.step() === 2 && s.index === 3);

            return { __br: 0, s, isActive, isCompleted, isReachable, __idx };
          });
  }
  __ng_11(__r_11: any, __i_11: any) { return (!__r_11.isReachable && __r_11.s.index > this.step() + 1); }
  __ngev_12($event: any, __r_11: any, __i_11: any) { return (() => {
                  if (__r_11.s.index <= this.step()) this.goTo(__r_11.s.index);
                })($event); }
  __ng_13(__r_11: any, __i_11: any) { return (cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_11.s.index <= this.step() ? 'cursor-pointer' : 'cursor-default',
                  __r_11.isActive
                    ? 'text-[var(--fg)]'
                    : __r_11.isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )); }
  __ng_14(__r_11: any, __i_11: any) { return (__r_11.isActive); }
  __ng_15(__r_11: any, __i_11: any) { return (__r_11.isCompleted); }
  __ng_16(__r_11: any, __i_11: any) { return (cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      __r_11.isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )); }
  __ng_17(__r_11: any, __i_11: any) { return (__r_11.s.index + 1); }
  __ng_18(__r_11: any, __i_11: any) { return (__r_11.s.label); }
  __ng_19() { return (this.step() === 0); }
  __ng_20() { return (this.direction()); }
  __ng_21() { return (SLIDE_VARIANTS); }
  __ngic_22() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_23() { return ((['Staging', 'Canary 10%', 'Production'] as EnvOption[])); }
  __ngev_24($event: any, env: any, __i_23: any) { return (() => this.setConfig((c) => ({ ...c, env })))($event); }
  __ng_25(env: any, __i_23: any) { return (cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          this.config().env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )); }
  __ng_26(env: any, __i_23: any) { return (env); }
  __ngic_27() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_28() { return ((['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[])); }
  __ngev_29($event: any, region: any, __i_28: any) { return (() => this.setConfig((c) => ({ ...c, region })))($event); }
  __ng_30(region: any, __i_28: any) { return (cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              this.config().region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )); }
  __ng_31(region: any, __i_28: any) { return (region); }
  __ngic_32() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_33() { return ((['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[])); }
  __ngev_34($event: any, model: any, __i_33: any) { return (() => this.setConfig((c) => ({ ...c, model })))($event); }
  __ng_35(model: any, __i_33: any) { return (cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              this.config().model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )); }
  __ng_36(model: any, __i_33: any) { return (model); }
  __ng_37() { return (this.step() === 1); }
  __ng_38() { return (this.direction()); }
  __ng_39() { return (SLIDE_VARIANTS); }
  __ngsw_40() { return Boolean(this.config().requireApproval); }
  __ngswt_41() { ((v) => this.setConfig((c) => ({ ...c, requireApproval: v })))(!(this.config().requireApproval)); }
  __ngsw_42() { return Boolean(this.config().sandboxNetwork); }
  __ngswt_43() { ((v) => this.setConfig((c) => ({ ...c, sandboxNetwork: v })))(!(this.config().sandboxNetwork)); }
  __ngsw_44() { return Boolean(this.config().autoRollback); }
  __ngswt_45() { ((v) => this.setConfig((c) => ({ ...c, autoRollback: v })))(!(this.config().autoRollback)); }
  __ngnum_46() { const v = this.config().spendCap; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_47() { return ([5, 15, 50]); }
  __ngev_48($event: any, cap: any, __i_47: any) { return (() => this.setConfig((c) => ({ ...c, spendCap: cap })))($event); }
  __ng_49(cap: any, __i_47: any) { return (cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          this.config().spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )); }
  __ng_50(cap: any, __i_47: any) { return (cap); }
  __ng_51() { return (this.step() === 2); }
  __ng_52() { return (this.direction()); }
  __ng_53() { return (SLIDE_VARIANTS); }
  __ng_54() { return (this.config().env); }
  __ng_55() { return (this.config().region); }
  __ng_56() { return (this.config().model); }
  __ngnum_57() { const v = this.config().spendCap; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngic_58() { return "h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"; }
  __ng_59() { return (this.enabledGuardrails().length > 0); }
  __ng_60() { return (this.enabledGuardrails()); }
  __ng_61(g: any, __i_60: any) { return (g); }
  __ng_62() { return (this.step() === 3); }
  __ng_63() { return (this.direction()); }
  __ng_64() { return (SLIDE_VARIANTS); }
  __ng_65() { return (this.config().env); }
  __ng_66() { return (this.config().model); }
  __ng_67() { return (' '); }
  __ng_68() { return (this.config().region); }
  __ng_69() { return (' '); }
  __ng_70() { return (this.enabledGuardrails().length); }
  __ngnum_71() { const v = 4; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_72() { const v = 38; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
  __ngnum_73() { const v = this.config().spendCap; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_74() { return (this.step() < 3); }
  __ngb_75() { return this.__btnCls("ghost", "sm", ""); }
  __ng_76() { return (this.step() === 0); }
  __ngev_77($event: any) { return (() => this.goTo(this.step() - 1))($event); }
  __ngic_78() { return "h-3.5 w-3.5"; }
  __ngb_79() { return this.__btnCls("primary", "sm", ""); }
  __ngev_80($event: any) { return (() => this.goTo(this.step() + 1))($event); }
  __ng_81() { return (this.step() === 2); }
  __ngic_82() { return "h-3.5 w-3.5"; }
  __ngic_83() { return "h-3.5 w-3.5"; }
  __ngb_84() { return this.__btnCls("secondary", "sm", ""); }
  __ngev_85($event: any) { return (this.handleReset)($event); }
  __ngic_86() { return "h-3 w-3"; }
}
