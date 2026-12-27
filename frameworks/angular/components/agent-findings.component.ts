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
  "SearchCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitPullRequest": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const SearchCheck = "SearchCheck";
const GitPullRequest = "GitPullRequest";
const X = "X";
const Undo2 = "Undo2";
const ChevronDown = "ChevronDown";
const RotateCcw = "RotateCcw";
type FindingStatus = 'open' | 'pr' | 'dismissed';
interface Finding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  file: string;
  snippet: string;
  suggestion: string;
}
const FINDINGS: Finding[] = [
  {
    id: 'fd-1',
    severity: 'high',
    title: 'Missing idempotency key on Stripe checkout creation',
    file: 'src/checkout/stripe.ts:48',
    snippet: 'await stripe.checkout.sessions.create({ mode: "subscription", line_items })',
    suggestion:
      'Pass idempotencyKey derived from orgId + cartHash to prevent double charges on retry.',
  },
  {
    id: 'fd-2',
    severity: 'medium',
    title: 'Unbounded G2 review fetch without timeout signal',
    file: 'src/agents/scraper.ts:91',
    snippet: 'const res = await fetch(endpoint);',
    suggestion: 'Attach AbortSignal.timeout(8000) so stalled upstreams fail fast.',
  },
  {
    id: 'fd-3',
    severity: 'low',
    title: 'Redundant re-render in pricing tier toggle',
    file: 'src/components/PricingToggle.tsx:22',
    snippet: 'onChange={() => setBilling(billing === "mo" ? "yr" : "mo")}',
    suggestion: 'Memoize callback or hoist billing period constants outside render.',
  },
];
const SEV_CHIP: Record<Finding['severity'], string> = {
  high: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  low: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
};

@Component({
  selector: 'ag-agent-findings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"SearchCheck\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Findings\n          </span><span class=\"font-mono-num text-[11.5px] text-[var(--fg-subtle)]\">· {{ __ng_2() }}open{{ __ng_3() }}</span></div>@if (__ng_4()) { <button type=\"button\" [attr.class]=\"__ngb_5()\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n          </button> }</div><div class=\"divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]\">@for (__r_9 of __nglist_8(); track $index; let idx = $index) { <div class=\"py-2.5 first:pt-3 last:pb-0.5\" [attr.style]=\"__ngst_9(__r_9, idx)\"><div class=\"flex items-center justify-between gap-2.5\"><button type=\"button\" (click)=\"__ngev_10($event, __r_9, idx)\" [attr.aria-expanded]=\"__ng_11(__r_9, idx)\" class=\"flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left outline-none\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span [attr.class]=\"__ng_12(__r_9, idx)\">{{ __ng_13(__r_9, idx) }}</span><span [attr.data-done]=\"__ng_14(__r_9, idx)\" [attr.class]=\"__ng_15(__r_9, idx)\">{{ __ng_16(__r_9, idx) }}</span></button><div class=\"flex shrink-0 items-center gap-1.5\">@if (__ng_17(__r_9, idx)) { <span [attr.class]=\"__ng_18(__r_9, idx)\">{{ __ng_19(__r_9, idx) }}</span><button type=\"button\" (click)=\"__ngev_20($event, __r_9, idx)\" [attr.aria-label]=\"__ng_21(__r_9, idx)\" class=\"inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"Undo2\")\"></span>Undo\n                      </button> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"ChevronDown\")\"></span> }</div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_24(__r_9, idx)\"><div class=\"ag-fold-inner\"><div class=\"mt-2.5 pl-[25px] pb-1\"><div class=\"flex items-center justify-between gap-2\"><span class=\"font-mono-code text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_25(__r_9, idx) }}</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_26($event, __r_9, idx)\">{{ __ngcpl_27(__r_9, idx) }}</button></div><pre class=\"surface-inset font-mono-code mt-1.5 overflow-x-auto rounded-[7px] px-2.5 py-2 text-[11px] text-[var(--fg-muted)]\">{{ __ng_28(__r_9, idx) }}</pre><p class=\"mt-2 text-[11.5px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_29(__r_9, idx) }}</p><div class=\"mt-2.5 flex justify-end gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_30(__r_9, idx)\" (click)=\"__ngev_31($event, __r_9, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span>Dismiss\n                    </button><button type=\"button\" [attr.class]=\"__ngb_33(__r_9, idx)\" (click)=\"__ngev_34($event, __r_9, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_35(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"GitPullRequest\")\"></span>Create PR\n                    </button></div></div></div></div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-rose-500\\/10 { background-color:rgba(244, 63, 94, 0.1) }\n.text-rose-600 { color:#e11d48 }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-700 { color:#b45309 }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3 { margin-bottom:12px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }"],
})
export class AgentFindingsComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly statuses = signal<Record<string, FindingStatus>>({
    'fd-1': 'open',
    'fd-2': 'open',
    'fd-3': 'open',
  });
  readonly setStatuses = (__next: any) => { if (typeof __next === 'function') this.statuses.update(__next); else this.statuses.set(__next); };
  readonly expandedId = signal<string | null>('fd-1');
  readonly setExpandedId = (__next: any) => { if (typeof __next === 'function') this.expandedId.update(__next); else this.expandedId.set(__next); };
  readonly resolve = (id: string, next: FindingStatus) => {
    this.setStatuses((prev) => ({ ...prev, [id]: next }));
    if (next !== 'open') {
      const nextOpen = FINDINGS.find(
        (f) => f.id !== id && (this.statuses()[f.id] ?? 'open') === 'open'
      );
      this.setExpandedId(nextOpen ? nextOpen.id : null);
    } else {
      this.setExpandedId(id);
    }
  };
  readonly resetAll = () => {
    this.setStatuses({ 'fd-1': 'open', 'fd-2': 'open', 'fd-3': 'open' });
    this.setExpandedId('fd-1');
  };
  readonly openCount = computed(() => (FINDINGS.filter((f) => (this.statuses()[f.id] ?? 'open') === 'open').length));
  readonly resolvedCount = computed(() => (FINDINGS.length - this.openCount()));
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-subtle)]"; }
  __ng_2() { return (this.openCount()); }
  __ng_3() { return (this.resolvedCount() > 0 ? ` · ${this.resolvedCount()} resolved` : ''); }
  __ng_4() { return (this.resolvedCount() > 0); }
  __ngb_5() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_6($event: any) { return (this.resetAll)($event); }
  __ngic_7() { return "h-3 w-3"; }
  __nglist_8() {
    return (FINDINGS || []).map((item: any, idx: number) => {
          const status = this.statuses()[item.id] ?? 'open';
          const isOpen = this.expandedId() === item.id && status === 'open';
          const isResolved = status !== 'open';
          const timing = laggedStagger(idx, FINDINGS.length);

          return { __br: 0, item, idx, status, isOpen, isResolved, timing };
        });
  }
  __ngst_9(__r_9: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ngev_10($event: any, __r_9: any, idx: any) { return (() => {
                    if (__r_9.isResolved) {
                      this.resolve(__r_9.item.id, 'open');
                    } else {
                      this.setExpandedId(__r_9.isOpen ? null : __r_9.item.id);
                    }
                  })($event); }
  __ng_11(__r_9: any, idx: any) { return (__r_9.isOpen); }
  __ng_12(__r_9: any, idx: any) { return (cn(
                      'shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                      __r_9.isResolved
                        ? 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        : SEV_CHIP[__r_9.item.severity]
                    )); }
  __ng_13(__r_9: any, idx: any) { return (__r_9.item.severity); }
  __ng_14(__r_9: any, idx: any) { return (__r_9.status === 'dismissed' ? 'true' : 'false'); }
  __ng_15(__r_9: any, idx: any) { return (cn(
                      'ui-strike-line truncate text-[12.5px] font-medium transition-colors duration-200',
                      __r_9.isResolved ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                    )); }
  __ng_16(__r_9: any, idx: any) { return (__r_9.item.title); }
  __ng_17(__r_9: any, idx: any) { return (__r_9.isResolved); }
  __ng_18(__r_9: any, idx: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          __r_9.status === 'pr'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        )); }
  __ng_19(__r_9: any, idx: any) { return (__r_9.status === 'pr' ? 'PR drafted' : 'Dismissed'); }
  __ngev_20($event: any, __r_9: any, idx: any) { return (() => this.resolve(__r_9.item.id, 'open'))($event); }
  __ng_21(__r_9: any, idx: any) { return (`Undo ${__r_9.item.title}`); }
  __ngic_22(__r_9: any, idx: any) { return "h-3 w-3"; }
  __ngic_23(__r_9: any, idx: any) { return cn(
                        'h-3.5 w-3.5 text-[var(--fg-subtle)] transition-transform duration-200',
                        __r_9.isOpen && 'rotate-180'
                      ); }
  __ngfp_24(__r_9: any, idx: any) { return (__r_9.isOpen) ? 'true' : 'false'; }
  __ng_25(__r_9: any, idx: any) { return (__r_9.item.file); }
  __ngcp_26(e: any, __r_9: any, idx: any) { e?.stopPropagation?.(); this.__copyText(__r_9.item.snippet); }
  __ngcpl_27(__r_9: any, idx: any) { return this.__copiedKey() === (__r_9.item.snippet) ? 'Copied' : ("Copy"); }
  __ng_28(__r_9: any, idx: any) { return (__r_9.item.snippet); }
  __ng_29(__r_9: any, idx: any) { return (__r_9.item.suggestion); }
  __ngb_30(__r_9: any, idx: any) { return this.__btnCls("ghost", "xs", ""); }
  __ngev_31($event: any, __r_9: any, idx: any) { return (() => this.resolve(__r_9.item.id, 'dismissed'))($event); }
  __ngic_32(__r_9: any, idx: any) { return "h-3 w-3"; }
  __ngb_33(__r_9: any, idx: any) { return this.__btnCls("primary", "xs", ""); }
  __ngev_34($event: any, __r_9: any, idx: any) { return (() => this.resolve(__r_9.item.id, 'pr'))($event); }
  __ngic_35(__r_9: any, idx: any) { return "h-3 w-3"; }
}
