import SwiftUI

// MARK: - Dynamic Status Island View

public struct DynamicStatusIslandView: View {
    public enum IslandMode: String, CaseIterable, Identifiable {
        case idle, running, approval, done
        public var id: String { rawValue }

        var tabTitle: String {
            switch self {
            case .idle: return "Idle"
            case .running: return "Running"
            case .approval: return "Approval"
            case .done: return "Complete"
            }
        }

        var statusLabel: String {
            switch self {
            case .idle: return "All agents idle"
            case .running: return "3 agents running"
            case .approval: return "Writer needs approval"
            case .done: return "Pricing launch ready"
            }
        }
    }

    @State private var mode: IslandMode = .running
    @State private var isExpanded = false
    @Namespace private var tabNamespace

    public init() {}

    private var canExpand: Bool { mode != .idle }
    private var showTray: Bool { isExpanded && canExpand }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 16) {
                headerRow
                islandStage
            }
        }
    }

    // MARK: Subviews

    private var headerRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "circle.dotted.circle")
                .font(.system(size: 13))
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            Text("Dynamic Status Island")
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            Spacer(minLength: 8)

            // Concentric segmented mode switcher
            HStack(spacing: 2) {
                ForEach(IslandMode.allCases) { item in
                    Button {
                        withAnimation(AgentUI.Motion.calm) {
                            mode = item
                            if item == .idle { isExpanded = false }
                        }
                    } label: {
                        Text(item.tabTitle)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(mode == item ? AgentUI.ColorToken.fgStrong : AgentUI.ColorToken.fgSubtle)
                            .padding(.horizontal, 8)
                            .padding(.vertical, 4)
                            .background {
                                if mode == item {
                                    RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                        .fill(AgentUI.ColorToken.surface)
                                        .overlay(
                                            RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                                .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
                                        )
                                        .matchedGeometryEffect(id: "island-tab", in: tabNamespace)
                                }
                            }
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(3)
            .background(
                RoundedRectangle(cornerRadius: AgentUI.Radius.inner, style: .continuous)
                    .fill(AgentUI.ColorToken.surfaceSubtle)
            )
            .overlay(
                RoundedRectangle(cornerRadius: AgentUI.Radius.inner, style: .continuous)
                    .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
            )
        }
    }

    private var islandStage: some View {
        SurfaceInset(padding: EdgeInsets(top: 22, leading: 16, bottom: 18, trailing: 16)) {
            VStack(spacing: 12) {
                morphingPill
                Text(mode == .idle ? "Standing by — select a live state above" : "Tap the pill to expand or switch states above")
                    .font(.system(size: 11))
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            }
            .frame(maxWidth: .infinity, minHeight: 146)
        }
    }

    private var morphingPill: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                guard canExpand else { return }
                withAnimation(AgentUI.Motion.calm) {
                    isExpanded.toggle()
                }
            } label: {
                HStack(spacing: 10) {
                    HStack(spacing: 8) {
                        statusIcon
                            .frame(width: 16, height: 16)

                        Text(mode.statusLabel)
                            .id(mode)
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(pillLabelColor)
                            .lineLimit(1)
                            .transition(.opacity.combined(with: .offset(y: 4)))
                    }

                    Spacer(minLength: 8)

                    HStack(spacing: 7) {
                        if mode == .running {
                            Text("$1.51")
                                .agentNumericText(size: 10.5, weight: .medium)
                                .foregroundStyle(Color.white.opacity(0.75))
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(
                                    RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                        .fill(Color.white.opacity(0.09))
                                )
                                .transition(.opacity.combined(with: .offset(x: 4)))
                        }

                        if canExpand {
                            Image(systemName: "chevron.down")
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundStyle(Color.white.opacity(0.55))
                                .rotationEffect(.degrees(showTray ? 180 : 0))
                        }
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 9)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)

            if showTray {
                Rectangle()
                    .fill(AgentUI.ColorToken.islandHairline)
                    .frame(height: 0.5)

                trayContent
                    .padding(14)
                    .transition(.opacity.combined(with: .offset(y: 4)))
            }
        }
        .frame(width: showTray ? 304 : nil)
        .frame(minWidth: showTray ? 304 : 186)
        .background(
            RoundedRectangle(cornerRadius: showTray ? 14 : 20, style: .continuous)
                .fill(AgentUI.ColorToken.islandBg)
        )
        .overlay(
            RoundedRectangle(cornerRadius: showTray ? 14 : 20, style: .continuous)
                .strokeBorder(AgentUI.ColorToken.islandHairline, lineWidth: 0.5)
        )
        .shadow(color: Color.black.opacity(0.28), radius: 16, x: 0, y: 8)
        .animation(AgentUI.Motion.calm, value: showTray)
        .animation(AgentUI.Motion.calm, value: mode)
    }

    @ViewBuilder
    private var statusIcon: some View {
        switch mode {
        case .idle:
            Circle()
                .fill(AgentUI.ColorToken.zinc)
                .frame(width: 7, height: 7)
        case .running:
            AgentRaySpinner(size: 13, color: Color(red: 0.31, green: 0.69, blue: 1.0))
        case .approval:
            Image(systemName: "bell.fill")
                .font(.system(size: 12))
                .foregroundStyle(AgentUI.ColorToken.amber)
        case .done:
            AgentCheckCircle(checked: true, size: 15, tint: AgentUI.ColorToken.green)
        }
    }

    @ViewBuilder
    private var trayContent: some View {
        switch mode {
        case .running:
            VStack(spacing: 7) {
                HStack {
                    Text("Researcher").foregroundStyle(.white)
                    Spacer()
                    Text("Done")
                        .font(.system(size: 10.5, weight: .medium))
                        .foregroundStyle(AgentUI.ColorToken.green)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(RoundedRectangle(cornerRadius: 5).fill(AgentUI.ColorToken.green.opacity(0.16)))
                }
                HStack {
                    Text("Coder").foregroundStyle(.white)
                    Spacer()
                    Text("Running · 38s")
                        .agentNumericText(size: 11, weight: .regular)
                        .foregroundStyle(Color.white.opacity(0.68))
                }
                HStack {
                    Text("Tester").foregroundStyle(.white)
                    Spacer()
                    Text("Running · 12s")
                        .agentNumericText(size: 11, weight: .regular)
                        .foregroundStyle(Color.white.opacity(0.68))
                }
            }
            .font(.system(size: 11.5))

        case .approval:
            VStack(alignment: .leading, spacing: 10) {
                Text("Highlight 20% annual savings in the Pro tier hero headline?")
                    .font(.system(size: 11.5))
                    .foregroundStyle(Color.white.opacity(0.88))
                    .lineSpacing(3)

                HStack(spacing: 8) {
                    Spacer()
                    Button("Later") {
                        withAnimation(AgentUI.Motion.calm) { isExpanded = false }
                    }
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(Color.white.opacity(0.65))
                    .padding(.horizontal, 9)
                    .padding(.vertical, 5)
                    .buttonStyle(.plain)

                    Button {
                        withAnimation(AgentUI.Motion.calm) {
                            mode = .done
                            isExpanded = false
                        }
                    } label: {
                        Label("Approve", systemImage: "checkmark")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(.black)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(RoundedRectangle(cornerRadius: 6, style: .continuous).fill(.white))
                    }
                    .buttonStyle(.plain)
                }
            }

        case .done:
            HStack {
                Text("8 agents settled · 42/42 specs passed")
                    .font(.system(size: 11.5))
                    .foregroundStyle(Color.white.opacity(0.80))
                Spacer()
                Text("$2.15")
                    .agentNumericText(size: 10.5, weight: .medium)
                    .foregroundStyle(Color.white.opacity(0.65))
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(RoundedRectangle(cornerRadius: 5).fill(Color.white.opacity(0.09)))
            }

        case .idle:
            EmptyView()
        }
    }

    private var pillLabelColor: Color {
        switch mode {
        case .approval: return Color(red: 0.99, green: 0.87, blue: 0.54)
        case .idle: return Color.white.opacity(0.55)
        case .running, .done: return .white
        }
    }
}

#Preview {
    DynamicStatusIslandView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
