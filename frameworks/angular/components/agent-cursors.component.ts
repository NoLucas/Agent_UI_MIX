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
  "MousePointer2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const MousePointer2 = "MousePointer2";
const Pause = "Pause";
const Play = "Play";
interface AgentCursorSpec {
  id: string;
  name: string;
  action: string;
  color: string;
  pillBg: string;
  borderTint: string;
  waypoints: { x: number; y: number; blockId: string }[];
}
const AGENTS: AgentCursorSpec[] = [
  {
    id: 'designer',
    name: 'Designer',
    action: 'Tuning spacing',
    color: '#0ea5e9',
    pillBg: 'bg-sky-500',
    borderTint: 'border-sky-500/45 bg-sky-500/[0.03]',
    waypoints: [
      { x: 18, y: 24, blockId: 'hero' },
      { x: 56, y: 28, blockId: 'hero' },
      { x: 38, y: 68, blockId: 'tier-pro' },
      { x: 50, y: 60, blockId: 'tier-pro' },
    ],
  },
  {
    id: 'writer',
    name: 'Copywriter',
    action: 'Polishing copy',
    color: '#8b5cf6',
    pillBg: 'bg-violet-500',
    borderTint: 'border-violet-500/45 bg-violet-500/[0.03]',
    waypoints: [
      { x: 68, y: 30, blockId: 'hero' },
      { x: 74, y: 66, blockId: 'tier-ent' },
      { x: 66, y: 74, blockId: 'tier-ent' },
      { x: 36, y: 28, blockId: 'hero' },
    ],
  },
  {
    id: 'qa',
    name: 'QA',
    action: 'Checking contrast',
    color: '#10b981',
    pillBg: 'bg-emerald-500',
    borderTint: 'border-emerald-500/45 bg-emerald-500/[0.03]',
    waypoints: [
      { x: 16, y: 70, blockId: 'tier-free' },
      { x: 46, y: 72, blockId: 'tier-pro' },
      { x: 80, y: 64, blockId: 'tier-ent' },
      { x: 24, y: 66, blockId: 'tier-free' },
    ],
  },
];
const BLOCKS = [
  {
    id: 'hero',
    title: 'Simple, predictable pricing',
    body: 'Start free, scale when your team grows.',
    span: 'col-span-3',
  },
  { id: 'tier-free', title: 'Free', body: '$0 / mo · 3 agents', span: 'col-span-1' },
  { id: 'tier-pro', title: 'Pro', body: '$79 / mo · Unlimited', span: 'col-span-1' },
  { id: 'tier-ent', title: 'Enterprise', body: 'Custom · SSO & Audit', span: 'col-span-1' },
];
const WAYPOINT_COUNT = 4;

@Component({
  selector: 'ag-sub-ola-cursor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div class=\"pointer-events-none absolute top-0 left-0 z-20 will-change-transform\" [attr.style]=\"__ngst_0()\"><svg width=\"15\" height=\"15\" viewBox=\"0 0 18 18\" fill=\"none\" class=\"-translate-x-1 -translate-y-1\"><path d=\"M2.5 2L7.4 15.2L9.8 9.9L15.2 7.5L2.5 2Z\" [attr.fill]=\"__ng_1()\" stroke=\"white\" strokeWidth=\"1.4\" strokeLinejoin=\"round\" /></svg><span [attr.class]=\"__ng_2()\"><span>{{ __ng_3() }}</span><span class=\"opacity-75\">· {{ __ng_4() }}</span></span></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-sky-500 { background-color:#0ea5e9 }\n.border-sky-500\\/45 { border-color:rgba(14, 165, 233, 0.45) }\n.bg-sky-500\\/\\[0\\.03\\] { background-color:#0ea5e9 }\n.bg-violet-500 { background-color:#8b5cf6 }\n.border-violet-500\\/45 { border-color:rgba(139, 92, 246, 0.45) }\n.bg-violet-500\\/\\[0\\.03\\] { background-color:#8b5cf6 }\n.bg-emerald-500 { background-color:#10b981 }\n.border-emerald-500\\/45 { border-color:rgba(16, 185, 129, 0.45) }\n.bg-emerald-500\\/\\[0\\.03\\] { background-color:#10b981 }\n.block { display:block }"],
})
class OlaCursorSubComponent {
  @Input() inputClass = '';
  @Input() agent: any = undefined;
  @Input() targetX: any = undefined;
  @Input() targetY: any = undefined;
  @Input() durationMs: any = 1080;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly pt = computed(() => ({ x: (this.targetX), y: (this.targetY) }));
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
  __ngst_0() { return __agStyle({
        transform: `translate3d(${this.pt().x.toFixed(1)}px, ${this.pt().y.toFixed(1)}px, 0)`,
      }, null); }
  __ng_1() { return (this.agent.color); }
  __ng_2() { return (cn(
          'ml-2.5 -mt-1 inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[10px] font-medium text-white whitespace-nowrap',
          this.agent.pillBg
        )); }
  __ng_3() { return (this.agent.name); }
  __ng_4() { return (this.agent.action); }
}

@Component({
  selector: 'ag-agent-cursors',
  standalone: true,
  imports: [OlaCursorSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div data-self-autoplay=\"true\" (pointerdown)=\"__ngev_0($event)\" [attr.class]=\"__ng_1()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"MousePointer2\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Cursors\n          </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">· 3 live · click a block to steer\n          </span></div><button type=\"button\" [attr.class]=\"__ngb_3()\" (pointerdown)=\"__ngev_4($event)\" (click)=\"__ngev_5($event)\">@if (__ng_6()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"Pause\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span> }{{ __ng_9() }}</button></div><div class=\"surface-inset relative h-[212px] overflow-hidden rounded-[10px] p-3.5\"><div class=\"grid h-full grid-cols-3 gap-2\">@for (__r_11 of __nglist_10(); track $index; let __i_11 = $index) { <button type=\"button\" (click)=\"__ngev_11($event, __r_11, __i_11)\" [attr.class]=\"__ng_12(__r_11, __i_11)\"><div class=\"text-[12px] font-medium text-[var(--fg)]\">{{ __ng_13(__r_11, __i_11) }}</div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_14(__r_11, __i_11) }}</div></button> }</div>@for (__r_16 of __nglist_15(); track $index; let idx = $index) { <ag-sub-ola-cursor [agent]=\"__ng_16(__r_16, idx)\" [targetX]=\"__ng_17(__r_16, idx)\" [targetY]=\"__ng_18(__r_16, idx)\" [durationMs]=\"__ng_19(__r_16, idx)\"></ag-sub-ola-cursor> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-sky-500 { background-color:#0ea5e9 }\n.border-sky-500\\/45 { border-color:rgba(14, 165, 233, 0.45) }\n.bg-sky-500\\/\\[0\\.03\\] { background-color:#0ea5e9 }\n.bg-violet-500 { background-color:#8b5cf6 }\n.border-violet-500\\/45 { border-color:rgba(139, 92, 246, 0.45) }\n.bg-violet-500\\/\\[0\\.03\\] { background-color:#8b5cf6 }\n.bg-emerald-500 { background-color:#10b981 }\n.border-emerald-500\\/45 { border-color:rgba(16, 185, 129, 0.45) }\n.bg-emerald-500\\/\\[0\\.03\\] { background-color:#10b981 }\n.block { display:block }"],
})
export class AgentCursorsComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly wrapRef: { current: any } = { current: null };
  readonly canvasRef: { current: any } = { current: null };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly active = this.__apActive;
  readonly yieldToUser = this.__yieldToUser;
  readonly resumeAutoPlay = this.__resumeAutoPlay;
  readonly step = signal(0);
  readonly setStep = (__next: any) => { if (typeof __next === 'function') this.step.update(__next); else this.step.set(__next); };
  readonly manualTarget = signal<{ x: number; y: number; blockId: string } | null>(null);
  readonly setManualTarget = (__next: any) => { if (typeof __next === 'function') this.manualTarget.update(__next); else this.manualTarget.set(__next); };
  readonly canvasSize = signal({ w: 520, h: 210 });
  readonly setCanvasSize = (__next: any) => { if (typeof __next === 'function') this.canvasSize.update(__next); else this.canvasSize.set(__next); };
  readonly handleTogglePlay = () => {
    if (this.active()) {
      this.yieldToUser();
    } else {
      this.setManualTarget(null);
      this.resumeAutoPlay();
    }
  };
  readonly handleBlockClick = (blockId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    this.yieldToUser();
    const canvas = this.canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xPct = Math.max(6, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(10, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    this.setManualTarget({ x: xPct, y: yPct, blockId });
  };
  readonly activeBlockByAgent = computed(() => ({}));
  constructor() {
    effect(() => { for (const agent of AGENTS) {
    const wp = agent.id === 'designer' && this.manualTarget() ? this.manualTarget() : agent.waypoints[this.step()];
    this.activeBlockByAgent()[wp.blockId] = agent;
  } });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    const el = this.canvasRef.current;
    if (!el) return;

    const update = () => {
      const nextW = el.clientWidth;
      const nextH = el.clientHeight;
      if (nextW > 0 && nextH > 0) {
        this.setCanvasSize((prev) =>
          Math.abs(prev.w - nextW) > 2 || Math.abs(prev.h - nextH) > 2
            ? { w: nextW, h: nextH }
            : prev
        );
      }
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.active(), this.step()]); const __cleanup = (() => {
    if (!this.active()) return;

    const beatDelay = this.step() === WAYPOINT_COUNT - 1 ? 3200 : 2600;
    const timer = window.setTimeout(() => {
      this.setManualTarget(null);
      this.setStep((s) => (s + 1) % WAYPOINT_COUNT);
    }, beatDelay);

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
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return ((e) => e.stopPropagation())($event); }
  __ngev_5($event: any) { return (this.handleTogglePlay)($event); }
  __ng_6() { return (this.active()); }
  __ngic_7() { return "h-3 w-3"; }
  __ngic_8() { return "h-3 w-3"; }
  __ng_9() { return (this.active() ? 'Pause' : 'Play'); }
  __nglist_10() {
    return (BLOCKS || []).map((b: any, __idx: number) => {
            const editor = this.activeBlockByAgent()[b.id];
            return { __br: 0, b, editor, __idx };
          });
  }
  __ngev_11($event: any, __r_11: any, __i_11: any) { return ((e) => this.handleBlockClick(__r_11.b.id, e))($event); }
  __ng_12(__r_11: any, __i_11: any) { return (cn(
                  'flex cursor-pointer flex-col justify-center rounded-[8px] border px-3 py-2.5 text-left transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_11.b.span,
                  __r_11.editor
                    ? __r_11.editor.borderTint
                    : 'border-[var(--hairline)] bg-[var(--surface)]/75 hover:border-[var(--hairline-strong)]'
                )); }
  __ng_13(__r_11: any, __i_11: any) { return (__r_11.b.title); }
  __ng_14(__r_11: any, __i_11: any) { return (__r_11.b.body); }
  __nglist_15() {
    return (AGENTS || []).map((agent: any, idx: number) => {
          const wp =
            agent.id === 'designer' && this.manualTarget() ? this.manualTarget() : agent.waypoints[this.step()];
          return { __br: 0, agent, idx, wp };
        });
  }
  __ng_16(__r_16: any, idx: any) { return (__r_16.agent); }
  __ng_17(__r_16: any, idx: any) { return ((__r_16.wp.x / 100) * this.canvasSize().w); }
  __ng_18(__r_16: any, idx: any) { return ((__r_16.wp.y / 100) * this.canvasSize().h); }
  __ng_19(__r_16: any, idx: any) { return (__r_16.agent.id === 'designer' && this.manualTarget() ? 760 : 1050 + __r_16.idx * 140); }
}
