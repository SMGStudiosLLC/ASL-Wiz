import SwiftUI

/// The glow itself, painted into whatever space it is given. Level and lean animate.
struct LightField: View, Animatable {
    var level: Double, lean: Double, sway: Double = 0
    let light: SillLight
    /// Emitted light on dark glass, or stained daylight on a white pane.
    let emitted: Bool

    nonisolated var animatableData: AnimatablePair<Double, Double> {
        get { .init(level, lean) }
        set { level = newValue.first; lean = newValue.second }
    }

    var body: some View {
        Canvas { context, size in
            guard level > 0.004 else { return }
            let w = size.width, h = size.height, on = min(1, level * 8), x = 0.5 + (lean + sway) * 0.34
            func tone(_ dark: Color, _ paleOpacity: Double) -> Color { emitted ? dark.opacity(on) : light.core.opacity(paleOpacity * on) }
            // a wide haze that lifts the light off the floor
            glow(context, color: emitted ? light.deep.opacity(0.62 * on) : light.core.opacity(0.05 * on), center: CGPoint(x: w * (0.5 + (lean + sway) * 0.22), y: h * (1 - level * 0.62)), rx: w * 0.64, ry: h * level * 0.92, soft: [(0, 1), (0.74, 0)])
            let stops: [Gradient.Stop] = [
                .init(color: tone(light.bright, 0.78), location: 0), .init(color: tone(light.body, 0.46), location: 0.15 / 1.04),
                .init(color: tone(light.shade, 0.20), location: 0.37 / 1.04), .init(color: tone(light.deep, 0.07), location: 0.62 / 1.04),
                .init(color: (emitted ? light.deep : light.core).opacity(0), location: 1),
            ]
            context.fill(Path(CGRect(origin: .zero, size: size)), with: .linearGradient(Gradient(stops: stops), startPoint: CGPoint(x: 0, y: h), endPoint: CGPoint(x: 0, y: h * (1 - level * 1.04))))
            glow(context, color: light.core.opacity(emitted ? on : 0.92 * on), center: CGPoint(x: w * x, y: h), rx: w * (0.48 + level * 0.26), ry: h * level * 0.34, soft: [(0, 1), (0.3, 0.62), (0.62, 0.24), (0.84, 0.06), (1, 0)])
        }
        .accessibilityHidden(true)
        .allowsHitTesting(false)
    }

    private func glow(_ context: GraphicsContext, color: Color, center: CGPoint, rx: CGFloat, ry: CGFloat, soft: [(CGFloat, Double)]) {
        guard rx > 1, ry > 1 else { return }
        var c = context
        c.translateBy(x: center.x, y: center.y); c.scaleBy(x: 1, y: ry / rx)
        let stops = soft.map { Gradient.Stop(color: color.opacity($0.1), location: $0.0) }
        c.fill(Path(ellipseIn: CGRect(x: -rx, y: -rx, width: rx * 2, height: rx * 2)), with: .radialGradient(Gradient(stops: stops), center: .zero, startRadius: 0, endRadius: rx))
    }
}

/// Runs the breathing and the drifting, and stops both when the person has asked for less motion.
struct LivingLight: View {
    let level: Double, lean: Double, pulse: SillPulse, light: SillLight, emitted: Bool
    @Environment(\.accessibilityReduceMotion) private var still
    var body: some View {
        TimelineView(.animation(minimumInterval: 1 / 60, paused: still || pulse == .rest)) { time in
            let t = time.date.timeIntervalSinceReferenceDate
            LightField(level: level, lean: lean, sway: !still && pulse == .work ? 0.52 * sin(t * 2.4) + 0.2 * sin(t * 3.9 + 1) : 0, light: light, emitted: emitted)
                .opacity(!still && pulse == .breathe ? 0.78 + 0.22 * sin(t * 2 * .pi / 5.2) : 1)
        }
    }
}

/// Fine noise that keeps long dark gradients from banding.
struct Grain: View {
    var body: some View { Image("sill.grain", bundle: .module).resizable(resizingMode: .tile).opacity(0.2).allowsHitTesting(false).accessibilityHidden(true) }
}
