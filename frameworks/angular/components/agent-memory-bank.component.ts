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
  "Brain": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pin": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "PinOff": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Brain = "Brain";
const Pin = "Pin";
const PinOff = "PinOff";
const RotateCcw = "RotateCcw";
const Trash2 = "Trash2";
const X = "X";
type MemoryCategory = 'all' | 'pinned' | 'episodic' | 'semantic';
type MemoryKind = 'episodic' | 'semantic';
interface MemoryEntry {
  id: string;
  kind: MemoryKind;
  content: string;
  source: string;
  relevance: number; // 0..100
  pinned: boolean;
  updatedAt: string;
}
interface ForgottenRecord {
  entry: MemoryEntry;
  originalIndex: number;
}
const INITIAL_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-stripe-idempotency',
    kind: 'semantic',
    content:
      'Workspace enforces Stripe API v2025-11 with deterministic idempotency keys on every invoice mutation.',
    source: 'PR #489',
    relevance: 96,
    pinned: true,
    updatedAt: '4m ago',
  },
  {
    id: 'mem-acme-signoff',
    kind: 'episodic',
    content:
      'Acme Corp enterprise renewals require Finance approval whenever stacked discounts exceed 18%.',
    source: 'Slack #revops',
    relevance: 92,
    pinned: true,
    updatedAt: '19m ago',
  },
  {
    id: 'mem-pg-replica-lag',
    kind: 'semantic',
    content:
      'Production Postgres read-replica lags primary by ~180ms during daily billing rollup windows.',
    source: 'Runbook',
    relevance: 87,
    pinned: false,
    updatedAt: '2h ago',
  },
  {
    id: 'mem-diff-preference',
    kind: 'episodic',
    content:
      'User prefers minimal unified diffs under 40 lines paired with focused regression tests before merge.',
    source: 'Session #142',
    relevance: 82,
    pinned: false,
    updatedAt: '5h ago',
  },
  {
    id: 'mem-design-tokens',
    kind: 'semantic',
    content:
      'UI kit follows quiet achromatic zinc luminance steps with critically damped spring motion.',
    source: 'AGENTS.md',
    relevance: 76,
    pinned: false,
    updatedAt: '1d ago',
  },
  {
    id: 'mem-eu-webhook-burst',
    kind: 'episodic',
    content:
      'Prior rate-limit alert traced to unbatched webhook retries originating from eu-west-2 worker.',
    source: 'Incident #91',
    relevance: 69,
    pinned: false,
    updatedAt: '2d ago',
  },
];
const TABS: { id: MemoryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'episodic', label: 'Episodic' },
  { id: 'semantic', label: 'Semantic' },
];

@Component({
  selector: 'ag-agent-memory-bank',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Brain\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Memory Bank\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">· <span class=\"font-mono-num\">{{ __ngnum_2() }}</span></span></div>@if (__ng_3()) { <button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore all\n            </button> }</div><div role=\"tablist\" aria-label=\"Memory categories\" class=\"mb-3 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]\">@for (__r_8 of __nglist_7(); track $index; let __i_8 = $index) { <button role=\"tab\" type=\"button\" [attr.aria-selected]=\"__ng_8(__r_8, __i_8)\" (click)=\"__ngev_9($event, __r_8, __i_8)\" [attr.class]=\"__ng_10(__r_8, __i_8)\">@if (__ng_11(__r_8, __i_8)) { <span class=\"absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">{{ __ng_12(__r_8, __i_8) }}</span><span class=\"font-mono-num relative z-10 text-[10px] text-[var(--fg-subtle)]\">{{ __ng_13(__r_8, __i_8) }}</span></button> }</div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_14()\"><div class=\"ag-fold-inner\"><div class=\"mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-muted)] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]\"><div class=\"flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"shrink-0 font-medium text-[var(--fg)]\">Forgot</span><span class=\"truncate\">&amp;ldquo;{{ __ng_15() }}&amp;rdquo;\n              </span>@if (__ng_16()) { <span class=\"font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]\">(+{{ __ng_17() }})\n                </span> }</div><div class=\"flex shrink-0 items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_18()\" (click)=\"__ngev_19($event)\">Undo\n              </button><button type=\"button\" aria-label=\"Dismiss undo bar\" (click)=\"__ngev_20($event)\" class=\"flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_21())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div></div></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"divide-y divide-[var(--hairline)]\">@if (__ng_22()) { @for (__r_24 of __nglist_23(); track $index; let __i_24 = $index) { <div class=\"group px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--surface-hover)]\" [attr.style]=\"__ngst_24(__r_24, __i_24)\"><div class=\"flex items-center justify-between gap-2\"><div class=\"flex min-w-0 flex-wrap items-center gap-1.5\"><span [attr.class]=\"__ng_25(__r_24, __i_24)\">{{ __ng_26(__r_24, __i_24) }}</span><span class=\"font-mono-code rounded-[5px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\">{{ __ng_27(__r_24, __i_24) }}</span><span class=\"text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_28(__r_24, __i_24) }}</span></div><div class=\"flex shrink-0 items-center gap-1\"><span><button type=\"button\" (click)=\"__ngev_29($event, __r_24, __i_24)\" [attr.aria-label]=\"__ng_30(__r_24, __i_24)\" [attr.class]=\"__ng_31(__r_24, __i_24)\">@if (__ng_32(__r_24, __i_24)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_33(__r_24, __i_24))\" [innerHTML]=\"__lucideSvg(\"PinOff\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_34(__r_24, __i_24))\" [innerHTML]=\"__lucideSvg(\"Pin\")\"></span> }</button></span><span><button type=\"button\" (click)=\"__ngev_35($event, __r_24, __i_24)\" aria-label=\"Forget memory\" class=\"flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 outline-none hover:bg-rose-500/10 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-sky-500/35 dark:hover:text-rose-400\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_36(__r_24, __i_24))\" [innerHTML]=\"__lucideSvg(\"Trash2\")\"></span></button></span></div></div><p class=\"mt-1.5 text-[12px] leading-relaxed text-[var(--fg)]\">{{ __ng_37(__r_24, __i_24) }}</p><div class=\"mt-2.5 flex items-center gap-2.5\"><span class=\"text-[10px] font-medium text-[var(--fg-subtle)]\">Relevance\n                        </span><div class=\"h-[3.5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_38(__r_24, __i_24)\" [attr.style]=\"__ngst_39(__r_24, __i_24)\"></div></div><span class=\"font-mono-num w-8 text-right text-[10.5px] font-medium text-[var(--fg-muted)]\">{{ __ng_40(__r_24, __i_24) }}%\n                        </span></div></div> } } @else { <div class=\"flex flex-col items-center justify-center px-4 py-8 text-center\" [attr.style]=\"__ngst_41()\"><p class=\"text-[12px] font-medium text-[var(--fg-muted)]\">No {{ __ng_42() }}memories in view\n                  </p><p class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_43() }}</p></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentMemoryBankComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly memories = signal<MemoryEntry[]>(INITIAL_MEMORIES);
  readonly setMemories = (__next: any) => { if (typeof __next === 'function') this.memories.update(__next); else this.memories.set(__next); };
  readonly activeTab = signal<MemoryCategory>('all');
  readonly setActiveTab = (__next: any) => { if (typeof __next === 'function') this.activeTab.update(__next); else this.activeTab.set(__next); };
  readonly forgottenStack = signal<ForgottenRecord[]>([]);
  readonly setForgottenStack = (__next: any) => { if (typeof __next === 'function') this.forgottenStack.update(__next); else this.forgottenStack.set(__next); };
  readonly showUndoStrip = signal<boolean>(false);
  readonly setShowUndoStrip = (__next: any) => { if (typeof __next === 'function') this.showUndoStrip.update(__next); else this.showUndoStrip.set(__next); };
  readonly lastNoticeText = signal<string>('');
  readonly setLastNoticeText = (__next: any) => { if (typeof __next === 'function') this.lastNoticeText.update(__next); else this.lastNoticeText.set(__next); };
  readonly counts = computed(() => ((({
      all: this.memories().length,
      pinned: this.memories().filter((m) => m.pinned).length,
      episodic: this.memories().filter((m) => m.kind === 'episodic').length,
      semantic: this.memories().filter((m) => m.kind === 'semantic').length,
    }))));
  readonly visibleMemories = computed(() => ((() => {
    if (this.activeTab() === 'all') return this.memories();
    if (this.activeTab() === 'pinned') return this.memories().filter((m) => m.pinned);
    return this.memories().filter((m) => m.kind === this.activeTab());
  })()));
  readonly togglePin = (id: string) => {
    this.setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };
  readonly forgetEntry = (id: string) => {
    const idx = this.memories().findIndex((m) => m.id === id);
    if (idx === -1) return;
    const target = this.memories()[idx];
    this.setMemories((prev) => prev.filter((m) => m.id !== id));
    this.setForgottenStack((stack) => [{ entry: target, originalIndex: idx }, ...stack]);
    this.setLastNoticeText(target.content);
    this.setShowUndoStrip(true);
  };
  readonly undoLastForget = () => {
    if (this.forgottenStack().length === 0) return;
    const [latest, ...rest] = this.forgottenStack();
    this.setForgottenStack(rest);
    this.setMemories((prev) => {
      if (prev.some((m) => m.id === latest.entry.id)) return prev;
      const insertAt = Math.min(latest.originalIndex, prev.length);
      return [...prev.slice(0, insertAt), latest.entry, ...prev.slice(insertAt)];
    });
    if (rest.length === 0) {
      this.setShowUndoStrip(false);
    } else {
      this.setLastNoticeText(rest[0].entry.content);
    }
  };
  readonly restoreAll = () => {
    this.setMemories(INITIAL_MEMORIES);
    this.setForgottenStack([]);
    this.setShowUndoStrip(false);
  };
  readonly latestForgotten = computed(() => (this.forgottenStack()[0] ?? null));
  readonly undoOpen = computed(() => (this.showUndoStrip() && this.latestForgotten() !== null));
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
  __ngnum_2() { const v = this.memories().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" stored"}`; }
  __ng_3() { return (this.forgottenStack().length > 0); }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return (this.restoreAll)($event); }
  __ngic_6() { return "h-3 w-3"; }
  __nglist_7() {
    return (TABS || []).map((tab: any, __idx: number) => {
            const isActive = this.activeTab() === tab.id;
            return { __br: 0, tab, isActive, __idx };
          });
  }
  __ng_8(__r_8: any, __i_8: any) { return (__r_8.isActive); }
  __ngev_9($event: any, __r_8: any, __i_8: any) { return (() => this.setActiveTab(__r_8.tab.id))($event); }
  __ng_10(__r_8: any, __i_8: any) { return (cn(
                  'relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_8.isActive
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )); }
  __ng_11(__r_8: any, __i_8: any) { return (__r_8.isActive); }
  __ng_12(__r_8: any, __i_8: any) { return (__r_8.tab.label); }
  __ng_13(__r_8: any, __i_8: any) { return (this.counts()[__r_8.tab.id]); }
  __ngfp_14() { return (this.undoOpen()) ? 'true' : 'false'; }
  __ng_15() { return (this.latestForgotten()?.entry.content ?? this.lastNoticeText()); }
  __ng_16() { return (this.forgottenStack().length > 1); }
  __ng_17() { return (this.forgottenStack().length - 1); }
  __ngb_18() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_19($event: any) { return (this.undoLastForget)($event); }
  __ngev_20($event: any) { return (() => this.setShowUndoStrip(false))($event); }
  __ngic_21() { return "h-3 w-3"; }
  __ng_22() { return (this.visibleMemories().length > 0); }
  __nglist_23() {
    return (this.visibleMemories() || []).map((entry: any, __idx: number) => {
                  const scoreTone =
                    entry.relevance >= 90
                      ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                      : entry.relevance >= 80
                        ? 'bg-sky-500/75 dark:bg-sky-400/75'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75';

                  return { __br: 0, entry, scoreTone, __idx };
                });
  }
  __ngst_24(__r_24: any, __i_24: any) { return __agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      }); }
  __ng_25(__r_24: any, __i_24: any) { return (cn(
                              'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                              __r_24.entry.kind === 'semantic'
                                ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300'
                                : 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                            )); }
  __ng_26(__r_24: any, __i_24: any) { return (__r_24.entry.kind); }
  __ng_27(__r_24: any, __i_24: any) { return (__r_24.entry.source); }
  __ng_28(__r_24: any, __i_24: any) { return (__r_24.entry.updatedAt); }
  __ngev_29($event: any, __r_24: any, __i_24: any) { return (() => this.togglePin(__r_24.entry.id))($event); }
  __ng_30(__r_24: any, __i_24: any) { return (__r_24.entry.pinned ? 'Unpin memory' : 'Pin memory'); }
  __ng_31(__r_24: any, __i_24: any) { return (cn(
                                'flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                                __r_24.entry.pinned
                                  ? 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                              )); }
  __ng_32(__r_24: any, __i_24: any) { return (__r_24.entry.pinned); }
  __ngic_33(__r_24: any, __i_24: any) { return "h-3 w-3"; }
  __ngic_34(__r_24: any, __i_24: any) { return "h-3 w-3"; }
  __ngev_35($event: any, __r_24: any, __i_24: any) { return (() => this.forgetEntry(__r_24.entry.id))($event); }
  __ngic_36(__r_24: any, __i_24: any) { return "h-3 w-3"; }
  __ng_37(__r_24: any, __i_24: any) { return (__r_24.entry.content); }
  __ng_38(__r_24: any, __i_24: any) { return (cn('h-full rounded-full', __r_24.scoreTone)); }
  __ngst_39(__r_24: any, __i_24: any) { return __agStyle(null, { width: `${__r_24.entry.relevance}%` }); }
  __ng_40(__r_24: any, __i_24: any) { return (__r_24.entry.relevance); }
  __ngst_41() { return __agStyle(null, { opacity: 1, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_42() { return (this.activeTab() === 'all' ? '' : `${this.activeTab()} `); }
  __ng_43() { return (this.activeTab() === 'pinned'
                      ? 'Pin any entry from All to keep it prioritized in prompt context.'
                      : 'Use Restore all or switch categories to inspect stored entries.'); }
}
