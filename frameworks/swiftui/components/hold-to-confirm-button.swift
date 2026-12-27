import SwiftUI

// MARK: - Hold To Confirm Button View

public struct HoldToConfirmButtonView: View {
    private struct CacheBucket: Identifiable {
        let id: String
        let label: String
        let sizeMb: Int
        let entries: Int
    }

    private static let buckets: [CacheBucket] = [
        CacheBucket(id: "kv", label: "KV Embeddings", sizeMb: 248, entries: 860),
        CacheBucket(id: "tools", label: "Tool Outputs", sizeMb: 112, entries: 410),
        CacheBucket(id: "prompts", label: "Prompt Prefix", sizeMb: 58, entries: 150),
    ]

    private let holdDurationSec: Double = 1.0
    private var totalMb: Int { Self.buckets.reduce(0) { $0 + $1.sizeMb } }
    private var totalEntries: Int { Self.buckets.reduce(0) { $0 + $1.entries } }

    @State private var isHolding = false
    @State private var progress: Double = 0
    @State private var isPurged = false
    @State private var releasedEarly = false
    @State private var holdTask: Task<Void, Never>?
    @State private var hintTask: Task<Void, Never>?

    public init() {}

    private var progressPct: Int { Int((progress * 100).rounded()) }
    private var remainingSec: Double { max(0, (1.0 - progress) * holdDurationSec) }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 14) {
                headerRow
                cacheFootprintStrip

                if !isPurged {
                    armedHoldSection
                        .transition(.opacity.combined(with: .offset(y: 4)))
                } else {
                    purgedConfirmationBanner
                        .transition(.opacity.combined(with: .scale(scale: 0.98)))
                }
            }
        }
        .animation(AgentUI.Motion.snappy, value: isPurged)
        .onDisappear {
            holdTask?.cancel()
            hintTask?.cancel()
        }
    }

    // MARK: Subviews

    private var headerRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "cylinder.split.1x2")
                .font(.system(size: 13))
                .foregroundStyle(AgentUI.ColorToken.fgMuted)
            Text("Agent Runtime Cache")
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            Spacer()

            Text("\(isPurged ? 0 : totalMb) MB")
                .agentNumericText(size: 11, weight: .medium)
                .foregroundStyle(isPurged ? AgentUI.ColorToken.green : AgentUI.ColorToken.fgMuted)
                .padding(.horizontal, 8)
                .padding(.vertical, 3)
                .background(
                    Capsule()
                        .fill(isPurged ? AgentUI.ColorToken.green.opacity(0.10) : AgentUI.ColorToken.surfaceMuted)
                )
        }
    }

    private var cacheFootprintStrip: some View {
        HStack(spacing: 0) {
            ForEach(Array(Self.buckets.enumerated()), id: \.element.id) { idx, bucket in
                VStack(alignment: .leading, spacing: 2) {
                    Text(bucket.label)
                        .font(.system(size: 10.5))
                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                        .lineLimit(1)
                    Text("\(isPurged ? 0 : bucket.sizeMb) MB")
                        .agentNumericText(size: 12, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 11)
                .padding(.vertical, 8)

                if idx < Self.buckets.count - 1 {
                    Rectangle()
                        .fill(AgentUI.ColorToken.hairline)
                        .frame(width: 0.5)
                }
            }
        }
        .background(
            RoundedRectangle(cornerRadius: AgentUI.Radius.panel, style: .continuous)
                .fill(AgentUI.ColorToken.surfaceSubtle)
        )
        .overlay(
            RoundedRectangle(cornerRadius: AgentUI.Radius.panel, style: .continuous)
                .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
        )
    }

    private var armedHoldSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: AgentUI.Radius.panel, style: .continuous)
                    .fill(isHolding ? AgentUI.ColorToken.red.opacity(0.07) : AgentUI.ColorToken.surfaceSubtle)

                // GPU-composited progress fill + leading edge hairline
                GeometryReader { proxy in
                    let fillWidth = proxy.size.width * progress
                    ZStack(alignment: .trailing) {
                        Rectangle()
                            .fill(AgentUI.ColorToken.red.opacity(0.17))
                        Rectangle()
                            .fill(AgentUI.ColorToken.red.opacity(0.75))
                            .frame(width: 1.5)
                            .opacity(progress > 0.01 ? 1 : 0)
                    }
                    .frame(width: max(0, fillWidth))
                }
                .clipShape(RoundedRectangle(cornerRadius: AgentUI.Radius.panel, style: .continuous))

                HStack(spacing: 8) {
                    Image(systemName: "trash")
                        .font(.system(size: 12.5, weight: .medium))
                        .foregroundStyle(AgentUI.ColorToken.red)
                    Text(isHolding ? "Purging cache… keep holding" : "Hold 1s to purge agent cache")
                        .font(.system(size: 12.5, weight: .medium))
                        .foregroundStyle(AgentUI.ColorToken.red)

                    Spacer()

                    if isHolding {
                        Text("\(progressPct)% · \(String(format: "%.1fs", remainingSec))")
                            .agentNumericText(size: 11, weight: .medium)
                            .foregroundStyle(AgentUI.ColorToken.red.opacity(0.9))
                    } else {
                        Text("Hold")
                            .agentMonoCode(size: 10, weight: .medium)
                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 3)
                            .background(
                                RoundedRectangle(cornerRadius: 4, style: .continuous)
                                    .fill(AgentUI.ColorToken.surface)
                            )
                            .overlay(
                                RoundedRectangle(cornerRadius: 4, style: .continuous)
                                    .strokeBorder(AgentUI.ColorToken.hairline, lineWidth: 0.5)
                            )
                    }
                }
                .padding(.horizontal, 14)
            }
            .frame(height: 44)
            .overlay(
                RoundedRectangle(cornerRadius: AgentUI.Radius.panel, style: .continuous)
                    .strokeBorder(
                        isHolding ? AgentUI.ColorToken.red.opacity(0.36) : AgentUI.ColorToken.hairlineStrong,
                        lineWidth: isHolding ? 1 : 0.5
                    )
            )
            .scaleEffect(isHolding ? 0.978 : 1.0)
            .animation(AgentUI.Motion.snappy, value: isHolding)
            .contentShape(Rectangle())
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { _ in
                        if !isHolding && !isPurged { beginHold() }
                    }
                    .onEnded { _ in
                        cancelHold()
                    }
            )
            .accessibilityLabel("Hold 1 second to purge agent cache")
            .accessibilityAddTraits(.isButton)

            Group {
                if releasedEarly {
                    Text("Released early — hold continuously for 1.0s to confirm")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(AgentUI.ColorToken.amber)
                } else {
                    Text("Clears \(totalEntries.formatted()) cached items · Release anytime to cancel")
                        .agentNumericText(size: 11, weight: .regular)
                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                }
            }
            .animation(AgentUI.Motion.snappy, value: releasedEarly)
        }
    }

    private var purgedConfirmationBanner: some View {
        HStack(spacing: 10) {
            AgentCheckCircle(checked: true, size: 20, tint: AgentUI.ColorToken.green)

            VStack(alignment: .leading, spacing: 1) {
                Text("Agent cache purged")
                    .font(.system(size: 12.5, weight: .medium))
                    .foregroundStyle(AgentUI.ColorToken.green)
                Text("\(totalMb) MB reclaimed · \(totalEntries.formatted()) entries evicted")
                    .agentNumericText(size: 11, weight: .regular)
                    .foregroundStyle(AgentUI.ColorToken.green.opacity(0.82))
            }

            Spacer()

            Button {
                resetState()
            } label: {
                Label("Reset", systemImage: "arrow.counterclockwise")
            }
            .buttonStyle(AgentActionButtonStyle(variant: .secondary))
        }
        .padding(.vertical, 8)
        .padding(.leading, 12)
        .padding(.trailing, 8)
        .background(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(AgentUI.ColorToken.green.opacity(0.08))
        )
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .strokeBorder(AgentUI.ColorToken.green.opacity(0.25), lineWidth: 0.5)
        )
    }

    // MARK: Hold Physics

    @MainActor
    private func beginHold() {
        hintTask?.cancel()
        releasedEarly = false
        isHolding = true
        let start = Date.now

        holdTask?.cancel()
        holdTask = Task { @MainActor in
            while !Task.isCancelled && isHolding {
                let elapsed = Date.now.timeIntervalSince(start)
                let next = min(1.0, elapsed / holdDurationSec)
                progress = next

                if next >= 1.0 {
                    isHolding = false
                    withAnimation(AgentUI.Motion.snappy) {
                        isPurged = true
                    }
                    return
                }
                try? await Task.sleep(for: .milliseconds(16))
            }
        }
    }

    @MainActor
    private func cancelHold() {
        guard isHolding else { return }
        let hadProgress = progress > 0.03 && progress < 1.0
        holdTask?.cancel()
        isHolding = false

        withAnimation(AgentUI.Motion.snappy) {
            progress = 0
        }

        if hadProgress {
            releasedEarly = true
            hintTask?.cancel()
            hintTask = Task { @MainActor in
                try? await Task.sleep(for: .seconds(2.0))
                guard !Task.isCancelled else { return }
                withAnimation(AgentUI.Motion.snappy) { releasedEarly = false }
            }
        }
    }

    private func resetState() {
        holdTask?.cancel()
        hintTask?.cancel()
        withAnimation(AgentUI.Motion.snappy) {
            isPurged = false
            isHolding = false
            progress = 0
            releasedEarly = false
        }
    }
}

#Preview {
    HoldToConfirmButtonView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
