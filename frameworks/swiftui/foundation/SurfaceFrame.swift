import SwiftUI

// MARK: - SurfaceFrame (0.5pt Hairline Card Container & Modifier)

public struct SurfaceFrameModifier: ViewModifier {
    var cornerRadius: CGFloat
    var padding: EdgeInsets

    public init(
        cornerRadius: CGFloat = AgentUI.Radius.frame,
        padding: EdgeInsets = EdgeInsets(top: 20, leading: 20, bottom: 20, trailing: 20)
    ) {
        self.cornerRadius = cornerRadius
        self.padding = padding
    }

    public func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(AgentUI.ColorToken.surface)
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
            )
            .shadow(color: Color.black.opacity(0.045), radius: 2, x: 0, y: 1)
            .shadow(color: Color.black.opacity(0.035), radius: 8, x: 0, y: 3)
    }
}

public struct SurfaceFrame<Content: View>: View {
    private let cornerRadius: CGFloat
    private let padding: EdgeInsets
    private let content: Content

    public init(
        cornerRadius: CGFloat = AgentUI.Radius.frame,
        padding: EdgeInsets = EdgeInsets(top: 20, leading: 20, bottom: 20, trailing: 20),
        @ViewBuilder content: () -> Content
    ) {
        self.cornerRadius = cornerRadius
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        content.modifier(SurfaceFrameModifier(cornerRadius: cornerRadius, padding: padding))
    }
}

// MARK: - SurfaceInset (Flat 0.5pt Hairline Interior Region)

public struct SurfaceInsetModifier: ViewModifier {
    var cornerRadius: CGFloat
    var padding: EdgeInsets

    public init(
        cornerRadius: CGFloat = AgentUI.Radius.inner,
        padding: EdgeInsets = EdgeInsets(top: 10, leading: 12, bottom: 10, trailing: 12)
    ) {
        self.cornerRadius = cornerRadius
        self.padding = padding
    }

    public func body(content: Content) -> some View {
        content
            .padding(padding)
            .background(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(AgentUI.ColorToken.surfaceSubtle)
            )
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
            )
    }
}

public struct SurfaceInset<Content: View>: View {
    private let cornerRadius: CGFloat
    private let padding: EdgeInsets
    private let content: Content

    public init(
        cornerRadius: CGFloat = AgentUI.Radius.inner,
        padding: EdgeInsets = EdgeInsets(top: 10, leading: 12, bottom: 10, trailing: 12),
        @ViewBuilder content: () -> Content
    ) {
        self.cornerRadius = cornerRadius
        self.padding = padding
        self.content = content()
    }

    public var body: some View {
        content.modifier(SurfaceInsetModifier(cornerRadius: cornerRadius, padding: padding))
    }
}

public extension View {
    func surfaceFrame(
        cornerRadius: CGFloat = AgentUI.Radius.frame,
        padding: EdgeInsets = EdgeInsets(top: 20, leading: 20, bottom: 20, trailing: 20)
    ) -> some View {
        modifier(SurfaceFrameModifier(cornerRadius: cornerRadius, padding: padding))
    }

    func surfaceInset(
        cornerRadius: CGFloat = AgentUI.Radius.inner,
        padding: EdgeInsets = EdgeInsets(top: 10, leading: 12, bottom: 10, trailing: 12)
    ) -> some View {
        modifier(SurfaceInsetModifier(cornerRadius: cornerRadius, padding: padding))
    }
}

// MARK: - Quiet Studio Micro Primitives

public struct AgentHairline: View {
    public var color: Color = AgentUI.ColorToken.hairline
    public init(color: Color = AgentUI.ColorToken.hairline) { self.color = color }
    public var body: some View { Rectangle().fill(color).frame(height: 0.5) }
}

public enum AgentButtonVariant {
    case primary, secondary, ghost
}

public struct AgentActionButtonStyle: ButtonStyle {
    public var variant: AgentButtonVariant = .secondary
    public var compact: Bool = true

    public init(variant: AgentButtonVariant = .secondary, compact: Bool = true) {
        self.variant = variant
        self.compact = compact
    }

    public func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: compact ? 11.5 : 12, weight: .medium))
            .padding(.horizontal, compact ? 9 : 11)
            .padding(.vertical, compact ? 5 : 6.5)
            .foregroundStyle(foregroundColor)
            .background(
                RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                    .fill(backgroundColor(pressed: configuration.isPressed))
            )
            .overlay(
                RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                    .strokeBorder(borderColor, lineWidth: variant == .secondary ? 0.5 : 0)
            )
            .scaleEffect(configuration.isPressed ? 0.975 : 1.0)
            .animation(AgentUI.Motion.snappy, value: configuration.isPressed)
    }

    private var foregroundColor: Color {
        switch variant {
        case .primary: return AgentUI.ColorToken.onPrimary
        case .secondary: return AgentUI.ColorToken.fg
        case .ghost: return AgentUI.ColorToken.fgMuted
        }
    }

    private func backgroundColor(pressed: Bool) -> Color {
        switch variant {
        case .primary: return AgentUI.ColorToken.primary.opacity(pressed ? 0.88 : 1.0)
        case .secondary: return pressed ? AgentUI.ColorToken.surfaceHover : AgentUI.ColorToken.surface
        case .ghost: return pressed ? AgentUI.ColorToken.surfaceHover : Color.clear
        }
    }

    private var borderColor: Color {
        variant == .secondary ? AgentUI.ColorToken.hairlineStrong : .clear
    }
}

/// 8-ray optical spinner (quiet opacity wave, zero rotation jitter).
public struct AgentRaySpinner: View {
    public var size: CGFloat = 14
    public var color: Color = AgentUI.ColorToken.blue

    public init(size: CGFloat = 14, color: Color = AgentUI.ColorToken.blue) {
        self.size = size
        self.color = color
    }

    public var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { timeline in
            let phase = timeline.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 0.8) / 0.8
            ZStack {
                ForEach(0..<8, id: \.self) { index in
                    let step = (phase - Double(index) / 8.0 + 1.0).truncatingRemainder(dividingBy: 1.0)
                    let opacity = max(0.18, 1.0 - step * 0.84)
                    Capsule()
                        .fill(color.opacity(opacity))
                        .frame(width: max(1.4, size * 0.12), height: size * 0.28)
                        .offset(y: -size * 0.32)
                        .rotationEffect(.degrees(Double(index) * 45))
                }
            }
            .frame(width: size, height: size)
        }
        .accessibilityHidden(true)
    }
}

/// Self-filling status circle badge with micro spring pop.
public struct AgentCheckCircle: View {
    public var checked: Bool
    public var size: CGFloat = 16
    public var tint: Color = AgentUI.ColorToken.blue

    public init(checked: Bool, size: CGFloat = 16, tint: Color = AgentUI.ColorToken.blue) {
        self.checked = checked
        self.size = size
        self.tint = tint
    }

    public var body: some View {
        ZStack {
            Circle()
                .fill(checked ? tint : Color.clear)
                .overlay(
                    Circle()
                        .strokeBorder(checked ? Color.clear : AgentUI.ColorToken.hairlineStrong, lineWidth: 1)
                )

            if checked {
                Image(systemName: "checkmark")
                    .font(.system(size: size * 0.54, weight: .bold))
                    .foregroundStyle(.white)
                    .transition(.scale(scale: 0.5).combined(with: .opacity))
            }
        }
        .frame(width: size, height: size)
        .scaleEffect(checked ? 1.0 : 0.94)
        .animation(AgentUI.Motion.microPop, value: checked)
    }
}

/// Copy <-> Check micro-morph chip with automatic 1.6s reset.
public struct AgentCopyChip: View {
    public let text: String
    public var label: String = "Copy"
    public var copiedLabel: String = "Copied"
    @State private var copied = false

    public init(text: String, label: String = "Copy", copiedLabel: String = "Copied") {
        self.text = text
        self.label = label
        self.copiedLabel = copiedLabel
    }

    public var body: some View {
        Button {
            AgentUI.Clipboard.copy(text)
            withAnimation(AgentUI.Motion.snappy) { copied = true }
            Task { @MainActor in
                try? await Task.sleep(for: .seconds(1.6))
                withAnimation(AgentUI.Motion.snappy) { copied = false }
            }
        } label: {
            HStack(spacing: 4) {
                Image(systemName: copied ? "checkmark" : "doc.on.doc")
                    .font(.system(size: 10.5, weight: .semibold))
                    .foregroundStyle(copied ? AgentUI.ColorToken.green : AgentUI.ColorToken.fgMuted)
                    .contentTransition(.symbolEffect(.replace))
                Text(copied ? copiedLabel : label)
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(copied ? AgentUI.ColorToken.green : AgentUI.ColorToken.fgMuted)
            }
            .padding(.horizontal, 7)
            .padding(.vertical, 4)
            .background(
                RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                    .fill(copied ? AgentUI.ColorToken.green.opacity(0.08) : Color.clear)
            )
        }
        .buttonStyle(.plain)
    }
}
