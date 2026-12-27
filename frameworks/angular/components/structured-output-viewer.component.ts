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
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Braces": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ListTree": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Braces = "Braces";
const ChevronRight = "ChevronRight";
const Code2 = "Code2";
const ListTree = "ListTree";
interface AuditIssue {
  id: string;
  severity: 'medium' | 'low';
  file: string;
  line: number;
  note: string;
}
interface AuditPayload {
  schema: string;
  verdict: 'approved_with_notes';
  confidence: number;
  summary: string;
  issues: AuditIssue[];
  strict_mode: boolean;
  latency_ms: number;
}
type ViewMode = 'formatted' | 'json';
const PAYLOAD: AuditPayload = {
  schema: 'AuditSummaryV2',
  verdict: 'approved_with_notes',
  confidence: 0.94,
  summary: 'Idempotency keys are enforced across checkout routes; two non-blocking retry edge cases noted.',
  issues: [
    {
      id: 'ISS-14',
      severity: 'medium',
      file: 'src/billing/webhook.ts',
      line: 84,
      note: 'Add jitter to exponential retry backoff to prevent burst contention.',
    },
    {
      id: 'ISS-19',
      severity: 'low',
      file: 'src/billing/prorate.ts',
      line: 41,
      note: 'Round intermediate cents explicitly before currency formatting.',
    },
  ],
  strict_mode: true,
  latency_ms: 412,
};
const RAW_JSON = JSON.stringify(PAYLOAD, null, 2);
function renderJsonLine(line: string): React.ReactNode {
  const keyMatch = line.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch;
    return (
      __ngH('#frag', null, [__ngH("span", {  }, [indent]), __ngH("span", { "class": "text-zinc-800 dark:text-zinc-200" }, [key]), __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [colon]), renderJsonValue(rest)])
    );
  }
  return __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [line]);
}
function renderJsonValue(val: string): React.ReactNode {
  const trimmed = val.trim();
  const hasComma = trimmed.endsWith(',');
  const core = hasComma ? trimmed.slice(0, -1) : trimmed;
  const trailing = hasComma ? ',' : '';

  if (core.startsWith('"') && core.endsWith('"')) {
    return (
      __ngH('#frag', null, [__ngH("span", { "class": "text-emerald-700 dark:text-emerald-400" }, [core]), __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  if (core === 'true' || core === 'false' || core === 'null') {
    return (
      __ngH('#frag', null, [__ngH("span", { "class": "text-amber-700 dark:text-amber-400" }, [core]), __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  if (/^-?\d+(\.\d+)?$/.test(core)) {
    return (
      __ngH('#frag', null, [__ngH("span", { "class": "text-sky-700 dark:text-sky-400" }, [core]), __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  return __ngH("span", { "class": "text-[var(--fg-subtle)]" }, [val]);
}

@Component({
  selector: 'ag-structured-output-viewer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Braces\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Structured Output\n            </span><span><span class=\"inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Schema valid\n              </span></span></div><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_2($event)\">{{ __ngcpl_3() }}</button></div><div class=\"mb-3 flex items-center justify-between gap-2\"><div role=\"tablist\" aria-label=\"Output format\" class=\"inline-flex items-center rounded-[9px] bg-[var(--surface-muted)] p-[3px] shadow-[var(--shadow-hairline)]\">@for (__r_5 of __nglist_4(); track $index; let __i_5 = $index) { <button role=\"tab\" type=\"button\" [attr.aria-selected]=\"__ng_5(__r_5, __i_5)\" (click)=\"__ngev_6($event, __r_5, __i_5)\" [attr.class]=\"__ng_7(__r_5, __i_5)\">@if (__ng_8(__r_5, __i_5)) { <span class=\"absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_10(__r_5, __i_5))\" [innerHTML]=\"__ngDynIcon(__ng_9(__r_5, __i_5))\"></span><span class=\"relative z-10\"><span [innerHTML]=\"__ngTrust(__ng_11(__r_5, __i_5))\"></span></span></button> }</div><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span [innerHTML]=\"__ngTrust(__ng_12())\"></span>· <span [innerHTML]=\"__ngTrust(__ng_13())\"></span>ms\n          </span></div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\">@if (__ng_14()) { <div class=\"divide-y divide-[var(--hairline)] text-[12px]\" [attr.style]=\"__ngst_15()\"><div class=\"flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5\"><div class=\"flex items-center gap-2\"><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">verdict</span><span class=\"font-mono-code rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\"><span [innerHTML]=\"__ngTrust(__ng_16())\"></span></span></div><div class=\"flex items-center gap-2\"><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">confidence</span><div class=\"flex items-center gap-1.5\"><div class=\"h-[4px] w-14 overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div class=\"h-full rounded-full bg-emerald-500/80 dark:bg-emerald-400/80\" [attr.style]=\"__ngst_17()\"></div></div><span class=\"font-mono-num text-[11.5px] font-medium text-[var(--fg)]\"><span [innerHTML]=\"__ngTrust(__ng_18())\"></span></span></div></div></div><div class=\"px-3.5 py-2.5\"><div class=\"mb-1 flex items-center justify-between\"><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">summary</span><span class=\"font-mono-code text-[10px] text-[var(--fg-subtle)]\">string</span></div><p class=\"leading-[1.5] text-[var(--fg)]\"><span [innerHTML]=\"__ngTrust(__ng_19())\"></span></p></div><div><div class=\"flex items-center justify-between px-3.5 pt-2.5 pb-1.5\"><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">issues</span><span class=\"font-mono-code text-[10px] text-[var(--fg-subtle)]\">Issue[<span [innerHTML]=\"__ngTrust(__ng_20())\"></span>]\n                    </span></div><div>@for (__r_22 of __nglist_21(); track $index; let idx = $index) { <div [attr.class]=\"__ng_22(__r_22, idx)\"><button type=\"button\" [attr.aria-expanded]=\"__ng_23(__r_22, idx)\" (click)=\"__ngev_24($event, __r_22, idx)\" class=\"flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)]/60\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_25(__r_22, idx))\" [innerHTML]=\"__lucideSvg(\"ChevronRight\")\"></span><span [attr.class]=\"__ng_26(__r_22, idx)\"><span [innerHTML]=\"__ngTrust(__ng_27(__r_22, idx))\"></span></span><span class=\"font-mono-code truncate text-[11px] text-[var(--fg)]\"><span [innerHTML]=\"__ngTrust(__ng_28(__r_22, idx))\"></span><span class=\"text-[var(--fg-subtle)]\">:<span [innerHTML]=\"__ngTrust(__ng_29(__r_22, idx))\"></span></span></span></div><span class=\"font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]\"><span [innerHTML]=\"__ngTrust(__ng_30(__r_22, idx))\"></span></span></button><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_31(__r_22, idx)\"><div class=\"ag-fold-inner\"><p class=\"bg-[var(--surface)]/55 px-3.5 py-2 pl-8 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]\"><span [innerHTML]=\"__ngTrust(__ng_32(__r_22, idx))\"></span></p></div></div></div> }</div></div><div class=\"flex items-center justify-between px-3.5 py-2 text-[11px]\"><span class=\"font-mono-code text-[var(--fg-subtle)]\">strict_mode:<span [innerHTML]=\"__ngTrust(__ng_33())\"></span><span class=\"text-amber-700 dark:text-amber-400\"><span [innerHTML]=\"__ngTrust(__ng_34())\"></span></span></span><span class=\"font-mono-num text-[var(--fg-subtle)]\">7 fields · 184 tok</span></div></div> } @else { <div class=\"max-h-[268px] overflow-auto px-3 py-2.5\" [attr.style]=\"__ngst_35()\"><pre class=\"font-mono-code text-[11px] leading-[1.6]\">@for (line of (__ng_36() || []); track $index; let i = $index) { <div class=\"flex gap-3\"><span class=\"font-mono-num w-5 shrink-0 select-none text-right text-[10px] text-[var(--fg-subtle)] opacity-60\"><span [innerHTML]=\"__ngTrust(__ng_37(line, i))\"></span></span><span class=\"whitespace-pre\"><span [innerHTML]=\"__ngTrust(__ng_38(line, i))\"></span></span></div> }</pre></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.text-zinc-800 { color:#27272a }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-sky-700 { color:#0369a1 }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.rounded-full { border-radius:9999px }\n.bg-emerald-500\\/\\[0\\.09\\] { background-color:#10b981 }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-\\[2px\\] { padding-top:2px;padding-bottom:2px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.text-emerald-700 { color:#047857 }\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.mb-3 { margin-bottom:12px }\n.rounded-\\[9px\\] { border-radius:9px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.p-\\[3px\\] { padding:3px }\n.relative { position:relative }\n.cursor-pointer { cursor:pointer }\n.gap-1\\.5 { gap:6px }\n.rounded-\\[7px\\] { border-radius:7px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-1 { padding-top:4px;padding-bottom:4px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.outline-none { outline:none }\n.hover\\:text-\\[var\\(--fg-muted\\)\\]:hover { color:var(--fg-muted) }\n.absolute { position:absolute }\n.inset-0 { inset:0 }\n.z-10 { z-index:10 }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.text-\\[11px\\] { font-size:11px }\n.overflow-hidden { overflow:hidden }\n.rounded-\\[10px\\] { border-radius:10px }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.text-\\[12px\\] { font-size:12px }\n.px-3\\.5 { padding-left:14px;padding-right:14px }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.rounded-\\[5px\\] { border-radius:5px }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.h-\\[4px\\] { height:4px }\n.w-14 { width:56px }\n.h-full { height:100% }\n.bg-emerald-500\\/80 { background-color:rgba(16, 185, 129, 0.8) }"],
})
export class StructuredOutputViewerComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly view = signal<ViewMode>('formatted');
  readonly setView = (__next: any) => { if (typeof __next === 'function') this.view.update(__next); else this.view.set(__next); };
  readonly expandedIssue = signal<string | null>('ISS-14');
  readonly setExpandedIssue = (__next: any) => { if (typeof __next === 'function') this.expandedIssue.update(__next); else this.expandedIssue.set(__next); };
  readonly jsonLines = computed(() => (RAW_JSON.split('\n')));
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
  __ngcp_2(e: any) { e?.stopPropagation?.(); this.__copyText(RAW_JSON); }
  __ngcpl_3() { return this.__copiedKey() === (RAW_JSON) ? 'Copied' : ("Copy JSON"); }
  __nglist_4() {
    return ((
              [
                { id: 'formatted', label: 'Formatted', Icon: ListTree },
                { id: 'json', label: 'Raw JSON', Icon: Code2 },
              ] as const
            ) || []).map(({ id, label, Icon }: any, __idx: number) => {
              const active = this.view() === id;
              return { __br: 0, id, label, Icon, active, __idx };
            });
  }
  __ng_5(__r_5: any, __i_5: any) { return (__r_5.active); }
  __ngev_6($event: any, __r_5: any, __i_5: any) { return (() => this.setView(__r_5.id))($event); }
  __ng_7(__r_5: any, __i_5: any) { return (cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_5.active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_8(__r_5: any, __i_5: any) { return (__r_5.active); }
  __ng_9(__r_5: any, __i_5: any) { return (__r_5.Icon); }
  __ngdic_10(__r_5: any, __i_5: any) { return "relative z-10 h-3 w-3"; }
  __ng_11(__r_5: any, __i_5: any) { return (__r_5.label); }
  __ng_12() { return (PAYLOAD.schema); }
  __ng_13() { return (PAYLOAD.latency_ms); }
  __ng_14() { return (this.view() === 'formatted'); }
  __ngst_15() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_16() { return (PAYLOAD.verdict); }
  __ngst_17() { return __agStyle({ width: `${Math.round(PAYLOAD.confidence * 100)}%` }, null); }
  __ng_18() { return (PAYLOAD.confidence.toFixed(2)); }
  __ng_19() { return (PAYLOAD.summary); }
  __ng_20() { return (PAYLOAD.issues.length); }
  __nglist_21() {
    return (PAYLOAD.issues || []).map((issue: any, idx: number) => {
                      const isOpen = this.expandedIssue() === issue.id;
                      return { __br: 0, issue, idx, isOpen };
                    });
  }
  __ng_22(__r_22: any, idx: any) { return (cn(__r_22.idx > 0 && 'surface-hairline-row')); }
  __ng_23(__r_22: any, idx: any) { return (__r_22.isOpen); }
  __ngev_24($event: any, __r_22: any, idx: any) { return (() => this.setExpandedIssue(__r_22.isOpen ? null : __r_22.issue.id))($event); }
  __ngic_25(__r_22: any, idx: any) { return cn(
                                  'h-3 w-3 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                  __r_22.isOpen && 'rotate-90'
                                ); }
  __ng_26(__r_22: any, idx: any) { return (cn(
                                  'rounded-[4px] px-1.5 py-[1px] text-[10px] font-medium uppercase tracking-[0.02em]',
                                  __r_22.issue.severity === 'medium'
                                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                    : 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-400'
                                )); }
  __ng_27(__r_22: any, idx: any) { return (__r_22.issue.severity); }
  __ng_28(__r_22: any, idx: any) { return (__r_22.issue.file); }
  __ng_29(__r_22: any, idx: any) { return (__r_22.issue.line); }
  __ng_30(__r_22: any, idx: any) { return (__r_22.issue.id); }
  __ngfp_31(__r_22: any, idx: any) { return (__r_22.isOpen) ? 'true' : 'false'; }
  __ng_32(__r_22: any, idx: any) { return (__r_22.issue.note); }
  __ng_33() { return (' '); }
  __ng_34() { return (String(PAYLOAD.strict_mode)); }
  __ngst_35() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_36() { return (this.jsonLines()); }
  __ng_37(line: any, i: any) { return (i + 1); }
  __ng_38(line: any, i: any) { return (renderJsonLine(line)); }
}
