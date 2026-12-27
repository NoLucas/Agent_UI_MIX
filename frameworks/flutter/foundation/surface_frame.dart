import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'agent_ui_tokens.dart';

/// Outer card frame with 0.5px hairline border and subtle hover elevation.
class SurfaceFrame extends StatefulWidget {
  const SurfaceFrame({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
    this.radius = AgentUiTokens.radiusFrame,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;

  @override
  State<SurfaceFrame> createState() => _SurfaceFrameState();
}

class _SurfaceFrameState extends State<SurfaceFrame> {
  bool _hovered = false;

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: AnimatedContainer(
        duration: AgentUiTokens.fastDuration,
        curve: AgentUiTokens.silkyCurve,
        padding: widget.padding,
        decoration: AgentUiTokens.frameDecoration(hovered: _hovered, radius: widget.radius),
        child: widget.child,
      ),
    );
  }
}

/// Flat concentric interior panel replacing nested shadows with a 0.5px hairline inset.
class SurfaceInset extends StatelessWidget {
  const SurfaceInset({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
    this.radius = AgentUiTokens.radiusInner,
    this.color = AgentUiTokens.surfaceSubtle,
    this.borderColor = AgentUiTokens.hairline,
    this.constraints,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color color;
  final Color borderColor;
  final BoxConstraints? constraints;

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: constraints,
      padding: padding,
      decoration: AgentUiTokens.insetDecoration(
        radius: radius,
        color: color,
        borderColor: borderColor,
      ),
      child: child,
    );
  }
}

enum AgentButtonVariant { primary, secondary, ghost }

/// Compact studio button with tactile press feedback and 0.5px hairline edge.
class AgentButton extends StatelessWidget {
  const AgentButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.trailingIcon,
    this.variant = AgentButtonVariant.secondary,
    this.compact = true,
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final IconData? trailingIcon;
  final AgentButtonVariant variant;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final (bg, fg, border) = switch (variant) {
      AgentButtonVariant.primary => (AgentUiTokens.primary, AgentUiTokens.onPrimary, null),
      AgentButtonVariant.secondary => (AgentUiTokens.surface, AgentUiTokens.fg, AgentUiTokens.hairlineStrong),
      AgentButtonVariant.ghost => (Colors.transparent, AgentUiTokens.fgMuted, null),
    };

    return Material(
      color: bg,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(compact ? 6 : AgentUiTokens.radiusControl),
        side: border == null ? BorderSide.none : BorderSide(color: border, width: 0.5),
      ),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(compact ? 6 : AgentUiTokens.radiusControl),
        hoverColor: variant == AgentButtonVariant.primary
            ? const Color(0x18FFFFFF)
            : AgentUiTokens.surfaceHover,
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: compact ? 8.5 : 10.5,
            vertical: compact ? 4.5 : 6.0,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (icon != null) ...[
                Icon(icon, size: 12.5, color: fg),
                const SizedBox(width: 4.5),
              ],
              Text(
                label,
                style: TextStyle(
                  fontSize: compact ? 11.2 : 11.8,
                  fontWeight: FontWeight.w500,
                  height: 1.2,
                  color: fg,
                ),
              ),
              if (trailingIcon != null) ...[
                const SizedBox(width: 4.5),
                Icon(trailingIcon, size: 11.5, color: fg),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// Shadow-safe smooth accordion fold matching the affectUI grid-row transition.
class AgentFoldPanel extends StatelessWidget {
  const AgentFoldPanel({
    super.key,
    required this.open,
    required this.child,
    this.duration = AgentUiTokens.mediumDuration,
  });

  final bool open;
  final Widget child;
  final Duration duration;

  @override
  Widget build(BuildContext context) {
    return ClipRect(
      child: AnimatedSize(
        duration: duration,
        curve: AgentUiTokens.silkyCurve,
        alignment: Alignment.topCenter,
        child: AnimatedOpacity(
          duration: Duration(milliseconds: (duration.inMilliseconds * 0.72).round()),
          curve: Curves.easeOut,
          opacity: open ? 1.0 : 0.0,
          child: open ? child : const SizedBox(width: double.infinity, height: 0),
        ),
      ),
    );
  }
}

/// Animated circular check indicator with crisp 0.5px hairline unchecked state.
class AgentCheckCircle extends StatelessWidget {
  const AgentCheckCircle({
    super.key,
    required this.checked,
    this.size = 16,
    this.fillColor = AgentUiTokens.blue,
  });

  final bool checked;
  final double size;
  final Color fillColor;

  @override
  Widget build(BuildContext context) {
    return AnimatedContainer(
      duration: AgentUiTokens.fastDuration,
      curve: AgentUiTokens.silkyCurve,
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: checked ? fillColor : Colors.transparent,
        border: checked ? null : Border.all(color: AgentUiTokens.hairlineStrong, width: 1.0),
      ),
      child: AnimatedScale(
        duration: AgentUiTokens.fastDuration,
        curve: AgentUiTokens.silkyCurve,
        scale: checked ? 1.0 : 0.0,
        child: Icon(Icons.check_rounded, size: size * 0.68, color: Colors.white),
      ),
    );
  }
}

/// Calm 8-ray optical spinner drawn with CustomPainter (zero rotational jitter).
class AgentRaySpinner extends StatefulWidget {
  const AgentRaySpinner({
    super.key,
    this.size = 14,
    this.color = AgentUiTokens.fgMuted,
  });

  final double size;
  final Color color;

  @override
  State<AgentRaySpinner> createState() => _AgentRaySpinnerState();
}

class _AgentRaySpinnerState extends State<AgentRaySpinner> with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 800),
  )..repeat();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (_, __) => CustomPaint(
        size: Size.square(widget.size),
        painter: _RaySpinnerPainter(progress: _controller.value, color: widget.color),
      ),
    );
  }
}

class _RaySpinnerPainter extends CustomPainter {
  const _RaySpinnerPainter({required this.progress, required this.color});

  final double progress;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final outer = size.width * 0.42;
    final inner = size.width * 0.21;
    final paint = Paint()
      ..strokeCap = StrokeCap.round
      ..strokeWidth = size.width * 0.11;

    for (var i = 0; i < 8; i++) {
      final angle = (i * math.pi) / 4 - math.pi / 2;
      final phase = (progress - i / 8) % 1.0;
      final alpha = (1.0 - (phase * 0.84)).clamp(0.16, 1.0).toDouble();
      paint.color = color.withAlpha((alpha * 255).round());
      final p1 = center + Offset(math.cos(angle) * inner, math.sin(angle) * inner);
      final p2 = center + Offset(math.cos(angle) * outer, math.sin(angle) * outer);
      canvas.drawLine(p1, p2, paint);
    }
  }

  @override
  bool shouldRepaint(_RaySpinnerPainter oldDelegate) =>
      oldDelegate.progress != progress || oldDelegate.color != color;
}
