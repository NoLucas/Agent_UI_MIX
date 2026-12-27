import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Check,
  CornerDownLeft,
  GitBranch,
  GitPullRequest,
  MessageSquare,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  cn,
  EASE_OUT_FAST,
  TRANSITION_ENTER,
  TRANSITION_EXIT,
} from '../../foundations/lib/utils';
import {
  Button,
  CopyMorphButton,
  DrawCheckCircle,
  FoldPanel,
  Kbd,
  RaySpinner,
  ShimmerText,
} from '../../foundations/components/ui/primitives';
import { ToolBadgeCluster } from '../../foundations/components/ToolIcons';

interface ThreadComment {
  id: string;
  author: string;
  role: 'human' | 'agent';
  body: string;
  timestamp: string;
  commitRef?: string;
}

const INITIAL_COMMENTS: ThreadComment[] = [
  {
    id: 'c-1',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Switched fixed retry sleep to capped exponential backoff (12s max) while preserving upstream Retry-After headers.',
    timestamp: '2m ago',
    commitRef: 'a4c91e',
  },
  {
    id: 'c-2',
    author: 'You',
    role: 'human',
    body: 'Should we add full jitter so concurrent workers do not synchronize after an upstream blip?',
    timestamp: '1m ago',
  },
  {
    id: 'c-3',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Good call — uniform jitter in [0, delay] removes retry spikes. Ready to patch if you want a 15% floor.',
    timestamp: '42s ago',
  },
];

const QUICK_REPLIES = [
  'Add a 15% jitter floor and push',
  'Cap max delay at 8s instead',
  'Looks solid, keep as-is',
];

function buildAgentReply(input: string): { body: string; commitRef?: string; patchedLine?: string } {
  const lower = input.toLowerCase();
  if (lower.includes('floor') || lower.includes('jitter') || lower.includes('15%')) {
    return {
      body: 'Applied 15% floor to full jitter (0.15 * cap + random * 0.85 * cap) and re-ran retry unit specs — all 18 passing.',
      commitRef: 'd8f20b',
      patchedLine: '  const delay = Math.round(cap * (0.15 + Math.random() * 0.85));',
    };
  }
  if (lower.includes('8s') || lower.includes('cap') || lower.includes('max')) {
    return {
      body: 'Lowered maxJitterMs ceiling from 12_000ms to 8_000ms and updated the timeout assertion in retry.test.ts.',
      commitRef: 'e17b4a',
      patchedLine: '  const cap = Math.min(baseMs * 2 ** attempt, 8_000);',
    };
  }
  if (lower.includes('lgtm') || lower.includes('ship') || lower.includes('solid') || lower.includes('good')) {
    return {
      body: 'Marked ready for merge — CI checks are green and no other call sites reference linearBackoff.',
    };
  }
  return {
    body: 'Noted — updated src/net/retry.ts accordingly and verified zero regressions across the retry test suite.',
    commitRef: 'f30a9c',
  };
}

export const CommentThreadInline: React.FC<{ className?: string }> = ({ className }) => {
  const [comments, setComments] = useState<ThreadComment[]>(INITIAL_COMMENTS);
  const [draft, setDraft] = useState('');
  const [agentThinking, setAgentThinking] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [highlightedLine, setHighlightedLine] = useState(
    '  const delay = Math.min(baseMs * 2 ** attempt, maxJitterMs);'
  );
  const replyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const submitReply = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || agentThinking) return;

    const userComment: ThreadComment = {
      id: `u-${Date.now()}`,
      author: 'You',
      role: 'human',
      body: trimmed,
      timestamp: 'Just now',
    };

    setComments((prev) => [...prev, userComment]);
    setDraft('');
    setAgentThinking(true);

    replyTimerRef.current = window.setTimeout(() => {
      const reply = buildAgentReply(trimmed);
      if (reply.patchedLine) {
        setHighlightedLine(reply.patchedLine);
      }
      setComments((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          author: 'Refactor Agent',
          role: 'agent',
          body: reply.body,
          timestamp: 'Just now',
          commitRef: reply.commitRef,
        },
      ]);
      setAgentThinking(false);
      replyTimerRef.current = null;
    }, 740);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReply(draft);
  };

  return (
    <LayoutGroup id="comment-thread-inline">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" />
            <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              PR #418 · Retry backoff
            </span>
            <span className="font-mono-code hidden rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] text-[var(--fg-muted)] sm:inline-block">
              src/net/retry.ts:66
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {resolved ? (
              <Button size="xs" variant="secondary" onClick={() => setResolved(false)}>
                <RotateCcw className="h-3 w-3" />
                Reopen
              </Button>
            ) : (
              <Button size="xs" variant="secondary" onClick={() => setResolved(true)}>
                <Check className="h-3 w-3" />
                Resolve thread
              </Button>
            )}
          </div>
        </div>

        {/* Compact PR Artifact Diff Anchor (flat inset) */}
        <div className="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]">
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5 text-[10.5px] text-[var(--fg-subtle)]">
            <span className="font-mono-code text-[var(--fg-muted)]">src/net/retry.ts</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono-num">L64–67</span>
              <CopyMorphButton text={highlightedLine.trim()} size="xs" />
            </div>
          </div>
          <div className="font-mono-code overflow-x-auto py-1.5 text-[11px] leading-[1.55]">
            <div className="flex gap-3 px-3 text-[var(--fg-subtle)]">
              <span className="font-mono-num w-4 shrink-0 text-right opacity-55">65</span>
              <span className="whitespace-pre">  const baseMs = opts.baseDelayMs ?? 250;</span>
            </div>
            <div className="flex gap-3 bg-emerald-500/[0.08] px-3 text-emerald-900 dark:bg-emerald-400/10 dark:text-emerald-200">
              <span className="font-mono-num w-4 shrink-0 text-right text-emerald-600 dark:text-emerald-400">
                +
              </span>
              <span className="whitespace-pre">{highlightedLine}</span>
            </div>
            <div className="flex gap-3 px-3 text-[var(--fg-subtle)]">
              <span className="font-mono-num w-4 shrink-0 text-right opacity-55">67</span>
              <span className="whitespace-pre">  await sleep(retryAfterMs ?? delay);</span>
            </div>
          </div>
        </div>

        {/* Shadow-Safe Fold: Resolved Summary */}
        <FoldPanel open={resolved}>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-emerald-500/[0.06] px-3 py-2.5 shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.24)] dark:bg-emerald-400/[0.07]">
            <div className="flex items-center gap-2 text-[12px]">
              <DrawCheckCircle
                checked={resolved}
                size={16}
                className="data-[checked=true]:bg-emerald-500"
              />
              <span className="font-medium text-emerald-900 dark:text-emerald-200">
                Thread resolved
              </span>
              <span className="text-[11px] text-[var(--fg-subtle)]">
                · {comments.length} comments collapsed
              </span>
            </div>

            <Button size="xs" variant="ghost" onClick={() => setResolved(false)}>
              <RotateCcw className="h-3 w-3" />
              Reopen
            </Button>
          </div>
        </FoldPanel>

        {/* Shadow-Safe Fold: Open Thread & Composer */}
        <FoldPanel open={!resolved}>
          <div className="mt-3.5">
            {/* Threaded Comments */}
            <div className="space-y-3 border-l border-[var(--hairline-strong)] pl-3.5">
              <AnimatePresence initial={false}>
                {comments.map((comment) => {
                  const isAgent = comment.role === 'agent';
                  return (
                    <motion.div
                      key={comment.id}
                      layout="position"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      }}
                      className="group"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                        {isAgent ? (
                          <ToolBadgeCluster tools={['code']} size="xs" withTooltips={false} />
                        ) : (
                          <span className="inline-flex h-[15px] w-[15px] items-center justify-center rounded-full bg-zinc-900 text-[8.5px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">
                            Y
                          </span>
                        )}
                        <span className="font-medium text-[var(--fg)]">{comment.author}</span>
                        {comment.commitRef && (
                          <span className="font-mono-code inline-flex items-center gap-0.5 rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[10px] text-[var(--fg-muted)]">
                            <GitBranch className="h-2.5 w-2.5" />
                            {comment.commitRef}
                          </span>
                        )}
                        <span className="text-[10.5px] text-[var(--fg-subtle)]">
                          · {comment.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-[1.5] text-[var(--fg-muted)]">
                        {comment.body}
                      </p>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {agentThinking && (
                  <motion.div
                    key="agent-drafting"
                    layout="position"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0, transition: TRANSITION_ENTER }}
                    exit={{ opacity: 0, transition: TRANSITION_EXIT }}
                    className="flex items-center gap-2 text-[11.5px]"
                  >
                    <RaySpinner size={12} className="text-sky-500" />
                    <ShimmerText>Refactor Agent is updating the patch…</ShimmerText>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Suggestions */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {QUICK_REPLIES.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={agentThinking}
                  onClick={() => submitReply(prompt)}
                  className="cursor-pointer rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-[10.5px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-45"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Inline Reply Composer */}
            <form onSubmit={handleSubmit} className="mt-2.5 flex items-center gap-1.5">
              <div className="relative flex flex-1 items-center">
                <MessageSquare className="pointer-events-none absolute left-2.5 h-3 w-3 text-[var(--fg-subtle)]" />
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={agentThinking}
                  placeholder="Reply to Refactor Agent…"
                  aria-label="Reply to review thread"
                  className="h-8 w-full rounded-[8px] bg-[var(--surface-subtle)] pr-9 pl-7 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none disabled:opacity-60"
                />
                <span className="pointer-events-none absolute right-2 hidden sm:inline-flex">
                  <Kbd>
                    <CornerDownLeft className="h-2.5 w-2.5" />
                  </Kbd>
                </span>
              </div>
              <Button
                type="submit"
                size="md"
                variant="primary"
                disabled={agentThinking || draft.trim().length === 0}
              >
                <Send className="h-3 w-3" />
                Reply
              </Button>
            </form>
          </div>
        </FoldPanel>
      </div>
    </LayoutGroup>
  );
};
