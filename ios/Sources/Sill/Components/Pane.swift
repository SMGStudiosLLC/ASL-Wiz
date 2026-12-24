import SwiftUI

/// A surface that groups things. Give it a level and light rises from its lower edge.
public struct SillPane<Content: View>: View {
    let level: Double, lean: Double, pulse: SillPulse, padding: CGFloat, radius: CGFloat, content: Content
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    @Environment(\.accessibilityReduceMotion) private var still
    @Environment(\.sillFills) private var fills

    /// - Parameters:
    ///   - level: How high the light stands, 0 to 1. Use a real measurement when there is one.
    ///   - lean: Which side it favors, -1 to 1.
    public init(level: Double = 0, lean: Double = 0, pulse: SillPulse = .rest, padding: CGFloat = SillSpace.s6, radius: CGFloat = SillRadius.pane, @ViewBuilder content: () -> Content) {
        self.level = level; self.lean = lean; self.pulse = pulse; self.padding = padding; self.radius = radius; self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle.sill(radius)
        content.padding(padding).frame(maxWidth: .infinity, maxHeight: fills ? .infinity : nil, alignment: .topLeading)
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

    /// A bright line at the top, and the light showing through the rim near the bottom.
    private var edge: [Gradient.Stop] {
        let on = min(1, level * 8), low: Color = level > 0.01 ? light.core : Color.white.opacity(0.1)
        return [stop(Color.white.opacity(0.34), 0), stop(Color.white.opacity(0.09), 0.2), stop(Color.white.opacity(0.07), max(0.21, 1 - level)), stop(light.body.opacity(on), max(0.22, 1 - level * 0.46)), stop(low, 1)]
    }

    public init(level: Double = SillLevel.rest, lean: Double = 0, pulse: SillPulse = .rest, padding: CGFloat = SillSpace.s6, radius: CGFloat = SillRadius.sheet, @ViewBuilder content: () -> Content) {
        self.level = level; self.lean = lean; self.pulse = pulse; self.padding = padding; self.radius = radius; self.content = content()
    }

    public var body: some View {
        let shape = RoundedRectangle.sill(radius)
        content.padding(padding).frame(maxWidth: .infinity, alignment: .leading)
            .background {
                ZStack {
                    LinearGradient(stops: glassBody, startPoint: .top, endPoint: .bottom)
                    LivingLight(level: level, lean: lean, pulse: pulse, light: light, emitted: true)
                    LinearGradient(stops: glassSheen, startPoint: .top, endPoint: .bottom)
                    Grain()
                }.clipShape(shape)
            }
            .overlay { shape.strokeBorder(LinearGradient(stops: edge, startPoint: .top, endPoint: .bottom), lineWidth: 1).allowsHitTesting(false) }
            .containerShape(shape)
            .background { Spill(level: level, radius: radius) }
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: level)
            .animation(still ? .linear(duration: 0.2) : .sill.swell, value: lean)
            .environment(\.colorScheme, .dark)
    }
}

private func stop(_ color: Color, _ location: Double) -> Gradient.Stop { Gradient.Stop(color: color, location: CGFloat(location)) }
private let glassBody: [Gradient.Stop] = [stop(Color(white: 0.125), 0), stop(Color(white: 0.068), 0.4), stop(Color(white: 0.056), 1)]
private let glassSheen: [Gradient.Stop] = [stop(Color.white.opacity(0.27), 0), stop(Color.white.opacity(0.115), 0.032), stop(Color.white.opacity(0.03), 0.08), stop(Color.clear, 0.13)]

/// Light leaving a pane. This takes the place of a drop shadow.
private struct Spill: View {
    let level: Double, radius: CGFloat
    @Environment(\.sillLight) private var light
    var body: some View {
        if level > 0.01 {
            RoundedRectangle.sill(radius).fill(light.body).padding(.horizontal, 26).padding(.top, 52).offset(y: 30 * level).blur(radius: 5 + 24 * level).opacity(min(1, level * 8) * 0.62).allowsHitTesting(false).accessibilityHidden(true)
        }
    }
}

extension EnvironmentValues { @Entry var sillFills = false }

/// Panes next to each other, all as tall as the tallest. With very large text they stack.
public struct SillTiles<Content: View>: View {
    let content: Content
    @Environment(\.dynamicTypeSize) private var type
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        if type.isAccessibilitySize {
            VStack(spacing: SillSpace.s4) { content }
        } else {
            HStack(alignment: .top, spacing: SillSpace.s4) { content }.fixedSize(horizontal: false, vertical: true).environment(\.sillFills, true)
        }
    }
}

/// A single column to read or work down. It stays 640 wide on iPad, because wider lines are harder to read.
public struct SillPage<Content: View>: View {
    let spacing: CGFloat, content: Content
    public init(spacing: CGFloat = SillSpace.s6, @ViewBuilder content: () -> Content) { self.spacing = spacing; self.content = content() }
    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: spacing) { content }.frame(maxWidth: 640).padding(SillSpace.s4).frame(maxWidth: .infinity)
        }.sillRoom()
    }
}
