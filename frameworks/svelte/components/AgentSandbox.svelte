<script lang="ts">
let { class: className = '' }: { class?: string } = $props();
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
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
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
const nextLogId: { current: any } = $state({ current: INITIAL_LOGS.length + 1 });
const poolIndex: { current: any } = $state({ current: 0 });
const uptimeRef: { current: any } = $state({ current: uptimeSec });
const logViewportRef: { current: any } = $state({ current: null });
const restartTimerRef: { current: any } = $state({ current: null });
let state = $state<SandboxState>('running');
const setState = (__next: any) => { state = typeof __next === 'function' ? __next(state) : __next; };
let isRestarting = $state(false);
const setIsRestarting = (__next: any) => { isRestarting = typeof __next === 'function' ? __next(isRestarting) : __next; };
let policy = $state<NetworkPolicy>('locked');
const setPolicy = (__next: any) => { policy = typeof __next === 'function' ? __next(policy) : __next; };
let policyOpen = $state(false);
const setPolicyOpen = (__next: any) => { policyOpen = typeof __next === 'function' ? __next(policyOpen) : __next; };
let cpuPct = $state(31);
const setCpuPct = (__next: any) => { cpuPct = typeof __next === 'function' ? __next(cpuPct) : __next; };
let ramMb = $state(218);
const setRamMb = (__next: any) => { ramMb = typeof __next === 'function' ? __next(ramMb) : __next; };
let uptimeSec = $state(142);
const setUptimeSec = (__next: any) => { uptimeSec = typeof __next === 'function' ? __next(uptimeSec) : __next; };
let logs = $state<LogLine[]>(INITIAL_LOGS);
const setLogs = (__next: any) => { logs = typeof __next === 'function' ? __next(logs) : __next; };
const stdoutText = $derived.by(() => ((logs.map((l) => `${l.ts} [${l.tag}] ${l.text}`).join('\n'))));
$effect(() => { uptimeRef.current = uptimeSec; });
const appendLog = (tag: LogLine['tag'], text: string) => {
    const id = nextLogId.current++;
    const ts = formatLogTs(uptimeRef.current, (id * 29) % 97);
    setLogs((prev) => [...prev.slice(-14), { id, ts, tag, text }]);
  };
const handleStopOrStart = () => {
    if (isRestarting) return;
    if (state === 'running') {
      setState('stopped');
      setCpuPct(0);
      setRamMb(0);
      appendLog('sys', 'SIGTERM delivered · container halted cleanly (exit 0)');
    } else {
      setState('running');
      setCpuPct(26);
      setRamMb(192);
      setUptimeSec(0);
      appendLog('sys', 'sandbox resumed from warm snapshot sbx-9f4a2');
    }
  };
const handleRestart = () => {
    if (isRestarting) return;
    setIsRestarting(true);
    setCpuPct(8);
    setRamMb(64);
    appendLog('sys', 'recycling isolated microVM namespace…');

    restartTimerRef.current = window.setTimeout(() => {
      setState('running');
      setIsRestarting(false);
      setUptimeSec(0);
      setCpuPct(29);
      setRamMb(204);
      setLogs([
        {
          id: nextLogId.current++,
          ts: '00:00.08',
          tag: 'sys',
          text: 'microVM snapshot sbx-9f4a2 booted cleanly (overlayfs)',
        },
        {
          id: nextLogId.current++,
          ts: '00:00.24',
          tag: 'net',
          text:
            policy === 'locked'
              ? 'egress locked · all outbound sockets dropped'
              : `egress allowlisted · ${ALLOWLIST_HOSTS.join(', ')}`,
        },
      ]);
      restartTimerRef.current = null;
    }, 650);
  };
const selectPolicy = (next: NetworkPolicy) => {
    if (next === policy) {
      setPolicyOpen(false);
      return;
    }
    setPolicy(next);
    setPolicyOpen(false);
    appendLog(
      'net',
      next === 'locked'
        ? 'network policy switched → egress locked (0 hosts)'
        : `network policy switched → allowlisted (${ALLOWLIST_HOSTS.join(', ')})`
    );
  };
const ramPct = $derived(Math.round((ramMb / RAM_LIMIT_MB) * 100));
$effect(() => { void ([logs]); return (() => {
    const el = logViewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  })(); });
$effect(() => { void ([]); return (() => {
    return () => {
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }
    };
  })(); });
$effect(() => { void ([state, isRestarting]); return (() => {
    if (state !== 'running' || isRestarting) return;
    const id = window.setInterval(() => {
      setUptimeSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  })(); });
$effect(() => { void ([state, isRestarting]); return (() => {
    if (state !== 'running' || isRestarting) return;
    const id = window.setInterval(() => {
      const idx = poolIndex.current % STREAM_POOL.length;
      poolIndex.current += 1;
      const sample = STREAM_POOL[idx];

      setCpuPct((prev) => {
        const target = sample.tag === 'run' ? 44 : sample.tag === 'ok' ? 24 : 19;
        const delta = ((idx * 7) % 11) - 5;
        return Math.max(12, Math.min(78, Math.round((prev + target) / 2 + delta)));
      });

      setRamMb((prev) => {
        const delta = sample.tag === 'run' ? 14 : -9;
        return Math.max(168, Math.min(342, prev + delta));
      });

      appendLog(sample.tag, sample.text);
    }, 2200);

    return () => window.clearInterval(id);
  })(); });
</script>

{#snippet __lucideIcon(name: string, p: any)}
  <svg viewBox="0 0 24 24" width={p?.size ?? 16} height={p?.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={p?.cls ?? p?.class ?? ''} style={p?.style} aria-hidden="true">
    {#each (__LUCIDE_ICONS[name] || []) as [tag, attrs]}
      <svelte:element this={tag} {...attrs} />
    {/each}
  </svg>
{/snippet}
{#snippet __dynamicIcon(iconRef: any, p: any)}
  {#if typeof iconRef === 'string'}{@render __lucideIcon(iconRef, p)}{:else if typeof iconRef === 'function'}{/if}
{/snippet}
{#snippet __prim_Button(p: any)}<button type="button" disabled={p?.disabled} aria-label={p?.['aria-label']} title={p?.title} onclick={p?.onClick} onpointerdown={p?.onPointerDown} class={__btnCls(p)}>{p?.children ?? ''}</button>{/snippet}
{#snippet __prim_AnimatedCount(p: any)}<span class={cn('font-mono-num', p?.cls)}>{p?.prefix ?? ''}{typeof p?.value === 'number' ? p.value.toLocaleString('en-US') : (p?.value ?? '')}{p?.suffix ?? ''}</span>{/snippet}
{#snippet __prim_AnimatedCost(p: any)}<span class={cn('font-mono-num', p?.cls)}>${Number(p?.value ?? 0).toFixed(p?.decimals ?? 2)}</span>{/snippet}
{#snippet __prim_BlurSwapLabel(p: any)}<span class={cn('inline-block transition-opacity duration-150', p?.cls)}>{p?.text ?? ''}</span>{/snippet}
{#snippet __prim_FoldPanel(p: any)}<div class={cn('ag-fold-grid', p?.cls)} data-open={p?.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p?.innerClassName)}>{p?.children ?? ''}</div></div>{/snippet}
{#snippet __prim_CopyMorphButton(p: any)}<button type="button" onclick={(e) => { e.stopPropagation(); __copyText(p?.text ?? '', p?.onCopied); }} class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p?.cls)}>{__copiedKey === p?.text ? (p?.copiedLabel ?? 'Copied') : (p?.label ?? 'Copy')}</button>{/snippet}
{#snippet __prim_SpringSwitch(p: any)}<button type="button" role="switch" aria-checked={p?.checked} aria-label={p?.['aria-label']} onclick={() => p?.onCheckedChange?.(!p?.checked)} class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p?.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p?.cls)}><span class="block h-4 w-4 rounded-full bg-white shadow"></span></button>{/snippet}
{#snippet __prim_RaySpinner(p: any)}<svg width={p?.size ?? 14} height={p?.size ?? 14} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p?.cls)}>{#each [0,1,2,3,4,5,6,7] as i}<line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />{/each}</svg>{/snippet}
{#snippet __prim_SpinnerRing(p: any)}{@render __prim_RaySpinner(p)}{/snippet}
{#snippet __prim_AnimatedCheck(p: any)}<svg viewBox="0 0 14 14" fill="none" class={p?.cls ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>{/snippet}
{#snippet __prim_DrawCheckCircle(p: any)}<span style={`width:${p?.size ?? 16}px;height:${p?.size ?? 16}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p?.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p?.cls)}>{p?.checked !== false ? '✓' : ''}</span>{/snippet}
{#snippet __prim_ShimmerText(p: any)}<span class={cn(p?.active !== false && 'animate-pulse', p?.cls)}>{p?.text ?? p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Kbd(p: any)}<kbd class={cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', p?.cls)}>{p?.children ?? ''}</kbd>{/snippet}
{#snippet __prim_Tooltip(p: any)}<span title={typeof p?.content === 'string' ? p.content : undefined}>{p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Popover(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverTrigger(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverContent(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_FixedSkeleton(p: any)}<div style={p?.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p?.cls)}></div>{/snippet}
{#snippet __prim_ToolBadgeCluster(p: any)}<span class={cn('inline-flex items-center gap-1', p?.cls)}>{#each (p?.tools || []) as t}<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>{/each}</span>{/snippet}
{#snippet __prim_AgentStatusPill(p: any)}<span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p?.cls)}>{p?.label ?? p?.status ?? ''}</span>{/snippet}
{#snippet __prim_StatusPill(p: any)}{@const __m = __statusPillMeta(p?.status)}{#if p?.interactive}<button type="button" onclick={p?.onClick} class={cn(__m.cls, 'cursor-pointer', p?.cls)}>{__m.label}</button>{:else}<span class={cn(__m.cls, p?.cls)}>{__m.label}</span>{/if}{/snippet}
{#snippet __prim_ToolChip(p: any)}<span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p?.cls)}>{p?.label ?? p?.tool ?? ''}</span>{/snippet}

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Box", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Sandbox
            </span>{@render __prim_StatusPill({ "status": state === 'running' ? 'running' : 'stopped' })}</div><div class="flex items-center gap-1.5"><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": handleRestart, "disabled": isRestarting })}>{#if isRestarting}{@render __prim_RaySpinner({ "size": 12, "cls": "text-[var(--fg-muted)]" })}{:else}{@render __lucideIcon("RotateCw", { "cls": "h-3 w-3" })}{/if}{isRestarting ? 'Restarting' : 'Restart'}</button><button type="button" disabled={({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting }).disabled} aria-label={({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting })["aria-label"]} title={({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting }).title} onclick={({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting }).onClick} onpointerdown={({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting }).onPointerDown} class={__btnCls({ "size": "xs", "variant": state === 'running' ? 'danger' : 'sky', "onClick": handleStopOrStart, "disabled": isRestarting })}>{#if state === 'running'}{@render __lucideIcon("Square", { "cls": "h-2.5 w-2.5 fill-current" })}Stop
                {:else}{@render __lucideIcon("Play", { "cls": "h-3 w-3" })}Start
                {/if}</button></div></div><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--surface-subtle)] px-3 py-2 shadow-[var(--shadow-hairline)]"><div class="flex items-center gap-2 text-[11px] text-[var(--fg-muted)]"><span class="font-mono-code text-[var(--fg)]">sbx-9f4a2</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-code text-[var(--fg-subtle)]">node:22-alpine</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[var(--fg-subtle)]">{state === 'running' ? `up ${formatDuration(uptimeSec)}` : 'halted'}</span></div><div onclick={({ "open": policyOpen, "onOpenChange": setPolicyOpen }).onClick} class={({ "open": policyOpen, "onOpenChange": setPolicyOpen }).cls ?? "inline-block"}><div onclick={({ "asChild": true }).onClick} class={({ "asChild": true }).cls ?? "inline-block"}><button type="button" class={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  policy === 'locked'
                    ? 'bg-emerald-500/[0.09] text-emerald-700 hover:bg-emerald-500/[0.14] dark:bg-emerald-400/12 dark:text-emerald-400'
                    : 'bg-amber-500/[0.12] text-amber-700 hover:bg-amber-500/[0.18] dark:bg-amber-400/15 dark:text-amber-300'
                )}>{#if policy === 'locked'}{@render __lucideIcon("Lock", { "cls": "h-2.5 w-2.5" })}{:else}{@render __lucideIcon("Globe", { "cls": "h-2.5 w-2.5" })}{/if}{policy === 'locked' ? 'Egress locked' : 'Allowlisted'}</button></div><div onclick={({ "align": "end" }).onClick} class={({ "align": "end" }).cls ?? "inline-block"}><div class="mb-2 text-[11px] font-medium text-[var(--fg)]">Sandbox Network Policy
              </div><div class="flex flex-col gap-1.5"><button type="button" onclick={() => selectPolicy('locked')} class={cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy === 'locked'
                      ? 'bg-emerald-500/[0.09] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )}><span class="flex items-center gap-1.5 text-[11.5px] font-medium">{@render __lucideIcon("Lock", { "cls": "h-3 w-3 text-emerald-600 dark:text-emerald-400" })}Egress locked
                  </span><span class="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">Air-gapped container · zero external sockets
                  </span></button><button type="button" onclick={() => selectPolicy('allowlisted')} class={cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy === 'allowlisted'
                      ? 'bg-amber-500/[0.1] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )}><span class="flex items-center gap-1.5 text-[11.5px] font-medium">{@render __lucideIcon("Globe", { "cls": "h-3 w-3 text-amber-600 dark:text-amber-400" })}Allowlisted
                  </span><span class="font-mono-code mt-0.5 text-[10px] text-[var(--fg-subtle)]">{ALLOWLIST_HOSTS.join(', ')}</span></button></div></div></div></div><div class="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"><div class="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between text-[11.5px]"><span class="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]">{@render __lucideIcon("Cpu", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}CPU
              </span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": cpuPct, "suffix": "%" })}</span></div><div class="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                  'h-full rounded-full transition-colors duration-200',
                  state === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : cpuPct > 65
                      ? 'bg-amber-500/80'
                      : 'bg-sky-500/75 dark:bg-sky-400/80'
                )} style={__agStyle(null, { width: `${cpuPct}%` })}></div></div><div class="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]"><span>2 vCPU quota</span><span class="font-mono-num">{state === 'running' ? 'throttled 0%' : 'idle'}</span></div></div><div class="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between text-[11.5px]"><span class="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]">{@render __lucideIcon("HardDrive", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}Memory
              </span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": ramMb, "suffix": " MB" })}</span></div><div class="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                  'h-full rounded-full transition-colors duration-200',
                  state === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : 'bg-zinc-700/75 dark:bg-zinc-300/80'
                )} style={__agStyle(null, { width: `${ramPct}%` })}></div></div><div class="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]"><span>{RAM_LIMIT_MB}MB cap</span><span class="font-mono-num">{ramPct}% allocated</span></div></div></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5"><span class="flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]">{@render __lucideIcon("Terminal", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}stdout
            </span><div class="flex items-center gap-2"><span class="font-mono-num text-[10px]">{#if state === 'running' && !isRestarting}<span class={cn(({ "active": true }).active !== false && "animate-pulse", ({ "active": true }).cls)}>streaming</span>{:else}<span class="text-[var(--fg-subtle)]">{isRestarting ? 'restarting' : 'paused'}</span>{/if}</span>{@render __prim_CopyMorphButton({ "text": stdoutText, "label": "Copy", "copiedLabel": "Copied", "size": "xs" })}</div></div><div bind:this={logViewportRef.current} class="font-mono-code max-h-[156px] overflow-y-auto px-3 py-2.5 text-[11px] leading-[1.6]">{#each (logs || []) as line}<div class="flex items-baseline gap-2.5" style={__agStyle(null, {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.16, ease: EASE_OUT_FAST },
                  })}><span class="font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]">{line.ts}</span><span class={cn(
                      'shrink-0 text-[10px] font-medium',
                      line.tag === 'ok'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : line.tag === 'run'
                          ? 'text-sky-600 dark:text-sky-400'
                          : line.tag === 'net'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[var(--fg-subtle)]'
                    )}>[{line.tag}]
                  </span><span class="min-w-0 break-words text-[var(--fg-muted)]">{line.text}</span></div>{/each}</div></div></div>

<style>

:host, .ag-root {
  --canvas: #f8f9fb;
  --stage: #f3f4f7;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: rgba(15, 23, 42, 0.028);
  --surface-muted: rgba(15, 23, 42, 0.052);
  --surface-hover: rgba(15, 23, 42, 0.044);
  --chart-tile: rgba(15, 23, 42, 0.04);
  --fg: rgba(15, 23, 42, 0.89);
  --fg-strong: #0c1220;
  --fg-muted: rgba(15, 23, 42, 0.62);
  --fg-subtle: rgba(15, 23, 42, 0.49);
  --hairline: rgba(15, 23, 42, 0.076);
  --hairline-strong: rgba(15, 23, 42, 0.14);
  --accent-sky: #0190fe;
  --accent-emerald: #1e9e68;
  --accent-amber: #d97706;
  --accent-rose: #e5484d;
  --accent-violet: #6b5bc6;
  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }
.surface-frame {
  background: var(--surface);
  border-radius: 14px;
  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);
}
.surface-inset {
  background: var(--surface-subtle);
  border-radius: 8px;
  box-shadow: inset 0 0 0 0.5px var(--hairline);
}
.font-mono-num {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1;
}
.font-mono-code {
  font-family: ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.ag-fold-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;
}
.ag-fold-grid[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ag-fold-inner { overflow: hidden; min-height: 0; }
@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }
.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }


</style>
