import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { copyToClipboard } from '../foundation/motion';

type GateState = 'pending' | 'approved-once' | 'approved-session' | 'denied';

@Component({
  selector: 'aui-tool-approval-gate',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-frame flex flex-col p-5">
      <div class="mb-3.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <svg class="h-3.5 w-3.5 text-[var(--fg-subtle)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Tool Approval Gate</span>
        </div>

        <div class="flex items-center gap-1.5">
          @if (isPending()) {
            <span class="rounded-[5px] bg-amber-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-[#d97706] dark:text-amber-300">Elevated</span>
          } @else {
            <span
              [attr.data-approved]="isApproved()"
              class="rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[2px] text-[10.5px] font-medium text-[var(--fg-muted)] data-[approved=true]:bg-emerald-500/10 data-[approved=true]:text-[#1e9e68] dark:data-[approved=true]:text-emerald-400"
            >
              {{ isApproved() ? 'Approved' : 'Denied' }}
            </span>
            <button
              type="button"
              (click)="reset()"
              class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
            >
              <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" />
              </svg>
              Reset
            </button>
          }
        </div>
      </div>

      <div class="border-t border-[var(--hairline)] pt-3.5">
        <div class="flex items-start gap-2.5">
          <div class="mt-0.5 shrink-0">
            @if (isDenied()) {
              <span class="inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]">
                <svg class="h-2.5 w-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                  <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                </svg>
              </span>
            } @else {
              <span
                [attr.data-checked]="isApproved()"
                class="ui-check-circle relative inline-grid h-[17px] w-[17px] place-items-center rounded-full bg-transparent shadow-[inset_0_0_0_1px_var(--hairline-strong)] transition-colors duration-200 data-[checked=true]:bg-[#1e9e68] data-[checked=true]:shadow-none"
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path class="ui-check-path" d="M6.5 12.5l3.5 3.5 7.5-8" pathLength="1" />
                </svg>
              </span>
            }
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-1.5">
              <span
                [attr.data-done]="isDenied()"
                class="ui-strike-line text-[13px] font-medium text-[var(--fg-strong)] transition-colors duration-200 data-[done=true]:text-[var(--fg-subtle)]"
              >
                Create Stripe coupon
                <span class="font-mono-code ml-1 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[11.5px]">{{ couponCode() }}</span>
              </span>
            </div>
            <div class="mt-1 text-[11px] text-[var(--fg-subtle)]">
              Requested by Coder · Live production workspace ·
              <span class="font-mono-code">stripe.coupons.create</span>
            </div>
          </div>
        </div>

        <div class="ui-fold" [attr.data-open]="isPending()">
          <div class="ui-fold-inner" [attr.aria-hidden]="!isPending()">
            <div class="pt-3 pl-[27px]">
              <div class="surface-inset rounded-[8px] px-3.5 py-3 text-[12px]">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[var(--fg-muted)]">
                    Apply
                    @if (editing()) {
                      <input
                        type="number"
                        min="5"
                        max="50"
                        [value]="discountPct()"
                        (input)="onDiscountInput($event)"
                        (blur)="editing.set(false)"
                        (keydown.enter)="editing.set(false)"
                        class="font-mono-num mx-0.5 w-12 rounded-[5px] bg-[var(--surface)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--fg-strong)] ring-1 ring-sky-500/45 outline-none"
                      />
                    } @else {
                      <strong class="font-mono-num font-medium text-[var(--fg-strong)]">−{{ safeDiscount() }}%</strong>
                    }
                    discount to <strong class="font-medium text-[var(--fg-strong)]">3 annual plans</strong>
                  </span>
                  <button
                    type="button"
                    (click)="editing.set(!editing())"
                    class="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg-strong)]"
                  >
                    {{ editing() ? 'Done' : 'Edit' }}
                  </button>
                </div>
                <p class="mt-1.5 text-[11px] text-[var(--fg-subtle)]">
                  Impact: Active immediately on checkout. Existing subscribers are unaffected.
                </p>
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-end gap-1.5">
                <button type="button" (click)="state.set('denied')" class="h-6 cursor-pointer rounded-[6px] px-2 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">Deny</button>
                <button type="button" (click)="state.set('approved-session')" class="h-6 cursor-pointer rounded-[6px] bg-[var(--surface)] px-2.5 text-[11px] font-medium text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]">Allow for session</button>
                <button type="button" (click)="state.set('approved-once')" class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-zinc-900 px-2.5 text-[11px] font-medium text-white hover:bg-zinc-800 active:scale-[0.975] dark:bg-zinc-100 dark:text-zinc-950">Allow once</button>
              </div>
            </div>
          </div>
        </div>

        <div class="ui-fold" [attr.data-open]="!isPending()">
          <div class="ui-fold-inner" [attr.aria-hidden]="isPending()">
            <div class="pt-3">
              <div class="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 pl-[27px] text-[11.5px]">
                <span class="text-[var(--fg-muted)]">{{ receiptSummary() }}</span>
                @if (isApproved()) {
                  <button
                    type="button"
                    (click)="copyReceipt()"
                    class="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] font-medium text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                  >
                    <span class="relative grid h-3.5 w-3.5 place-items-center">
                      <svg class="ui-copy-icon absolute h-3 w-3" [attr.data-hidden]="copied()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      <svg class="ui-copy-icon absolute h-3 w-3 text-[#1e9e68]" [attr.data-hidden]="!copied()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <span>{{ copied() ? 'Copied' : '#8821' }}</span>
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ToolApprovalGateComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly state = signal<GateState>('pending');
  readonly discountPct = signal('20');
  readonly editing = signal(false);
  readonly copied = signal(false);

  readonly isPending = computed(() => this.state() === 'pending');
  readonly isApproved = computed(() => this.state() === 'approved-once' || this.state() === 'approved-session');
  readonly isDenied = computed(() => this.state() === 'denied');
  readonly safeDiscount = computed(() => this.discountPct().trim() || '20');
  readonly couponCode = computed(() => `WELCOME${this.safeDiscount()}`);
  readonly receiptSummary = computed(() => {
    const pct = this.safeDiscount();
    if (this.state() === 'approved-session') return `Executed −${pct}% coupon · Session rule saved for stripe.coupons.*`;
    if (this.state() === 'approved-once') return `Executed −${pct}% coupon · Audit receipt #8821`;
    return 'Denied · Coder notified to propose an alternative';
  });

  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimer) clearTimeout(this.copyTimer);
    });
  }

  onDiscountInput(event: Event): void {
    this.discountPct.set((event.target as HTMLInputElement).value);
  }

  reset(): void {
    this.state.set('pending');
    this.editing.set(false);
  }

  copyReceipt(): void {
    void copyToClipboard(`stripe.coupons.create(${this.couponCode()}, -${this.safeDiscount()}%) #8821`);
    this.copied.set(true);
    if (this.copyTimer) clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(false), 1600);
  }
}
