import SwiftUI

/// A row in a native List or on its own. Give it an object for things, an icon for places and settings.
public struct SillRow<Trailing: View>: View {
    let title: LocalizedStringKey, detail: LocalizedStringKey?, object: SillObjectName?, icon: SillIcon?, trailing: Trailing
    @ScaledMetric(relativeTo: .body) private var lead: CGFloat = 30

    public init(_ title: LocalizedStringKey, detail: LocalizedStringKey? = nil, object: SillObjectName? = nil, icon: SillIcon? = nil, @ViewBuilder trailing: () -> Trailing) {
        self.title = title; self.detail = detail; self.object = object; self.icon = icon; self.trailing = trailing()
    }

    public var body: some View {
        HStack(spacing: 14) {
            if let object { SillObject(object, size: 30) } else if let icon { Image(sill: icon).font(.body.weight(.medium)).foregroundStyle(Color.sill.inkSoft).frame(width: lead).accessibilityHidden(true) }
            VStack(alignment: .leading, spacing: 1) {
                Text(title).foregroundStyle(Color.sill.ink)
                if let detail { Text(detail).font(.subheadline).foregroundStyle(Color.sill.inkSoft) }
            }
            Spacer(minLength: 8)
            trailing.foregroundStyle(Color.sill.inkSoft)
        }
        .frame(minHeight: SillSize.row - 20)
        .alignmentGuide(.listRowSeparatorLeading) { _ in object == nil && icon == nil ? 0 : lead + 14 }
    }
}

extension SillRow where Trailing == EmptyView {
    public init(_ title: LocalizedStringKey, detail: LocalizedStringKey? = nil, object: SillObjectName? = nil, icon: SillIcon? = nil) { self.init(title, detail: detail, object: object, icon: icon) { EmptyView() } }
}
extension SillRow where Trailing == Text {
    public init(_ title: LocalizedStringKey, detail: LocalizedStringKey? = nil, object: SillObjectName? = nil, icon: SillIcon? = nil, value: LocalizedStringKey) { self.init(title, detail: detail, object: object, icon: icon) { Text(value) } }
}

extension View {
    /// A native grouped List in the system's colors. Keeps swipe actions, reordering and editing.
    public func sillList() -> some View {
        listStyle(.insetGrouped).scrollContentBackground(.hidden).background(Color.sill.room.ignoresSafeArea()).listRowSeparatorTint(.sill.line)
    }
}

/// A choice big enough to be its own pane.
public struct SillChoice: View {
    let title: LocalizedStringKey, object: SillObjectName, action: () -> Void
    public init(_ title: LocalizedStringKey, object: SillObjectName, action: @escaping () -> Void) { self.title = title; self.object = object; self.action = action }
    public var body: some View {
        Button(action: action) {
            HStack(spacing: 16) { SillObject(object, size: 32); Text(title).font(.body.weight(.medium)).foregroundStyle(Color.sill.ink).multilineTextAlignment(.leading); Spacer(minLength: 0) }
                .padding(.horizontal, 20).padding(.vertical, 14).frame(minHeight: 68)
        }.buttonStyle(PaneButtonStyle())
    }
}

struct PaneButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.background(Color.sill.pane, in: .sill(26)).overlay { RoundedRectangle.sill(26).fill(Color.sill.well).opacity(configuration.isPressed ? 1 : 0) }.contentShape(.sill(26)).animation(.sill.press, value: configuration.isPressed)
    }
}
