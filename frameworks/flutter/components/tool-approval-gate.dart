import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

enum ApprovalGateState { pending, approvedOnce, approvedSession, denied }

/// Human-in-the-loop permission gate with inline parameter editing and audit receipt.
class ToolApprovalGate extends StatefulWidget {
  const ToolApprovalGate({super.key});

  @override
  State<ToolApprovalGate> createState() => _ToolApprovalGateState();
}

class _ToolApprovalGateState extends State<ToolApprovalGate> {
  ApprovalGateState _state = ApprovalGateState.pending;
  bool _editing = false;
  bool _copied = false;
  late final TextEditingController _discountController = TextEditingController(text: '20');
  Timer? _copyTimer;

  @override
  void dispose() {
    _discountController.dispose();
    _copyTimer?.cancel();
    super.dispose();
  }

  String get _discountPct {
    final parsed = int.tryParse(_discountController.text.trim());
    return (parsed ?? 20).clamp(5, 50).toString();
  }

  Future<void> _copyReceipt(String couponCode) async {
    await Clipboard.setData(ClipboardData(text: 'stripe.coupons.create($couponCode, -$_discountPct%) #8821'));
    if (!mounted) return;
    setState(() => _copied = true);
    _copyTimer?.cancel();
    _copyTimer = Timer(const Duration(milliseconds: 1600), () {
      if (mounted) setState(() => _copied = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final isPending = _state == ApprovalGateState.pending;
    final isApproved = _state == ApprovalGateState.approvedOnce || _state == ApprovalGateState.approvedSession;
    final isDenied = _state == ApprovalGateState.denied;
    final couponCode = 'WELCOME$_discountPct';

    final (badgeLabel, badgeBg, badgeFg) = switch (_state) {
      ApprovalGateState.pending => ('Elevated', AgentUiTokens.amber.withAlpha(30), AgentUiTokens.amber),
      ApprovalGateState.denied => ('Denied', AgentUiTokens.surfaceMuted, AgentUiTokens.fgMuted),
      _ => ('Approved', AgentUiTokens.green.withAlpha(26), AgentUiTokens.green),
    };

    final receiptText = switch (_state) {
      ApprovalGateState.approvedSession => 'Executed −$_discountPct% coupon · Session rule saved for stripe.coupons.*',
      ApprovalGateState.approvedOnce => 'Executed −$_discountPct% coupon · Audit receipt #8821',
      _ => 'Denied · Coder notified to propose an alternative',
    };

    return SurfaceFrame(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Icon(Icons.gpp_maybe_outlined, size: 15, color: AgentUiTokens.fgSubtle),
                  const SizedBox(width: 7),
                  Text('Tool Approval Gate', style: AgentUiTokens.titleStyle()),
                ],
              ),
              Row(
                children: [
                  AnimatedSwitcher(
                    duration: AgentUiTokens.fastDuration,
                    child: Container(
                      key: ValueKey(badgeLabel),
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                      decoration: AgentUiTokens.badgeDecoration(fill: badgeBg),
                      child: Text(badgeLabel, style: AgentUiTokens.titleStyle(fontSize: 10.5, color: badgeFg)),
                    ),
                  ),
                  if (!isPending) ...[
                    const SizedBox(width: 6),
                    AgentButton(
                      label: 'Reset',
                      icon: Icons.refresh_rounded,
                      variant: AgentButtonVariant.ghost,
                      onPressed: () => setState(() {
                        _state = ApprovalGateState.pending;
                        _editing = false;
                      }),
                    ),
                  ],
                ],
              ),
            ],
          ),
          Container(
            margin: const EdgeInsets.only(top: 14),
            padding: const EdgeInsets.only(top: 14),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: AgentUiTokens.hairline, width: 0.5)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(top: 2),
                      child: AnimatedSwitcher(
                        duration: AgentUiTokens.fastDuration,
                        child: isDenied
                            ? Container(
                                key: const ValueKey('denied'),
                                width: 17,
                                height: 17,
                                decoration: const BoxDecoration(color: AgentUiTokens.surfaceMuted, shape: BoxShape.circle),
                                child: const Icon(Icons.close_rounded, size: 11, color: AgentUiTokens.fgSubtle),
                              )
                            : AgentCheckCircle(
                                key: const ValueKey('check'),
                                checked: isApproved,
                                size: 17,
                                fillColor: AgentUiTokens.green,
                              ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Wrap(
                            crossAxisAlignment: WrapCrossAlignment.center,
                            spacing: 6,
                            runSpacing: 4,
                            children: [
                              Text(
                                'Create Stripe coupon',
                                style: TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w500,
                                  decoration: isDenied ? TextDecoration.lineThrough : null,
                                  decorationColor: AgentUiTokens.fgSubtle,
                                  color: isDenied ? AgentUiTokens.fgSubtle : AgentUiTokens.fgStrong,
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                                decoration: AgentUiTokens.badgeDecoration(fill: AgentUiTokens.surfaceMuted),
                                child: Text(couponCode, style: AgentUiTokens.monoStyle(fontSize: 11.2)),
                              ),
                            ],
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Requested by Coder · Live production workspace · stripe.coupons.create',
                            style: AgentUiTokens.subtleStyle(fontSize: 11),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                AgentFoldPanel(
                  open: isPending,
                  child: Padding(
                    padding: const EdgeInsets.only(top: 12, left: 27),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        SurfaceInset(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Wrap(
                                      crossAxisAlignment: WrapCrossAlignment.center,
                                      spacing: 4,
                                      children: [
                                        Text('Apply', style: AgentUiTokens.bodyStyle(fontSize: 12, color: AgentUiTokens.fgMuted)),
                                        if (_editing)
                                          SizedBox(
                                            width: 48,
                                            height: 24,
                                            child: TextField(
                                              controller: _discountController,
                                              autofocus: true,
                                              keyboardType: TextInputType.number,
                                              onChanged: (_) => setState(() {}),
                                              onSubmitted: (_) => setState(() => _editing = false),
                                              style: AgentUiTokens.tabularStyle(fontSize: 12, color: AgentUiTokens.fgStrong),
                                              decoration: InputDecoration(
                                                isDense: true,
                                                filled: true,
                                                fillColor: AgentUiTokens.surface,
                                                contentPadding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                                                border: OutlineInputBorder(
                                                  borderRadius: BorderRadius.circular(5),
                                                  borderSide: const BorderSide(color: AgentUiTokens.blue, width: 1),
                                                ),
                                              ),
                                            ),
                                          )
                                        else
                                          Text('−$_discountPct%', style: AgentUiTokens.tabularStyle(fontSize: 12, color: AgentUiTokens.fgStrong)),
                                        Text('discount to', style: AgentUiTokens.bodyStyle(fontSize: 12, color: AgentUiTokens.fgMuted)),
                                        Text('3 annual plans', style: AgentUiTokens.titleStyle(fontSize: 12)),
                                      ],
                                    ),
                                  ),
                                  AgentButton(
                                    label: _editing ? 'Done' : 'Edit',
                                    icon: Icons.edit_outlined,
                                    variant: AgentButtonVariant.ghost,
                                    onPressed: () => setState(() => _editing = !_editing),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text(
                                'Impact: Active immediately on checkout. Existing subscribers are unaffected.',
                                style: AgentUiTokens.subtleStyle(fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        Wrap(
                          alignment: WrapAlignment.end,
                          spacing: 6,
                          runSpacing: 6,
                          children: [
                            AgentButton(
                              label: 'Deny',
                              icon: Icons.close_rounded,
                              variant: AgentButtonVariant.ghost,
                              onPressed: () => setState(() => _state = ApprovalGateState.denied),
                            ),
                            AgentButton(
                              label: 'Allow for session',
                              variant: AgentButtonVariant.secondary,
                              onPressed: () => setState(() => _state = ApprovalGateState.approvedSession),
                            ),
                            AgentButton(
                              label: 'Allow once',
                              icon: Icons.check_rounded,
                              variant: AgentButtonVariant.primary,
                              onPressed: () => setState(() => _state = ApprovalGateState.approvedOnce),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                AgentFoldPanel(
                  open: !isPending,
                  child: Container(
                    margin: const EdgeInsets.only(top: 12),
                    padding: const EdgeInsets.only(top: 12, left: 27),
                    decoration: const BoxDecoration(
                      border: Border(top: BorderSide(color: AgentUiTokens.hairline, width: 0.5)),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(receiptText, style: AgentUiTokens.subtleStyle(fontSize: 11.5, color: AgentUiTokens.fgMuted)),
                        ),
                        if (isApproved)
                          AgentButton(
                            label: _copied ? 'Copied' : '#8821',
                            icon: _copied ? Icons.check_rounded : Icons.copy_rounded,
                            variant: AgentButtonVariant.ghost,
                            onPressed: () => _copyReceipt(couponCode),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
