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
  "BookOpen": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ExternalLink": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const BookOpen = "BookOpen";
const ExternalLink = "ExternalLink";
const Globe = "Globe";
interface CitationSource {
  id: 1 | 2 | 3;
  title: string;
  domain: string;
  section: string;
  excerptPrefix: string;
  excerptHighlight: string;
  excerptSuffix: string;
  relevance: number;
}
const SOURCES: CitationSource[] = [
  {
    id: 1,
    title: 'Stripe Billing — Proration & Mid-Cycle Plan Changes',
    domain: 'docs.stripe.com',
    section: '§ Subscriptions / Prorations',
    excerptPrefix: 'When a subscription moves to a lower seat count mid-period, ',
    excerptHighlight: 'unused time is credited as a prorated invoice line item',
    excerptSuffix: ' calculated to the exact second of the plan update.',
    relevance: 98,
  },
  {
    id: 2,
    title: 'Acme Enterprise MSA — Amendment 4.2 (Seat True-Downs)',
    domain: 'vault.acme.internal',
    section: '§4.2 Billing Adjustments',
    excerptPrefix: 'Annual Enterprise accounts may reduce committed seats once per term; ',
    excerptHighlight: 'credits above $500 require finance sign-off before issuance',
    excerptSuffix: ' to preserve revenue recognition schedules.',
    relevance: 95,
  },
  {
    id: 3,
    title: 'Checkout Idempotency & Webhook Reconciliation Guide',
    domain: 'engineering.acme.dev',
    section: 'Runbook #19',
    excerptPrefix: 'Attach a deterministic key derived from org and invoice ID so ',
    excerptHighlight: 'automatic retries never emit duplicate credit notes',
    excerptSuffix: ' during transient gateway timeouts.',
    relevance: 92,
  },
];

@Component({
  selector: 'ag-agent-citation-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BookOpen\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Grounded Answer\n            </span></div><div class=\"flex items-center gap-1\">@for (__r_3 of __nglist_2(); track $index; let __i_3 = $index) { <button type=\"button\" (mouseenter)=\"__ngev_3($event, __r_3, __i_3)\" (mouseleave)=\"__ngev_4($event, __r_3, __i_3)\" (click)=\"__ngev_5($event, __r_3, __i_3)\" [attr.class]=\"__ng_6(__r_3, __i_3)\">@if (__ng_7(__r_3, __i_3)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface-muted)]\"></span> }<span class=\"relative z-10\">[{{ __ng_8(__r_3, __i_3) }}]</span></button> }</div></div><p class=\"text-[12.5px] leading-[1.68] text-[var(--fg-muted)]\"><span [attr.class]=\"__ng_9()\">Downgrading seats mid-cycle generates an exact-second prorated credit line item on the\n            customer&amp;apos;s upcoming statement\n          </span>@for (__rh_11 of [__ngrh_10()]; track $index) { <button type=\"button\" (mouseenter)=\"__ngev_11($event, __rh_11)\" (mouseleave)=\"__ngev_12($event, __rh_11)\" (focus)=\"__ngev_13($event, __rh_11)\" (blur)=\"__ngev_14($event, __rh_11)\" (click)=\"__ngev_15($event, __rh_11)\" [attr.aria-label]=\"__ng_16(__rh_11)\" [attr.aria-pressed]=\"__ng_17(__rh_11)\" [attr.class]=\"__ng_18(__rh_11)\">[{{ __ng_19(__rh_11) }}]\n      </button> }{{ __ng_20() }}<span [attr.class]=\"__ng_21()\">Because this adjustment totals $1,180.00—above the $500 autonomous threshold—it requires\n            human sign-off under Amendment 4.2 before posting\n          </span>@for (__rh_23 of [__ngrh_22()]; track $index) { <button type=\"button\" (mouseenter)=\"__ngev_23($event, __rh_23)\" (mouseleave)=\"__ngev_24($event, __rh_23)\" (focus)=\"__ngev_25($event, __rh_23)\" (blur)=\"__ngev_26($event, __rh_23)\" (click)=\"__ngev_27($event, __rh_23)\" [attr.aria-label]=\"__ng_28(__rh_23)\" [attr.aria-pressed]=\"__ng_29(__rh_23)\" [attr.class]=\"__ng_30(__rh_23)\">[{{ __ng_31(__rh_23) }}]\n      </button> }{{ __ng_32() }}<span [attr.class]=\"__ng_33()\">Once approved, passing a deterministic org-and-invoice idempotency key ensures retries\n            cannot issue duplicate credit notes\n          </span>@for (__rh_35 of [__ngrh_34()]; track $index) { <button type=\"button\" (mouseenter)=\"__ngev_35($event, __rh_35)\" (mouseleave)=\"__ngev_36($event, __rh_35)\" (focus)=\"__ngev_37($event, __rh_35)\" (blur)=\"__ngev_38($event, __rh_35)\" (click)=\"__ngev_39($event, __rh_35)\" [attr.aria-label]=\"__ng_40(__rh_35)\" [attr.aria-pressed]=\"__ng_41(__rh_35)\" [attr.class]=\"__ng_42(__rh_35)\">[{{ __ng_43(__rh_35) }}]\n      </button> }</p><div class=\"relative mt-3.5 min-h-[126px] rounded-[10px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]\"><div class=\"absolute top-3 right-3 flex items-center gap-1.5\"><span class=\"font-mono-num inline-flex items-center rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300\"><span class=\"font-mono-num\">{{ __ngnum_44() }}</span></span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_45($event)\">{{ __ngcpl_46() }}</button></div><div class=\"flex flex-col justify-between\" [attr.style]=\"__ngst_47()\"><div class=\"min-w-0 pr-36\"><div class=\"flex items-center gap-1.5\"><span class=\"font-mono-num inline-flex h-[17px] shrink-0 items-center rounded-[5px] bg-sky-500/12 px-1.5 text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300\">[{{ __ng_48() }}]\n                  </span><span class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_49() }}</span></div><div class=\"mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_50())\" [innerHTML]=\"__lucideSvg(\"Globe\")\"></span><span class=\"font-mono-code truncate\">{{ __ng_51() }}</span><span>·</span><span class=\"truncate\">{{ __ng_52() }}</span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_53())\" [innerHTML]=\"__lucideSvg(\"ExternalLink\")\"></span></div></div><blockquote class=\"mt-2.5 border-l-2 border-sky-500/35 pl-2.5 text-[11.5px] leading-[1.55] text-[var(--fg-muted)]\">“{{ __ng_54() }}<mark class=\"rounded-[3px] bg-sky-500/12 px-0.5 text-[var(--fg)] dark:bg-sky-400/18\">{{ __ng_55() }}</mark>{{ __ng_56() }}”\n              </blockquote></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.relative { position:relative }\n.mt-3\\.5 { margin-top:14px }\n.min-h-\\[126px\\] { min-height:126px }\n.rounded-\\[10px\\] { border-radius:10px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.p-3\\.5 { padding:14px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.absolute { position:absolute }\n.top-3 { top:12px }\n.right-3 { right:12px }\n.flex { display:flex }\n.items-center { align-items:center }\n.gap-1\\.5 { gap:6px }\n.inline-flex { display:inline-flex }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-emerald-500\\/\\[0\\.09\\] { background-color:#10b981 }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[2px\\] { padding-top:2px;padding-bottom:2px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.font-medium { font-weight:500 }\n.text-emerald-700 { color:#047857 }\n.flex-col { flex-direction:column }\n.justify-between { justify-content:space-between }\n.min-w-0 { min-width:0 }\n.pr-36 { padding-right:144px }\n.h-\\[17px\\] { height:17px }\n.shrink-0 { flex-shrink:0 }\n.bg-sky-500\\/12 { background-color:rgba(14, 165, 233, 0.12) }\n.text-\\[10px\\] { font-size:10px }\n.text-sky-700 { color:#0369a1 }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.text-\\[12px\\] { font-size:12px }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.mt-0\\.5 { margin-top:2px }\n.text-\\[11px\\] { font-size:11px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.h-2\\.5 { height:10px }\n.w-2\\.5 { width:10px }\n.opacity-60 { opacity:0.6 }\n.mt-2\\.5 { margin-top:10px }\n.border-l-2 { border-left:2px solid var(--hairline-strong) }\n.border-sky-500\\/35 { border-color:rgba(14, 165, 233, 0.35) }\n.pl-2\\.5 { padding-left:10px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.leading-\\[1\\.55\\] { line-height:1.55 }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.rounded-\\[3px\\] { border-radius:3px }\n.px-0\\.5 { padding-left:2px;padding-right:2px }"],
})
export class AgentCitationCardComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly pinnedId = signal<1 | 2 | 3>(1);
  readonly setPinnedId = (__next: any) => { if (typeof __next === 'function') this.pinnedId.update(__next); else this.pinnedId.set(__next); };
  readonly hoveredId = signal<1 | 2 | 3 | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly citationCopyText = computed(() => ((`[${this.activeSource().id}] ${this.activeSource().title} (${this.activeSource().domain}, ${this.activeSource().section}): "${this.activeSource().excerptPrefix}${this.activeSource().excerptHighlight}${this.activeSource().excerptSuffix}"`)));
  readonly activeId = computed(() => (this.hoveredId() ?? this.pinnedId()));
  readonly activeSource = computed(() => (SOURCES.find((s) => s.id === this.activeId()) ?? SOURCES[0]));
  readonly renderPill = (id: 1 | 2 | 3) => {
    const active = this.activeId() === id;
    const pinned = this.pinnedId() === id;
    return (
      __ngH("button", { "type": "button", "aria-label": `Inspect citation ${id}`, "aria-pressed": pinned, "class": cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        ) }, ["[", id, "] "])
    );
  };
  readonly claimClass = (id: 1 | 2 | 3) =>
    cn(
      'rounded-[4px] px-0.5 transition-colors duration-150',
      this.activeId() === id
        ? 'bg-sky-500/[0.11] text-[var(--fg)] dark:bg-sky-400/[0.15]'
        : 'text-[var(--fg)]'
    );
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
  __nglist_2() {
    return (SOURCES || []).map((src: any, __idx: number) => {
              const active = this.activeId() === src.id;
              return { __br: 0, src, active, __idx };
            });
  }
  __ngev_3($event: any, __r_3: any, __i_3: any) { return (() => this.setHoveredId(__r_3.src.id))($event); }
  __ngev_4($event: any, __r_3: any, __i_3: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_5($event: any, __r_3: any, __i_3: any) { return (() => this.setPinnedId(__r_3.src.id))($event); }
  __ng_6(__r_3: any, __i_3: any) { return (cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors duration-150',
                    __r_3.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_7(__r_3: any, __i_3: any) { return (__r_3.active); }
  __ng_8(__r_3: any, __i_3: any) { return (__r_3.src.id); }
  __ng_9() { return (this.claimClass(1)); }
  __ngrh_10() {
    const id: any = (1);
    const active = this.activeId() === id;
    const pinned = this.pinnedId() === id;
    return { id, active, pinned };
  }
  __ngev_11($event: any, __rh_11: any) { return (() => this.setHoveredId(__rh_11.id))($event); }
  __ngev_12($event: any, __rh_11: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_13($event: any, __rh_11: any) { return (() => this.setHoveredId(__rh_11.id))($event); }
  __ngev_14($event: any, __rh_11: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_15($event: any, __rh_11: any) { return (() => this.setPinnedId(__rh_11.id))($event); }
  __ng_16(__rh_11: any) { return (`Inspect citation ${__rh_11.id}`); }
  __ng_17(__rh_11: any) { return (__rh_11.pinned); }
  __ng_18(__rh_11: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __rh_11.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
  __ng_19(__rh_11: any) { return (__rh_11.id); }
  __ng_20() { return (' '); }
  __ng_21() { return (this.claimClass(2)); }
  __ngrh_22() {
    const id: any = (2);
    const active = this.activeId() === id;
    const pinned = this.pinnedId() === id;
    return { id, active, pinned };
  }
  __ngev_23($event: any, __rh_23: any) { return (() => this.setHoveredId(__rh_23.id))($event); }
  __ngev_24($event: any, __rh_23: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_25($event: any, __rh_23: any) { return (() => this.setHoveredId(__rh_23.id))($event); }
  __ngev_26($event: any, __rh_23: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_27($event: any, __rh_23: any) { return (() => this.setPinnedId(__rh_23.id))($event); }
  __ng_28(__rh_23: any) { return (`Inspect citation ${__rh_23.id}`); }
  __ng_29(__rh_23: any) { return (__rh_23.pinned); }
  __ng_30(__rh_23: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __rh_23.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
  __ng_31(__rh_23: any) { return (__rh_23.id); }
  __ng_32() { return (' '); }
  __ng_33() { return (this.claimClass(3)); }
  __ngrh_34() {
    const id: any = (3);
    const active = this.activeId() === id;
    const pinned = this.pinnedId() === id;
    return { id, active, pinned };
  }
  __ngev_35($event: any, __rh_35: any) { return (() => this.setHoveredId(__rh_35.id))($event); }
  __ngev_36($event: any, __rh_35: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_37($event: any, __rh_35: any) { return (() => this.setHoveredId(__rh_35.id))($event); }
  __ngev_38($event: any, __rh_35: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_39($event: any, __rh_35: any) { return (() => this.setPinnedId(__rh_35.id))($event); }
  __ng_40(__rh_35: any) { return (`Inspect citation ${__rh_35.id}`); }
  __ng_41(__rh_35: any) { return (__rh_35.pinned); }
  __ng_42(__rh_35: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __rh_35.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
  __ng_43(__rh_35: any) { return (__rh_35.id); }
  __ngnum_44() { const v = this.activeSource().relevance; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"% match"}`; }
  __ngcp_45(e: any) { e?.stopPropagation?.(); this.__copyText(this.citationCopyText()); }
  __ngcpl_46() { return this.__copiedKey() === (this.citationCopyText()) ? 'Copied' : ("Cite"); }
  __ngst_47() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_48() { return (this.activeSource().id); }
  __ng_49() { return (this.activeSource().title); }
  __ngic_50() { return "h-2.5 w-2.5 shrink-0"; }
  __ng_51() { return (this.activeSource().domain); }
  __ng_52() { return (this.activeSource().section); }
  __ngic_53() { return "h-2.5 w-2.5 shrink-0 opacity-60"; }
  __ng_54() { return (this.activeSource().excerptPrefix); }
  __ng_55() { return (this.activeSource().excerptHighlight); }
  __ng_56() { return (this.activeSource().excerptSuffix); }
}
