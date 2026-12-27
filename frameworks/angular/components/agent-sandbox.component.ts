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
  "Box": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "HardDrive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Lock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Box = "Box";
const Cpu = "Cpu";
const Globe = "Globe";
const HardDrive = "HardDrive";
const Lock = "Lock";
const Play = "Play";
const RotateCw = "RotateCw";
const Square = "Square";
const Terminal = "Terminal";
type SandboxState = 'running' | 'stopped';
type NetworkPolicy = 'locked' | 'allowlisted';
interface LogLine {
  id: number;
  ts: string;
  tag: 'sys' | 'run' | 'ok' | 'net';
  text: string;
}
const STREAM_POOL: Array<{ tag: LogLine['tag']; text: string }> = [
  { tag: 'run', text: 'vitest run src/billing/proration.spec.ts --reporter=basic' },
  { tag: 'ok', text: '✓ proration stacks annual discount before seat credit (18ms)' },
  { tag: 'ok', text: '✓ idempotency key prevents duplicate invoice draft (11ms)' },
  { tag: 'run', text: 'tsc --noEmit --project tsconfig.json' },
  { tag: 'ok', text: '0 type errors across 42 workspace modules (640ms)' },
  { tag: 'net', text: 'policy check: outbound socket 140.82.114.4:443 inspected' },
  { tag: 'run', text: 'node scripts/verify-migrations.mjs --dry-run' },
  { tag: 'ok', text: 'schema checksum sha256:9d4f…c1a2 verified clean' },
];
const INITIAL_LOGS: LogLine[] = [
  { id: 1, ts: '00:00.12', tag: 'sys', text: 'microVM snapshot sbx-9f4a2 mounted (read-only rootfs)' },
  { id: 2, ts: '00:00.41', tag: 'net', text: 'egress firewall initialized: default deny all outbound' },
  { id: 3, ts: '00:01.08', tag: 'run', text: 'pnpm --filter @acme/billing test --run' },
  { id: 4, ts: '00:02.34', tag: 'ok', text: '42 specs passed · 0 skipped · heap 214 MB' },
];
const RAM_LIMIT_MB = 512;
const ALLOWLIST_HOSTS = ['registry.npmjs.org', 'api.github.com'];
function formatLogTs(totalSec: number, msJitter: number): string {
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSec % 60).toString().padStart(2, '0');
  const ms = Math.floor(msJitter % 100)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}.${ms}`;
}

@Component({
  selector: 'ag-agent-sandbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Box\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Sandbox\n            </span><span [attr.class]=\"__ngsp_2()\">{{ __ngspl_2() }}</span></div><div class=\"flex items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\" [disabled]=\"__ng_6()\">@if (__ng_7()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"RotateCw\")\"></span> }{{ __ng_9() }}</button><button type=\"button\" [attr.class]=\"__ngb_10()\" (click)=\"__ngev_11($event)\" [disabled]=\"__ng_12()\">@if (__ng_13()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_14())\" [innerHTML]=\"__lucideSvg(\"Square\")\"></span>Stop\n                 } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_15())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span>Start\n                 }</button></div></div><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--surface-subtle)] px-3 py-2 shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center gap-2 text-[11px] text-[var(--fg-muted)]\"><span class=\"font-mono-code text-[var(--fg)]\">sbx-9f4a2</span><span class=\"text-[var(--fg-subtle)]\">·</span><span class=\"font-mono-code text-[var(--fg-subtle)]\">node:22-alpine</span><span class=\"text-[var(--fg-subtle)]\">·</span><span class=\"font-mono-num text-[var(--fg-subtle)]\">{{ __ng_16() }}</span></div><span><span><button type=\"button\" [attr.class]=\"__ng_17()\">@if (__ng_18()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_19())\" [innerHTML]=\"__lucideSvg(\"Lock\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_20())\" [innerHTML]=\"__lucideSvg(\"Globe\")\"></span> }{{ __ng_21() }}</button></span><span><div class=\"mb-2 text-[11px] font-medium text-[var(--fg)]\">Sandbox Network Policy\n              </div><div class=\"flex flex-col gap-1.5\"><button type=\"button\" (click)=\"__ngev_22($event)\" [attr.class]=\"__ng_23()\"><span class=\"flex items-center gap-1.5 text-[11.5px] font-medium\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24())\" [innerHTML]=\"__lucideSvg(\"Lock\")\"></span>Egress locked\n                  </span><span class=\"mt-0.5 text-[10.5px] text-[var(--fg-subtle)]\">Air-gapped container · zero external sockets\n                  </span></button><button type=\"button\" (click)=\"__ngev_25($event)\" [attr.class]=\"__ng_26()\"><span class=\"flex items-center gap-1.5 text-[11.5px] font-medium\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_27())\" [innerHTML]=\"__lucideSvg(\"Globe\")\"></span>Allowlisted\n                  </span><span class=\"font-mono-code mt-0.5 text-[10px] text-[var(--fg-subtle)]\">{{ __ng_28() }}</span></button></div></span></span></div><div class=\"mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2\"><div class=\"rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center justify-between text-[11.5px]\"><span class=\"flex items-center gap-1.5 font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_29())\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span>CPU\n              </span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_30() }}</span></span></div><div class=\"mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_31()\" [attr.style]=\"__ngst_32()\"></div></div><div class=\"mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]\"><span>2 vCPU quota</span><span class=\"font-mono-num\">{{ __ng_33() }}</span></div></div><div class=\"rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center justify-between text-[11.5px]\"><span class=\"flex items-center gap-1.5 font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_34())\" [innerHTML]=\"__lucideSvg(\"HardDrive\")\"></span>Memory\n              </span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_35() }}</span></span></div><div class=\"mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_36()\" [attr.style]=\"__ngst_37()\"></div></div><div class=\"mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]\"><span>{{ __ng_38() }}MB cap</span><span class=\"font-mono-num\">{{ __ng_39() }}% allocated</span></div></div></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5\"><span class=\"flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_40())\" [innerHTML]=\"__lucideSvg(\"Terminal\")\"></span>stdout\n            </span><div class=\"flex items-center gap-2\"><span class=\"font-mono-num text-[10px]\">@if (__ng_41()) { <span>streaming</span> } @else { <span class=\"text-[var(--fg-subtle)]\">{{ __ng_42() }}</span> }</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_43($event)\">{{ __ngcpl_44() }}</button></div></div><div class=\"font-mono-code max-h-[156px] overflow-y-auto px-3 py-2.5 text-[11px] leading-[1.6]\">@for (line of (__ng_45() || []); track $index; let __i_45 = $index) { <div class=\"flex items-baseline gap-2.5\" [attr.style]=\"__ngst_46(line, __i_45)\"><span class=\"font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]\">{{ __ng_47(line, __i_45) }}</span><span [attr.class]=\"__ng_48(line, __i_45)\">[{{ __ng_49(line, __i_45) }}]\n                  </span><span class=\"min-w-0 break-words text-[var(--fg-muted)]\">{{ __ng_50(line, __i_45) }}</span></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentSandboxComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly nextLogId: { current: any } = { current: INITIAL_LOGS.length + 1 };
  readonly poolIndex: { current: any } = { current: 0 };
  readonly uptimeRef: { current: any } = { current: this.uptimeSec() };
  readonly logViewportRef: { current: any } = { current: null };
  readonly restartTimerRef: { current: any } = { current: null };
  readonly state = signal<SandboxState>('running');
  readonly setState = (__next: any) => { if (typeof __next === 'function') this.state.update(__next); else this.state.set(__next); };
  readonly isRestarting = signal(false);
  readonly setIsRestarting = (__next: any) => { if (typeof __next === 'function') this.isRestarting.update(__next); else this.isRestarting.set(__next); };
  readonly policy = signal<NetworkPolicy>('locked');
  readonly setPolicy = (__next: any) => { if (typeof __next === 'function') this.policy.update(__next); else this.policy.set(__next); };
  readonly policyOpen = signal(false);
  readonly setPolicyOpen = (__next: any) => { if (typeof __next === 'function') this.policyOpen.update(__next); else this.policyOpen.set(__next); };
  readonly cpuPct = signal(31);
  readonly setCpuPct = (__next: any) => { if (typeof __next === 'function') this.cpuPct.update(__next); else this.cpuPct.set(__next); };
  readonly ramMb = signal(218);
  readonly setRamMb = (__next: any) => { if (typeof __next === 'function') this.ramMb.update(__next); else this.ramMb.set(__next); };
  readonly uptimeSec = signal(142);
  readonly setUptimeSec = (__next: any) => { if (typeof __next === 'function') this.uptimeSec.update(__next); else this.uptimeSec.set(__next); };
  readonly logs = signal<LogLine[]>(INITIAL_LOGS);
  readonly setLogs = (__next: any) => { if (typeof __next === 'function') this.logs.update(__next); else this.logs.set(__next); };
  readonly stdoutText = computed(() => ((this.logs().map((l) => `${l.ts} [${l.tag}] ${l.text}`).join('\n'))));
  readonly appendLog = (tag: LogLine['tag'], text: string) => {
    const id = this.nextLogId.current++;
    const ts = formatLogTs(this.uptimeRef.current, (id * 29) % 97);
    this.setLogs((prev) => [...prev.slice(-14), { id, ts, tag, text }]);
  };
  readonly handleStopOrStart = () => {
    if (this.isRestarting()) return;
    if (this.state() === 'running') {
      this.setState('stopped');
      this.setCpuPct(0);
      this.setRamMb(0);
      this.appendLog('sys', 'SIGTERM delivered · container halted cleanly (exit 0)');
    } else {
      this.setState('running');
      this.setCpuPct(26);
      this.setRamMb(192);
      this.setUptimeSec(0);
      this.appendLog('sys', 'sandbox resumed from warm snapshot sbx-9f4a2');
    }
  };
  readonly handleRestart = () => {
    if (this.isRestarting()) return;
    this.setIsRestarting(true);
    this.setCpuPct(8);
    this.setRamMb(64);
    this.appendLog('sys', 'recycling isolated microVM namespace…');

    this.restartTimerRef.current = window.setTimeout(() => {
      this.setState('running');
      this.setIsRestarting(false);
      this.setUptimeSec(0);
      this.setCpuPct(29);
      this.setRamMb(204);
      this.setLogs([
        {
          id: this.nextLogId.current++,
          ts: '00:00.08',
          tag: 'sys',
          text: 'microVM snapshot sbx-9f4a2 booted cleanly (overlayfs)',
        },
        {
          id: this.nextLogId.current++,
          ts: '00:00.24',
          tag: 'net',
          text:
            this.policy() === 'locked'
              ? 'egress locked · all outbound sockets dropped'
              : `egress allowlisted · ${ALLOWLIST_HOSTS.join(', ')}`,
        },
      ]);
      this.restartTimerRef.current = null;
    }, 650);
  };
  readonly selectPolicy = (next: NetworkPolicy) => {
    if (next === this.policy()) {
      this.setPolicyOpen(false);
      return;
    }
    this.setPolicy(next);
    this.setPolicyOpen(false);
    this.appendLog(
      'net',
      next === 'locked'
        ? 'network policy switched → egress locked (0 hosts)'
        : `network policy switched → allowlisted (${ALLOWLIST_HOSTS.join(', ')})`
    );
  };
  readonly ramPct = computed(() => (Math.round((this.ramMb() / RAM_LIMIT_MB) * 100)));
  constructor() {
    effect(() => { this.uptimeRef.current = this.uptimeSec(); });
    effect((onCleanup) => {
      void ([this.logs()]); const __cleanup = (() => {
    const el = this.logViewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.restartTimerRef.current !== null) {
        window.clearTimeout(this.restartTimerRef.current);
      }
    };
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.state(), this.isRestarting()]); const __cleanup = (() => {
    if (this.state() !== 'running' || this.isRestarting()) return;
    const id = window.setInterval(() => {
      this.setUptimeSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.state(), this.isRestarting()]); const __cleanup = (() => {
    if (this.state() !== 'running' || this.isRestarting()) return;
    const id = window.setInterval(() => {
      const idx = this.poolIndex.current % STREAM_POOL.length;
      this.poolIndex.current += 1;
      const sample = STREAM_POOL[idx];

      this.setCpuPct((prev) => {
        const target = sample.tag === 'run' ? 44 : sample.tag === 'ok' ? 24 : 19;
        const delta = ((idx * 7) % 11) - 5;
        return Math.max(12, Math.min(78, Math.round((prev + target) / 2 + delta)));
      });

      this.setRamMb((prev) => {
        const delta = sample.tag === 'run' ? 14 : -9;
        return Math.max(168, Math.min(342, prev + delta));
      });

      this.appendLog(sample.tag, sample.text);
    }, 2200);

    return () => window.clearInterval(id);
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
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngsp_2() { return __statusPillMeta(this.state() === 'running' ? 'running' : 'stopped').cls; }
  __ngspl_2() { return __statusPillMeta(this.state() === 'running' ? 'running' : 'stopped').label; }
  __ngb_4() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_5($event: any) { return (this.handleRestart)($event); }
  __ng_6() { return (this.isRestarting()); }
  __ng_7() { return (this.isRestarting()); }
  __ngic_8() { return "h-3 w-3"; }
  __ng_9() { return (this.isRestarting() ? 'Restarting' : 'Restart'); }
  __ngb_10() { return this.__btnCls(this.state() === 'running' ? 'danger' : 'sky', "xs", ""); }
  __ngev_11($event: any) { return (this.handleStopOrStart)($event); }
  __ng_12() { return (this.isRestarting()); }
  __ng_13() { return (this.state() === 'running'); }
  __ngic_14() { return "h-2.5 w-2.5 fill-current"; }
  __ngic_15() { return "h-3 w-3"; }
  __ng_16() { return (this.state() === 'running' ? `up ${formatDuration(this.uptimeSec())}` : 'halted'); }
  __ng_17() { return (cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  this.policy() === 'locked'
                    ? 'bg-emerald-500/[0.09] text-emerald-700 hover:bg-emerald-500/[0.14] dark:bg-emerald-400/12 dark:text-emerald-400'
                    : 'bg-amber-500/[0.12] text-amber-700 hover:bg-amber-500/[0.18] dark:bg-amber-400/15 dark:text-amber-300'
                )); }
  __ng_18() { return (this.policy() === 'locked'); }
  __ngic_19() { return "h-2.5 w-2.5"; }
  __ngic_20() { return "h-2.5 w-2.5"; }
  __ng_21() { return (this.policy() === 'locked' ? 'Egress locked' : 'Allowlisted'); }
  __ngev_22($event: any) { return (() => this.selectPolicy('locked'))($event); }
  __ng_23() { return (cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    this.policy() === 'locked'
                      ? 'bg-emerald-500/[0.09] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )); }
  __ngic_24() { return "h-3 w-3 text-emerald-600 dark:text-emerald-400"; }
  __ngev_25($event: any) { return (() => this.selectPolicy('allowlisted'))($event); }
  __ng_26() { return (cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    this.policy() === 'allowlisted'
                      ? 'bg-amber-500/[0.1] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )); }
  __ngic_27() { return "h-3 w-3 text-amber-600 dark:text-amber-400"; }
  __ng_28() { return (ALLOWLIST_HOSTS.join(', ')); }
  __ngic_29() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ngnum_30() { const v = this.cpuPct(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ng_31() { return (cn(
                  'h-full rounded-full transition-colors duration-200',
                  this.state() === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : this.cpuPct() > 65
                      ? 'bg-amber-500/80'
                      : 'bg-sky-500/75 dark:bg-sky-400/80'
                )); }
  __ngst_32() { return __agStyle(null, { width: `${this.cpuPct()}%` }); }
  __ng_33() { return (this.state() === 'running' ? 'throttled 0%' : 'idle'); }
  __ngic_34() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ngnum_35() { const v = this.ramMb(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" MB"}`; }
  __ng_36() { return (cn(
                  'h-full rounded-full transition-colors duration-200',
                  this.state() === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : 'bg-zinc-700/75 dark:bg-zinc-300/80'
                )); }
  __ngst_37() { return __agStyle(null, { width: `${this.ramPct()}%` }); }
  __ng_38() { return (RAM_LIMIT_MB); }
  __ng_39() { return (this.ramPct()); }
  __ngic_40() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_41() { return (this.state() === 'running' && !this.isRestarting()); }
  __ng_42() { return (this.isRestarting() ? 'restarting' : 'paused'); }
  __ngcp_43(e: any) { e?.stopPropagation?.(); this.__copyText(this.stdoutText()); }
  __ngcpl_44() { return this.__copiedKey() === (this.stdoutText()) ? 'Copied' : ("Copy"); }
  __ng_45() { return (this.logs()); }
  __ngst_46(line: any, __i_45: any) { return __agStyle(null, {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.16, ease: EASE_OUT_FAST },
                  }); }
  __ng_47(line: any, __i_45: any) { return (line.ts); }
  __ng_48(line: any, __i_45: any) { return (cn(
                      'shrink-0 text-[10px] font-medium',
                      line.tag === 'ok'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : line.tag === 'run'
                          ? 'text-sky-600 dark:text-sky-400'
                          : line.tag === 'net'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[var(--fg-subtle)]'
                    )); }
  __ng_49(line: any, __i_45: any) { return (line.tag); }
  __ng_50(line: any, __i_45: any) { return (line.text); }
}
