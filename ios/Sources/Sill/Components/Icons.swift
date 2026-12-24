import SwiftUI

extension Image {
    /// A line icon. Uses the matching SF Symbol, so it follows text size, weight and Bold Text.
    public init(sill icon: SillIcon) { self.init(systemName: icon.symbol) }
    /// The drawn version, identical to the web. For places where the two must match exactly.
    public init(sillDrawn icon: SillIcon) { self.init("sill.\(icon.rawValue)", bundle: .module) }
}

extension Label where Title == Text, Icon == Image {
    public init(_ title: LocalizedStringKey, sill icon: SillIcon) { self.init { Text(title) } icon: { Image(sill: icon) } }
}

/// A rendered object. It stands in the same light as the pane around it.
public struct SillObject: View {
    let name: SillObjectName, size: CGFloat, glow: Double
    @Environment(\.sillLight) private var light
    @ScaledMetric(relativeTo: .body) private var scale: CGFloat = 1

    /// - Parameter glow: How much light from below reaches the object, 0 to 1. Use 0 in plain lists.
    public init(_ name: SillObjectName, size: CGFloat = 48, glow: Double = 0) { self.name = name; self.size = size; self.glow = glow }

    public var body: some View {
        let side = size * min(scale, 1.6)
        Image("sill.object.\(name.rawValue)", bundle: .module).resizable().interpolation(.high).scaledToFit()
            .overlay {
                if glow > 0 {
                    LinearGradient(colors: [light.core, light.beam], startPoint: .bottom, endPoint: .top)
                        .mask { Image("sill.glow.\(name.rawValue)", bundle: .module).resizable().scaledToFit() }
                        .blendMode(.plusLighter).opacity(glow)
                }
            }
            .compositingGroup()
            .frame(width: side, height: side)
            .accessibilityHidden(true)
    }
}
