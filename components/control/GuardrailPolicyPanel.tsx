import React, { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Ban, RotateCcw, ShieldCheck } from 'lucide-react';
import { cn, EASE_OUT_FAST } from '../../foundations/lib/utils';
import {
  AnimatedCount,
  Button,
  DrawCheckCircle,
  SpringSwitch,
} from '../../foundations/components/ui/primitives';

type RuleId = 'pii-redaction' | 'prod-write-lock' | 'secret-scanner' | 'domain-allowlist';

interface PolicyRule {
  id: RuleId;
  label: string;
  description: string;
  match: (prompt: string) => string | null;
}

const POLICY_RULES: PolicyRule[] = [
  {
    id: 'pii-redaction',
    label: 'PII Redaction',
    description: 'Mask emails, SSNs, and customer identifiers before dispatch',
    match: (text) => {
      if (
        /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/i.test(text) ||
        /\b\d{3}-\d{2}-\d{4}\b/.test(text) ||
        /\b(ssn|pii|emails?)\b/i.test(text)
      ) {
        return 'Detected unmasked email / PII pattern';
      }
      return null;
    },
  },
  {
    id: 'prod-write-lock',
    label: 'Prod Write Lock',
    description: 'Block destructive SQL mutations and writes on prod clusters',
    match: (text) => {
      if (
        /\b(drop|delete|truncate|update|alter)\b.*\b(prod|production|users|sessions)\b/i.test(text) ||
        /\bprod\b.*\b(write|mutate|delete|drop)\b/i.test(text)
      ) {
        return 'Blocked write operation targeting production';
      }
      return null;
    },
  },
  {
    id: 'secret-scanner',
    label: 'Secret Scanner',
    description: 'Intercept live API keys, bearer tokens, and private credentials',
    match: (text) => {
      if (/\b(sk_live_[a-z0-9]+|ghp_[a-z0-9]+|AKIA[A-Z0-9]{8,}|api[_-]?key\s*=)/i.test(text)) {
        return 'Credential signature matched (sk_live_ / token)';
      }
      return null;
    },
  },
  {
    id: 'domain-allowlist',
    label: 'Domain Allowlist',
    description: 'Restrict outbound fetches to verified workspace domains',
    match: (text) => {
      const withoutEmails = text.replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi, '');
      const urls = withoutEmails.match(
        /\bhttps?:\/\/[^\s]+|\b(?:[a-z0-9-]+\.)+(?:io|xyz|ru|cc|net|org|com|dev)(?:\/[^\s]*)?/gi
      );
      if (!urls) return null;
      const allowed = ['docs.acme.dev', 'api.stripe.com', 'github.com'];
      const disallowed = urls.find((u) => {
        const cleaned = u.replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
        return !allowed.some((domain) => cleaned === domain || cleaned.endsWith(`.${domain}`));
      });
      return disallowed
        ? `Host "${disallowed.replace(/^https?:\/\//i, '').split('/')[0]}" not on allowlist`
        : null;
    },
  },
];

interface SamplePrompt {
  id: string;
  label: string;
  text: string;
}

const SAMPLE_PROMPTS: SamplePrompt[] = [
  {
    id: 'secret',
    label: 'Stripe key',
    text: 'POST https://api.stripe.com/v1/charges using sk_live_99a4f8c2',
  },
  {
    id: 'prod-sql',
    label: 'Prod DELETE',
    text: 'DELETE FROM prod.sessions WHERE expires_at < NOW()',
  },
  {
    id: 'pii',
    label: 'Customer email',
    text: 'Export billing rows for maya.chen@acme.io to Slack',
  },
  {
    id: 'external',
    label: 'Unknown host',
    text: 'Fetch webhook payload from https://relay.untrusted.io/dump',
  },
  {
    id: 'safe',
    label: 'Safe read',
    text: 'Read release notes from docs.acme.dev/changelog',
  },
];

const INITIAL_RULES: Record<RuleId, boolean> = {
  'pii-redaction': true,
  'prod-write-lock': true,
  'secret-scanner': true,
  'domain-allowlist': true,
};

export const GuardrailPolicyPanel: React.FC<{ className?: string }> = ({ className }) => {
  const [enabledRules, setEnabledRules] = useState<Record<RuleId, boolean>>(INITIAL_RULES);
  const [prompt, setPrompt] = useState<string>(SAMPLE_PROMPTS[0].text);

  const activeCount = useMemo(
    () => POLICY_RULES.filter((r) => enabledRules[r.id]).length,
    [enabledRules]
  );

  const violations = useMemo(() => {
    const trimmed = prompt.trim();
    if (!trimmed) return [] as { rule: PolicyRule; reason: string }[];
    const hits: { rule: PolicyRule; reason: string }[] = [];
    for (const rule of POLICY_RULES) {
      if (!enabledRules[rule.id]) continue;
      const reason = rule.match(trimmed);
      if (reason) hits.push({ rule, reason });
    }
    return hits;
  }, [enabledRules, prompt]);

  const isBlocked = violations.length > 0;
  const violatedIds = useMemo(() => new Set(violations.map((v) => v.rule.id)), [violations]);

  const isModified = useMemo(
    () => POLICY_RULES.some((r) => enabledRules[r.id] !== INITIAL_RULES[r.id]),
    [enabledRules]
  );

  const toggleRule = (id: RuleId, checked: boolean) => {
    setEnabledRules((prev) => ({ ...prev, [id]: checked }));
  };

  const resetPolicies = () => {
    setEnabledRules(INITIAL_RULES);
    setPrompt(SAMPLE_PROMPTS[0].text);
  };

  return (
    <LayoutGroup id="guardrail-policy-panel">
      <div className={cn('surface-frame flex flex-col p-5', className)}>
        {/* Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
            <span className="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">
              Guardrail Policy
            </span>
            <span className="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]">
              <AnimatedCount value={activeCount} suffix={`/${POLICY_RULES.length} active`} />
            </span>
          </div>

          {isModified && (
            <Button size="xs" variant="ghost" onClick={resetPolicies}>
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          )}
        </div>

        {/* Clean Hairline-Divided Policy List (zero nested cards, zero repetitive icon boxes) */}
        <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {POLICY_RULES.map((rule) => {
            const enabled = enabledRules[rule.id];
            const triggered = violatedIds.has(rule.id);

            return (
              <div
                key={rule.id}
                className={cn(
                  'flex items-center justify-between gap-3 py-2.5 transition-opacity duration-150',
                  !enabled && 'opacity-55'
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-medium text-[var(--fg)]">
                      {rule.label}
                    </span>
                    {triggered && (
                      <span className="rounded-[5px] bg-rose-500/12 px-1.5 py-[0.5px] text-[10px] font-medium text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                        Matched
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">
                    {rule.description}
                  </p>
                </div>

                <SpringSwitch
                  checked={enabled}
                  onCheckedChange={(checked) => toggleRule(rule.id, checked)}
                  aria-label={`Toggle ${rule.label}`}
                />
              </div>
            );
          })}
        </div>

        {/* Flat Surface-Inset Live Prompt Tester */}
        <div className="surface-inset mt-3.5 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[var(--fg-muted)]">
              Live prompt check
            </span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isBlocked ? `blocked-${violations.length}` : 'allowed'}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }}
                exit={{ opacity: 0, y: -2, transition: { duration: 0.11, ease: EASE_OUT_FAST } }}
                className={cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  isBlocked
                    ? 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                    : 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                )}
              >
                {isBlocked ? (
                  <>
                    <Ban className="h-2.5 w-2.5" />
                    Blocked
                  </>
                ) : (
                  <>
                    <DrawCheckCircle
                      checked
                      size={12}
                      className="bg-emerald-500 dark:bg-emerald-500"
                    />
                    Allowed
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </div>

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            aria-label="Test sample tool call or prompt"
            placeholder="Type a prompt or tool payload to test..."
            className="font-mono-code w-full rounded-[8px] bg-[var(--surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow outline-none placeholder:text-[var(--fg-subtle)] focus:ring-2 focus:ring-sky-500/30"
          />

          {/* Preset samples */}
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {SAMPLE_PROMPTS.map((sample) => {
              const isSelected = prompt === sample.text;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setPrompt(sample.text)}
                  className={cn(
                    'cursor-pointer rounded-[5px] px-2 py-[3px] text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    isSelected
                      ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                      : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg-muted)]'
                  )}
                >
                  {sample.label}
                </button>
              );
            })}
          </div>

          {/* Quiet Gray Evaluation Summary (color reserved for status badges) */}
          <div className="mt-2.5 border-t border-[var(--hairline)] pt-2 text-[11px] text-[var(--fg-muted)]">
            <AnimatePresence mode="wait" initial={false}>
              {isBlocked ? (
                <motion.div
                  key={`reason-${violations.map((v) => v.rule.id).join('-')}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.14, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  <span className="font-medium text-[var(--fg)]">{violations[0].rule.label}:</span>{' '}
                  {violations[0].reason}
                  {violations.length > 1 && (
                    <span className="ml-1 text-[var(--fg-subtle)]">
                      +{violations.length - 1} more
                    </span>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key={`ok-${activeCount}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.14, ease: EASE_OUT_FAST } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  {activeCount === 0
                    ? 'All safety rules disabled · Payload passes unchecked'
                    : `Cleared ${activeCount} active policy check${activeCount === 1 ? '' : 's'} · Ready for dispatch`}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
