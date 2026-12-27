import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Box,
  Cpu,
  Globe,
  HardDrive,
  Lock,
  Play,
  RotateCw,
  Square,
  Terminal,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_ZERO_BOUNCE } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import { StatusPill, formatDuration } from '../../foundations/components/ToolIcons';
import {
  AnimatedCount,
  Button,
  CopyMorphButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';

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

export const AgentSandbox: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [state, setState] = useState<SandboxState>('running');
  const [isRestarting, setIsRestarting] = useState(false);
  const [policy, setPolicy] = useState<NetworkPolicy>('locked');
  const [policyOpen, setPolicyOpen] = useState(false);
  const [cpuPct, setCpuPct] = useState(31);
  const [ramMb, setRamMb] = useState(218);
  const [uptimeSec, setUptimeSec] = useState(142);
  const [logs, setLogs] = useState<LogLine[]>(INITIAL_LOGS);

  const nextLogId = useRef(INITIAL_LOGS.length + 1);
  const poolIndex = useRef(0);
  const uptimeRef = useRef(uptimeSec);
  const logViewportRef = useRef<HTMLDivElement | null>(null);
  const restartTimerRef = useRef<number | null>(null);

  uptimeRef.current = uptimeSec;

  const appendLog = (tag: LogLine['tag'], text: string) => {
    const id = nextLogId.current++;
    const ts = formatLogTs(uptimeRef.current, (id * 29) % 97);
    setLogs((prev) => [...prev.slice(-14), { id, ts, tag, text }]);
  };

  useEffect(() => {
    const el = logViewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    return () => {
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }
    };
  }, []);

  // Uptime ticker
  useEffect(() => {
    if (state !== 'running' || isRestarting || !viewportActive) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setUptimeSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [state, isRestarting, viewportActive]);

  // Calm telemetry + live stdout stream
  useEffect(() => {
    if (state !== 'running' || isRestarting || !viewportActive) return;
    const id = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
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
  }, [state, isRestarting, viewportActive]);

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

  const stdoutText = useMemo(
    () => logs.map((l) => `${l.ts} [${l.tag}] ${l.text}`).join('\n'),
    [logs]
  );

  const ramPct = Math.round((ramMb / RAM_LIMIT_MB) * 100);

  return (
    <LayoutGroup id="agent-sandbox">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Box className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Sandbox
            </span>
            <StatusPill status={state === 'running' ? 'running' : 'stopped'} />
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              size="xs"
              variant="secondary"
              onClick={handleRestart}
              disabled={isRestarting}
            >
              {isRestarting ? (
                <RaySpinner size={12} className="text-[var(--fg-muted)]" />
              ) : (
                <RotateCw className="h-3 w-3" />
              )}
              {isRestarting ? 'Restarting' : 'Restart'}
            </Button>

            <Button
              size="xs"
              variant={state === 'running' ? 'danger' : 'sky'}
              onClick={handleStopOrStart}
              disabled={isRestarting}
            >
              {state === 'running' ? (
                <>
                  <Square className="h-2.5 w-2.5 fill-current" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" />
                  Start
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Container Info & Interactive Network Policy Pill */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--surface-subtle)] px-3 py-2 shadow-[var(--shadow-hairline)]">
          <div className="flex items-center gap-2 text-[11px] text-[var(--fg-muted)]">
            <span className="font-mono-code text-[var(--fg)]">sbx-9f4a2</span>
            <span className="text-[var(--fg-subtle)]">·</span>
            <span className="font-mono-code text-[var(--fg-subtle)]">node:22-alpine</span>
            <span className="text-[var(--fg-subtle)]">·</span>
            <span className="font-mono-num text-[var(--fg-subtle)]">
              {state === 'running' ? `up ${formatDuration(uptimeSec)}` : 'halted'}
            </span>
          </div>

          <Popover open={policyOpen} onOpenChange={setPolicyOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  policy === 'locked'
                    ? 'bg-emerald-500/[0.09] text-emerald-700 hover:bg-emerald-500/[0.14] dark:bg-emerald-400/12 dark:text-emerald-400'
                    : 'bg-amber-500/[0.12] text-amber-700 hover:bg-amber-500/[0.18] dark:bg-amber-400/15 dark:text-amber-300'
                )}
              >
                {policy === 'locked' ? (
                  <Lock className="h-2.5 w-2.5" />
                ) : (
                  <Globe className="h-2.5 w-2.5" />
                )}
                {policy === 'locked' ? 'Egress locked' : 'Allowlisted'}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end">
              <div className="mb-2 text-[11px] font-medium text-[var(--fg)]">
                Sandbox Network Policy
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => selectPolicy('locked')}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy === 'locked'
                      ? 'bg-emerald-500/[0.09] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] font-medium">
                    <Lock className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                    Egress locked
                  </span>
                  <span className="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">
                    Air-gapped container · zero external sockets
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => selectPolicy('allowlisted')}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy === 'allowlisted'
                      ? 'bg-amber-500/[0.1] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11.5px] font-medium">
                    <Globe className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                    Allowlisted
                  </span>
                  <span className="font-mono-code mt-0.5 text-[10px] text-[var(--fg-subtle)]">
                    {ALLOWLIST_HOSTS.join(', ')}
                  </span>
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Quiet Horizontal Resource Meters (flat surface-inset) */}
        <div className="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* CPU Meter */}
          <div className="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]">
                <Cpu className="h-3 w-3 text-[var(--fg-subtle)]" />
                CPU
              </span>
              <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                <AnimatedCount value={cpuPct} suffix="%" />
              </span>
            </div>
            <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <motion.div
                animate={{ width: `${cpuPct}%` }}
                transition={SPRING_ZERO_BOUNCE}
                className={cn(
                  'h-full rounded-full transition-colors duration-200',
                  state === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : cpuPct > 65
                      ? 'bg-amber-500/80'
                      : 'bg-sky-500/75 dark:bg-sky-400/80'
                )}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]">
              <span>2 vCPU quota</span>
              <span className="font-mono-num">
                {state === 'running' ? 'throttled 0%' : 'idle'}
              </span>
            </div>
          </div>

          {/* RAM Meter */}
          <div className="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]">
                <HardDrive className="h-3 w-3 text-[var(--fg-subtle)]" />
                Memory
              </span>
              <span className="font-mono-num text-[12px] font-medium text-[var(--fg)]">
                <AnimatedCount value={ramMb} suffix=" MB" />
              </span>
            </div>
            <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <motion.div
                animate={{ width: `${ramPct}%` }}
                transition={SPRING_ZERO_BOUNCE}
                className={cn(
                  'h-full rounded-full transition-colors duration-200',
                  state === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : 'bg-zinc-700/75 dark:bg-zinc-300/80'
                )}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]">
              <span>{RAM_LIMIT_MB} MB cap</span>
              <span className="font-mono-num">{ramPct}% allocated</span>
            </div>
          </div>
        </div>

        {/* Live Streaming Stdout Console with CopyMorphButton */}
        <div className="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5">
            <span className="flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]">
              <Terminal className="h-3 w-3 text-[var(--fg-subtle)]" />
              stdout
            </span>

            <div className="flex items-center gap-2">
              <span className="font-mono-num text-[10px]">
                {state === 'running' && !isRestarting ? (
                  <ShimmerText active>streaming</ShimmerText>
                ) : (
                  <span className="text-[var(--fg-subtle)]">
                    {isRestarting ? 'restarting' : 'paused'}
                  </span>
                )}
              </span>
              <CopyMorphButton
                text={stdoutText}
                label="Copy"
                copiedLabel="Copied"
                size="xs"
              />
            </div>
          </div>

          <div
            ref={logViewportRef}
            className="font-mono-code max-h-[156px] overflow-y-auto px-3 py-2.5 text-[11px] leading-[1.6]"
          >
            <AnimatePresence initial={false}>
              {logs.map((line) => (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.16, ease: EASE_OUT_FAST },
                  }}
                  className="flex items-baseline gap-2.5"
                >
                  <span className="font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]">
                    {line.ts}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 text-[10px] font-medium',
                      line.tag === 'ok'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : line.tag === 'run'
                          ? 'text-sky-600 dark:text-sky-400'
                          : line.tag === 'net'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[var(--fg-subtle)]'
                    )}
                  >
                    [{line.tag}]
                  </span>
                  <span className="min-w-0 break-words text-[var(--fg-muted)]">{line.text}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
