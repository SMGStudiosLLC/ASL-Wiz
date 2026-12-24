import SwiftUI

/// One live thing fills the screen. One card at a time sits over it. The sill at the bottom never moves.
/// On wide screens the card moves to the leading side.
public struct SillStage<Canvas: View, Card: View, Sill: View>: View {
    let canvas: Canvas, card: Card, sill: Sill
    @Environment(\.horizontalSizeClass) private var width
    @Environment(\.verticalSizeClass) private var height
    public init(@ViewBuilder canvas: () -> Canvas, @ViewBuilder card: () -> Card, @ViewBuilder sill: () -> Sill) { self.canvas = canvas(); self.card = card(); self.sill = sill() }
    public var body: some View {
        let side = width == .regular || height == .compact
        ZStack(alignment: side ? .bottomLeading : .bottom) {
            canvas.ignoresSafeArea()
            card.frame(maxWidth: side ? SillSize.card : .infinity).padding(.horizontal, side ? 20 : 12).padding(.bottom, 12)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.sill.room.ignoresSafeArea())
        .safeAreaInset(edge: .bottom, spacing: 0) { SillBar { sill } }
    }
}

/// Floating controls on real Liquid Glass where the system has it. Use a TabView for plain navigation;
/// use this when a screen has its own controls.
public struct SillBar<Content: View>: View {
    let content: Content
    public init(@ViewBuilder content: () -> Content) { self.content = content() }
    public var body: some View {
        Group {
            if #available(iOS 26, *) { GlassEffectContainer(spacing: 10) { HStack(spacing: 10) { content } } } else { HStack(spacing: 10) { content } }
        }
        .padding(.horizontal, 12).padding(.bottom, 6).frame(maxWidth: 640)
    }
}

extension View {
    /// The floating-control material: Liquid Glass on iOS 26 and later, a system material before.
    public func sillGlass(interactive: Bool = false) -> some View { sillGlass(in: Capsule(), interactive: interactive) }

    /// - Parameter tint: Makes the glass more solid. Use it under anything a person has to read, such as a text field.
    @ViewBuilder public func sillGlass<S: Shape>(in shape: S, interactive: Bool = false, tint: Color? = nil) -> some View {
        if #available(iOS 26, *) { glassEffect(.regular.tint(tint).interactive(interactive), in: shape) }
        else { background(.regularMaterial, in: shape).overlay { shape.stroke(Color.sill.line, lineWidth: 1).allowsHitTesting(false) } }
    }
}

extension View {
    /// Keeps something on the sill while the page scrolls behind it. What passes underneath softens, so nothing has to be read through glass.
    @ViewBuilder public func sillDock<Dock: View>(@ViewBuilder _ dock: () -> Dock) -> some View {
        let held = dock().frame(maxWidth: 640).padding(.horizontal, 12).padding(.top, 8).padding(.bottom, 6)
        if #available(iOS 26, *) { safeAreaBar(edge: .bottom, spacing: 0) { held } } else {
            safeAreaInset(edge: .bottom, spacing: 0) { held.background { LinearGradient(colors: [Color.sill.room.opacity(0), Color.sill.room], startPoint: .top, endPoint: .center).ignoresSafeArea() } }
        }
    }
}

/// Where you say what you want.
public struct SillPrompt: View {
    @Binding var text: String
    let placeholder: LocalizedStringKey, busy: Bool, send: () -> Void, attach: (() -> Void)?
    @FocusState private var focused: Bool
    @Environment(\.sillLight) private var light
    public init(_ placeholder: LocalizedStringKey, text: Binding<String>, busy: Bool = false, attach: (() -> Void)? = nil, send: @escaping () -> Void) { self.placeholder = placeholder; _text = text; self.busy = busy; self.attach = attach; self.send = send }
    public var body: some View {
        HStack(alignment: .bottom, spacing: 4) {
            if let attach { Button("Add", systemImage: SillIcon.plus.symbol, action: attach).labelStyle(.iconOnly).font(.body.weight(.medium)).foregroundStyle(Color.sill.ink).frame(width: 44, height: 48).contentShape(.rect) }
            TextField(placeholder, text: $text, prompt: Text(placeholder).foregroundStyle(Color.sill.inkFaint), axis: .vertical).lineLimit(1 ... 7).focused($focused).padding(.vertical, 13).padding(.leading, attach == nil ? 14 : 0)
            Button("Send", systemImage: SillIcon.arrowUp.symbol) { send() }.labelStyle(.iconOnly).font(.body.weight(.semibold)).foregroundStyle(Color.sill.onSolid)
                .frame(width: 44, height: 44).background { Circle().fill(Color.sill.solid).overlay { EllipticalGradient(colors: [light.core, light.core.opacity(0)], center: UnitPoint(x: 0.5, y: 1.08), startRadiusFraction: 0, endRadiusFraction: 0.55).clipShape(.circle) } }
                .contentShape(.circle).padding(2).opacity(text.isEmpty ? 0.4 : 1).disabled(text.isEmpty || busy)
        }
        .multilineTextAlignment(.leading)
        .padding(6).sillGlass(in: RoundedRectangle.sill(31), tint: Color.sill.glass)
        .shadow(color: focused ? light.beam.opacity(0.35) : .clear, radius: 18, y: 8)
        .animation(.sill.quick, value: focused)
    }
}

/// Say one thing, offer one way back. Rises from the sill.
public struct SillToast: Equatable, Sendable {
    let id = UUID(), text: String, icon: SillIcon?, action: String?, run: (@MainActor @Sendable () -> Void)?
    public init(_ text: String, icon: SillIcon? = nil, action: String? = nil, run: (@MainActor @Sendable () -> Void)? = nil) { self.text = text; self.icon = icon; self.action = action; self.run = run }
    public static func == (a: Self, b: Self) -> Bool { a.id == b.id }
}

private struct ToastModifier: ViewModifier {
    @Binding var toast: SillToast?
    @Environment(\.sillLight) private var light
    @Environment(\.accessibilityReduceMotion) private var still
    func body(content: Content) -> some View {
        content.overlay(alignment: .bottom) {
            if let t = toast {
                HStack(spacing: 10) {
                    if let icon = t.icon { Image(sill: icon) }
                    Text(t.text)
                    if let action = t.action { Button(action) { t.run?(); toast = nil }.font(.subheadline.weight(.semibold)).padding(.horizontal, 14).frame(minHeight: 36).background(Color.sill.onSolid.opacity(0.13), in: .capsule).contentShape(Capsule().inset(by: -4)) }
                }
                .font(.callout.weight(.medium)).foregroundStyle(Color.sill.onSolid).padding(.leading, 18).padding(.trailing, t.action == nil ? 18 : 8).frame(minHeight: 52)
                .background(Color.sill.solid, in: .capsule).shadow(color: light.beam.opacity(0.4), radius: 18, y: 10)
                .padding(.bottom, 12).padding(.horizontal, 16)
                .transition(still ? .opacity : .move(edge: .bottom).combined(with: .opacity)).id(t.id)
                .task(id: t.id) {
                    AccessibilityNotification.Announcement(t.text).post()
                    try? await Task.sleep(for: .seconds(max(4, Double(t.text.count) * 0.09) + (t.action == nil ? 0 : 3)))
                    if !Task.isCancelled, toast == t { toast = nil }
                }
            }
        }
        .animation(.sill.settle, value: toast)
        .sensoryFeedback(.impact(weight: .light), trigger: toast) { _, new in new != nil }
    }
}
extension View { public func sillToast(_ toast: Binding<SillToast?>) -> some View { modifier(ToastModifier(toast: toast)) } }
