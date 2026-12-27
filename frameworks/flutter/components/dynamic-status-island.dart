import 'package:flutter/material.dart';
import '../foundation/agent_ui_tokens.dart';
import '../foundation/surface_frame.dart';

enum IslandMode { idle, running, approval, done }

/// Spatial morphing status pill expanding smoothly across live multi-agent states.
class DynamicStatusIsland extends StatefulWidget {
  const DynamicStatusIsland({super.key});

  @override
  State<DynamicStatusIsland> createState() => _DynamicStatusIslandState();
}

class _DynamicStatusIslandState extends State<DynamicStatusIsland> {
  static const _modes = [
    (IslandMode.idle, 'Idle'),
    (IslandMode.running, 'Running'),
    (IslandMode.approval, 'Approval'),
    (IslandMode.done, 'Complete'),
  ];

  IslandMode _mode = IslandMode.running;
  bool _expanded = false;

  bool get _canExpand => _mode != IslandMode.idle;
  bool get _showTray => _expanded && _canExpand;

  void _selectMode(IslandMode next) {
    setState(() {
      _mode = next;
      if (next == IslandMode.idle) _expanded = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final (modeLabel, labelColor) = switch (_mode) {
      IslandMode.idle => ('All agents idle', AgentUiTokens.islandMuted),
      IslandMode.running => ('3 agents running', AgentUiTokens.islandInk),
      IslandMode.approval => ('Writer needs approval', const Color(0xFFFDE68A)),
      IslandMode.done => ('Pricing launch ready', AgentUiTokens.islandInk),
    };

    return SurfaceFrame(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Wrap(
            alignment: WrapAlignment.spaceBetween,
            crossAxisAlignment: WrapCrossAlignment.center,
            spacing: 8,
            runSpacing: 8,
            children: [
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.track_changes_rounded, size: 15, color: AgentUiTokens.fgSubtle),
                  const SizedBox(width: 7),
                  Text('Dynamic Status Island', style: AgentUiTokens.titleStyle()),
                ],
              ),
              SurfaceInset(
                padding: const EdgeInsets.all(3),
                radius: AgentUiTokens.radiusInner,
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    for (final (id, label) in _modes)
                      GestureDetector(
                        onTap: () => _selectMode(id),
                        child: AnimatedContainer(
                          duration: AgentUiTokens.mediumDuration,
                          curve: AgentUiTokens.silkyCurve,
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: _mode == id ? AgentUiTokens.surface : Colors.transparent,
                            borderRadius: BorderRadius.circular(AgentUiTokens.radiusChip),
                            border: _mode == id ? Border.all(color: AgentUiTokens.hairline, width: 0.5) : null,
                          ),
                          child: Text(
                            label,
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w500,
                              color: _mode == id ? AgentUiTokens.fgStrong : AgentUiTokens.fgSubtle,
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          SurfaceInset(
            constraints: const BoxConstraints(minHeight: 172),
            padding: const EdgeInsets.all(20),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                AnimatedContainer(
                  duration: AgentUiTokens.calmDuration,
                  curve: AgentUiTokens.silkyCurve,
                  width: _showTray ? 312 : 228,
                  decoration: BoxDecoration(
                    color: AgentUiTokens.islandBg,
                    borderRadius: BorderRadius.circular(_showTray ? 14 : 20),
                    boxShadow: const [
                      BoxShadow(color: Color(0x52000000), blurRadius: 26, offset: Offset(0, 10), spreadRadius: -6),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: _canExpand ? () => setState(() => _expanded = !_expanded) : null,
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                          child: Row(
                            children: [
                              SizedBox(
                                width: 16,
                                height: 16,
                                child: Center(
                                  child: AnimatedSwitcher(
                                    duration: AgentUiTokens.fastDuration,
                                    child: _buildModeIcon(),
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: AnimatedSwitcher(
                                  duration: AgentUiTokens.mediumDuration,
                                  switchInCurve: AgentUiTokens.silkyCurve,
                                  child: Align(
                                    key: ValueKey(modeLabel),
                                    alignment: Alignment.centerLeft,
                                    child: Text(
                                      modeLabel,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w500, color: labelColor),
                                    ),
                                  ),
                                ),
                              ),
                              if (_mode == IslandMode.running)
                                Container(
                                  margin: const EdgeInsets.only(right: 6),
                                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                                  decoration: AgentUiTokens.badgeDecoration(fill: const Color(0x14FFFFFF)),
                                  child: Text(
                                    '\$1.51',
                                    style: AgentUiTokens.tabularStyle(fontSize: 10.5, fontWeight: FontWeight.w400, color: const Color(0xFFD4D4D8)),
                                  ),
                                ),
                              if (_canExpand)
                                AnimatedRotation(
                                  turns: _showTray ? 0.5 : 0.0,
                                  duration: AgentUiTokens.calmDuration,
                                  curve: AgentUiTokens.silkyCurve,
                                  child: const Icon(Icons.keyboard_arrow_down_rounded, size: 16, color: AgentUiTokens.islandMuted),
                                ),
                            ],
                          ),
                        ),
                      ),
                      AgentFoldPanel(
                        open: _showTray,
                        duration: AgentUiTokens.calmDuration,
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(14),
                          decoration: const BoxDecoration(
                            border: Border(top: BorderSide(color: AgentUiTokens.islandBorder, width: 0.5)),
                          ),
                          child: _buildTrayBody(),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  _mode == IslandMode.idle
                      ? 'Standing by — select a live state above'
                      : 'Tap the pill to expand or switch states above',
                  style: AgentUiTokens.subtleStyle(fontSize: 11),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildModeIcon() => switch (_mode) {
        IslandMode.idle => Container(
            key: const ValueKey('idle'),
            width: 8,
            height: 8,
            decoration: const BoxDecoration(color: AgentUiTokens.slate, shape: BoxShape.circle),
          ),
        IslandMode.running => const AgentRaySpinner(
            key: ValueKey('run'),
            size: 13,
            color: Color(0xFF38BDF8),
          ),
        IslandMode.approval => const Icon(
            Icons.notifications_none_rounded,
            key: ValueKey('app'),
            size: 14.5,
            color: Color(0xFFFBBF24),
          ),
        IslandMode.done => const AgentCheckCircle(
            key: ValueKey('done'),
            checked: true,
            size: 15,
            fillColor: AgentUiTokens.green,
          ),
      };

  Widget _buildTrayBody() => switch (_mode) {
        IslandMode.running => Column(
            children: [
              _trayRow('Researcher', 'Done', pillColor: AgentUiTokens.green.withAlpha(42), valueColor: const Color(0xFF4ADE80)),
              const SizedBox(height: 6),
              _trayRow('Coder', 'Running · 38s'),
              const SizedBox(height: 6),
              _trayRow('Tester', 'Running · 12s'),
            ],
          ),
        IslandMode.approval => Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Highlight 20% annual savings in the Pro tier hero headline?',
                style: TextStyle(fontSize: 11.5, height: 1.45, color: Color(0xFFE4E4E7)),
              ),
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  GestureDetector(
                    onTap: () => setState(() => _expanded = false),
                    child: const Padding(
                      padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      child: Text('Later', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: AgentUiTokens.islandMuted)),
                    ),
                  ),
                  const SizedBox(width: 6),
                  GestureDetector(
                    onTap: () => setState(() {
                      _mode = IslandMode.done;
                      _expanded = false;
                    }),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4.5),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(6)),
                      child: const Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.check_rounded, size: 12, color: AgentUiTokens.islandBg),
                          SizedBox(width: 4),
                          Text('Approve', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: AgentUiTokens.islandBg)),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        IslandMode.done => Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Text(
                  '8 agents settled · 42/42 specs passed',
                  style: TextStyle(fontSize: 11.5, color: Color(0xFFD4D4D8)),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                decoration: AgentUiTokens.badgeDecoration(fill: const Color(0x14FFFFFF)),
                child: Text('\$2.15', style: AgentUiTokens.tabularStyle(fontSize: 10.5, fontWeight: FontWeight.w400, color: AgentUiTokens.islandMuted)),
              ),
            ],
          ),
        IslandMode.idle => const SizedBox.shrink(),
      };

  Widget _trayRow(String agent, String status, {Color? pillColor, Color valueColor = AgentUiTokens.islandMuted}) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(agent, style: const TextStyle(fontSize: 11.5, color: AgentUiTokens.islandInk)),
        pillColor != null
            ? Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                decoration: AgentUiTokens.badgeDecoration(fill: pillColor),
                child: Text(status, style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w500, color: valueColor)),
              )
            : Text(status, style: AgentUiTokens.tabularStyle(fontSize: 11, fontWeight: FontWeight.w400, color: valueColor)),
      ],
    );
  }
}
