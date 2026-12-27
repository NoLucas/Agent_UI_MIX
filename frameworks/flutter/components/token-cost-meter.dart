import 'package:flutter/material.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

class _TokenSegment {
  const _TokenSegment({required this.id, required this.label, required this.tokens, required this.color});
  final String id;
  final String label;
  final int tokens;
  final Color color;
}

/// Proportional context-window visualizer with smooth animated KPIs and compaction toggle.
class TokenCostMeter extends StatefulWidget {
  const TokenCostMeter({super.key});

  @override
  State<TokenCostMeter> createState() => _TokenCostMeterState();
}

class _TokenCostMeterState extends State<TokenCostMeter> {
  static const int _maxCtx = 200000;

  bool _compacted = false;
  String? _hoveredId;

  List<_TokenSegment> get _segments => [
        const _TokenSegment(id: 'sys', label: 'System', tokens: 6400, color: AgentUiTokens.slate),
        const _TokenSegment(id: 'tools', label: 'Tools', tokens: 18200, color: AgentUiTokens.violet),
        _TokenSegment(id: 'hist', label: 'History', tokens: _compacted ? 21500 : 108400, color: AgentUiTokens.blue),
        const _TokenSegment(id: 'out', label: 'Output', tokens: 14800, color: AgentUiTokens.green),
      ];

  @override
  Widget build(BuildContext context) {
    final segments = _segments;
    final totalTokens = segments.fold<int>(0, (sum, s) => sum + s.tokens);
    final usedPct = ((totalTokens / _maxCtx) * 100).round();
    final costUsd = _compacted ? 0.64 : 1.84;
    final cacheHitPct = _compacted ? 91.0 : 78.0;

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
                  const Icon(Icons.speed_rounded, size: 15, color: AgentUiTokens.fgSubtle),
                  const SizedBox(width: 7),
                  Text('Token & Cost Meter', style: AgentUiTokens.titleStyle()),
                ],
              ),
              AgentButton(
                label: _compacted ? 'Restore full' : 'Compact context',
                icon: _compacted ? Icons.refresh_rounded : Icons.compress_rounded,
                variant: _compacted ? AgentButtonVariant.ghost : AgentButtonVariant.secondary,
                onPressed: () => setState(() => _compacted = !_compacted),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.baseline,
                      textBaseline: TextBaseline.alphabetic,
                      children: [
                        TweenAnimationBuilder<double>(
                          tween: Tween<double>(begin: totalTokens / 1000.0, end: totalTokens / 1000.0),
                          duration: AgentUiTokens.calmDuration,
                          curve: AgentUiTokens.silkyCurve,
                          builder: (_, val, __) => Text(
                            '${val.round()}k',
                            style: AgentUiTokens.tabularStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w500,
                              letterSpacing: -0.6,
                              color: AgentUiTokens.fgStrong,
                            ),
                          ),
                        ),
                        const SizedBox(width: 6),
                        Text(
                          '/ 200k tokens ($usedPct%)',
                          style: AgentUiTokens.tabularStyle(fontSize: 12, fontWeight: FontWeight.w400, color: AgentUiTokens.fgSubtle),
                        ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      _compacted
                          ? 'Summarized 28 older turns · 86.9k tokens freed'
                          : 'Approaching 75% soft compaction threshold',
                      style: AgentUiTokens.subtleStyle(),
                    ),
                  ],
                ),
              ),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  TweenAnimationBuilder<double>(
                    tween: Tween<double>(begin: costUsd, end: costUsd),
                    duration: AgentUiTokens.calmDuration,
                    curve: AgentUiTokens.silkyCurve,
                    builder: (_, val, __) => Text(
                      '\$${val.toStringAsFixed(2)}',
                      style: AgentUiTokens.tabularStyle(fontSize: 16, color: AgentUiTokens.fgStrong),
                    ),
                  ),
                  const SizedBox(height: 2),
                  TweenAnimationBuilder<double>(
                    tween: Tween<double>(begin: cacheHitPct, end: cacheHitPct),
                    duration: AgentUiTokens.calmDuration,
                    curve: AgentUiTokens.silkyCurve,
                    builder: (_, val, __) => Text(
                      '${val.round()}% cached',
                      style: AgentUiTokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w400, color: AgentUiTokens.fgSubtle),
                    ),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 14),
          LayoutBuilder(
            builder: (context, constraints) {
              final trackWidth = (constraints.maxWidth - 3 - (segments.length - 1) * 2).clamp(0.0, double.infinity).toDouble();
              return Container(
                height: 9,
                padding: const EdgeInsets.all(1.5),
                decoration: BoxDecoration(
                  color: AgentUiTokens.surfaceMuted,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Row(
                  children: [
                    for (var i = 0; i < segments.length; i++) ...[
                      if (i > 0) const SizedBox(width: 2),
                      MouseRegion(
                        cursor: SystemMouseCursors.click,
                        onEnter: (_) => setState(() => _hoveredId = segments[i].id),
                        onExit: (_) => setState(() => _hoveredId = null),
                        child: AnimatedOpacity(
                          duration: AgentUiTokens.fastDuration,
                          opacity: _hoveredId != null && _hoveredId != segments[i].id ? 0.35 : 1.0,
                          child: AnimatedContainer(
                            duration: AgentUiTokens.calmDuration,
                            curve: AgentUiTokens.chartCurve,
                            width: (segments[i].tokens / _maxCtx) * trackWidth,
                            height: double.infinity,
                            decoration: BoxDecoration(
                              color: segments[i].color.withAlpha(208),
                              borderRadius: BorderRadius.circular(999),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              );
            },
          ),
          Container(
            margin: const EdgeInsets.only(top: 16),
            padding: const EdgeInsets.only(top: 12),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: AgentUiTokens.hairline, width: 0.5)),
            ),
            child: Row(
              children: [
                for (var i = 0; i < segments.length; i++) ...[
                  if (i > 0) const SizedBox(width: 6),
                  Expanded(
                    child: MouseRegion(
                      onEnter: (_) => setState(() => _hoveredId = segments[i].id),
                      onExit: (_) => setState(() => _hoveredId = null),
                      child: GestureDetector(
                        onTap: () => setState(() => _hoveredId = _hoveredId == segments[i].id ? null : segments[i].id),
                        child: AnimatedContainer(
                          duration: AgentUiTokens.fastDuration,
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                          decoration: BoxDecoration(
                            color: _hoveredId == segments[i].id ? AgentUiTokens.surfaceHover : AgentUiTokens.surfaceSubtle,
                            borderRadius: BorderRadius.circular(AgentUiTokens.radiusControl),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Container(
                                    width: 7.5,
                                    height: 7.5,
                                    decoration: BoxDecoration(color: segments[i].color, shape: BoxShape.circle),
                                  ),
                                  const SizedBox(width: 5.5),
                                  Flexible(
                                    child: Text(
                                      segments[i].label,
                                      overflow: TextOverflow.ellipsis,
                                      style: AgentUiTokens.subtleStyle(fontSize: 11),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 4),
                              TweenAnimationBuilder<double>(
                                tween: Tween<double>(begin: segments[i].tokens / 1000.0, end: segments[i].tokens / 1000.0),
                                duration: AgentUiTokens.calmDuration,
                                curve: AgentUiTokens.silkyCurve,
                                builder: (_, val, __) => Text(
                                  '${val.toStringAsFixed(1)}k',
                                  style: AgentUiTokens.tabularStyle(fontSize: 12.5, color: AgentUiTokens.fgStrong),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
