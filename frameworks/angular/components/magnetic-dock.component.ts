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
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Search": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Command": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Cpu = "Cpu";
const Terminal = "Terminal";
const Code2 = "Code2";
const Database = "Database";
const Search = "Search";
const Shield = "Shield";
const Command = "Command";
interface DockTool {
  id: string;
  label: string;
  shortcut: string;
  statusLine: string;
  metric: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeTint: string;
  dotColor: string;
}
interface DockItemProps {
  tool: DockTool;
  pointerX: number | null;
  isActive: boolean;
  onSelect: () => void;
}
const DOCK_TOOLS: DockTool[] = [
  {
    id: 'orchestrator',
    label: 'Orchestrator',
    shortcut: '1',
    statusLine: 'Coordinating 3 parallel agent branches',
    metric: '12ms dispatch',
    Icon: Cpu,
    activeTint: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    shortcut: '2',
    statusLine: 'pnpm test --filter checkout (42/42 green)',
    metric: 'exit 0',
    Icon: Terminal,
    activeTint: 'bg-zinc-900/8 text-zinc-900 dark:bg-white/12 dark:text-zinc-100',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
  },
  {
    id: 'code',
    label: 'Codebase',
    shortcut: '3',
    statusLine: 'Indexed 148 TypeScript modules via AST graph',
    metric: '3 diffs open',
    Icon: Code2,
    activeTint: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
    dotColor: 'bg-violet-500',
  },
  {
    id: 'postgres',
    label: 'Postgres',
    shortcut: '4',
    statusLine: 'Read-only sandbox replica connected (us-east-1)',
    metric: '4.2ms p50',
    Icon: Database,
    activeTint: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-400',
    dotColor: 'bg-cyan-500',
  },
  {
    id: 'search',
    label: 'Web Search',
    shortcut: '5',
    statusLine: 'Grounded 6 primary documentation citations',
    metric: '99.4% trust',
    Icon: Search,
    activeTint: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'guardrails',
    label: 'Guardrails',
    shortcut: '6',
    statusLine: 'Policy v2.4 active · destructive writes gated',
    metric: '0 violations',
    Icon: Shield,
    activeTint: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
];
const MAGNIFY_DISTANCE = 112;
const BASE_SIZE = 38;
const PEAK_SIZE = 52;
const PEAK_LIFT = -5;
const DOT_SPRING = perceptualSpring(0.24, 0);
const READOUT_ENTER = { duration: 0.18, ease: EASE_OUT_FAST };
const READOUT_EXIT = {
  duration: Number((0.18 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};

@Component({
  selector: 'ag-sub-dock-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div class=\"relative flex flex-col items-center\"><span><button type=\"button\" (click)=\"__ngev_0($event)\" [attr.aria-label]=\"__ng_1()\" [attr.aria-pressed]=\"__ng_2()\" [attr.class]=\"__ng_3()\" [attr.style]=\"__ngst_4()\"><span class=\"flex items-center justify-center\" [attr.style]=\"__ngst_5()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_7())\" [innerHTML]=\"__ngDynIcon(__ng_6())\"></span></span></button></span><div class=\"mt-1.5 flex h-1.5 items-center justify-center\">@if (__ng_8()) { <span [attr.class]=\"__ng_9()\"></span> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-sky-500\\/10 { background-color:rgba(14, 165, 233, 0.1) }\n.text-sky-600 { color:#0284c7 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-zinc-900\\/8 { background-color:rgba(24, 24, 27, 0.08) }\n.text-zinc-900 { color:#18181b }\n.bg-zinc-700 { background-color:#3f3f46 }\n.bg-violet-500\\/10 { background-color:rgba(139, 92, 246, 0.1) }\n.text-violet-600 { color:#7c3aed }\n.bg-violet-500 { background-color:#8b5cf6 }\n.bg-cyan-500\\/10 { background-color:rgba(6, 182, 212, 0.1) }\n.text-cyan-700 { color:#0e7490 }\n.bg-cyan-500 { background-color:#06b6d4 }\n.bg-emerald-500\\/10 { background-color:rgba(16, 185, 129, 0.1) }\n.text-emerald-600 { color:#059669 }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-600 { color:#d97706 }\n.bg-amber-500 { background-color:#f59e0b }\n.relative { position:relative }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.items-center { align-items:center }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.text-\\[10px\\] { font-size:10px }\n.opacity-65 { opacity:0.65 }"],
})
class DockItemSubComponent {
  @Input() inputClass = '';
  @Input() tool: any = undefined;
  @Input() pointerX: any = undefined;
  @Input() isActive: any = undefined;
  @Input() onSelect: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly slotRef: { current: any } = { current: null };
  readonly size = computed(() => (this.targetSize()));
  readonly liftY = computed(() => (this.targetLift()));
  proximity: any = 0;
  readonly targetSize = computed(() => (BASE_SIZE + (PEAK_SIZE - BASE_SIZE) * this.proximity));
  readonly targetLift = computed(() => (PEAK_LIFT * this.proximity));
  readonly iconScale = computed(() => (1 + ((this.size() - BASE_SIZE) / (PEAK_SIZE - BASE_SIZE)) * 0.22));
  readonly Icon = computed(() => (this.tool.Icon));
  constructor() {
    effect(() => { if (this.pointerX !== null && this.slotRef.current) {
    const bounds = this.slotRef.current.getBoundingClientRect();
    const center = bounds.x + bounds.width / 2;
    const dist = Math.abs(this.pointerX - center);
    if (dist < MAGNIFY_DISTANCE) {
      // Smooth raised-cosine proximity curve
      this.proximity = 0.5 * (1 + Math.cos((dist / MAGNIFY_DISTANCE) * Math.PI));
    }
  } });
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
  __ngev_0($event: any) { return (this.onSelect)($event); }
  __ng_1() { return (this.tool.label); }
  __ng_2() { return (this.isActive); }
  __ng_3() { return (cn(
            'relative flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.95] will-change-transform',
            this.isActive
              ? cn(this.tool.activeTint, 'shadow-[var(--shadow-hairline)]')
              : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
          )); }
  __ngst_4() { return __agStyle({
            width: `${this.size().toFixed(2)}px`,
            height: `${this.size().toFixed(2)}px`,
            transform: `translate3d(0, ${this.liftY().toFixed(2)}px, 0)`,
          }, null); }
  __ngst_5() { return __agStyle({ transform: `scale(${this.iconScale().toFixed(3)})` }, null); }
  __ng_6() { return (this.Icon()); }
  __ngdic_7() { return "h-[17px] w-[17px]"; }
  __ng_8() { return (this.isActive); }
  __ng_9() { return (cn('h-1 w-1 rounded-full', this.tool.dotColor)); }
}

@Component({
  selector: 'ag-magnetic-dock',
  standalone: true,
  imports: [DockItemSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Command\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Magnetic Dock\n            </span></div><div class=\"inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span [attr.class]=\"__ng_2()\"></span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_3() }}</span><span class=\"font-mono-num text-[var(--fg-subtle)]\">{{ __ng_4() }}</span></div></div><div class=\"flex min-h-[208px] flex-col items-center justify-between rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]\"><div class=\"w-full max-w-[360px]\"><div class=\"flex items-center justify-between gap-3 rounded-[8px] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_5()\"><div class=\"flex min-w-0 items-center gap-2.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_7())\" [innerHTML]=\"__ngDynIcon(__ng_6())\"></span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_8() }}</p><p class=\"truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_9() }}</p></div></div><span>⌘{{ __ng_10() }}</span></div></div><div class=\"mt-6 flex flex-col items-center\"><div (mousemove)=\"__ngev_11($event)\" (mouseleave)=\"__ngev_12($event)\" role=\"toolbar\" aria-label=\"Agent tools dock\" class=\"flex h-[62px] items-end gap-2 rounded-[14px] bg-[var(--surface-elevated)] px-2.5 pt-2 pb-1.5 shadow-[var(--shadow-floating)]\">@for (tool of (__ng_13() || []); track $index; let __i_13 = $index) { <ag-sub-dock-item [tool]=\"__ng_14(tool, __i_13)\" [pointerX]=\"__ng_15(tool, __i_13)\" [isActive]=\"__ng_16(tool, __i_13)\" [onSelect]=\"__ng_17(tool, __i_13)\"></ag-sub-dock-item> }</div><p class=\"mt-3 text-[11px] text-[var(--fg-subtle)]\">Glide horizontally across icons to magnify · Click to switch active tool\n            </p></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-sky-500\\/10 { background-color:rgba(14, 165, 233, 0.1) }\n.text-sky-600 { color:#0284c7 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-zinc-900\\/8 { background-color:rgba(24, 24, 27, 0.08) }\n.text-zinc-900 { color:#18181b }\n.bg-zinc-700 { background-color:#3f3f46 }\n.bg-violet-500\\/10 { background-color:rgba(139, 92, 246, 0.1) }\n.text-violet-600 { color:#7c3aed }\n.bg-violet-500 { background-color:#8b5cf6 }\n.bg-cyan-500\\/10 { background-color:rgba(6, 182, 212, 0.1) }\n.text-cyan-700 { color:#0e7490 }\n.bg-cyan-500 { background-color:#06b6d4 }\n.bg-emerald-500\\/10 { background-color:rgba(16, 185, 129, 0.1) }\n.text-emerald-600 { color:#059669 }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-600 { color:#d97706 }\n.bg-amber-500 { background-color:#f59e0b }\n.relative { position:relative }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.items-center { align-items:center }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.text-\\[10px\\] { font-size:10px }\n.opacity-65 { opacity:0.65 }"],
})
export class MagneticDockComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly activeId = signal<string>('orchestrator');
  readonly setActiveId = (__next: any) => { if (typeof __next === 'function') this.activeId.update(__next); else this.activeId.set(__next); };
  readonly pointerX = signal<number | null>(null);
  readonly setPointerX = (__next: any) => { if (typeof __next === 'function') this.pointerX.update(__next); else this.pointerX.set(__next); };
  readonly activeTool = computed(() => (DOCK_TOOLS.find((t) => t.id === this.activeId()) ?? DOCK_TOOLS[0]));
  readonly ActiveIcon = computed(() => (this.activeTool().Icon));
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
  __ng_2() { return (cn('h-1.5 w-1.5 rounded-full', this.activeTool().dotColor)); }
  __ngbs_3() { return this.activeTool().label; }
  __ng_4() { return (this.activeTool().metric); }
  __ngst_5() { return __agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: READOUT_ENTER,
                }); }
  __ng_6() { return (this.ActiveIcon()); }
  __ngdic_7() { return "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"; }
  __ng_8() { return (this.activeTool().label); }
  __ng_9() { return (this.activeTool().statusLine); }
  __ng_10() { return (this.activeTool().shortcut); }
  __ngev_11($event: any) { return ((e) => this.setPointerX(e.clientX))($event); }
  __ngev_12($event: any) { return (() => this.setPointerX(null))($event); }
  __ng_13() { return (DOCK_TOOLS); }
  __ng_14(tool: any, __i_13: any) { return (tool); }
  __ng_15(tool: any, __i_13: any) { return (this.pointerX()); }
  __ng_16(tool: any, __i_13: any) { return (tool.id === this.activeId()); }
  __ng_17(tool: any, __i_13: any) { return (() => this.setActiveId(tool.id)); }
}
