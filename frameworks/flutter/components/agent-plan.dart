import 'dart:async';
import 'package:flutter/material.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

enum PlanPhase { review, running, stopped, done, cancelled }

enum PlanStepStatus { pending, running, done, failed, skipped }

class PlanStep {
  const PlanStep({
    required this.id,
    required this.title,
    this.status = PlanStepStatus.pending,
    this.durationSec,
    this.error,
  });

  final String id;
  final String title;
  final PlanStepStatus status;
  final double? durationSec;
  final String? error;

  PlanStep copyWith({
    String? title,
    PlanStepStatus? status,
    double? durationSec,
    bool clearDuration = false,
    String? error,
    bool clearError = false,
  }) =>
      PlanStep(
        id: id,
        title: title ?? this.title,
        status: status ?? this.status,
        durationSec: clearDuration ? null : (durationSec ?? this.durationSec),
        error: clearError ? null : (error ?? this.error),
      );
}

/// Editable multi-step agent execution plan with wall-clock timers and failure recovery.
class AgentPlan extends StatefulWidget {
  const AgentPlan({
    super.key,
    this.title = 'Prepare the Q3 board update',
    this.estimatedTime = '~2 min',
  });

  final String title;
  final String estimatedTime;

  @override
  State<AgentPlan> createState() => _AgentPlanState();
}

class _AgentPlanState extends State<AgentPlan> {
  static const _defaultSteps = [
    PlanStep(id: 's1', title: 'Pull Q3 revenue and ARR'),
    PlanStep(id: 's2', title: 'Summarize product launches'),
    PlanStep(id: 's3', title: 'Draft the board memo'),
    PlanStep(id: 's4', title: 'Build the KPI slides'),
    PlanStep(id: 's5', title: 'Send the draft to Maya for review'),
  ];
  static const _targetDurations = [1.4, 1.8, 1.5, 1.7, 1.3];

  late List<PlanStep> _steps = List.of(_defaultSteps);
  PlanPhase _phase = PlanPhase.review;
  double _elapsedSec = 0;
  bool _failedOnce = false;
  bool _adding = false;
  final TextEditingController _addController = TextEditingController();
  Timer? _timer;
  DateTime? _runStartedAt;
  DateTime? _stepStartedAt;

  @override
  void dispose() {
    _timer?.cancel();
    _addController.dispose();
    super.dispose();
  }

  void _startRun() {
    _timer?.cancel();
    final now = DateTime.now();
    _runStartedAt = now;
    _stepStartedAt = now;
    setState(() {
      _elapsedSec = 0;
      _phase = PlanPhase.running;
      _adding = false;
      _steps = [
        for (var i = 0; i < _steps.length; i++)
          _steps[i].copyWith(
            status: i == 0 ? PlanStepStatus.running : PlanStepStatus.pending,
            durationSec: i == 0 ? 0.0 : null,
            clearDuration: i != 0,
            clearError: true,
          ),
      ];
    });
    _startTicker();
  }

  void _startTicker() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(milliseconds: 100), (_) {
      if (!mounted || _phase != PlanPhase.running) return;
      final now = DateTime.now();
      final runningIdx = _steps.indexWhere((s) => s.status == PlanStepStatus.running);
      if (runningIdx == -1) return;

      final target = runningIdx < _targetDurations.length ? _targetDurations[runningIdx] : 1.5;
      final stepElapsed = now.difference(_stepStartedAt!).inMilliseconds / 1000.0;
      final totalElapsed = now.difference(_runStartedAt!).inMilliseconds / 1000.0;

      setState(() {
        _elapsedSec = totalElapsed;
        if (stepElapsed < target) {
          _steps[runningIdx] = _steps[runningIdx].copyWith(durationSec: stepElapsed);
          return;
        }
        if (_steps[runningIdx].id == 's4' && !_failedOnce) {
          _failedOnce = true;
          _phase = PlanPhase.stopped;
          _timer?.cancel();
          _steps[runningIdx] = _steps[runningIdx].copyWith(
            status: PlanStepStatus.failed,
            clearDuration: true,
            error: 'Slides API timed out after 30s',
          );
          return;
        }
        _steps[runningIdx] = _steps[runningIdx].copyWith(
          status: PlanStepStatus.done,
          durationSec: target,
        );
        final nextIdx = _steps.indexWhere((s) => s.status == PlanStepStatus.pending);
        _stepStartedAt = now;
        if (nextIdx == -1) {
          _phase = PlanPhase.done;
          _timer?.cancel();
        } else {
          _steps[nextIdx] = _steps[nextIdx].copyWith(status: PlanStepStatus.running, durationSec: 0.0);
        }
      });
    });
  }

  void _retryStep(int idx) {
    _stepStartedAt = DateTime.now();
    setState(() {
      _steps[idx] = _steps[idx].copyWith(status: PlanStepStatus.running, durationSec: 0.0, clearError: true);
      _phase = PlanPhase.running;
    });
    _startTicker();
  }

  void _skipStep(int idx) {
    _stepStartedAt = DateTime.now();
    setState(() {
      _steps[idx] = _steps[idx].copyWith(status: PlanStepStatus.skipped, clearError: true);
      final nextIdx = _steps.indexWhere((s) => s.status == PlanStepStatus.pending);
      if (nextIdx == -1) {
        _phase = PlanPhase.done;
      } else {
        _steps[nextIdx] = _steps[nextIdx].copyWith(status: PlanStepStatus.running, durationSec: 0.0);
        _phase = PlanPhase.running;
        _startTicker();
      }
    });
  }

  void _reset() {
    _timer?.cancel();
    setState(() {
      _failedOnce = false;
      _elapsedSec = 0;
      _phase = PlanPhase.review;
      _steps = List.of(_defaultSteps);
    });
  }

  void _submitNewStep() {
    final text = _addController.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _steps.add(PlanStep(id: 'custom-${DateTime.now().millisecondsSinceEpoch}', title: text));
      _addController.clear();
      _adding = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final completed = _steps.where((s) => s.status == PlanStepStatus.done || s.status == PlanStepStatus.skipped).length;
    final runningIdx = _steps.indexWhere((s) => s.status == PlanStepStatus.running);
    final failedIdx = _steps.indexWhere((s) => s.status == PlanStepStatus.failed);
    final activeNum = runningIdx >= 0 ? runningIdx + 1 : (completed + 1).clamp(1, _steps.length).toInt();
    final progress = _steps.isEmpty ? 0.0 : (completed / _steps.length).clamp(0.05, 1.0).toDouble();
    final showProgress = _phase != PlanPhase.review && _phase != PlanPhase.cancelled;
    final barColor = switch (_phase) {
      PlanPhase.stopped => AgentUiTokens.red,
      PlanPhase.done => AgentUiTokens.green,
      _ => AgentUiTokens.blue,
    };

    return SurfaceFrame(
      padding: EdgeInsets.zero,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.checklist_rounded, size: 14, color: AgentUiTokens.fgSubtle),
                        const SizedBox(width: 6),
                        Text('Plan · ${_steps.length} steps', style: AgentUiTokens.subtleStyle()),
                      ],
                    ),
                    Text(
                      _phase == PlanPhase.review ? widget.estimatedTime : '$completed/${_steps.length}',
                      style: AgentUiTokens.tabularStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w400,
                        color: _phase == PlanPhase.review ? AgentUiTokens.fgSubtle : AgentUiTokens.fgMuted,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Text(widget.title, style: AgentUiTokens.titleStyle(fontSize: 14.5)),
                AgentFoldPanel(
                  open: showProgress,
                  child: Padding(
                    padding: const EdgeInsets.only(top: 10),
                    child: Container(
                      height: 3,
                      decoration: BoxDecoration(
                        color: AgentUiTokens.surfaceMuted,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      alignment: Alignment.centerLeft,
                      child: AnimatedFractionallySizedBox(
                        duration: AgentUiTokens.calmDuration,
                        curve: AgentUiTokens.silkyCurve,
                        widthFactor: progress,
                        child: AnimatedContainer(
                          duration: AgentUiTokens.fastDuration,
                          decoration: BoxDecoration(color: barColor, borderRadius: BorderRadius.circular(999)),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
            child: Column(
              children: [
                for (var i = 0; i < _steps.length; i++) _buildStepRow(i, _steps[i]),
                AgentFoldPanel(
                  open: _phase == PlanPhase.review,
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(6, 6, 6, 4),
                    child: _adding
                        ? Row(
                            children: [
                              Expanded(
                                child: TextField(
                                  controller: _addController,
                                  autofocus: true,
                                  onSubmitted: (_) => _submitNewStep(),
                                  style: AgentUiTokens.bodyStyle(fontSize: 12.5),
                                  decoration: InputDecoration(
                                    hintText: 'Add a step...',
                                    hintStyle: AgentUiTokens.subtleStyle(fontSize: 12.5),
                                    isDense: true,
                                    filled: true,
                                    fillColor: AgentUiTokens.surfaceSubtle,
                                    contentPadding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                                    border: OutlineInputBorder(
                                      borderRadius: BorderRadius.circular(7),
                                      borderSide: const BorderSide(color: AgentUiTokens.hairline, width: 0.5),
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 6),
                              AgentButton(label: 'Add', variant: AgentButtonVariant.primary, onPressed: _submitNewStep),
                              const SizedBox(width: 4),
                              AgentButton(
                                label: 'Cancel',
                                variant: AgentButtonVariant.ghost,
                                onPressed: () => setState(() {
                                  _adding = false;
                                  _addController.clear();
                                }),
                              ),
                            ],
                          )
                        : Align(
                            alignment: Alignment.centerLeft,
                            child: AgentButton(
                              label: 'Add step',
                              icon: Icons.add_rounded,
                              variant: AgentButtonVariant.ghost,
                              onPressed: () => setState(() => _adding = true),
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
          Container(
            margin: const EdgeInsets.only(top: 8),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: AgentUiTokens.hairline, width: 0.5)),
            ),
            child: _buildFooter(activeNum, failedIdx),
          ),
        ],
      ),
    );
  }

  Widget _buildStepRow(int index, PlanStep step) {
    final isDone = step.status == PlanStepStatus.done;
    final isRunning = step.status == PlanStepStatus.running;
    final isFailed = step.status == PlanStepStatus.failed;
    final isSkipped = step.status == PlanStepStatus.skipped;

    return AnimatedContainer(
      duration: AgentUiTokens.fastDuration,
      margin: const EdgeInsets.symmetric(vertical: 1.5),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 7.5),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(AgentUiTokens.radiusControl),
        color: isRunning
            ? AgentUiTokens.blue.withAlpha(15)
            : isFailed
                ? AgentUiTokens.red.withAlpha(15)
                : Colors.transparent,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.only(top: 1.5),
            child: SizedBox(
              width: 16,
              height: 16,
              child: Center(
                child: isDone
                    ? const AgentCheckCircle(checked: true, size: 15)
                    : isRunning
                        ? const AgentRaySpinner(size: 13.5, color: AgentUiTokens.blue)
                        : isFailed
                            ? const Icon(Icons.error_outline_rounded, size: 14.5, color: AgentUiTokens.red)
                            : Text(
                                '${index + 1}',
                                style: AgentUiTokens.tabularStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w400,
                                  color: AgentUiTokens.fgSubtle,
                                ),
                              ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: _phase == PlanPhase.review
                          ? TextFormField(
                              key: ValueKey('edit-${step.id}'),
                              initialValue: step.title,
                              onChanged: (val) => _steps[index] = _steps[index].copyWith(title: val),
                              style: AgentUiTokens.bodyStyle(fontSize: 13, color: AgentUiTokens.fg),
                              decoration: const InputDecoration(
                                isDense: true,
                                border: InputBorder.none,
                                contentPadding: EdgeInsets.zero,
                              ),
                            )
                          : Text(
                              step.title,
                              style: TextStyle(
                                fontSize: 13,
                                height: 1.35,
                                fontWeight: isRunning || isFailed ? FontWeight.w500 : FontWeight.w400,
                                decoration: isDone || isSkipped ? TextDecoration.lineThrough : null,
                                decorationColor: AgentUiTokens.fgSubtle,
                                color: isFailed
                                    ? AgentUiTokens.red
                                    : isRunning
                                        ? AgentUiTokens.fgStrong
                                        : isDone
                                            ? AgentUiTokens.fgMuted
                                            : AgentUiTokens.fgSubtle,
                              ),
                            ),
                    ),
                    if (_phase == PlanPhase.review && _steps.length > 1)
                      GestureDetector(
                        onTap: () => setState(() => _steps.removeAt(index)),
                        child: const Padding(
                          padding: EdgeInsets.only(left: 8),
                          child: Icon(Icons.close_rounded, size: 13, color: AgentUiTokens.fgSubtle),
                        ),
                      ),
                    if ((isDone || isRunning) && step.durationSec != null)
                      Padding(
                        padding: const EdgeInsets.only(left: 8),
                        child: Text(
                          '${step.durationSec!.toStringAsFixed(1)}s',
                          style: AgentUiTokens.tabularStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w400,
                            color: AgentUiTokens.fgSubtle,
                          ),
                        ),
                      ),
                    if (isSkipped)
                      Padding(
                        padding: const EdgeInsets.only(left: 8),
                        child: Text('Skipped', style: AgentUiTokens.subtleStyle(fontSize: 10.5)),
                      ),
                  ],
                ),
                AgentFoldPanel(
                  open: isFailed && step.error != null,
                  child: Padding(
                    padding: const EdgeInsets.only(top: 3),
                    child: Text(
                      step.error ?? '',
                      style: AgentUiTokens.subtleStyle(fontSize: 11.5, color: AgentUiTokens.red),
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

  Widget _buildFooter(int activeNum, int failedIdx) => switch (_phase) {
        PlanPhase.review => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Ready · ${widget.estimatedTime}', style: AgentUiTokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w400, color: AgentUiTokens.fgSubtle)),
              Row(
                children: [
                  AgentButton(label: 'Cancel', variant: AgentButtonVariant.ghost, onPressed: () => setState(() => _phase = PlanPhase.cancelled)),
                  const SizedBox(width: 6),
                  AgentButton(label: 'Run plan', trailingIcon: Icons.play_arrow_rounded, variant: AgentButtonVariant.primary, onPressed: _startRun),
                ],
              ),
            ],
          ),
        PlanPhase.running => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const AgentRaySpinner(size: 12.5, color: AgentUiTokens.blue),
                  const SizedBox(width: 8),
                  Text('Running · $activeNum of ${_steps.length}', style: AgentUiTokens.titleStyle(fontSize: 12)),
                ],
              ),
              Text('${_elapsedSec.round().clamp(1, 999)}s', style: AgentUiTokens.tabularStyle(fontSize: 11.5, color: AgentUiTokens.fgSubtle)),
            ],
          ),
        PlanPhase.stopped => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const Icon(Icons.error_outline_rounded, size: 14, color: AgentUiTokens.red),
                  const SizedBox(width: 6),
                  Text('Stopped · step ${failedIdx + 1} failed', style: AgentUiTokens.titleStyle(fontSize: 12, color: AgentUiTokens.red)),
                ],
              ),
              Row(
                children: [
                  if (failedIdx >= 0) AgentButton(label: 'Skip', icon: Icons.fast_forward_rounded, variant: AgentButtonVariant.ghost, onPressed: () => _skipStep(failedIdx)),
                  const SizedBox(width: 6),
                  if (failedIdx >= 0) AgentButton(label: 'Retry step', icon: Icons.refresh_rounded, variant: AgentButtonVariant.primary, onPressed: () => _retryStep(failedIdx)),
                ],
              ),
            ],
          ),
        PlanPhase.done => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  const AgentCheckCircle(checked: true, size: 15, fillColor: AgentUiTokens.green),
                  const SizedBox(width: 6),
                  Text('Done in ${_elapsedSec.round().clamp(1, 999)}s', style: AgentUiTokens.tabularStyle(fontSize: 12, color: AgentUiTokens.green)),
                ],
              ),
              AgentButton(label: 'Run again', icon: Icons.refresh_rounded, onPressed: _reset),
            ],
          ),
        PlanPhase.cancelled => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text('Plan cancelled', style: AgentUiTokens.subtleStyle(fontSize: 12)),
              AgentButton(label: 'Restore', onPressed: _reset),
            ],
          ),
      };
}
