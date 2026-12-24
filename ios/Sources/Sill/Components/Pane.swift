import SwiftUI

/// A surface that groups things. Give it a level and light rises from its lower edge.
public struct SillPane<Content: View>: View {
    let level: Double, lean: Double, pulse: SillPulse, padding: CGFloat, radius: CGFloat, content: Content
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var still

    /// - Parameters:
    ///   - level: How high the light stands, 0 to 1. Use a real measurement when there is one.
    ///   - lean: Which side it favors, -1 to 1.
    public init(level: Double = 0, lean: Double = 0, pulse: SillPulse = .rest, padding: CGFloat = SillSpace.s6, radius: CGFloat = SillRadius.pane, @ViewBuilder content: () -> Content) {
        self.level = level; self.lean = lean; self.pulse = pulse; self.padding = padding; self.radius = radius; self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle.sill(radius)
        content.padding(padding).frame(maxWidth: .infinity, alignment: .leading)
            .background { if level > 0 { LivingLight(level: level, lean: lean, pulse: pulse, light: light, emitted: scheme == .dark).clipShape(shape) } }
            .background(Color.sill.pane, in: shape)
            .containerShape(shape)
            .background { Spill(level: level, radius: radius) }
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: level)
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: lean)
    }
}

/// Dark glass in either appearance, like a watch lying on a table. For the one live thing on a screen.
public struct SillInstrument<Content: View>: View {
    let level: Double, lean: Double, pulse: SillPulse, padding: CGFloat, radius: CGFloat, content: Content
    @Environment(\.sillLight) private var light
    @Environment(\.accessibilityReduceMotion) private var still

    public init(level: Double = SillLevel.rest, lean: Double = 0, pulse: SillPulse = .rest, padding: CGFloat = SillSpace.s6, radius: CGFloat = SillRadius.sheet, @ViewBuilder content: () -> Content) {
        self.level = level; self.lean = lean; self.pulse = pulse; self.padding = padding; self.radius = radius; self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle.sill(radius)
        content.padding(padding).frame(maxWidth: .infinity, alignment: .leading)
            .background {
                ZStack {
                    LinearGradient(stops: [.init(color: Color(white: 0.125), location: 0), .init(color: Color(white: 0.068), location: 0.4), .init(color: Color(white: 0.056), location: 1)], startPoint: .top, endPoint: .bottom)
                    LivingLight(level: level, lean: lean, pulse: pulse, light: light, emitted: true)
                    LinearGradient(stops: [.init(color: .white.opacity(0.27), location: 0), .init(color: .white.opacity(0.115), location: 0.032), .init(color: .white.opacity(0.03), location: 0.08), .init(color: .clear, location: 0.13)], startPoint: .top, endPoint: .bottom)
                    Grain()
                }.clipShape(shape)
            }
            .overlay { shape.strokeBorder(LinearGradient(stops: [.init(color: .white.opacity(0.34), location: 0), .init(color: .white.opacity(0.09), location: 0.2), .init(color: .white.opacity(0.07), location: max(0.21, 1 - level)), .init(color: light.body.opacity(min(1, level * 8)), location: max(0.22, 1 - level * 0.46)), .init(color: level > 0.01 ? light.core : .white.opacity(0.1), location: 1)], startPoint: .top, endPoint: .bottom), lineWidth: 1).allowsHitTesting(false) }
            .containerShape(shape)
            .background { Spill(level: level, radius: radius) }
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: level)
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: lean)
            .environment(\.colorScheme, .dark)
    }
}

/// Light leaving a pane. This takes the place of a drop shadow.
private struct Spill: View {
    let level: Double, radius: CGFloat
    @Environment(\.sillLight) private var light
    var body: some View {
        if level > 0.01 {
            RoundedRectangle.sill(radius).fill(light.body).padding(.horizontal, 26).offset(y: 34 * level).blur(radius: 6 + 34 * level).opacity(min(1, level * 8) * 0.62).allowsHitTesting(false).accessibilityHidden(true)
        }
    }
}
