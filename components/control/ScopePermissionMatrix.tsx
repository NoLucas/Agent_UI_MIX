import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { RotateCcw, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import { AnimatedCount, Button, DrawCheckCircle } from '../../foundations/components/ui/primitives';

type ResourceId = 'repo' | 'database' | 'stripe' | 'slack';
type CapabilityId = 'read' | 'write' | 'execute';

interface ResourceDef {
  id: ResourceId;
  label: string;
  scopeHint: string;
  multiplier: number;
}

const RESOURCES: ResourceDef[] = [
  { id: 'repo', label: 'Repo', scopeHint: 'acme/billing', multiplier: 1.0 },
  { id: 'database', label: 'Database', scopeHint: 'postgres-prod', multiplier: 1.6 },
  { id: 'stripe', label: 'Stripe', scopeHint: 'live_acct', multiplier: 1.8 },
  { id: 'slack', label: 'Slack', scopeHint: '#eng-ops', multiplier: 0.7 },
];

const CAPABILITIES: { id: CapabilityId; label: string; weight: number }[] = [
  { id: 'read', label: 'Read', weight: 1 },
  { id: 'write', label: 'Write', weight: 3 },
  { id: 'execute', label: 'Execute', weight: 4.5 },
];

type MatrixState = Record<ResourceId, Record<CapabilityId, boolean>>;

const DEFAULT_MATRIX: MatrixState = {
  repo: { read: true, write: true, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: true, write: false, execute: false },
  slack: { read: true, write: true, execute: false },
};

const PRESET_MINIMAL: MatrixState = {
  repo: { read: true, write: false, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: false, write: false, execute: false },
  slack: { read: true, write: false, execute: false },
};

type RiskLevel = 'low' | 'elevated' | 'high';

export const ScopePermissionMatrix: React.FC<{ className?: string }> = ({ className }) => {
  const [matrix, setMatrix] = useState<MatrixState>(DEFAULT_MATRIX);

  const toggleCell = (resource: ResourceId, capability: CapabilityId) => {
    setMatrix((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [capability]: !prev[resource][capability],
      },
    }));
  };

  const { grantedCount, riskScore, riskLevel, highImpactCount } = useMemo(() => {
    let count = 0;
    let score = 0;
    let highImpact = 0;

    for (const res of RESOURCES) {
      for (const cap of CAPABILITIES) {
        if (matrix[res.id][cap.id]) {
          count += 1;
          const cellRisk = cap.weight * res.multiplier;
          score += cellRisk;
          if (cellRisk >= 4.8) highImpact += 1;
        }
      }
    }

    let level: RiskLevel = 'low';
    if (score >= 17 || highImpact >= 2 || (matrix.stripe.execute && matrix.stripe.write)) {
      level = 'high';
    } else if (score >= 9 || highImpact >= 1) {
      level = 'elevated';
    }

    return {
      grantedCount: count,
      riskScore: Math.round(score),
      riskLevel: level,
      highImpactCount: highImpact,
    };
  }, [matrix]);

  const isDefault = useMemo(
    () =>
      RESOURCES.every((r) =>
        CAPABILITIES.every((c) => matrix[r.id][c.id] === DEFAULT_MATRIX[r.id][c.id])
      ),
    [matrix]
  );

  const riskMeta =
    riskLevel === 'high'
      ? {
          label: 'High risk',
          cls: 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
          barCls: 'bg-rose-500/85',
          Icon: ShieldAlert,
          summary: `${highImpactCount > 0 ? `${highImpactCount} sensitive mutation scope${highImpactCount > 1 ? 's' : ''} granted` : 'Broad production write/execute access'} · Human approval required`,
        }
      : riskLevel === 'elevated'
        ? {
            label: 'Elevated',
            cls: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
            barCls: 'bg-amber-500/85',
            Icon: Shield,
            summary: 'Scoped write permissions active · Audit logging enabled',
          }
        : {
            label: 'Low risk',
            cls: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
            barCls: 'bg-emerald-500/85',
            Icon: ShieldCheck,
            summary: 'Read-first posture · Safe for autonomous runs',
          };

  const RiskIcon = riskMeta.Icon;
  const maxRiskScore = 44;
  const riskBarPct = Math.min(100, Math.round((riskScore / maxRiskScore) * 100));

  return (
    <LayoutGroup id="scope-permission-matrix">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <RiskIcon
              className={cn(
                'h-3.5 w-3.5 transition-colors duration-150',
                riskLevel === 'high'
                  ? 'text-rose-500'
                  : riskLevel === 'elevated'
                    ? 'text-amber-500'
                    : 'text-emerald-500'
              )}
            />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Scope Permissions
            </span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={riskLevel}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -2, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
                className={cn(
                  'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  riskMeta.cls
                )}
              >
                {riskMeta.label}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-1">
            <Button size="xs" variant="ghost" onClick={() => setMatrix(PRESET_MINIMAL)}>
              Read-only
            </Button>
            {!isDefault && (
              <Button size="xs" variant="ghost" onClick={() => setMatrix(DEFAULT_MATRIX)}>
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Hairline-Bounded Resource × Capability Table (zero nested cards, zero icon boxes) */}
        <div className="border-y border-[var(--hairline)]">
          <div className="grid grid-cols-[1.45fr_repeat(3,1fr)] items-center border-b border-[var(--hairline)] py-2">
            <span className="text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">
              Resource
            </span>
            {CAPABILITIES.map((cap) => (
              <span
                key={cap.id}
                className="text-center text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase"
              >
                {cap.label}
              </span>
            ))}
          </div>

          <div className="divide-y divide-[var(--hairline)]">
            {RESOURCES.map((res) => (
              <div
                key={res.id}
                className="grid grid-cols-[1.45fr_repeat(3,1fr)] items-center py-2.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]"
              >
                <div className="min-w-0 pr-2">
                  <div className="truncate text-[12px] font-medium text-[var(--fg)]">
                    {res.label}
                  </div>
                  <div className="font-mono-code truncate text-[10.5px] text-[var(--fg-subtle)]">
                    {res.scopeHint}
                  </div>
                </div>

                {CAPABILITIES.map((cap) => {
                  const granted = matrix[res.id][cap.id];
                  const isSensitive = cap.weight * res.multiplier >= 4.8;
                  const circleTint = granted
                    ? isSensitive
                      ? 'bg-rose-500 dark:bg-rose-500'
                      : cap.id === 'write'
                        ? 'bg-amber-500 dark:bg-amber-500'
                        : 'bg-[var(--chart-blue)]'
                    : undefined;

                  return (
                    <div key={cap.id} className="flex justify-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={granted}
                        aria-label={`${res.label} ${cap.label}`}
                        onClick={() => toggleCell(res.id, cap.id)}
                        className={cn(
                          'flex h-7 w-11 cursor-pointer items-center justify-center rounded-[7px] transition-[background-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.95]',
                          granted
                            ? isSensitive
                              ? 'bg-rose-500/[0.08] hover:bg-rose-500/[0.13]'
                              : cap.id === 'write'
                                ? 'bg-amber-500/[0.08] hover:bg-amber-500/[0.13]'
                                : 'bg-sky-500/[0.08] hover:bg-sky-500/[0.13]'
                            : 'hover:bg-[var(--surface-hover)]'
                        )}
                      >
                        <DrawCheckCircle checked={granted} size={16} className={circleTint} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Quiet Gray Summary + Risk Meter */}
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="text-[var(--fg-muted)]">{riskMeta.summary}</span>
            <span className="font-mono-num shrink-0 pl-2 font-medium text-[var(--fg)]">
              <AnimatedCount value={grantedCount} suffix="/12" />
            </span>
          </div>

          <div className="h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <motion.div
              animate={{ width: `${Math.max(4, riskBarPct)}%` }}
              transition={{ duration: 0.28, ease: EASE_OUT_FAST }}
              className={cn('h-full rounded-full transition-colors duration-200', riskMeta.barCls)}
            />
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
