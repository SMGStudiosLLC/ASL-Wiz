import SwiftUI

/// Four kinds of button. One solid button per screen.
public struct SillButtonStyle: ButtonStyle {
    public enum Kind: Sendable { case solid, quiet, plain, alert }
    let kind: Kind, wide: Bool, round: Bool
    public init(kind: Kind = .quiet, wide: Bool = false, round: Bool = false) { self.kind = kind; self.wide = wide; self.round = round }
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    @Environment(\.controlSize) private var size
    @Environment(\.isEnabled) private var enabled
    @Environment(\.sillBusy) private var busy
    @ScaledMetric(relativeTo: .body) private var scale: CGFloat = 1

    // whole points: a fraction here leaves the words a hair short of room, and they wrap
    private var height: CGFloat { ((size == .small || size == .mini ? SillSize.controlS : size == .large || size == .extraLarge ? SillSize.controlL : SillSize.controlM) * min(scale, 1.5)).rounded() }

    public func makeBody(configuration: Configuration) -> some View {
        let small = size == .small || size == .mini, large = size == .large || size == .extraLarge
        configuration.label
            .labelStyle(SillLabelStyle())
            .font(.system(small ? .subheadline : .body, weight: large ? .semibold : .medium))
            .multilineTextAlignment(.center)
            .foregroundStyle(foreground)
            .padding(.horizontal, round ? 0 : (height * 0.46).rounded())
            .padding(.vertical, round ? 0 : 6)   // for words that take two lines
            .frame(minWidth: height, maxWidth: wide ? .infinity : nil, minHeight: height)
            .frame(width: round ? height : nil)
            .background { surface }
            .contentShape(.capsule)
            .contentShape(.hoverEffect, .capsule)
            .frame(minHeight: SillSize.hit)
            .opacity(enabled ? 1 : 0.42)
            .scaleEffect(configuration.isPressed ? (wide ? 0.985 : 0.965) : 1)
            .animation(.sill.press, value: configuration.isPressed)
            .hoverEffect(.lift)
            .sensoryFeedback(.impact(weight: .light, intensity: 0.7), trigger: configuration.isPressed) { _, now in now && kind == .solid }
            .allowsHitTesting(!busy)
    }

    private var foreground: Color {
        switch kind {
        case .solid: .sill.onSolid
        case .quiet, .plain: .sill.ink
        case .alert: SillLight.alert.ink(scheme)
        }
    }

    @ViewBuilder private var surface: some View {
        switch kind {
        case .plain: Color.clear
        case .quiet, .alert: Capsule().fill(Color.sill.well)
        case .solid:
            let edge = scheme == .dark ? light.core : light.bright
            Capsule().fill(Color.sill.solid)
                .overlay { LinearGradient(colors: [edge.opacity(0.42), edge.opacity(0)], startPoint: .bottom, endPoint: UnitPoint(x: 0.5, y: 0.54)) }
                .overlay { EllipticalGradient(colors: [edge, edge.opacity(0)], center: UnitPoint(x: 0.5, y: 1.08), startRadiusFraction: 0, endRadiusFraction: 0.5) }
                .overlay(alignment: .bottom) { if busy { WalkingLight(color: light.beam) } }
                .clipShape(.capsule)
                .shadow(color: light.beam.opacity(enabled ? 0.44 : 0), radius: 12, y: 8)
        }
    }
}

private struct WalkingLight: View {
    let color: Color
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        GeometryReader { box in
            TimelineView(.animation) { time in
                let t = time.date.timeIntervalSinceReferenceDate * (still ? 0.8 : 2.3)
                Capsule().fill(color).frame(width: box.size.width * 0.42, height: 3).shadow(color: color, radius: 5).offset(x: box.size.width * (0.29 + 0.33 * sin(t)), y: box.size.height - 3)
            }
        }
    }
}

private struct SillLabelStyle: LabelStyle {
    func makeBody(configuration: Configuration) -> some View { HStack(spacing: 8) { configuration.icon.imageScale(.medium); configuration.title } }
}

extension EnvironmentValues { @Entry var sillBusy = false }

extension View {
    /// The button keeps its label and shows that it is working.
    public func sillBusy(_ busy: Bool) -> some View { environment(\.sillBusy, busy).accessibilityValue(busy ? Text("In progress") : Text(verbatim: "")) }
}

extension ButtonStyle where Self == SillButtonStyle {
    /// The one thing this screen is for.
    public static var sillSolid: SillButtonStyle { .init(kind: .solid, wide: false, round: false) }
    public static var sillSolidWide: SillButtonStyle { .init(kind: .solid, wide: true, round: false) }
    /// Everything else you can press.
    public static var sillQuiet: SillButtonStyle { .init(kind: .quiet, wide: false, round: false) }
    public static var sillQuietWide: SillButtonStyle { .init(kind: .quiet, wide: true, round: false) }
    /// The way out.
    public static var sillPlain: SillButtonStyle { .init(kind: .plain, wide: false, round: false) }
    /// Removes something. Confirm only what cannot be undone.
    public static var sillAlert: SillButtonStyle { .init(kind: .alert, wide: false, round: false) }
    /// Icon only. Give the button a text label anyway, for VoiceOver.
    public static var sillRound: SillButtonStyle { .init(kind: .quiet, wide: false, round: true) }
    public static var sillRoundSolid: SillButtonStyle { .init(kind: .solid, wide: false, round: true) }
}

/// Buttons side by side. When they do not fit, because the text is large or the words are long, they stack.
public struct SillButtons<Content: View>: View {
    let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        ViewThatFits(in: .horizontal) {
            HStack(spacing: SillSpace.s3) { content }
            VStack(alignment: .leading, spacing: SillSpace.s2) { content }
        }
    }
}
