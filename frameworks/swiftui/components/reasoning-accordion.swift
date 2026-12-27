import SwiftUI

// MARK: - Reasoning Accordion View

public struct ReasoningAccordionView: View {
    private struct ThoughtStep: Identifiable {
        let id: Int
        let phase: String
        let detail: String
        let elapsed: Double
    }

    private enum Phase {
        case thinking, answering, done
    }

    private static let thoughtSteps: [ThoughtStep] = [
        ThoughtStep(
            id: 0,
            phase: "Comparing 5 competitor tiers",
            detail: "Comparing annual vs. monthly conversion rates across the 5 competitor tiers…",
            elapsed: 0.6
        ),
        ThoughtStep(
            id: 1,
            phase: "Checking Stripe proration rules",
            detail: "Checking Stripe proration rules when WELCOME20 stacks with annual billing…",
            elapsed: 1.9
        ),
        ThoughtStep(
            id: 2,
            phase: "Drafting tier positioning",
            detail: "Drafting concise tier positioning that keeps enterprise custom-quoted.",
            elapsed: 3.2
        ),
    ]

    private static let answerText =
        "Lead with annual savings (20% off) in the billing toggle while keeping monthly pricing transparent below. Apply WELCOME20 after annual proration so checkout totals match the quoted $79/mo."

    @State private var phase: Phase = .thinking
    @State private var visibleThoughts = 1
    @State private var isExpanded = true
    @State private var answerChars = 0
    @State private var thoughtSec = 0.6
    @State private var runID = UUID()

    public init() {}

    private var isThinking: Bool { phase == .thinking }
    private var isDone: Bool { phase == .done }

    private var currentHeaderLabel: String {
        if isThinking {
            let idx = min(max(0, visibleThoughts - 1), Self.thoughtSteps.count - 1)
            return Self.thoughtSteps[idx].phase
        }
        return String(format: "Thought for %.1fs", thoughtSec)
    }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 14) {
                headerRow
                traceInsetBlock
                AgentHairline()
                answerSection
            }
        }
        .task(id: runID) {
            await runReasoningSequence()
        }
    }

    // MARK: Subviews

    private var headerRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "brain")
                .font(.system(size: 13))
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            Text("Reasoning Accordion")
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            Spacer()

            if isDone {
                AgentCopyChip(text: Self.answerText, label: "Copy")
                    .transition(.scale(scale: 0.94).combined(with: .opacity))
            }

            Button {
                replay()
            } label: {
                Label("Replay", systemImage: "arrow.counterclockwise")
            }
            .buttonStyle(AgentActionButtonStyle(variant: .ghost))
        }
        .animation(AgentUI.Motion.snappy, value: isDone)
    }

    private var traceInsetBlock: some View {
        SurfaceInset(padding: EdgeInsets(top: 10, leading: 13, bottom: 10, trailing: 13)) {
            VStack(alignment: .leading, spacing: 0) {
                Button {
                    withAnimation(AgentUI.Motion.calm) {
                        isExpanded.toggle()
                    }
                } label: {
                    HStack(spacing: 8) {
                        if isThinking {
                            AgentRaySpinner(size: 13, color: AgentUI.ColorToken.fgMuted)
                                .transition(.scale(scale: 0.8).combined(with: .opacity))
                        } else {
                            Image(systemName: "chevron.right")
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                .rotationEffect(.degrees(isExpanded ? 90 : 0))
                                .transition(.scale(scale: 0.8).combined(with: .opacity))
                        }

                        Text(currentHeaderLabel)
                            .id(currentHeaderLabel)
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(isThinking ? AgentUI.ColorToken.fgStrong : AgentUI.ColorToken.fgMuted)
                            .lineLimit(1)
                            .transition(.asymmetric(
                                insertion: .opacity.combined(with: .offset(y: 6)),
                                removal: .opacity.combined(with: .offset(y: -6))
                            ))

                        if isThinking {
                            Text(String(format: "%.1fs", thoughtSec))
                                .agentNumericText(size: 10.5, weight: .medium)
                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(
                                    RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                        .fill(AgentUI.ColorToken.surfaceMuted)
                                )
                                .transition(.opacity)
                        }

                        Spacer(minLength: 6)

                        HStack(spacing: 5) {
                            if isDone {
                                AgentCheckCircle(checked: true, size: 12, tint: AgentUI.ColorToken.green)
                            }
                            Text(isExpanded ? "Hide" : "Show trace")
                                .font(.system(size: 11))
                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                        }
                    }
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)

                if isExpanded {
                    VStack(alignment: .leading, spacing: 7) {
                        ForEach(Self.thoughtSteps.prefix(visibleThoughts)) { step in
                            let isLatest = isThinking && step.id == visibleThoughts - 1
                            Text(step.detail)
                                .font(.system(size: 11.5))
                                .lineSpacing(3)
                                .foregroundStyle(isLatest ? AgentUI.ColorToken.fgMuted : AgentUI.ColorToken.fgSubtle)
                                .transition(.opacity.combined(with: .offset(y: -3)))
                        }
                    }
                    .padding(.leading, 12)
                    .padding(.top, 10)
                    .padding(.bottom, 2)
                    .overlay(alignment: .leading) {
                        Rectangle()
                            .fill(AgentUI.ColorToken.hairlineStrong)
                            .frame(width: 1)
                            .padding(.top, 10)
                    }
                    .transition(.opacity.combined(with: .scale(scale: 0.98, anchor: .top)))
                }
            }
        }
        .animation(AgentUI.Motion.calm, value: isExpanded)
        .animation(AgentUI.Motion.snappy, value: visibleThoughts)
    }

    private var answerSection: some View {
        Group {
            if answerChars > 0 {
                let prefix = String(Self.answerText.prefix(answerChars))
                HStack(alignment: .bottom, spacing: 0) {
                    Text(prefix + (phase == .answering ? "▎" : ""))
                        .font(.system(size: 13))
                        .lineSpacing(4)
                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            } else {
                Text("Synthesizing final recommendation…")
                    .font(.system(size: 12))
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .frame(minHeight: 62, alignment: .topLeading)
    }

    // MARK: Async Streaming Progression

    private func replay() {
        withAnimation(AgentUI.Motion.calm) {
            phase = .thinking
            visibleThoughts = 1
            isExpanded = true
            answerChars = 0
            thoughtSec = Self.thoughtSteps[0].elapsed
        }
        runID = UUID()
    }

    @MainActor
    private func runReasoningSequence() async {
        for idx in 1..<Self.thoughtSteps.count {
            try? await Task.sleep(for: .milliseconds(1400))
            guard !Task.isCancelled else { return }
            withAnimation(AgentUI.Motion.calm) {
                visibleThoughts = idx + 1
                thoughtSec = Self.thoughtSteps[idx].elapsed
            }
        }

        try? await Task.sleep(for: .milliseconds(1300))
        guard !Task.isCancelled else { return }

        withAnimation(AgentUI.Motion.calm) {
            thoughtSec = 3.8
            phase = .answering
            isExpanded = false
        }

        let total = Self.answerText.count
        while answerChars < total && !Task.isCancelled {
            try? await Task.sleep(for: .milliseconds(26))
            answerChars = min(total, answerChars + 3)
        }

        guard !Task.isCancelled else { return }
        withAnimation(AgentUI.Motion.snappy) {
            phase = .done
        }
    }
}

#Preview {
    ReasoningAccordionView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
