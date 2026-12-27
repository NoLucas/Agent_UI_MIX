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
  "Flame": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
function __ngEsc(s: any): string { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function __ngFlatKids(kids: any[]): string {
  const out: string[] = [];
  const walk = (x: any) => {
    if (x === null || x === undefined || typeof x === 'boolean') return;
    if (Array.isArray(x)) x.forEach(walk);
    else if (typeof x === 'object' && '__agHtml' in x) out.push(x.__agHtml);
    else out.push(__ngEsc(x));
  };
  kids.forEach(walk);
  return out.join('');
}
function __ngH(tag: any, props?: Record<string, any> | null, children: any[] = []): { __agHtml: string } {
  const p = props || {};
  const inner = __ngFlatKids(children);
  if (tag === '#frag') return { __agHtml: inner };
  if (typeof tag === 'string' && (tag.startsWith('lucide:') || __LUCIDE_ICONS[tag])) {
    const ic = tag.startsWith('lucide:') ? tag.slice(7) : tag;
    const nodes = __LUCIDE_ICONS[ic] || [];
    const svgIn = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return { __agHtml: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${__ngEsc(p.class || '')}">${svgIn}</svg>` };
  }
  if (typeof tag === 'string' && tag.startsWith('prim:')) {
    const pn = tag.slice(5);
    if (pn === 'StatusPill') { const s = p.status ?? 'queued'; return { __agHtml: `<span class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-[var(--surface-muted)]">${__ngEsc(s)}</span>` }; }
    if (pn === 'AnimatedCost') return { __agHtml: `<span class="font-mono-num">$${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>` };
    if (pn === 'AnimatedCount') return { __agHtml: `<span class="font-mono-num">${__ngEsc(p.prefix ?? '')}${typeof p.value === 'number' ? p.value.toLocaleString('en-US') : __ngEsc(p.value ?? '')}${__ngEsc(p.suffix ?? '')}</span>` };
    if (pn === 'FoldPanel') return { __agHtml: p.open ? `<div class="${__ngEsc(p.class || '')}">${inner}</div>` : '' };
    if (pn === 'ToolBadgeCluster') return { __agHtml: `<span class="inline-flex items-center gap-1">${(p.tools || []).map((t: any) => `<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">${__ngEsc(t)}</span>`).join('')}</span>` };
    return { __agHtml: `<span class="${__ngEsc(p.class || '')}">${inner || __ngEsc(p.text ?? p.label ?? '')}</span>` };
  }
  const tName = typeof tag === 'string' ? tag : 'span';
  const attrStr = Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== false && typeof v !== 'function').map(([k, v]) => v === true ? k : `${k}="${__ngEsc(v)}"`).join(' ');
  return { __agHtml: `<${tName}${attrStr ? ' ' + attrStr : ''}>${inner}</${tName}>` };
}
const Flame = "Flame";
const RotateCcw = "RotateCcw";
interface TraceSpan {
  id: string;
  label: string;
  category: 'orchestrator' | 'llm' | 'tool' | 'retrieval';
  depth: number;
  startMs: number;
  durationMs: number;
  detail: string;
}
const SPANS: TraceSpan[] = [
  {
    id: 'root',
    label: 'Orchestrator.run',
    category: 'orchestrator',
    depth: 0,
    startMs: 0,
    durationMs: 2420,
    detail: 'End-to-end pricing launch turn · 3 tool invocations',
  },
  {
    id: 'plan',
    label: 'Opus · Plan & route',
    category: 'llm',
    depth: 1,
    startMs: 40,
    durationMs: 460,
    detail: 'Selected parallel research + billing audit tools',
  },
  {
    id: 'rag',
    label: 'Parallel retrieval',
    category: 'retrieval',
    depth: 1,
    startMs: 520,
    durationMs: 920,
    detail: '2 concurrent retrieval calls',
  },
  {
    id: 'vec',
    label: 'pgvector.search (520 reviews)',
    category: 'retrieval',
    depth: 2,
    startMs: 540,
    durationMs: 410,
    detail: 'Top-24 semantic chunks · cosine > 0.81',
  },
  {
    id: 'rerank',
    label: 'cross-encoder.rerank',
    category: 'llm',
    depth: 2,
    startMs: 960,
    durationMs: 450,
    detail: 'Pruned to 8 highest-signal quotes',
  },
  {
    id: 'stripe',
    label: 'tool: stripe.prices.list',
    category: 'tool',
    depth: 3,
    startMs: 600,
    durationMs: 620,
    detail: 'HTTP 200 · 14 active price IDs fetched',
  },
  {
    id: 'synth',
    label: 'Sonnet · Stream synthesis',
    category: 'llm',
    depth: 1,
    startMs: 1470,
    durationMs: 910,
    detail: '1,180 output tokens · TTFT 180ms (bottleneck: 38%)',
  },
];
const CAT_STYLES: Record<TraceSpan['category'], string> = {
  orchestrator: 'bg-zinc-900/10 text-zinc-800 dark:bg-white/12 dark:text-zinc-100',
  llm: 'bg-sky-500/14 text-sky-900 dark:bg-sky-400/18 dark:text-sky-100',
  tool: 'bg-amber-500/15 text-amber-900 dark:bg-amber-400/18 dark:text-amber-100',
  retrieval: 'bg-emerald-500/14 text-emerald-900 dark:bg-emerald-400/18 dark:text-emerald-100',
};

@Component({
  selector: 'ag-agent-flame-graph',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Flame\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Flame Graph\n          </span><span class=\"font-mono-num text-[11.5px] text-[var(--fg-subtle)]\">· {{ __ng_2() }}ms view\n          </span></div><div class=\"flex items-center gap-2.5\">@if (__ng_3()) { <button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset zoom\n            </button> }<div class=\"hidden items-center gap-2.5 text-[10.5px] text-[var(--fg-subtle)] sm:flex\"><span class=\"inline-flex items-center gap-1\"><span class=\"h-2 w-2 rounded-full bg-sky-500/70\"></span>LLM\n            </span><span class=\"inline-flex items-center gap-1\"><span class=\"h-2 w-2 rounded-full bg-emerald-500/70\"></span>Retrieval\n            </span><span class=\"inline-flex items-center gap-1\"><span class=\"h-2 w-2 rounded-full bg-amber-500/75\"></span>Tool\n            </span></div></div></div><div class=\"font-mono-num mb-1.5 flex justify-between text-[10px] text-[var(--fg-subtle)]\"><span>{{ __ng_7() }}ms</span><span>{{ __ng_8() }}ms</span><span>{{ __ng_9() }}ms</span></div><div class=\"surface-inset space-y-1.5 rounded-[8px] p-2.5\"><span [innerHTML]=\"__ngTrust(__ng_10())\"></span></div><div class=\"mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]\"><div class=\"min-w-0\"><span class=\"font-medium text-[var(--fg)]\">{{ __ng_11() }}</span><span class=\"mx-1.5 text-[var(--fg-subtle)]\">·</span><span class=\"text-[var(--fg-muted)]\">{{ __ng_12() }}</span></div><span class=\"font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_13() }}ms ({{ __ng_14() }}%)\n        </span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-zinc-900\\/10 { background-color:rgba(24, 24, 27, 0.1) }\n.text-zinc-800 { color:#27272a }\n.bg-sky-500\\/14 { background-color:rgba(14, 165, 233, 0.14) }\n.bg-amber-500\\/15 { background-color:rgba(245, 158, 11, 0.15) }\n.bg-emerald-500\\/14 { background-color:rgba(16, 185, 129, 0.14) }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.gap-2\\.5 { gap:10px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.hidden { display:none }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.h-2 { height:8px }\n.w-2 { width:8px }\n.rounded-full { border-radius:9999px }\n.bg-sky-500\\/70 { background-color:rgba(14, 165, 233, 0.7) }\n.bg-emerald-500\\/70 { background-color:rgba(16, 185, 129, 0.7) }\n.bg-amber-500\\/75 { background-color:rgba(245, 158, 11, 0.75) }\n.mb-1\\.5 { margin-bottom:6px }\n.text-\\[10px\\] { font-size:10px }\n.space-y-1\\.5 > * + * { margin-top:6px }\n.rounded-\\[8px\\] { border-radius:8px }\n.p-2\\.5 { padding:10px }\n.relative { position:relative }\n.h-\\[28px\\] { height:28px }\n.w-full { width:100% }\n.overflow-hidden { overflow:hidden }"],
})
export class AgentFlameGraphComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly zoomSpanId = signal<string>('root');
  readonly setZoomSpanId = (__next: any) => { if (typeof __next === 'function') this.zoomSpanId.update(__next); else this.zoomSpanId.set(__next); };
  readonly hoveredSpan = signal<TraceSpan | null>(null);
  readonly setHoveredSpan = (__next: any) => { if (typeof __next === 'function') this.hoveredSpan.update(__next); else this.hoveredSpan.set(__next); };
  readonly zoomSpan = computed(() => ((SPANS.find((s) => s.id === this.zoomSpanId()) ?? SPANS[0])));
  readonly viewStart = computed(() => (this.zoomSpan().startMs));
  readonly viewDur = computed(() => (this.zoomSpan().durationMs));
  readonly maxDepth = computed(() => (3));
  readonly inspected = computed(() => (this.hoveredSpan() ?? this.zoomSpan()));
  readonly pctOfTotal = computed(() => (Math.round((this.inspected().durationMs / SPANS[0].durationMs) * 100)));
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
  __ng_2() { return (this.viewDur()); }
  __ng_3() { return (this.zoomSpanId() !== 'root'); }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return (() => this.setZoomSpanId('root'))($event); }
  __ngic_6() { return "h-3 w-3"; }
  __ng_7() { return (this.viewStart()); }
  __ng_8() { return (Math.round(this.viewStart() + this.viewDur() * 0.5)); }
  __ng_9() { return (this.viewStart() + this.viewDur()); }
  __ng_10() { return (Array.from({ length: this.maxDepth() + 1 }, (_, depth) => {
          const rowSpans = SPANS.filter((s) => s.depth === depth);
          const timing = laggedStagger(depth, this.maxDepth() + 1);
          return (
            __ngH("div", { "class": "relative h-[28px] w-full overflow-hidden", "style": __agStyle(null, { opacity: 1, y: 0 }) }, [rowSpans.map((span) => {
                const end = span.startMs + span.durationMs;
                if (end <= this.viewStart() || span.startMs >= this.viewStart() + this.viewDur()) return null;

                const clampedStart = Math.max(span.startMs, this.viewStart());
                const clampedEnd = Math.min(end, this.viewStart() + this.viewDur());
                const leftPct = ((clampedStart - this.viewStart()) / this.viewDur()) * 100;
                const widthPct = Math.max(2, ((clampedEnd - clampedStart) / this.viewDur()) * 100);
                const isZoomed = this.zoomSpanId() === span.id;

                return (
                  __ngH("button", { "type": "button", "class": cn(
                      'absolute inset-y-0 flex cursor-pointer items-center justify-between gap-1.5 overflow-hidden rounded-[5px] px-2 text-left text-[11px] font-medium transition-[filter,box-shadow] duration-150 hover:brightness-95 dark:hover:brightness-110',
                      CAT_STYLES[span.category],
                      isZoomed && 'shadow-[inset_0_0_0_1px_rgba(14,165,233,0.5)]'
                    ), "style": __agStyle({ left: `${leftPct}%`, width: `${widthPct}%` }, null) }, [__ngH("span", { "class": "truncate" }, [span.label]), widthPct > 18 && (
                      __ngH("span", { "class": "font-mono-num shrink-0 text-[10px] opacity-65" }, [span.durationMs, "ms "])
                    )])
                );
              })])
          );
        })); }
  __ng_11() { return (this.inspected().label); }
  __ng_12() { return (this.inspected().detail); }
  __ng_13() { return (this.inspected().durationMs); }
  __ng_14() { return (this.pctOfTotal()); }
}
