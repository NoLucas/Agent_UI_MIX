import SwiftUI

// MARK: - Token & Cost Meter View

public struct TokenCostMeterView: View {
    private struct Segment: Identifiable {
        let id: String
        let label: String
        let tokens: Int
        let color: Color
    }

    private let maxContext = 200_000
    @State private var isCompacted = false
    @State private var highlightedID: String?

    public init() {}

    private var segments: [Segment] {
        [
            Segment(id: "sys", label: "System", tokens: 6_400, color: AgentUI.ColorToken.zinc),
            Segment(id: "tools", label: "Tools", tokens: 18_200, color: AgentUI.ColorToken.violet),
            Segment(id: "hist", label: "History", tokens: isCompacted ? 21_500 : 108_400, color: AgentUI.ColorToken.blue),
            Segment(id: "out", label: "Output", tokens: 14_800, color: AgentUI.ColorToken.green),
        ]
    }

    private var totalTokens: Int {
        segments.reduce(0) { $0 + $1.tokens }
    }

    private var usedPct: Int {
        Int((Double(totalTokens) / Double(maxContext) * 100.0).rounded())
    }

    private var costUsd: Double {
        isCompacted ? 0.64 : 1.84
    }

    private var cacheHitPct: Int {
        isCompacted ? 91 : 78
    }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 14) {
                headerRow
                kpiStrip
                stackedBar
                AgentHairline()
                    .padding(.top, 2)
                breakdownGrid
            }
        }
    }

    // MARK: Subviews

    private var headerRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "gauge.medium")
                .font(.system(size: 13))
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            Text("Token & Cost Meter")
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            Spacer()

            Button {
                withAnimation(AgentUI.Motion.chart) {
                    isCompacted.toggle()
                }
            } label: {
                Label(
                    isCompacted ? "Restore full" : "Compact context",
                    systemImage: isCompacted ? "arrow.counterclockwise" : "arrow.down.right.and.arrow.up.left"
                )
            }
            .buttonStyle(AgentActionButtonStyle(variant: isCompacted ? .ghost : .secondary))
        }
    }

    private var kpiStrip: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 3) {
                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Text("\(Int((Double(totalTokens) / 1000.0).rounded()))k")
                        .agentNumericText(size: 22, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                    Text("/ 200k tokens (\(usedPct)%)")
                        .agentNumericText(size: 12, weight: .regular)
                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                }

                Text(
                    isCompacted
                        ? "Summarized 28 older turns · 86.9k tokens freed"
                        : "Approaching 75% soft compaction threshold"
                )
                .font(.system(size: 11.5))
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            }

            Spacer()

            VStack(alignment: .trailing, spacing: 3) {
                Text(String(format: "$%.2f", costUsd))
                    .agentNumericText(size: 16, weight: .medium)
                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                Text("\(cacheHitPct)% cached")
                    .agentNumericText(size: 11, weight: .regular)
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            }
        }
        .animation(AgentUI.Motion.snappy, value: isCompacted)
    }

    private var stackedBar: some View {
        GeometryReader { proxy in
            let innerWidth = max(0, proxy.size.width - 3 - CGFloat(segments.count - 1) * 2)
            HStack(spacing: 2) {
                ForEach(segments) { seg in
                    let fraction = Double(seg.tokens) / Double(maxContext)
                    let isDimmed = highlightedID != nil && highlightedID != seg.id
                    Capsule()
                        .fill(seg.color.opacity(0.84))
                        .frame(width: max(4, innerWidth * fraction))
                        .opacity(isDimmed ? 0.35 : 1.0)
                        .onHover { hovering in
                            withAnimation(AgentUI.Motion.snappy) {
                                highlightedID = hovering ? seg.id : (highlightedID == seg.id ? nil : highlightedID)
                            }
                        }
                        .onTapGesture {
                            withAnimation(AgentUI.Motion.snappy) {
                                highlightedID = (highlightedID == seg.id) ? nil : seg.id
                            }
                        }
                }
                Spacer(minLength: 0)
            }
            .padding(1.5)
            .background(Capsule().fill(AgentUI.ColorToken.surfaceMuted))
            .animation(AgentUI.Motion.chart, value: isCompacted)
        }
        .frame(height: 10)
    }

    private var breakdownGrid: some View {
        let columns = [GridItem(.adaptive(minimum: 84), spacing: 6)]
        return LazyVGrid(columns: columns, spacing: 6) {
            ForEach(segments) { seg in
                let isActive = highlightedID == seg.id
                VStack(alignment: .leading, spacing: 4) {
                    HStack(spacing: 5) {
                        Circle()
                            .fill(seg.color)
                            .frame(width: 7, height: 7)
                        Text(seg.label)
                            .font(.system(size: 11))
                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    }
                    Text(String(format: "%.1fk", Double(seg.tokens) / 1000.0))
                        .agentNumericText(size: 12.5, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 10)
                .padding(.vertical, 8)
                .background(
                    RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                        .fill(isActive ? AgentUI.ColorToken.surfaceHover : AgentUI.ColorToken.surfaceSubtle)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                        .strokeBorder(isActive ? AgentUI.ColorToken.hairlineStrong : Color.clear, lineWidth: 0.5)
                )
                .onHover { hovering in
                    withAnimation(AgentUI.Motion.snappy) {
                        highlightedID = hovering ? seg.id : (highlightedID == seg.id ? nil : highlightedID)
                    }
                }
                .onTapGesture {
                    withAnimation(AgentUI.Motion.snappy) {
                        highlightedID = (highlightedID == seg.id) ? nil : seg.id
                    }
                }
            }
        }
        .animation(AgentUI.Motion.snappy, value: isCompacted)
    }
}

#Preview {
    TokenCostMeterView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
