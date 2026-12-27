import SwiftUI
#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

// MARK: - Agent UI Mix Pro — Quiet Studio Design Tokens (SwiftUI / iOS 17+ / macOS 14+)

public enum AgentUI {
    private struct RGBA {
        let r: Double
        let g: Double
        let b: Double
        let a: Double

        init(hex: UInt32, alpha: Double = 1.0) {
            self.r = Double((hex >> 16) & 0xFF) / 255.0
            self.g = Double((hex >> 8) & 0xFF) / 255.0
            self.b = Double(hex & 0xFF) / 255.0
            self.a = alpha
        }

        init(r: Double, g: Double, b: Double, a: Double) {
            self.r = r / 255.0
            self.g = g / 255.0
            self.b = b / 255.0
            self.a = a
        }
    }

    private static func adaptive(light: RGBA, dark: RGBA) -> Color {
        #if canImport(UIKit)
        Color(uiColor: UIColor { traits in
            let c = traits.userInterfaceStyle == .dark ? dark : light
            return UIColor(red: c.r, green: c.g, blue: c.b, alpha: c.a)
        })
        #elseif canImport(AppKit)
        Color(nsColor: NSColor(name: nil) { appearance in
            let isDark = appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
            let c = isDark ? dark : light
            return NSColor(srgbRed: c.r, green: c.g, blue: c.b, alpha: c.a)
        })
        #else
        Color(.sRGB, red: light.r, green: light.g, blue: light.b, opacity: light.a)
        #endif
    }

    // MARK: Palette

    public enum ColorToken {
        // Light-studio canvas & dark luminance elevation ladder
        public static let canvas = adaptive(light: RGBA(hex: 0xF8F9FB), dark: RGBA(hex: 0x0D0E11))
        public static let stage = adaptive(light: RGBA(hex: 0xF3F4F7), dark: RGBA(hex: 0x121318))
        public static let surface = adaptive(light: RGBA(hex: 0xFFFFFF), dark: RGBA(hex: 0x17181D))
        public static let surfaceElevated = adaptive(light: RGBA(hex: 0xFFFFFF), dark: RGBA(hex: 0x1F2128))
        public static let surfaceSubtle = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.028),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.036)
        )
        public static let surfaceMuted = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.052),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.068)
        )
        public static let surfaceHover = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.044),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.060)
        )

        // 3-tier optical text hierarchy
        public static let fgStrong = adaptive(light: RGBA(hex: 0x0C1220), dark: RGBA(hex: 0xF8FAFC))
        public static let fg = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.89),
            dark: RGBA(r: 248, g: 250, b: 252, a: 0.90)
        )
        public static let fgMuted = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.62),
            dark: RGBA(r: 248, g: 250, b: 252, a: 0.60)
        )
        public static let fgSubtle = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.49),
            dark: RGBA(r: 248, g: 250, b: 252, a: 0.42)
        )

        // 0.5pt optical hairlines
        public static let hairline = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.076),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.075)
        )
        public static let hairlineStrong = adaptive(
            light: RGBA(r: 15, g: 23, b: 42, a: 0.14),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.14)
        )
        public static let specularTop = adaptive(
            light: RGBA(r: 255, g: 255, b: 255, a: 0.92),
            dark: RGBA(r: 255, g: 255, b: 255, a: 0.06)
        )

        // Interactive & semantic accents
        public static let primary = adaptive(light: RGBA(hex: 0x111318), dark: RGBA(hex: 0xF4F4F5))
        public static let onPrimary = adaptive(light: RGBA(hex: 0xFFFFFF), dark: RGBA(hex: 0x0D0E11))
        public static let blue = adaptive(light: RGBA(hex: 0x0190FE), dark: RGBA(hex: 0x4FB0FE))
        public static let green = adaptive(light: RGBA(hex: 0x1E9E68), dark: RGBA(hex: 0x4ADE80))
        public static let amber = adaptive(light: RGBA(hex: 0xD97706), dark: RGBA(hex: 0xF5C142))
        public static let red = adaptive(light: RGBA(hex: 0xE5484D), dark: RGBA(hex: 0xF87171))
        public static let violet = adaptive(light: RGBA(hex: 0x6B5BC6), dark: RGBA(hex: 0xA78BFA))
        public static let zinc = adaptive(light: RGBA(hex: 0x71717A), dark: RGBA(hex: 0xA1A1AA))

        // Dynamic Island obsidian pill
        public static let islandBg = adaptive(light: RGBA(hex: 0x09090B), dark: RGBA(hex: 0x18181B))
        public static let islandHairline = Color.white.opacity(0.10)
    }

    // MARK: Concentric Radii (Outer = Inner + Padding)

    public enum Radius {
        public static let stage: CGFloat = 18
        public static let frame: CGFloat = 14
        public static let card: CGFloat = 11
        public static let panel: CGFloat = 10
        public static let inner: CGFloat = 8
        public static let control: CGFloat = 7
        public static let chip: CGFloat = 5
    }

    // MARK: Perceptual Motion Presets

    public enum Motion {
        /// Tactile default spring for controls, segmented tabs, and interactive feedback.
        public static let snappy = Animation.spring(response: 0.32, dampingFraction: 0.86)
        /// Critically damped, water-like calm spring for folds and spatial morphs.
        public static let calm = Animation.spring(response: 0.46, dampingFraction: 0.96)
        /// Crisp state transition for status badges and inline decision switches.
        public static let crisp = Animation.spring(response: 0.28, dampingFraction: 0.92)
        /// Subtle micro pop strictly for <=20pt indicators and check badges.
        public static let microPop = Animation.spring(response: 0.26, dampingFraction: 0.72)
        /// Smooth chart & proportional bar glide.
        public static let chart = Animation.timingCurve(0.32, 0.72, 0.24, 1.0, duration: 0.42)
        /// Canonical affectUI silky easing curve.
        public static let silky = Animation.timingCurve(0.22, 1.0, 0.36, 1.0, duration: 0.26)
    }

    // MARK: Cross-Platform Clipboard Helper

    public enum Clipboard {
        public static func copy(_ text: String) {
            #if canImport(UIKit)
            UIPasteboard.general.string = text
            #elseif canImport(AppKit)
            let pb = NSPasteboard.general
            pb.clearContents()
            pb.setString(text, forType: .string)
            #endif
        }
    }
}

// MARK: - Tabular Numerals & Monospace Helpers

public extension View {
    /// Applies tabular lining figures and smooth rolling numeric transitions.
    func agentMonospacedDigit() -> some View {
        self
            .monospacedDigit()
            .contentTransition(.numericText())
    }

    /// Styled tabular figure typography helper for KPIs, timers, and costs.
    func agentNumericText(size: CGFloat = 12, weight: Font.Weight = .medium) -> some View {
        self
            .font(.system(size: size, weight: weight))
            .monospacedDigit()
            .contentTransition(.numericText())
    }

    /// Monospaced code & identifier badge typography.
    func agentMonoCode(size: CGFloat = 11.5, weight: Font.Weight = .regular) -> some View {
        self
            .font(.system(size: size, weight: weight, design: .monospaced))
    }
}
