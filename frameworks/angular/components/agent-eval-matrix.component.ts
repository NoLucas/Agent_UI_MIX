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
  "ArrowDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUp": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const ArrowDown = "ArrowDown";
const ArrowUp = "ArrowUp";
const BarChart3 = "BarChart3";
const CheckCircle2 = "CheckCircle2";
const ChevronRight = "ChevronRight";
const AlertCircle = "AlertCircle";
type SortKey = 'passRate' | 'p95LatencySec' | 'avgCost';
type SortDirection = 'asc' | 'desc';
interface ModelEvalRow {
  id: string;
  model: string;
  provider: string;
  contextWindow: string;
  passRate: number; // percentage 0..100
  p95LatencySec: number; // seconds
  avgCost: number; // USD per run
  avgTurns: number;
  passNote: string;
  failureNote: string;
}
const EVAL_ROWS: ModelEvalRow[] = [
  {
    id: 'opus-5-5',
    model: 'Opus 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 94.2,
    p95LatencySec: 4.8,
    avgCost: 0.18,
    avgTurns: 4.1,
    passNote:
      'Resolved multi-file race condition in worker queue and generated 6 deterministic property tests without hints.',
    failureNote:
      '1 of 20 runs hit turn budget on a deeply nested monorepo AST migration spanning 38 packages.',
  },
  {
    id: 'sonnet-5-5',
    model: 'Sonnet 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 91.6,
    p95LatencySec: 2.4,
    avgCost: 0.06,
    avgTurns: 4.4,
    passNote:
      'Cleanest tool-call discipline on SQL migration & Stripe idempotency tasks with minimal redundant reads.',
    failureNote:
      'Missed DST midnight rollover edge case in recurring cron scheduler assertion suite.',
  },
  {
    id: 'gpt-6-sui',
    model: 'GPT-6 Sui',
    provider: 'OpenAI',
    contextWindow: '256k ctx',
    passRate: 93.4,
    p95LatencySec: 3.1,
    avgCost: 0.11,
    avgTurns: 3.9,
    passNote:
      'Zero TypeScript strict-generic retries and highest first-pass structured schema conformance.',
    failureNote:
      'Over-abstracted retry backoff utility in billing sync eval, tripping two strict mock call-count checks.',
  },
  {
    id: 'gemini-3-8-pro',
    model: 'Gemini 3.8 Pro',
    provider: 'Google',
    contextWindow: '1M ctx',
    passRate: 89.8,
    p95LatencySec: 1.6,
    avgCost: 0.04,
    avgTurns: 4.7,
    passNote:
      'Fastest full-repo log correlation across 80k-token traces at sub-2s P95 latency and lowest run cost.',
    failureNote:
      'Emitted POSIX shell flag before verifying host OS platform in 2 Windows PowerShell sandbox evals.',
  },
];
const DEFAULT_DIRECTION: Record<SortKey, SortDirection> = {
  passRate: 'desc',
  p95LatencySec: 'asc',
  avgCost: 'asc',
};

@Component({
  selector: 'ag-agent-eval-matrix',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BarChart3\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Eval Matrix\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">· 240 agentic tasks\n            </span></div><span class=\"text-[11px] text-[var(--fg-subtle)]\">Click column to sort · row for notes\n          </span></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"grid grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 border-b border-[var(--hairline)] px-3.5 py-2 text-[11px] font-medium text-[var(--fg-subtle)]\"><span>Model</span><button type=\"button\" (click)=\"__ngev_2($event)\" [attr.class]=\"__ng_3()\">Pass Rate\n              @for (__rh_5 of [__ngrh_4()]; track $index) { @if (__ng_5(__rh_5)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6(__rh_5))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { @if (__ng_7(__rh_5)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8(__rh_5))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9(__rh_5))\" [innerHTML]=\"__lucideSvg(\"ArrowUp\")\"></span> } } }</button><button type=\"button\" (click)=\"__ngev_10($event)\" [attr.class]=\"__ng_11()\">P95 Latency\n              @for (__rh_13 of [__ngrh_12()]; track $index) { @if (__ng_13(__rh_13)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_14(__rh_13))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { @if (__ng_15(__rh_13)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_16(__rh_13))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_17(__rh_13))\" [innerHTML]=\"__lucideSvg(\"ArrowUp\")\"></span> } } }</button><button type=\"button\" (click)=\"__ngev_18($event)\" [attr.class]=\"__ng_19()\">Avg Cost\n              @for (__rh_21 of [__ngrh_20()]; track $index) { @if (__ng_21(__rh_21)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22(__rh_21))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { @if (__ng_23(__rh_21)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24(__rh_21))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_25(__rh_21))\" [innerHTML]=\"__lucideSvg(\"ArrowUp\")\"></span> } } }</button></div><div class=\"divide-y divide-[var(--hairline)]\">@for (__r_27 of __nglist_26(); track $index; let __i_27 = $index) { <div [attr.class]=\"__ng_27(__r_27, __i_27)\"><button type=\"button\" (click)=\"__ngev_28($event, __r_27, __i_27)\" [attr.aria-expanded]=\"__ng_29(__r_27, __i_27)\" class=\"grid w-full cursor-pointer grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"flex shrink-0 text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_30(__r_27, __i_27)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_31(__r_27, __i_27))\" [innerHTML]=\"__lucideSvg(\"ChevronRight\")\"></span></span><div class=\"min-w-0\"><div class=\"truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]\">{{ __ng_32(__r_27, __i_27) }}</div><div class=\"truncate text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_33(__r_27, __i_27) }}· {{ __ng_34(__r_27, __i_27) }}</div></div></div><div class=\"flex flex-col items-end gap-1\"><span [attr.class]=\"__ng_35(__r_27, __i_27)\">{{ __ng_36(__r_27, __i_27) }}%\n                      </span><div class=\"h-[3px] w-12 overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_37(__r_27, __i_27)\" [attr.style]=\"__ngst_38(__r_27, __i_27)\"></div></div></div><div class=\"flex justify-end\"><span [attr.class]=\"__ng_39(__r_27, __i_27)\">{{ __ng_40(__r_27, __i_27) }}s\n                      </span></div><div class=\"flex justify-end\"><span [attr.class]=\"__ng_41(__r_27, __i_27)\"><span class=\"font-mono-num\">{{ __ngnum_42(__r_27, __i_27) }}</span></span></div></button><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_43(__r_27, __i_27)\"><div class=\"ag-fold-inner\"><div class=\"border-t border-[var(--hairline)] bg-[var(--surface-subtle)] px-3.5 py-3\"><div class=\"grid grid-cols-1 gap-3 sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]\"><div class=\"min-w-0\"><div class=\"flex items-center gap-1.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_44(__r_27, __i_27))\" [innerHTML]=\"__lucideSvg(\"CheckCircle2\")\"></span>Sample pass\n                          </div><p class=\"mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_45(__r_27, __i_27) }}</p></div><div class=\"min-w-0 sm:pl-3\"><div class=\"flex items-center gap-1.5 text-[10.5px] font-medium text-amber-700 dark:text-amber-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_46(__r_27, __i_27))\" [innerHTML]=\"__lucideSvg(\"AlertCircle\")\"></span>Sample failure\n                          </div><p class=\"mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]\">{{ __ng_47(__r_27, __i_27) }}</p></div></div><div class=\"mt-2.5 flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]\"><span>Suite: SWE-Agentic v2.4</span><span class=\"font-mono-num\">Avg {{ __ng_48(__r_27, __i_27) }}turns / run\n                        </span></div></div></div></div></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.opacity-25 { opacity:0.25 }\n.transition-opacity { transition:opacity 150ms ease }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[11px\\] { font-size:11px }\n.overflow-hidden { overflow:hidden }\n.rounded-\\[10px\\] { border-radius:10px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.grid { display:grid }\n.border-b { border-bottom:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.px-3\\.5 { padding-left:14px;padding-right:14px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.inline-flex { display:inline-flex }\n.cursor-pointer { cursor:pointer }\n.justify-end { justify-content:flex-end }\n.gap-1 { gap:4px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.hover\\:text-\\[var\\(--fg\\)\\]:hover { color:var(--fg) }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.w-full { width:100% }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.text-left { text-align:left }\n.outline-none { outline:none }\n.min-w-0 { min-width:0 }\n.shrink-0 { flex-shrink:0 }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.items-end { align-items:flex-end }\n.rounded-\\[5px\\] { border-radius:5px }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[2px\\] { padding-top:2px;padding-bottom:2px }\n.text-\\[12px\\] { font-size:12px }\n.bg-emerald-500\\/\\[0\\.11\\] { background-color:#10b981 }\n.text-emerald-700 { color:#047857 }\n.h-\\[3px\\] { height:3px }\n.w-12 { width:48px }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }"],
})
export class AgentEvalMatrixComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly sortKey = signal<SortKey>('passRate');
  readonly setSortKey = (__next: any) => { if (typeof __next === 'function') this.sortKey.update(__next); else this.sortKey.set(__next); };
  readonly sortDir = signal<SortDirection>('desc');
  readonly setSortDir = (__next: any) => { if (typeof __next === 'function') this.sortDir.update(__next); else this.sortDir.set(__next); };
  readonly expandedId = signal<string | null>('opus-5-5');
  readonly setExpandedId = (__next: any) => { if (typeof __next === 'function') this.expandedId.update(__next); else this.expandedId.set(__next); };
  readonly bestValues = computed(() => ((() => {
    return {
      passRate: Math.max(...EVAL_ROWS.map((r) => r.passRate)),
      p95LatencySec: Math.min(...EVAL_ROWS.map((r) => r.p95LatencySec)),
      avgCost: Math.min(...EVAL_ROWS.map((r) => r.avgCost)),
    };
  })()));
  readonly sortedRows = computed(() => ((() => {
    return [...EVAL_ROWS].sort((a, b) => {
      const diff = a[this.sortKey()] - b[this.sortKey()];
      return this.sortDir() === 'asc' ? diff : -diff;
    });
  })()));
  readonly handleSort = (key: SortKey) => {
    if (this.sortKey() === key) {
      this.setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      this.setSortKey(key);
      this.setSortDir(DEFAULT_DIRECTION[key]);
    }
  };
  readonly renderSortIcon = (key: SortKey) => {
    if (this.sortKey() !== key) {
      return (
        __ngH("lucide:ArrowDown", { "class": "h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60" }, [])
      );
    }
    return this.sortDir() === 'desc' ? (
      __ngH("lucide:ArrowDown", { "class": "h-2.5 w-2.5 text-[var(--fg)]" }, [])
    ) : (
      __ngH("lucide:ArrowUp", { "class": "h-2.5 w-2.5 text-[var(--fg)]" }, [])
    );
  };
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
  __ngev_2($event: any) { return (() => this.handleSort('passRate'))($event); }
  __ng_3() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                this.sortKey() === 'passRate' && 'text-[var(--fg)]'
              )); }
  __ngrh_4() {
    const key: any = ('passRate');
    
    return { key };
  }
  __ng_5(__rh_5: any) { return (this.sortKey() !== __rh_5.key); }
  __ngic_6(__rh_5: any) { return "h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"; }
  __ng_7(__rh_5: any) { return (this.sortDir() === 'desc'); }
  __ngic_8(__rh_5: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __ngic_9(__rh_5: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __ngev_10($event: any) { return (() => this.handleSort('p95LatencySec'))($event); }
  __ng_11() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                this.sortKey() === 'p95LatencySec' && 'text-[var(--fg)]'
              )); }
  __ngrh_12() {
    const key: any = ('p95LatencySec');
    
    return { key };
  }
  __ng_13(__rh_13: any) { return (this.sortKey() !== __rh_13.key); }
  __ngic_14(__rh_13: any) { return "h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"; }
  __ng_15(__rh_13: any) { return (this.sortDir() === 'desc'); }
  __ngic_16(__rh_13: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __ngic_17(__rh_13: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __ngev_18($event: any) { return (() => this.handleSort('avgCost'))($event); }
  __ng_19() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                this.sortKey() === 'avgCost' && 'text-[var(--fg)]'
              )); }
  __ngrh_20() {
    const key: any = ('avgCost');
    
    return { key };
  }
  __ng_21(__rh_21: any) { return (this.sortKey() !== __rh_21.key); }
  __ngic_22(__rh_21: any) { return "h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"; }
  __ng_23(__rh_21: any) { return (this.sortDir() === 'desc'); }
  __ngic_24(__rh_21: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __ngic_25(__rh_21: any) { return "h-2.5 w-2.5 text-[var(--fg)]"; }
  __nglist_26() {
    return (this.sortedRows() || []).map((row: any, __idx: number) => {
              const isExpanded = this.expandedId() === row.id;
              const isBestPass = row.passRate === this.bestValues().passRate;
              const isBestLatency = row.p95LatencySec === this.bestValues().p95LatencySec;
              const isBestCost = row.avgCost === this.bestValues().avgCost;

              return { __br: 0, row, isExpanded, isBestPass, isBestLatency, isBestCost, __idx };
            });
  }
  __ng_27(__r_27: any, __i_27: any) { return (cn(
                    'transition-colors duration-150',
                    __r_27.isExpanded
                      ? 'bg-[var(--surface)]'
                      : 'hover:bg-[var(--surface-hover)]'
                  )); }
  __ngev_28($event: any, __r_27: any, __i_27: any) { return (() => this.setExpandedId(__r_27.isExpanded ? null : __r_27.row.id))($event); }
  __ng_29(__r_27: any, __i_27: any) { return (__r_27.isExpanded); }
  __ngst_30(__r_27: any, __i_27: any) { return __agStyle(null, { rotate: __r_27.isExpanded ? 90 : 0 }); }
  __ngic_31(__r_27: any, __i_27: any) { return "h-3.5 w-3.5"; }
  __ng_32(__r_27: any, __i_27: any) { return (__r_27.row.model); }
  __ng_33(__r_27: any, __i_27: any) { return (__r_27.row.provider); }
  __ng_34(__r_27: any, __i_27: any) { return (__r_27.row.contextWindow); }
  __ng_35(__r_27: any, __i_27: any) { return (cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_27.isBestPass
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg)]'
                        )); }
  __ng_36(__r_27: any, __i_27: any) { return (__r_27.row.passRate.toFixed(1)); }
  __ng_37(__r_27: any, __i_27: any) { return (cn(
                            'h-full rounded-full',
                            __r_27.isBestPass
                              ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                              : 'bg-zinc-400/65 dark:bg-zinc-500/70'
                          )); }
  __ngst_38(__r_27: any, __i_27: any) { return __agStyle({ width: `${__r_27.row.passRate}%` }, null); }
  __ng_39(__r_27: any, __i_27: any) { return (cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_27.isBestLatency
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )); }
  __ng_40(__r_27: any, __i_27: any) { return (__r_27.row.p95LatencySec.toFixed(1)); }
  __ng_41(__r_27: any, __i_27: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_27.isBestCost
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )); }
  __ngnum_42(__r_27: any, __i_27: any) { const v = __r_27.row.avgCost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngfp_43(__r_27: any, __i_27: any) { return (__r_27.isExpanded) ? 'true' : 'false'; }
  __ngic_44(__r_27: any, __i_27: any) { return "h-3 w-3 shrink-0"; }
  __ng_45(__r_27: any, __i_27: any) { return (__r_27.row.passNote); }
  __ngic_46(__r_27: any, __i_27: any) { return "h-3 w-3 shrink-0"; }
  __ng_47(__r_27: any, __i_27: any) { return (__r_27.row.failureNote); }
  __ng_48(__r_27: any, __i_27: any) { return (__r_27.row.avgTurns.toFixed(1)); }
}
