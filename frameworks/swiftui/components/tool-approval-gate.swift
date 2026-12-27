import SwiftUI

// MARK: - Tool Approval Gate View

public struct ToolApprovalGateView: View {
    public enum GateState: Equatable {
        case pending, approvedOnce, approvedSession, denied
    }

    @State private var gateState: GateState = .pending
    @State private var discountPct = "20"
    @State private var isEditing = false

    public init() {}

    private var isPending: Bool { gateState == .pending }
    private var isApproved: Bool { gateState == .approvedOnce || gateState == .approvedSession }
    private var isDenied: Bool { gateState == .denied }
    private var sanitizedDiscount: String {
        let digits = discountPct.filter(\.isNumber)
        return digits.isEmpty ? "20" : digits
    }
    private var couponCode: String { "WELCOME\(sanitizedDiscount)" }

    public var body: some View {
        SurfaceFrame {
            VStack(alignment: .leading, spacing: 14) {
                headerRow
                AgentHairline()
                subjectRow

                if isPending {
                    pendingPanel
                        .padding(.leading, 27)
                        .transition(.opacity.combined(with: .scale(scale: 0.98, anchor: .top)))
                } else {
                    receiptFooter
                        .transition(.opacity.combined(with: .offset(y: 4)))
                }
            }
        }
        .animation(AgentUI.Motion.crisp, value: gateState)
        .animation(AgentUI.Motion.snappy, value: isEditing)
    }

    // MARK: Subviews

    private var headerRow: some View {
        HStack(spacing: 8) {
            Image(systemName: "shield.lefthalf.filled")
                .font(.system(size: 13))
                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            Text("Tool Approval Gate")
                .font(.system(size: 13, weight: .medium))
                .foregroundStyle(AgentUI.ColorToken.fgStrong)

            Spacer()

            if isPending {
                statusPill("Elevated", foreground: AgentUI.ColorToken.amber, background: AgentUI.ColorToken.amber.opacity(0.12))
            } else {
                HStack(spacing: 6) {
                    statusPill(
                        isApproved ? "Approved" : "Denied",
                        foreground: isApproved ? AgentUI.ColorToken.green : AgentUI.ColorToken.fgMuted,
                        background: isApproved ? AgentUI.ColorToken.green.opacity(0.11) : AgentUI.ColorToken.surfaceMuted
                    )
                    Button {
                        withAnimation(AgentUI.Motion.snappy) {
                            gateState = .pending
                            isEditing = false
                        }
                    } label: {
                        Label("Reset", systemImage: "arrow.counterclockwise")
                    }
                    .buttonStyle(AgentActionButtonStyle(variant: .ghost))
                }
            }
        }
    }

    private func statusPill(_ title: String, foreground: Color, background: Color) -> some View {
        Text(title)
            .font(.system(size: 10.5, weight: .medium))
            .foregroundStyle(foreground)
            .padding(.horizontal, 7)
            .padding(.vertical, 3)
            .background(
                RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                    .fill(background)
            )
    }

    private var subjectRow: some View {
        HStack(alignment: .top, spacing: 10) {
            Group {
                if isDenied {
                    ZStack {
                        Circle().fill(AgentUI.ColorToken.surfaceMuted)
                        Image(systemName: "xmark")
                            .font(.system(size: 9, weight: .bold))
                            .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                    }
                    .frame(width: 17, height: 17)
                    .transition(.scale(scale: 0.75).combined(with: .opacity))
                } else {
                    AgentCheckCircle(checked: isApproved, size: 17, tint: AgentUI.ColorToken.green)
                        .transition(.scale(scale: 0.75).combined(with: .opacity))
                }
            }
            .padding(.top, 1.5)

            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Text("Create Stripe coupon")
                        .font(.system(size: 13, weight: .medium))
                        .strikethrough(isDenied, color: AgentUI.ColorToken.fgSubtle)
                        .foregroundStyle(isDenied ? AgentUI.ColorToken.fgSubtle : AgentUI.ColorToken.fgStrong)

                    Text(couponCode)
                        .agentMonoCode(size: 11.5, weight: .medium)
                        .foregroundStyle(isDenied ? AgentUI.ColorToken.fgSubtle : AgentUI.ColorToken.fgStrong)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(
                            RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                .fill(AgentUI.ColorToken.surfaceMuted)
                        )
                }

                Text("Requested by Coder · Live production workspace · stripe.coupons.create")
                    .font(.system(size: 11))
                    .foregroundStyle(AgentUI.ColorToken.fgSubtle)
            }
        }
    }

    private var pendingPanel: some View {
        VStack(alignment: .leading, spacing: 12) {
            SurfaceInset(padding: EdgeInsets(top: 11, leading: 13, bottom: 11, trailing: 13)) {
                VStack(alignment: .leading, spacing: 6) {
                    HStack(spacing: 6) {
                        HStack(spacing: 4) {
                            Text("Apply")
                                .foregroundStyle(AgentUI.ColorToken.fgMuted)

                            if isEditing {
                                TextField("20", text: $discountPct)
                                    .textFieldStyle(.plain)
                                    .agentNumericText(size: 12, weight: .semibold)
                                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                                    .frame(width: 34)
                                    .padding(.horizontal, 6)
                                    .padding(.vertical, 2)
                                    .background(
                                        RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                            .fill(AgentUI.ColorToken.surface)
                                    )
                                    .overlay(
                                        RoundedRectangle(cornerRadius: AgentUI.Radius.chip, style: .continuous)
                                            .strokeBorder(AgentUI.ColorToken.blue.opacity(0.55), lineWidth: 1)
                                    )
                                    .onSubmit { isEditing = false }
                            } else {
                                Text("−\(sanitizedDiscount)%")
                                    .agentNumericText(size: 12, weight: .semibold)
                                    .foregroundStyle(AgentUI.ColorToken.fgStrong)
                            }

                            Text("discount to 3 annual plans")
                                .foregroundStyle(AgentUI.ColorToken.fgMuted)
                        }
                        .font(.system(size: 12))

                        Spacer()

                        Button {
                            withAnimation(AgentUI.Motion.snappy) { isEditing.toggle() }
                        } label: {
                            Label(isEditing ? "Done" : "Edit", systemImage: "pencil")
                                .font(.system(size: 11, weight: .medium))
                                .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                        }
                        .buttonStyle(.plain)
                    }

                    Text("Impact: Active immediately on checkout. Existing subscribers are unaffected.")
                        .font(.system(size: 11))
                        .foregroundStyle(AgentUI.ColorToken.fgSubtle)
                }
            }

            HStack(spacing: 7) {
                Spacer()
                Button {
                    withAnimation(AgentUI.Motion.crisp) { gateState = .denied }
                } label: {
                    Label("Deny", systemImage: "xmark")
                }
                .buttonStyle(AgentActionButtonStyle(variant: .ghost))

                Button("Allow for session") {
                    withAnimation(AgentUI.Motion.crisp) { gateState = .approvedSession }
                }
                .buttonStyle(AgentActionButtonStyle(variant: .secondary))

                Button {
                    withAnimation(AgentUI.Motion.crisp) { gateState = .approvedOnce }
                } label: {
                    Label("Allow once", systemImage: "checkmark")
                }
                .buttonStyle(AgentActionButtonStyle(variant: .primary))
            }
        }
    }

    private var receiptFooter: some View {
        VStack(alignment: .leading, spacing: 11) {
            AgentHairline()
            HStack(spacing: 8) {
                Text(receiptSummary)
                    .font(.system(size: 11.5))
                    .foregroundStyle(AgentUI.ColorToken.fgMuted)
                Spacer()
                if isApproved {
                    AgentCopyChip(
                        text: "stripe.coupons.create(\(couponCode), -\(sanitizedDiscount)%) #8821",
                        label: "#8821",
                        copiedLabel: "Copied"
                    )
                }
            }
            .padding(.leading, 27)
        }
    }

    private var receiptSummary: String {
        switch gateState {
        case .approvedSession:
            return "Executed −\(sanitizedDiscount)% coupon · Session rule saved for stripe.coupons.*"
        case .approvedOnce:
            return "Executed −\(sanitizedDiscount)% coupon · Audit receipt #8821"
        case .denied:
            return "Denied · Coder notified to propose an alternative"
        case .pending:
            return ""
        }
    }
}

#Preview {
    ToolApprovalGateView()
        .frame(maxWidth: 460)
        .padding(24)
        .background(AgentUI.ColorToken.canvas)
}
