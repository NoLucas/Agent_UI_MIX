import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Rocket,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Server,
  Globe,
  Cpu,
  Check,
} from 'lucide-react';
import { cn, EASE_OUT_FAST, perceptualSpring } from '../../foundations/lib/utils';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  AnimatedCost,
  AnimatedCount,
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  SpringSwitch,
} from '../../foundations/components/ui/primitives';

interface StepMeta {
  index: number;
  id: string;
  label: string;
  phaseTitle: string;
}

const STEPS: StepMeta[] = [
  { index: 0, id: 'target', label: 'Target', phaseTitle: 'Configure runtime target' },
  { index: 1, id: 'guardrails', label: 'Guardrails', phaseTitle: 'Set execution guardrails' },
  { index: 2, id: 'review', label: 'Review', phaseTitle: 'Verify release manifest' },
  { index: 3, id: 'live', label: 'Live', phaseTitle: 'Deployment healthy' },
];

type EnvOption = 'Staging' | 'Canary 10%' | 'Production';
type RegionOption = 'us-east-1' | 'eu-west-1' | 'ap-northeast-1';
type ModelOption = 'Claude Sonnet 4.5' | 'GPT-4.1' | 'o3-mini';

interface DeployConfig {
  env: EnvOption;
  region: RegionOption;
  model: ModelOption;
  requireApproval: boolean;
  sandboxNetwork: boolean;
  autoRollback: boolean;
  spendCap: number;
}

const INITIAL_CONFIG: DeployConfig = {
  env: 'Canary 10%',
  region: 'us-east-1',
  model: 'Claude Sonnet 4.5',
  requireApproval: true,
  sandboxNetwork: true,
  autoRollback: true,
  spendCap: 15,
};

const STEP_SPRING = perceptualSpring(0.46, 0);

const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: STEP_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -22 : 22,
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_OUT_FAST },
  }),
};

export const SegmentedFlowStepper: React.FC<{ className?: string }> = ({ className }) => {
  const uid = useId().replace(/:/g, '');
  const wrapRef = useRef<HTMLDivElement>(null);
  const { active, yieldToUser } = useAutoPlayState(wrapRef);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [config, setConfig] = useState<DeployConfig>(INITIAL_CONFIG);

  useEffect(() => {
    if (!active) return;

    const delay = step === STEPS.length - 1 ? 3600 : 2600;
    const timer = window.setTimeout(() => {
      if (step === STEPS.length - 1) {
        setDirection(-1);
        setStep(0);
      } else {
        setDirection(1);
        setStep((s) => s + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [active, step]);

  const goTo = (nextStep: number) => {
    if (nextStep === step || nextStep < 0 || nextStep >= STEPS.length) return;
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const handleReset = () => {
    setDirection(-1);
    setStep(0);
    setConfig(INITIAL_CONFIG);
  };

  const enabledGuardrails = [
    config.requireApproval && 'Human approval',
    config.sandboxNetwork && 'Network sandbox',
    config.autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[];

  const activeStep = STEPS[step];

  return (
    <LayoutGroup id={`segmented-flow-stepper-${uid}`}>
      <div
        ref={wrapRef}
        data-self-autoplay="true"
        onPointerDown={yieldToUser}
        className={cn('surface-frame flex flex-col p-5', className)}
      >
        {/* Header with BlurSwapLabel phase readout */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Rocket className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Deploy Flow
            </span>
            <span className="text-[var(--fg-subtle)]">·</span>
            <BlurSwapLabel
              text={activeStep.phaseTitle}
              className="text-[11.5px] text-[var(--fg-muted)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[11px] text-[var(--fg-subtle)]">
              Step {step + 1} / {STEPS.length}
            </span>
            {step > 0 && (
              <Button size="xs" variant="ghost" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Segmented Step Indicator Pills with DrawCheckCircle */}
        <div className="mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]">
          {STEPS.map((s) => {
            const isActive = step === s.index;
            const isCompleted = step > s.index;
            const isReachable = s.index <= step || (step === 2 && s.index === 3);

            return (
              <button
                key={s.id}
                type="button"
                disabled={!isReachable && s.index > step + 1}
                onClick={() => {
                  if (s.index <= step) goTo(s.index);
                }}
                className={cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  s.index <= step ? 'cursor-pointer' : 'cursor-default',
                  isActive
                    ? 'text-[var(--fg)]'
                    : isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="stepper-active-pill"
                    transition={STEP_SPRING}
                    className="absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"
                  />
                )}
                {isCompleted ? (
                  <DrawCheckCircle checked size={15} />
                ) : (
                  <span
                    className={cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )}
                  >
                    {s.index + 1}
                  </span>
                )}
                <span className="hidden truncate sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>

        {/* Directional Animated Stage (flat surface-inset) */}
        <div className="relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            {step === 0 && (
              <motion.div
                key="step-target"
                custom={direction}
                variants={SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-3.5"
              >
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">
                    <Server className="h-3 w-3 text-[var(--fg-subtle)]" />
                    Deployment Environment
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Staging', 'Canary 10%', 'Production'] as EnvOption[]).map((env) => (
                      <button
                        key={env}
                        type="button"
                        onClick={() => setConfig((c) => ({ ...c, env }))}
                        className={cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config.env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )}
                      >
                        {env}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">
                      <Globe className="h-3 w-3 text-[var(--fg-subtle)]" />
                      Region
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[]).map(
                        (region) => (
                          <button
                            key={region}
                            type="button"
                            onClick={() => setConfig((c) => ({ ...c, region }))}
                            className={cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config.region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}
                          >
                            {region}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">
                      <Cpu className="h-3 w-3 text-[var(--fg-subtle)]" />
                      Agent Model
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[]).map(
                        (model) => (
                          <button
                            key={model}
                            type="button"
                            onClick={() => setConfig((c) => ({ ...c, model }))}
                            className={cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config.model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}
                          >
                            {model}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step-guardrails"
                custom={direction}
                variants={SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                className="divide-y divide-[var(--hairline)]"
              >
                <div className="flex items-center justify-between gap-3 pb-2.5">
                  <div>
                    <p className="text-[12px] font-medium text-[var(--fg)]">
                      Require human approval for writes
                    </p>
                    <p className="text-[11px] text-[var(--fg-subtle)]">
                      Pause before PR merges or schema changes
                    </p>
                  </div>
                  <SpringSwitch
                    checked={config.requireApproval}
                    onCheckedChange={(v) => setConfig((c) => ({ ...c, requireApproval: v }))}
                    aria-label="Require human approval for writes"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-[12px] font-medium text-[var(--fg)]">
                      Sandbox outbound egress
                    </p>
                    <p className="text-[11px] text-[var(--fg-subtle)]">
                      Allowlisted API hosts &amp; read-only replicas
                    </p>
                  </div>
                  <SpringSwitch
                    checked={config.sandboxNetwork}
                    onCheckedChange={(v) => setConfig((c) => ({ ...c, sandboxNetwork: v }))}
                    aria-label="Sandbox outbound egress"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <p className="text-[12px] font-medium text-[var(--fg)]">
                      Auto-rollback on error spike
                    </p>
                    <p className="text-[11px] text-[var(--fg-subtle)]">
                      Revert deployment if failure rate exceeds 1%
                    </p>
                  </div>
                  <SpringSwitch
                    checked={config.autoRollback}
                    onCheckedChange={(v) => setConfig((c) => ({ ...c, autoRollback: v }))}
                    aria-label="Auto-rollback on error spike"
                  />
                </div>

                <div className="flex items-center justify-between pt-2.5">
                  <div className="flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]">
                    <span>Hourly spend cap</span>
                    <AnimatedCost
                      value={config.spendCap}
                      className="font-medium text-[var(--fg)]"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    {[5, 15, 50].map((cap) => (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => setConfig((c) => ({ ...c, spendCap: cap }))}
                        className={cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )}
                      >
                        ${cap}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-review"
                custom={direction}
                variants={SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                  <span className="text-[12px] font-medium text-[var(--fg)]">
                    Deployment Manifest
                  </span>
                  <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">
                    rev · 4a9c2e
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]">
                  <div>
                    <dt className="text-[var(--fg-subtle)]">Environment</dt>
                    <dd className="mt-0.5 font-medium text-[var(--fg)]">{config.env}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--fg-subtle)]">Region</dt>
                    <dd className="font-mono-code mt-0.5 font-medium text-[var(--fg)]">
                      {config.region}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--fg-subtle)]">Model</dt>
                    <dd className="mt-0.5 font-medium text-[var(--fg)]">{config.model}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--fg-subtle)]">Budget Cap</dt>
                    <dd className="mt-0.5 font-medium text-[var(--fg)]">
                      <AnimatedCost value={config.spendCap} /> / hr
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  {enabledGuardrails.length > 0 ? (
                    enabledGuardrails.map((g) => (
                      <span
                        key={g}
                        className="rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"
                      >
                        {g}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-amber-600 dark:text-amber-400">
                      No guardrails enabled
                    </span>
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step-live"
                custom={direction}
                variants={SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex min-h-[180px] flex-col items-center justify-center text-center"
              >
                <DrawCheckCircle checked size={30} />

                <h4 className="mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">
                  Agent live in {config.env}
                </h4>
                <p className="mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]">
                  Serving <span className="text-[var(--fg-muted)]">{config.model}</span> in{' '}
                  <span className="font-mono-code text-[var(--fg-muted)]">{config.region}</span>{' '}
                  with {enabledGuardrails.length} active guardrails.
                </p>

                <div className="mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]">
                  <div className="text-left">
                    <span className="block text-[10.5px] text-[var(--fg-subtle)]">Workers</span>
                    <AnimatedCount value={4} className="font-medium text-[var(--fg)]" />
                  </div>
                  <span className="h-5 w-px bg-[var(--hairline)]" />
                  <div className="text-left">
                    <span className="block text-[10.5px] text-[var(--fg-subtle)]">Latency</span>
                    <AnimatedCount value={38} suffix="ms" className="font-medium text-[var(--fg)]" />
                  </div>
                  <span className="h-5 w-px bg-[var(--hairline)]" />
                  <div className="text-left">
                    <span className="block text-[10.5px] text-[var(--fg-subtle)]">Spend Cap</span>
                    <AnimatedCost value={config.spendCap} className="font-medium text-[var(--fg)]" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="mt-3.5 flex items-center justify-between">
          {step < 3 ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                disabled={step === 0}
                onClick={() => goTo(step - 1)}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>

              <Button
                size="sm"
                variant="primary"
                onClick={() => goTo(step + 1)}
              >
                {step === 2 ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Deploy Agent
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <span className="font-mono-code text-[11px] text-[var(--fg-subtle)]">
                dep_9f4a2c · healthy
              </span>
              <Button size="sm" variant="secondary" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
                New Deployment
              </Button>
            </>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
};
