import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

class _CacheBucket {
  const _CacheBucket({required this.label, required this.sizeMb, required this.entries});
  final String label;
  final int sizeMb;
  final int entries;
}

/// Tactile destructive press-and-hold confirmation with native AnimationController progress fill.
class HoldToConfirmButton extends StatefulWidget {
  const HoldToConfirmButton({super.key});

  @override
  State<HoldToConfirmButton> createState() => _HoldToConfirmButtonState();
}

class _HoldToConfirmButtonState extends State<HoldToConfirmButton> with SingleTickerProviderStateMixin {
  static const _holdDuration = Duration(milliseconds: 1000);
  static const _buckets = [
    _CacheBucket(label: 'KV Embeddings', sizeMb: 248, entries: 860),
    _CacheBucket(label: 'Tool Outputs', sizeMb: 112, entries: 410),
    _CacheBucket(label: 'Prompt Prefix', sizeMb: 58, entries: 150),
  ];
  static const _totalMb = 418;
  static const _totalEntriesLabel = '1,420';

  late final AnimationController _controller = AnimationController(vsync: this, duration: _holdDuration)
    ..addStatusListener(_handleStatus);

  bool _holding = false;
  bool _purged = false;
  bool _releasedEarly = false;
  Timer? _hintTimer;

  @override
  void dispose() {
    _hintTimer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _handleStatus(AnimationStatus status) {
    if (status == AnimationStatus.completed && !_purged) {
      HapticFeedback.mediumImpact();
      _hintTimer?.cancel();
      setState(() {
        _holding = false;
        _releasedEarly = false;
        _purged = true;
      });
    }
  }

  void _beginHold() {
    if (_purged || _holding) return;
    _hintTimer?.cancel();
    setState(() {
      _holding = true;
      _releasedEarly = false;
    });
    _controller.forward();
  }

  void _cancelHold() {
    if (!_holding) return;
    final progress = _controller.value;
    setState(() => _holding = false);
    _controller.animateBack(0, duration: const Duration(milliseconds: 220), curve: AgentUiTokens.silkyCurve);
    if (progress > 0.04 && progress < 1.0) {
      setState(() => _releasedEarly = true);
      _hintTimer?.cancel();
      _hintTimer = Timer(const Duration(seconds: 2), () {
        if (mounted) setState(() => _releasedEarly = false);
      });
    }
  }

  void _reset() {
    _hintTimer?.cancel();
    _controller.reset();
    setState(() {
      _purged = false;
      _holding = false;
      _releasedEarly = false;
    });
  }

  @override
  Widget build(BuildContext context) {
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
                  const Icon(Icons.storage_rounded, size: 14.5, color: AgentUiTokens.fgMuted),
                  const SizedBox(width: 7),
                  Text('Agent Runtime Cache', style: AgentUiTokens.titleStyle()),
                ],
              ),
              AnimatedContainer(
                duration: AgentUiTokens.fastDuration,
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2.5),
                decoration: AgentUiTokens.badgeDecoration(
                  radius: 999,
                  fill: _purged ? AgentUiTokens.green.withAlpha(24) : AgentUiTokens.surfaceMuted,
                ),
                child: TweenAnimationBuilder<double>(
                  tween: Tween<double>(begin: _purged ? 0.0 : _totalMb.toDouble(), end: _purged ? 0.0 : _totalMb.toDouble()),
                  duration: AgentUiTokens.mediumDuration,
                  curve: AgentUiTokens.silkyCurve,
                  builder: (_, val, __) => Text(
                    '${val.round()} MB',
                    style: AgentUiTokens.tabularStyle(
                      fontSize: 11,
                      color: _purged ? AgentUiTokens.green : AgentUiTokens.fgMuted,
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          SurfaceInset(
            padding: EdgeInsets.zero,
            radius: AgentUiTokens.radiusPanel,
            child: IntrinsicHeight(
              child: Row(
                children: [
                  for (var i = 0; i < _buckets.length; i++) ...[
                    if (i > 0) const VerticalDivider(width: 0.5, thickness: 0.5, color: AgentUiTokens.hairline),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 8),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              _buckets[i].label,
                              overflow: TextOverflow.ellipsis,
                              style: AgentUiTokens.subtleStyle(fontSize: 10.5),
                            ),
                            const SizedBox(height: 2),
                            TweenAnimationBuilder<double>(
                              tween: Tween<double>(
                                begin: _purged ? 0.0 : _buckets[i].sizeMb.toDouble(),
                                end: _purged ? 0.0 : _buckets[i].sizeMb.toDouble(),
                              ),
                              duration: AgentUiTokens.mediumDuration,
                              curve: AgentUiTokens.silkyCurve,
                              builder: (_, val, __) => Text(
                                '${val.round()} MB',
                                style: AgentUiTokens.tabularStyle(fontSize: 12, color: AgentUiTokens.fgStrong),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
          const SizedBox(height: 14),
          AnimatedSwitcher(
            duration: AgentUiTokens.mediumDuration,
            switchInCurve: AgentUiTokens.silkyCurve,
            child: !_purged ? _buildArmedButton() : _buildPurgedBanner(),
          ),
        ],
      ),
    );
  }

  Widget _buildArmedButton() {
    return Column(
      key: const ValueKey('armed'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        GestureDetector(
          onTapDown: (_) => _beginHold(),
          onTapUp: (_) => _cancelHold(),
          onTapCancel: _cancelHold,
          child: AnimatedScale(
            scale: _holding ? 0.975 : 1.0,
            duration: const Duration(milliseconds: 120),
            curve: AgentUiTokens.silkyCurve,
            child: AnimatedBuilder(
              animation: _controller,
              builder: (context, _) {
                final progress = _controller.value;
                final pct = (progress * 100).round();
                final remaining = (1.0 - progress).clamp(0.0, 1.0).toDouble();
                return ClipRRect(
                  borderRadius: BorderRadius.circular(AgentUiTokens.radiusPanel),
                  child: Container(
                    height: 44,
                    decoration: BoxDecoration(
                      color: _holding ? AgentUiTokens.red.withAlpha(18) : AgentUiTokens.surfaceSubtle,
                      borderRadius: BorderRadius.circular(AgentUiTokens.radiusPanel),
                      border: Border.all(
                        color: _holding ? AgentUiTokens.red.withAlpha(90) : AgentUiTokens.hairlineStrong,
                        width: _holding ? 1.0 : 0.5,
                      ),
                    ),
                    child: Stack(
                      children: [
                        Positioned.fill(
                          child: FractionallySizedBox(
                            alignment: Alignment.centerLeft,
                            widthFactor: progress,
                            child: Container(
                              decoration: BoxDecoration(
                                color: AgentUiTokens.red.withAlpha(42),
                                border: progress > 0.01
                                    ? Border(right: BorderSide(color: AgentUiTokens.red.withAlpha(190), width: 1.5))
                                    : null,
                              ),
                            ),
                          ),
                        ),
                        Positioned.fill(
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 14),
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Row(
                                  children: [
                                    const Icon(Icons.delete_outline_rounded, size: 15, color: AgentUiTokens.red),
                                    const SizedBox(width: 8),
                                    Text(
                                      _holding ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache',
                                      style: AgentUiTokens.titleStyle(fontSize: 12.5, color: AgentUiTokens.red),
                                    ),
                                  ],
                                ),
                                _holding
                                    ? Text(
                                        '$pct% · ${remaining.toStringAsFixed(1)}s',
                                        style: AgentUiTokens.tabularStyle(fontSize: 11, color: AgentUiTokens.red),
                                      )
                                    : Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                        decoration: AgentUiTokens.badgeDecoration(
                                          fill: AgentUiTokens.surface,
                                          borderColor: AgentUiTokens.hairline,
                                        ),
                                        child: Text('Hold', style: AgentUiTokens.monoStyle(fontSize: 10, color: AgentUiTokens.fgSubtle)),
                                      ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ),
        const SizedBox(height: 9),
        AnimatedSwitcher(
          duration: AgentUiTokens.fastDuration,
          child: Align(
            key: ValueKey(_releasedEarly),
            alignment: Alignment.centerLeft,
            child: Text(
              _releasedEarly
                  ? 'Released early — hold continuously for 1.0s to confirm'
                  : 'Clears $_totalEntriesLabel cached items · Release anytime to cancel',
              style: AgentUiTokens.tabularStyle(
                fontSize: 11,
                fontWeight: _releasedEarly ? FontWeight.w500 : FontWeight.w400,
                color: _releasedEarly ? AgentUiTokens.amber : AgentUiTokens.fgSubtle,
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildPurgedBanner() {
    return Container(
      key: const ValueKey('purged'),
      padding: const EdgeInsets.fromLTRB(14, 10, 10, 10),
      decoration: BoxDecoration(
        color: AgentUiTokens.green.withAlpha(20),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AgentUiTokens.green.withAlpha(65), width: 0.5),
      ),
      child: Row(
        children: [
          const AgentCheckCircle(checked: true, size: 20, fillColor: AgentUiTokens.green),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Agent cache purged', style: AgentUiTokens.titleStyle(fontSize: 12.5, color: AgentUiTokens.green)),
                Text(
                  '$_totalMb MB reclaimed · $_totalEntriesLabel entries evicted',
                  style: AgentUiTokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w400, color: AgentUiTokens.green.withAlpha(210)),
                ),
              ],
            ),
          ),
          AgentButton(label: 'Reset', icon: Icons.refresh_rounded, onPressed: _reset),
        ],
      ),
    );
  }
}
