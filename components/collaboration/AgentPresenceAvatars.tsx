import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Cpu,
  Eye,
  FileCode2,
  Navigation,
  Users,
  X,
} from 'lucide-react';
import type { ToolKind } from '../../foundations/types/agent';
import { useAutoPlayState } from '../../foundations/lib/useViewportAutoPlay';
import {
  cn,
  EASE_OUT_FAST,
  SPRING_CRISP,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { AnimatedCheck, ToolBadgeCluster } from '../../foundations/components/ToolIcons';

interface PresenceMember {
  id: string;
  name: string;
  initials: string;
  kind: 'human' | 'agent';
  role: string;
  model?: string;
  status: 'active' | 'running' | 'idle';
  file: string;
  line: number;
  task: string;
  tools?: ToolKind[];
  avatarBg: string;
  avatarFg: string;
  dotBg: string;
}

const INITIAL_MEMBERS: PresenceMember[] = [
  {
    id: 'maya',
    name: 'Maya Lin',
    initials: 'ML',
    kind: 'human',
    role: 'Staff Engineer',
    status: 'active',
    file: 'src/checkout/pricing.ts',
    line: 114,
    task: 'Reviewing coupon proration edge case on annual upgrades.',
    avatarBg: 'bg-zinc-900 dark:bg-zinc-100',
    avatarFg: 'text-white dark:text-zinc-950',
    dotBg: 'bg-emerald-500',
  },
  {
    id: 'codex',
    name: 'Codex',
    initials: 'CX',
    kind: 'agent',
    role: 'Code Agent',
    model: 'Claude 3.7 Sonnet',
    status: 'running',
    file: 'src/checkout/pricing.ts',
    line: 142,
    task: 'Patching VAT rounding variance across multi-seat tiers.',
    tools: ['code', 'github'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-800 dark:text-zinc-100',
    dotBg: 'bg-sky-500',
  },
  {
    id: 'devon',
    name: 'Devon Park',
    initials: 'DP',
    kind: 'human',
    role: 'Design Lead',
    status: 'active',
    file: 'src/components/TierCard.tsx',
    line: 48,
    task: 'Tuning hairline surface contrast and compact mobile spacing.',
    avatarBg: 'bg-zinc-200/90 dark:bg-zinc-700',
    avatarFg: 'text-zinc-800 dark:text-zinc-100',
    dotBg: 'bg-emerald-500',
  },
  {
    id: 'sentinel',
    name: 'Sentinel QA',
    initials: 'QA',
    kind: 'agent',
    role: 'Verification Agent',
    model: 'o3-mini',
    status: 'running',
    file: 'tests/checkout.spec.ts',
    line: 89,
    task: 'Executing 14 currency conversion specs in headless runner.',
    tools: ['terminal', 'browser'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-700 dark:text-zinc-200',
    dotBg: 'bg-sky-500',
  },
  {
    id: 'scribe',
    name: 'Docs Scribe',
    initials: 'DS',
    kind: 'agent',
    role: 'Docs Agent',
    model: 'GPT-4o mini',
    status: 'idle',
    file: 'docs/billing-api.md',
    line: 23,
    task: 'Standing by to sync webhook payload examples after merge.',
    tools: ['doc'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-500 dark:text-zinc-400',
    dotBg: 'bg-zinc-400',
  },
];

export const AgentPresenceAvatars: React.FC<{ className?: string }> = ({ className }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { active: viewportActive } = useAutoPlayState(rootRef);
  const [members, setMembers] = useState<PresenceMember[]>(INITIAL_MEMBERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [followingId, setFollowingId] = useState<string | null>('codex');

  useEffect(() => {
    if (!viewportActive) return;
    const interval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setMembers((prev) =>
        prev.map((m) => {
          if (m.status === 'idle') return m;
          const delta = m.kind === 'agent' ? 3 : 1;
          const nextLine = m.line + delta > 210 ? 32 : m.line + delta;
          return { ...m, line: nextLine };
        })
      );
    }, 3400);
    return () => window.clearInterval(interval);
  }, [viewportActive]);

  const followingMember = members.find((m) => m.id === followingId) ?? null;
  const humanCount = members.filter((m) => m.kind === 'human').length;
  const agentCount = members.filter((m) => m.kind === 'agent').length;

  const toggleFollow = (id: string) => {
    setFollowingId((prev) => (prev === id ? null : id));
  };

  return (
    <LayoutGroup id="agent-presence-avatars">
      <div ref={rootRef} className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Live Presence
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={members.length} />
              <span>
                online · {humanCount}H / {agentCount}A
              </span>
            </span>
          </div>

          <AnimatePresence initial={false} mode="wait">
            {followingMember ? (
              <motion.div
                key={`following-${followingMember.id}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1, transition: TRANSITION_ENTER }}
                exit={{ opacity: 0, scale: 0.96, transition: TRANSITION_EXIT }}
                className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/[0.08] py-0.5 pr-1 pl-2 text-[11px] font-medium text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.24)] dark:bg-sky-400/12 dark:text-sky-300 dark:shadow-[inset_0_0_0_0.5px_rgba(56,189,248,0.26)]"
              >
                <Eye className="h-3 w-3" />
                <span>Following {followingMember.name}</span>
                <button
                  type="button"
                  onClick={() => setFollowingId(null)}
                  aria-label="Stop following cursor"
                  className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-sky-700/75 transition-colors hover:bg-sky-500/15 hover:text-sky-900 dark:text-sky-300/75 dark:hover:text-sky-100"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </motion.div>
            ) : (
              <motion.span
                key="not-following"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: TRANSITION_ENTER }}
                exit={{ opacity: 0, transition: TRANSITION_EXIT }}
                className="text-[11px] text-[var(--fg-subtle)]"
              >
                Click any avatar to inspect
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Unified Workspace & Follow Surface (flat inset, hairline separated) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          {/* Top Bar: Repo + Overlapping Avatar Stack */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]">
                <span className="font-mono-code truncate text-[11.5px] font-medium text-[var(--fg)]">
                  checkout-v2
                </span>
                <span>/</span>
                <span className="font-mono-code truncate text-[11px] text-[var(--fg-muted)]">
                  {followingMember ? followingMember.file : 'main'}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--fg-subtle)]">
                {followingMember
                  ? `Synced viewport · L${followingMember.line}`
                  : 'Workspace idle · Select a collaborator to follow'}
              </div>
            </div>

            <div className="flex items-center -space-x-2" role="group" aria-label="Active collaborators">
              {members.map((member) => {
                const isFollowing = followingId === member.id;
                const isOpen = openId === member.id;
                const isAgent = member.kind === 'agent';

                return (
                  <Popover
                    key={member.id}
                    open={isOpen}
                    onOpenChange={(next) => setOpenId(next ? member.id : null)}
                  >
                    <PopoverTrigger asChild>
                      <button
                        type="button"
                        aria-label={`${member.name} (${member.role})`}
                        className={cn(
                          'relative inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[11px] font-semibold tracking-[-0.02em] outline-none select-none',
                          'transition-[transform,box-shadow] duration-150 ease-out hover:z-20 hover:-translate-y-0.5 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
                          isAgent ? 'rounded-[9px]' : 'rounded-full',
                          member.avatarBg,
                          member.avatarFg,
                          isOpen || isFollowing
                            ? 'z-10 ring-2 ring-sky-500/50 shadow-[0_0_0_2px_var(--surface)]'
                            : 'shadow-[0_0_0_2px_var(--surface),var(--shadow-hairline)]'
                        )}
                      >
                        {isAgent ? (
                          <span className="flex flex-col items-center leading-none">
                            <Cpu className="mb-[1px] h-2.5 w-2.5 opacity-75" />
                            <span className="text-[8.5px] font-semibold">{member.initials}</span>
                          </span>
                        ) : (
                          <span>{member.initials}</span>
                        )}

                        <span
                          className={cn(
                            'absolute -right-[1px] -bottom-[1px] h-2.5 w-2.5 rounded-full ring-[1.5px] ring-[var(--surface)]',
                            member.dotBg
                          )}
                        />
                      </button>
                    </PopoverTrigger>

                    <PopoverContent align="end" sideOffset={8}>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center text-[11px] font-semibold shadow-[var(--shadow-hairline)]',
                              isAgent ? 'rounded-[9px]' : 'rounded-full',
                              member.avatarBg,
                              member.avatarFg
                            )}
                          >
                            {isAgent ? <Cpu className="h-3.5 w-3.5" /> : member.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[12.5px] font-medium text-[var(--fg)]">
                                {member.name}
                              </span>
                              <span className="rounded-full bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[9.5px] font-medium text-[var(--fg-muted)]">
                                {isAgent ? 'Agent' : 'Human'}
                              </span>
                            </div>
                            <div className="text-[11px] text-[var(--fg-subtle)]">
                              {member.model ? `${member.role} · ${member.model}` : member.role}
                            </div>
                          </div>
                        </div>

                        <span className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] text-[var(--fg-subtle)]">
                          {member.status === 'running' ? (
                            <>
                              <RaySpinner size={11} className="text-sky-500" />
                              <ShimmerText>Editing</ShimmerText>
                            </>
                          ) : (
                            <>
                              <span className={cn('h-1.5 w-1.5 rounded-full', member.dotBg)} />
                              <span>{member.status === 'active' ? 'Active' : 'Idle'}</span>
                            </>
                          )}
                        </span>
                      </div>

                      {/* Active File & Line */}
                      <div className="surface-inset mt-3 px-2.5 py-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <FileCode2 className="h-3 w-3 shrink-0 text-[var(--fg-subtle)]" />
                            <span className="font-mono-code truncate text-[11px] font-medium text-[var(--fg)]">
                              {member.file}
                            </span>
                          </div>
                          <span className="font-mono-num shrink-0 rounded-[4px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">
                            L{member.line}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11.5px] leading-[1.45] text-[var(--fg-muted)]">
                          {member.task}
                        </p>
                      </div>

                      {/* Footer: Tools + Follow Cursor Toggle Pill */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {member.tools ? (
                            <ToolBadgeCluster tools={member.tools} size="xs" withTooltips={false} />
                          ) : (
                            <span className="text-[10.5px] text-[var(--fg-subtle)]">Cursor live</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFollow(member.id)}
                          aria-pressed={isFollowing}
                          className={cn(
                            'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98]',
                            isFollowing
                              ? 'bg-sky-500/[0.12] text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/18 dark:text-sky-300 dark:shadow-[inset_0_0_0_0.5px_rgba(56,189,248,0.32)]'
                              : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
                          )}
                        >
                          {isFollowing ? (
                            <>
                              <AnimatedCheck className="h-2.5 w-2.5" />
                              <span>Following cursor</span>
                            </>
                          ) : (
                            <>
                              <Navigation className="h-2.5 w-2.5" />
                              <span>Follow cursor</span>
                            </>
                          )}
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>
                );
              })}
            </div>
          </div>

          {/* Hairline-Separated Live Follow Preview Strip (no nested card shadow) */}
          <div className="surface-hairline-row px-3.5 py-2.5">
            <AnimatePresence mode="wait" initial={false}>
              {followingMember ? (
                <motion.div
                  key={`preview-${followingMember.id}`}
                  layout="position"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.18, ease: EASE_OUT_FAST },
                  }}
                  exit={{ opacity: 0, y: -3, transition: TRANSITION_EXIT }}
                  className="flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {followingMember.status === 'running' ? (
                        <RaySpinner size={11} className="text-sky-500" />
                      ) : (
                        <span className={cn('h-1.5 w-1.5 rounded-full', followingMember.dotBg)} />
                      )}
                      <span className="text-[11.5px] font-medium text-[var(--fg)]">
                        {followingMember.name}
                      </span>
                      <span className="font-mono-code text-[10.5px] text-[var(--fg-subtle)]">
                        {followingMember.file}:
                        <span className="font-mono-num text-[var(--fg-muted)]">
                          {followingMember.line}
                        </span>
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11.5px] text-[var(--fg-muted)]">
                      {followingMember.task}
                    </p>
                  </div>

                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => setOpenId(followingMember.id)}
                    className="shrink-0"
                  >
                    Inspect
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="preview-idle"
                  layout="position"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0, transition: SPRING_CRISP }}
                  exit={{ opacity: 0, y: -3, transition: TRANSITION_EXIT }}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]"
                >
                  <span>Not following anyone. Pick an avatar above to sync viewport.</span>
                  <Button size="xs" variant="secondary" onClick={() => setFollowingId('codex')}>
                    <Navigation className="h-2.5 w-2.5" />
                    Follow Codex
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
