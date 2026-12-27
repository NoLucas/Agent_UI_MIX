import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

enum ReasoningPhase { thinking, answering, done }

class _ThoughtStep {
  const _ThoughtStep({required this.phase, required this.detail, required this.elapsed});
  final String phase;
  final String detail;
  final double elapsed;
}

/// Serene reasoning trace that streams thoughts open, then folds automatically on final answer.
class ReasoningAccordion extends StatefulWidget {
  const ReasoningAccordion({super.key});

  @override
  State<ReasoningAccordion> createState() => _ReasoningAccordionState();
}

class _ReasoningAccordionState extends State<ReasoningAccordion> {
  static const _steps = [
    _ThoughtStep(
      phase: 'Comparing 5 competitor tiers',
      detail: 'Comparing annual vs. monthly conversion rates across the 5 competitor tiers…',
      elapsed: 0.6,
    ),
    _ThoughtStep(
      phase: 'Checking Stripe proration rules',
      detail: 'Checking Stripe proration rules when WELCOME20 stacks with annual billing…',
      elapsed: 1.9,
    ),
    _ThoughtStep(
      phase: 'Drafting tier positioning',
      detail: 'Drafting concise tier positioning that keeps enterprise custom-quoted.',
      elapsed: 3.2,
    ),
  ];

  static const _answerText =
      'Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. '
      'Apply WELCOME20 after annual proration so checkout totals match the quoted \$79/mo.';

  ReasoningPhase _phase = ReasoningPhase.thinking;
  int _thoughtCount = 1;
  bool _expanded = true;
  int _answerChars = 0;
  double _thoughtSec = _steps.first.elapsed;
  bool _copied = false;
  Timer? _phaseTimer;
  Timer? _streamTimer;
  Timer? _copyTimer;

  @override
  void initState() {
    super.initState();
    _scheduleNextThought();
  }

  @override
  void dispose() {
    _phaseTimer?.cancel();
    _streamTimer?.cancel();
    _copyTimer?.cancel();
    super.dispose();
  }

  void _scheduleNextThought() {
    _phaseTimer?.cancel();
    _phaseTimer = Timer(const Duration(milliseconds: 1450), () {
      if (!mounted || _phase != ReasoningPhase.thinking) return;
      if (_thoughtCount < _steps.length) {
        setState(() {
          _thoughtCount++;
          _thoughtSec = _steps[_thoughtCount - 1].elapsed;
        });
        _scheduleNextThought();
      } else {
        setState(() {
          _thoughtSec = 3.8;
          _phase = ReasoningPhase.answering;
          _expanded = false;
        });
        _startStreamingAnswer();
      }
    });
  }

  void _startStreamingAnswer() {
    _streamTimer?.cancel();
    _streamTimer = Timer.periodic(const Duration(milliseconds: 30), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      setState(() {
        _answerChars = (_answerChars + 2).clamp(0, _answerText.length).toInt();
        if (_answerChars >= _answerText.length) {
          _phase = ReasoningPhase.done;
          timer.cancel();
        }
      });
    });
  }

  void _replay() {
    _phaseTimer?.cancel();
    _streamTimer?.cancel();
    setState(() {
      _phase = ReasoningPhase.thinking;
      _thoughtCount = 1;
      _expanded = true;
      _answerChars = 0;
      _thoughtSec = _steps.first.elapsed;
    });
    _scheduleNextThought();
  }

  Future<void> _copyAnswer() async {
    await Clipboard.setData(const ClipboardData(text: _answerText));
    if (!mounted) return;
    setState(() => _copied = true);
    _copyTimer?.cancel();
    _copyTimer = Timer(const Duration(milliseconds: 1600), () {
      if (mounted) setState(() => _copied = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final isThinking = _phase == ReasoningPhase.thinking;
    final isDone = _phase == ReasoningPhase.done;
    final headerLabel = isThinking
        ? _steps[(_thoughtCount - 1).clamp(0, _steps.length - 1).toInt()].phase
        : 'Thought for ${_thoughtSec.toStringAsFixed(1)}s';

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
                  const Icon(Icons.psychology_outlined, size: 15, color: AgentUiTokens.fgSubtle),
                  const SizedBox(width: 7),
                  Text('Reasoning Accordion', style: AgentUiTokens.titleStyle()),
                ],
              ),
              Row(
                children: [
                  if (isDone) ...[
                    AgentButton(
                      label: _copied ? 'Copied' : 'Copy',
                      icon: _copied ? Icons.check_rounded : Icons.copy_rounded,
                      variant: AgentButtonVariant.ghost,
                      onPressed: _copyAnswer,
                    ),
                    const SizedBox(width: 4),
                  ],
                  AgentButton(
                    label: 'Replay',
                    icon: Icons.refresh_rounded,
                    variant: AgentButtonVariant.ghost,
                    onPressed: _replay,
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),
          SurfaceInset(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => setState(() => _expanded = !_expanded),
                  child: Row(
                    children: [
                      AnimatedSwitcher(
                        duration: AgentUiTokens.fastDuration,
                        child: isThinking
                            ? const AgentRaySpinner(key: ValueKey('spin'), size: 13, color: AgentUiTokens.fgMuted)
                            : AnimatedRotation(
                                key: const ValueKey('chev'),
                                turns: _expanded ? 0.25 : 0.0,
                                duration: AgentUiTokens.mediumDuration,
                                curve: AgentUiTokens.silkyCurve,
                                child: const Icon(Icons.chevron_right_rounded, size: 15, color: AgentUiTokens.fgSubtle),
                              ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Row(
                          children: [
                            Flexible(
                              child: AnimatedSwitcher(
                                duration: AgentUiTokens.mediumDuration,
                                switchInCurve: AgentUiTokens.silkyCurve,
                                transitionBuilder: (child, anim) => FadeTransition(
                                  opacity: anim,
                                  child: SlideTransition(
                                    position: Tween<Offset>(begin: const Offset(0, 0.25), end: Offset.zero).animate(anim),
                                    child: child,
                                  ),
                                ),
                                child: Text(
                                  headerLabel,
                                  key: ValueKey(headerLabel),
                                  overflow: TextOverflow.ellipsis,
                                  style: AgentUiTokens.titleStyle(
                                    fontSize: 12,
                                    color: isThinking ? AgentUiTokens.fgStrong : AgentUiTokens.fgMuted,
                                  ),
                                ),
                              ),
                            ),
                            if (isThinking) ...[
                              const SizedBox(width: 7),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                                decoration: AgentUiTokens.badgeDecoration(fill: AgentUiTokens.surfaceMuted),
                                child: Text(
                                  '${_thoughtSec.toStringAsFixed(1)}s',
                                  style: AgentUiTokens.tabularStyle(fontSize: 10.5, fontWeight: FontWeight.w400, color: AgentUiTokens.fgSubtle),
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      if (isDone) ...[
                        const AgentCheckCircle(checked: true, size: 12.5, fillColor: AgentUiTokens.green),
                        const SizedBox(width: 6),
                      ],
                      Text(
                        _expanded ? 'Hide' : 'Show trace',
                        style: AgentUiTokens.subtleStyle(fontSize: 11),
                      ),
                    ],
                  ),
                ),
                AgentFoldPanel(
                  open: _expanded,
                  duration: AgentUiTokens.calmDuration,
                  child: Container(
                    margin: const EdgeInsets.only(top: 10, left: 6),
                    padding: const EdgeInsets.only(left: 12, bottom: 2),
                    decoration: const BoxDecoration(
                      border: Border(left: BorderSide(color: AgentUiTokens.hairlineStrong, width: 1)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        for (var i = 0; i < _thoughtCount; i++)
                          Padding(
                            padding: EdgeInsets.only(bottom: i == _thoughtCount - 1 ? 0 : 6),
                            child: Text(
                              _steps[i].detail,
                              style: AgentUiTokens.bodyStyle(
                                fontSize: 11.5,
                                color: isThinking && i == _thoughtCount - 1
                                    ? AgentUiTokens.fgMuted
                                    : AgentUiTokens.fgSubtle,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
          Container(
            margin: const EdgeInsets.only(top: 14),
            padding: const EdgeInsets.only(top: 14),
            constraints: const BoxConstraints(minHeight: 68),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: AgentUiTokens.hairline, width: 0.5)),
            ),
            child: _answerChars > 0
                ? Text.rich(
                    TextSpan(
                      style: AgentUiTokens.bodyStyle(fontSize: 13, color: AgentUiTokens.fgStrong),
                      children: [
                        TextSpan(text: _answerText.substring(0, _answerChars)),
                        if (_phase == ReasoningPhase.answering)
                          WidgetSpan(
                            alignment: PlaceholderAlignment.middle,
                            child: Container(
                              margin: const EdgeInsets.only(left: 2),
                              width: 1.5,
                              height: 13,
                              color: AgentUiTokens.blue,
                            ),
                          ),
                      ],
                    ),
                  )
                : Text(
                    'Synthesizing final recommendation…',
                    style: AgentUiTokens.subtleStyle(fontSize: 12),
                  ),
          ),
        ],
      ),
    );
  }
}
