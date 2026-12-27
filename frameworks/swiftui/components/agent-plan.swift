import SwiftUI

// MARK: - Agent Plan Models

public enum AgentPlanStepStatus: Equatable {
    case pending, running, done, failed, skipped
}

public enum AgentPlanPhase: Equatable {
    case review, running, stopped, done, cancelled
}

public struct AgentPlanStep: Identifiable, Equatable {
    public let id: String
    public var title: String
    public var status: AgentPlanStepStatus = .pending
    public var durationSec: Double?
    public var error: String?
    public var targetSec: Double = 1.8

    public init(
        id: String,
        title: String,
        status: AgentPlanStepStatus = .pending,
        durationSec: Double? = nil,
        error: String? = nil,
        targetSec: Double = 1.8
    ) {
        self.id = id
        self.title = title
        self.status = status
        self.durationSec = durationSec
        self.error = error
        self.targetSec = targetSec
    }

    public static let sampleSteps: [AgentPlanStep] = [
        AgentPlanStep(id: "s1", title: "Pull Q3 revenue and ARR", targetSec: 1.5),
        AgentPlanStep(id: "s2", title: "Summarize product launches", targetSec: 1.8),
        AgentPlanStep(id: "s3", title: "Draft the board memo", targetSec: 1.5),
        AgentPlanStep(id: "s4", title: "Build the KPI slides", targetSec: 1.7),
        AgentPlanStep(id: "s5", title: "Send the draft to Maya for review", targetSec: 1.4),
    ]
}

// MARK: - AgentPlanView

public struct AgentPlanView: View {
    public let title: String
    public let estimatedTime: String

    @State private var steps: [AgentPlanStep]
    @State private var phase: AgentPlanPhase = .review
    @State private var elapsedSec: Double = 0
    @State private var failedStep4Once = false
    @State private var isAddingStep = false
    @State private var newStepTitle = ""
    @State private var runnerTask: Task<Void, Never>?

    public init(
        title: String = "Prepare the Q3 board update",
        estimatedTime: String = "~2 min",
        steps: [AgentPlanStep] = AgentPlanStep.sampleSteps
    ) {
        self.title = title
        self.estimatedTime = estimatedTime
        self._steps = State(initialValue: steps)
    }

    private var completedCount: Int {
        steps.filter { $0.status == .done || $0.status == .skipped }.count
    }

    private var runningIndex: Int? {
        steps.firstIndex { $0.status == .running }
    }

    private var failedIndex: Int? {
        steps.firstIndex { $0.status == .failed }
    }

    private var progressRatio: Double {
        guard !steps.isEmpty else { return 0 }
        return max(0.05, Double(completedCount) / Double(steps.count))
    }

    private var progressColor: Color {
        switch phase {
        case .stopped: return AgentUI.ColorToken.red
        case .done: return AgentUI.ColorToken.green
        default: return AgentUI.ColorToken.blue
        }
    }

    public var body: some View {
        SurfaceFrame(padding: EdgeInsets(top: 18, leading: 0, bottom: 0, trailing: 0)) {
            VStack(alignment: .leading, spacing: 0) {
                headerSection
                    .padding(.horizontal, 20)
                    .padding(.bottom, 10)

                stepsSection
                    .padding(.horizontal, 12)
                    .padding(.vertical, 4)

                AgentHairline()
                    .padding(.top, 8)

                footerSection
                    .padding(.horizontal, 20)
                    .padding(.vertical, 12)
            }
        }
        .onDisappear { runnerTask?.cancel() }
    }

    // MARK: Subviews

    private var headerSection: some View {
        VStack(alignment: .leading, spacing: 5) {
            HStack {
                Label("Plan · \(steps.count) \(steps.count == 1 ? "step" : "steps")", systemImage: "checklist")
                    .font(.system(size: 11.5, weight: .regular))
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    .agentMonospacedDigit()
                Spacer()
                if phase == .review {
                    Text(estimatedTime)
                        .agentNumericText(size: 11, weight: .regular)
                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                } else {
                    Text("\(completedCount)/\(steps.count)")
                        .agentNumericText(size: 11, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.fgMuted)
                }
            }

            Text(title)
                .font(.system(size: 14.5, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            if phase != .review && phase != .cancelled {
                GeometryReader { proxy in
                    ZStack(alignment: .leading) {
                        Capsule().fill(AgentUI.ColorToken.surfaceMuted)
                        Capsule()
                            .fill(progressColor)
                            .frame(width: proxy.size.width * progressRatio)
                    }
                }
                .frame(height: 3.5)
                .padding(.top, 6)
                .animation(AgentUI.Motion.calm, value: progressRatio)
                .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
    }

    private var stepsSection: some View {
        VStack(alignment: .leading, spacing: 2) {
            ForEach(Array(steps.enumerated()), id: \.element.id) { idx, step in
                stepRow(step: step, index: idx)
            }

            if phase == .review {
                addStepControl
                    .padding(.top, 6)
                    .padding(.leading, 8)
            }
        }
    }

    private func stepRow(step: AgentPlanStep, index: Int) -> some View {
        HStack(alignment: .top, spacing: 10) {
            stepMarker(for: step, index: index)
                .frame(width: 16, height: 16)
                .padding(.top, 1.5)

            VStack(alignment: .leading, spacing: 3) {
                HStack(spacing: 8) {
                    if phase == .review {
                        TextField("Step \(index + 1)", text: Binding(
                            get: { steps.first(where: { $0.id == step.id })?.title ?? step.title },
                            set: { newValue in
                                if let i = steps.firstIndex(where: { $0.id == step.id }) {
                                    steps[i].title = newValue
                                }
                            }
                        ))
                        .textFieldStyle(.plain)
                        .font(.system(size: 13))
                        .foregroundStyle(AgentUI.ColorToken.fg)
                    } else {
                        Text(step.title)
                            .font(.system(size: 13, weight: step.status == .running || step.status == .failed ? .medium : .regular))
                            .strikethrough(step.status == .done || step.status == .skipped, color: AgentUI.ColorToken.fgSubtle)
                            .foregroundStyle(stepTitleColor(step.status))
                    }

                    Spacer(minLength: 4)

                    if phase == .review && steps.count > 1 {
                        Button {
                            withAnimation(AgentUI.Motion.snappy) {
                                steps.removeAll { $0.id == step.id }
                            }
                        } label: {
                            Image(systemName: "trash")
                                .font(.system(size: 10.5))
                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("Remove step")
                    } else if let sec = step.durationSec, step.status == .done || step.status == .running {
                        Text(String(format: "%.1fs", sec))
                            .agentNumericText(size: 11, weight: .regular)
                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    } else if step.status == .skipped {
                        Text("Skipped")
                            .font(.system(size: 10.5))
                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    }
                }

                if step.status == .failed, let error = step.error {
                    Text(error)
                        .font(.system(size: 11.5))
                        .foregroundStyle(AgentUI.ColorToken.red)
                        .transition(.opacity.combined(with: .move(edge: .top)))
                }
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 8)
        .background(
            RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                .fill(stepRowBackground(step.status))
        )
        .animation(AgentUI.Motion.snappy, value: step.status)
    }

    @ViewBuilder
    private func stepMarker(for step: AgentPlanStep, index: Int) -> some View {
        switch step.status {
        case .done:
            AgentCheckCircle(checked: true, size: 15, tint: AgentUI.ColorToken.blue)
        case .running:
            AgentRaySpinner(size: 13.5, color: AgentUI.ColorToken.blue)
        case .failed:
            Image(systemName: "exclamationmark.circle.fill")
                .font(.system(size: 14))
                .foregroundStyle(AgentUI.ColorToken.red)
        case .pending, .skipped:
            Text("\(index + 1)")
                .agentNumericText(size: 11, weight: .regular)
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
        }
    }

    @ViewBuilder
    private var addStepControl: some View {
        if isAddingStep {
            HStack(spacing: 6) {
                TextField("Add a step…", text: $newStepTitle)
                    .textFieldStyle(.plain)
                    .font(.system(size: 12.5))
                    .padding(.horizontal, 9)
                    .padding(.vertical, 6)
                    .background(
                        RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                            .fill(AgentUI.ColorToken.surfaceSubtle)
                    )
                    .overlay(
                        RoundedRectangle(cornerRadius: AgentUI.Radius.control, style: .continuous)
                            .strokeBorder(AgentUI.ColorToken.hairlineStrong, lineWidth: 0.5)
                    )
                    .onSubmit(commitNewStep)

                Button("Add", action: commitNewStep)
                    .buttonStyle(AgentActionButtonStyle(variant: .primary))
                Button("Cancel") {
                    withAnimation(AgentUI.Motion.snappy) {
                        isAddingStep = false
                        newStepTitle = ""
                    }
                }
                .buttonStyle(AgentActionButtonStyle(variant: .ghost))
            }
        } else {
            Button {
                withAnimation(AgentUI.Motion.snappy) { isAddingStep = true }
            } label: {
                Label("Add step", systemImage: "plus")
            }
            .buttonStyle(AgentActionButtonStyle(variant: .ghost))
        }
    }

    @ViewBuilder
    private var footerSection: some View {
        HStack {
            switch phase {
            case .review:
                Text("Ready · \(estimatedTime)")
                    .agentNumericText(size: 11, weight: .regular)
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                Spacer()
                Button("Cancel") {
                    withAnimation(AgentUI.Motion.snappy) { phase = .cancelled }
                }
                .buttonStyle(AgentActionButtonStyle(variant: .ghost))
                Button {
                    startRun()
                } label: {
                    HStack(spacing: 5) {
                        Text("Run plan")
                        Image(systemName: "play.fill").font(.system(size: 8.5))
                    }
                }
                .buttonStyle(AgentActionButtonStyle(variant: .primary))

            case .running:
                let activeNum = (runningIndex ?? min(steps.count - 1, completedCount)) + 1
                HStack(spacing: 7) {
                    AgentRaySpinner(size: 12, color: AgentUI.ColorToken.blue)
                    Text("Running · \(activeNum) of \(steps.count)")
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(AgentUI.ColorToken.fgStrong)
                        .agentMonospacedDigit()
                }
                Spacer()
                Text("\(max(1, Int(elapsedSec.rounded())))s")
                    .agentNumericText(size: 11.5, weight: .regular)
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)

            case .stopped:
                let failedNum = (failedIndex ?? 0) + 1
                Label("Stopped · step \(failedNum) failed", systemImage: "exclamationmark.circle")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(AgentUI.ColorToken.red)
                Spacer()
                if let idx = failedIndex {
                    Button {
                        skipStep(at: idx)
                    } label: {
                        Label("Skip", systemImage: "forward.fill")
                    }
                    .buttonStyle(AgentActionButtonStyle(variant: .ghost))

                    Button {
                        retryStep(at: idx)
                    } label: {
                        Label("Retry step", systemImage: "arrow.counterclockwise")
                    }
                    .buttonStyle(AgentActionButtonStyle(variant: .primary))
                }

            case .done:
                HStack(spacing: 6) {
                    AgentCheckCircle(checked: true, size: 15, tint: AgentUI.ColorToken.green)
                    Text("Done in \(max(1, Int(elapsedSec.rounded())))s")
                        .agentNumericText(size: 12, weight: .medium)
                        .foregroundStyle(AgentUI.ColorToken.green)
                }
                Spacer()
                Button {
                    resetPlan()
                } label: {
                    Label("Run again", systemImage: "arrow.counterclockwise")
                }
                .buttonStyle(AgentActionButtonStyle(variant: .secondary))

            case .cancelled:
                Text("Plan cancelled")
                    .font(.system(size: 12))
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                Spacer()
                Button("Restore", action: resetPlan)
                    .buttonStyle(AgentActionButtonStyle(variant: .secondary))
            }
        }
    }

    // MARK: Actions & Execution Loop

    private func commitNewStep() {
        let trimmed = newStepTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        withAnimation(AgentUI.Motion.snappy) {
            steps.append(AgentPlanStep(id: UUID().uuidString, title: trimmed))
            newStepTitle = ""
            isAddingStep = false
        }
    }

    private func startRun() {
        runnerTask?.cancel()
        withAnimation(AgentUI.Motion.snappy) {
            elapsedSec = 0
            phase = .running
            for i in steps.indices {
                steps[i].status = i == 0 ? .running : .pending
                steps[i].durationSec = i == 0 ? 0 : nil
                steps[i].error = nil
            }
        }
        launchExecutionLoop()
    }

    private func retryStep(at index: Int) {
        withAnimation(AgentUI.Motion.snappy) {
            steps[index].status = .running
            steps[index].durationSec = 0
            steps[index].error = nil
            phase = .running
        }
        launchExecutionLoop()
    }

    private func skipStep(at index: Int) {
        withAnimation(AgentUI.Motion.snappy) {
            steps[index].status = .skipped
            steps[index].error = nil
            if let next = steps.indices.first(where: { $0 > index && steps[$0].status == .pending }) {
                steps[next].status = .running
                steps[next].durationSec = 0
                phase = .running
                launchExecutionLoop()
            } else {
                phase = .done
            }
        }
    }

    private func resetPlan() {
        runnerTask?.cancel()
        withAnimation(AgentUI.Motion.snappy) {
            failedStep4Once = false
            elapsedSec = 0
            phase = .review
            for i in steps.indices {
                steps[i].status = .pending
                steps[i].durationSec = nil
                steps[i].error = nil
            }
        }
    }

    @MainActor
    private func launchExecutionLoop() {
        runnerTask?.cancel()
        runnerTask = Task { @MainActor in
            let tickMs = 100.0
            while !Task.isCancelled && phase == .running {
                try? await Task.sleep(for: .milliseconds(Int(tickMs)))
                guard !Task.isCancelled else { return }
                elapsedSec += tickMs / 1000.0

                guard let idx = steps.firstIndex(where: { $0.status == .running }) else { return }
                let nextSec = (steps[idx].durationSec ?? 0) + tickMs / 1000.0

                if nextSec < steps[idx].targetSec {
                    steps[idx].durationSec = nextSec
                    continue
                }

                if steps[idx].id == "s4" && !failedStep4Once {
                    failedStep4Once = true
                    withAnimation(AgentUI.Motion.snappy) {
                        steps[idx].status = .failed
                        steps[idx].durationSec = nil
                        steps[idx].error = "Slides API timed out after 30s"
                        phase = .stopped
                    }
                    return
                }

                withAnimation(AgentUI.Motion.snappy) {
                    steps[idx].status = .done
                    steps[idx].durationSec = steps[idx].targetSec
                    if let nextIdx = steps.indices.first(where: { $0 > idx && steps[$0].status == .pending }) {
                        steps[nextIdx].status = .running
                        steps[nextIdx].durationSec = 0
                    } else {
                        phase = .done
                    }
                }
            }
        }
    }

    private func stepTitleColor(_ status: AgentPlanStepStatus) -> Color {
        switch status {
        case .running: return AgentUI.ColorToken.fgStrong
        case .failed: return AgentUI.ColorToken.red
        case .done: return AgentUI.ColorToken.fgMuted
        case .pending, .skipped: return AgentUI.ColorToken.fgSubtle
        }
    }

    private func stepRowBackground(_ status: AgentPlanStepStatus) -> Color {
        switch status {
        case .running: return AgentUI.ColorToken.blue.opacity(0.065)
        case .failed: return AgentUI.ColorToken.red.opacity(0.065)
        default: return .clear
        }
    }
}

#Preview {
    AgentPlanView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
