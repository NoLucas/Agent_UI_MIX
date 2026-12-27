import React, { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRight, FileText, Layers, RotateCcw } from 'lucide-react';
import { cn, EASE_OUT_FAST, SPRING_CRISP } from '../../foundations/lib/utils';
import {
  BlurSwapLabel,
  Button,
  DrawCheckCircle,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { StatusPill, ToolBadgeCluster } from '../../foundations/components/ToolIcons';
import type { AgentNodeStatus, ToolKind } from '../../foundations/types/agent';

interface PipelineArtifact {
  name: string;
  meta: string;
}

interface PipelineStageDef {
  id: string;
  label: string;
  agent: string;
  model: string;
  duration: string;
  summary: string;
  tools: ToolKind[];
  artifacts: PipelineArtifact[];
}

const PIPELINE_STAGES: PipelineStageDef[] = [
  {
    id: 'spec',
    label: 'Spec',
    agent: 'Architect Agent',
    model: 'Opus 5.5',
    duration: '14s',
    summary: 'Locked RFC acceptance criteria, API schema contracts, and rollback triggers.',
    tools: ['doc', 'sparkle'],
    artifacts: [
      { name: 'rfc-048-checkout.md', meta: '4.2 KB' },
      { name: 'openapi.schema.json', meta: 'v3.1' },
    ],
  },
  {
    id: 'build',
    label: 'Build',
    agent: 'Builder Agent',
    model: 'GPT-6 Sui',
    duration: '42s',
    summary: 'Compiled TypeScript bundle, pruned dead imports, and generated sourcemaps.',
    tools: ['code', 'terminal'],
    artifacts: [
      { name: 'dist/checkout.mjs', meta: '138 KB' },
      { name: 'build-manifest.json', meta: 'sha256:9f2a' },
    ],
  },
  {
    id: 'test',
    label: 'Test',
    agent: 'Verifier Agent',
    model: 'Sonnet 5.5',
    duration: '28s',
    summary: 'Passed 94 unit & contract assertions with zero flaky retries across 3 shards.',
    tools: ['terminal', 'shield'],
    artifacts: [
      { name: 'junit-94-pass.xml', meta: '100%' },
      { name: 'coverage-lcov.info', meta: '92.4%' },
    ],
  },
  {
    id: 'stage',
    label: 'Stage',
    agent: 'Canary Agent',
    model: 'Gemini 3.8 Pro',
    duration: '19s',
    summary: 'Deployed 5% eu-west-1 canary; p99 latency held at 84ms with 0.00% error delta.',
    tools: ['chart', 'database'],
    artifacts: [
      { name: 'canary-eu-west.json', meta: 'p99 84ms' },
      { name: 'slo-check.pass', meta: '0 err' },
    ],
  },
  {
    id: 'prod',
    label: 'Prod',
    agent: 'Release Guard',
    model: 'Opus 5.5',
    duration: '11s',
    summary: 'Promoted signed release to 100% traffic and published immutable provenance tag.',
    tools: ['github', 'shield'],
    artifacts: [
      { name: 'release-v2.18.4.sig', meta: 'cosign' },
      { name: 'rollout-audit.log', meta: '100% live' },
    ],
  },
];

export const AgentPipelineStage: React.FC<{ className?: string }> = ({ className }) => {
  const [activeIdx, setActiveIdx] = useState(1);
  const [completedAll, setCompletedAll] = useState(false);

  const advanceStage = () => {
    if (completedAll) return;
    if (activeIdx < PIPELINE_STAGES.length - 1) {
      setActiveIdx((i) => i + 1);
    } else {
      setCompletedAll(true);
    }
  };

  const replay = () => {
    setCompletedAll(false);
    setActiveIdx(0);
  };

  const selectStage = (idx: number) => {
    setCompletedAll(false);
    setActiveIdx(idx);
  };

  const current = PIPELINE_STAGES[activeIdx];
  const progressRatio = completedAll ? 1 : activeIdx / Math.max(1, PIPELINE_STAGES.length - 1);
  const currentStatus: AgentNodeStatus = completedAll ? 'done' : 'running';

  return (
    <LayoutGroup id="agent-pipeline-stage">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Agent Pipeline
            </span>
            <span className="text-[11.5px] text-[var(--fg-subtle)]">
              ·{' '}
              <BlurSwapLabel
                text={
                  completedAll
                    ? '5/5 deployed'
                    : `Stage ${activeIdx + 1}/${PIPELINE_STAGES.length} · ${current.label}`
                }
                shimmer={!completedAll}
                className="text-[11.5px]"
              />
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {!completedAll && (
              <Button size="xs" variant="sky" onClick={advanceStage}>
                {activeIdx === PIPELINE_STAGES.length - 1 ? 'Promote Prod' : 'Advance stage'}
                <ArrowRight className="h-3 w-3" />
              </Button>
            )}
            <Button size="xs" variant="ghost" onClick={replay}>
              <RotateCcw className="h-3 w-3" />
              Replay
            </Button>
          </div>
        </div>

        {/* 5-Stage Horizontal Track */}
        <div className="relative">
          <div className="pointer-events-none absolute top-[18px] right-7 left-7 hidden h-[1.5px] rounded-full bg-[var(--surface-muted)] sm:block">
            <motion.div
              initial={false}
              animate={{ scaleX: progressRatio }}
              transition={{ duration: 0.34, ease: EASE_OUT_FAST }}
              className={cn(
                'h-full origin-left rounded-full transition-colors duration-200',
                completedAll ? 'bg-emerald-500/80' : 'bg-sky-500/80'
              )}
            />
          </div>

          <div className="relative grid grid-cols-5 gap-1">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isDone = completedAll || idx < activeIdx;
              const isActive = !completedAll && idx === activeIdx;

              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => selectStage(idx)}
                  className={cn(
                    'relative flex cursor-pointer flex-col items-center rounded-[8px] px-1.5 py-2 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isActive
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pipeline-active-pill"
                      transition={SPRING_CRISP}
                      className="pointer-events-none absolute inset-0 rounded-[8px] bg-[var(--surface-subtle)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.28)]"
                    />
                  )}

                  <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface)] ring-2 ring-[var(--surface)]">
                    {isDone ? (
                      <DrawCheckCircle
                        checked
                        size={18}
                        className="bg-emerald-500 dark:bg-emerald-500"
                      />
                    ) : isActive ? (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-sky-500/12 text-sky-600 dark:text-sky-400">
                        <RaySpinner size={12} />
                      </span>
                    ) : (
                      <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--surface-muted)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400/70 dark:bg-zinc-600" />
                      </span>
                    )}
                  </span>

                  <span
                    className={cn(
                      'relative z-10 mt-1.5 text-[11.5px] font-medium',
                      isActive || isDone ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                    )}
                  >
                    {isActive ? <ShimmerText active>{stage.label}</ShimmerText> : stage.label}
                  </span>

                  <span className="font-mono-num relative z-10 text-[10px] text-[var(--fg-subtle)]">
                    {stage.duration}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flat Surface-Inset Stage Output Panel (zero nested cards) */}
        <div className="surface-inset mt-3.5 overflow-hidden p-3.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${current.id}-${completedAll ? 'done' : 'active'}`}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }}
              exit={{ opacity: 0, x: -6, transition: { duration: 0.13, ease: EASE_OUT_FAST } }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--fg)]">
                    {current.label} · {current.agent}
                  </span>
                  <span className="text-[11px] text-[var(--fg-subtle)]">{current.model}</span>
                  <ToolBadgeCluster tools={current.tools} size="xs" />
                </div>

                <StatusPill status={currentStatus} />
              </div>

              <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">
                {current.summary}
              </p>

              {/* Flat Artifact Tags */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5">
                {current.artifacts.map((artifact) => (
                  <span
                    key={artifact.name}
                    className="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px]"
                  >
                    <FileText className="h-2.5 w-2.5 text-[var(--fg-subtle)]" />
                    <span className="font-mono-code text-[var(--fg)]">{artifact.name}</span>
                    <span className="font-mono-num text-[10px] text-[var(--fg-subtle)]">
                      {artifact.meta}
                    </span>
                  </span>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
};
