import SwiftUI

/// How a light moves. Each one means one thing everywhere.
public enum SillPulse: Sendable, Hashable {
    /// Still. Nothing is happening.
    case rest
    /// A slow breath. Listening, or waiting for you.
    case breathe
    /// Drifting side to side. Busy.
    case work
}

extension EnvironmentValues {
    /// The light everything below is standing in.
    @Entry public var sillLight: SillLight = .ember
}

extension View {
    /// Choose the light for this view and everything inside it. System controls take its color too.
    public func sillLight(_ light: SillLight) -> some View { modifier(LightModifier(light: light)) }

    /// The background behind everything.
    public func sillRoom() -> some View { background { Color.sill.room.ignoresSafeArea() } }
}

private struct LightModifier: ViewModifier {
    let light: SillLight
    @Environment(\.colorScheme) private var scheme
    func body(content: Content) -> some View { content.environment(\.sillLight, light).tint(light.fill(scheme)) }
}

extension Shape where Self == RoundedRectangle {
    static func sill(_ radius: CGFloat) -> RoundedRectangle { RoundedRectangle(cornerRadius: radius, style: .continuous) }
}
