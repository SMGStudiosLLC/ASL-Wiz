import SwiftUI

/// A state: icon, word and light together. There is no way to make one without the word.
public struct SillStatus: View {
    public enum State: Sendable { case good, caution, alert, info }
    let state: State, text: LocalizedStringKey, icon: SillIcon?, boxed: Bool
    @Environment(\.colorScheme) private var scheme
    @Environment(\.sillLight) private var home
    /// - Parameter icon: Leave it out for the usual one, or say it more exactly: a clock for late, a calendar for a date.
    public init(_ state: State, _ text: LocalizedStringKey, icon: SillIcon? = nil, boxed: Bool = false) { self.state = state; self.text = text; self.icon = icon; self.boxed = boxed }

    private var light: SillLight { state.light(home) }

    public var body: some View {
        HStack(spacing: 6) { Image(sill: icon ?? state.icon).accessibilityHidden(true); Text(text) }
            .font(.subheadline.weight(.medium)).foregroundStyle(light.ink(scheme))
            .padding(.horizontal, boxed ? 11 : 0).padding(.vertical, boxed ? 5 : 0)
            .background { if boxed { Capsule().fill(light.beam.opacity(0.14)) } }
            .accessibilityElement(children: .combine)
    }
}

extension SillStatus.State {
    func light(_ home: SillLight) -> SillLight {
        switch self {
        case .good: .good
        case .caution: .caution
        case .alert: .alert
        case .info: .moon
        }
    }
    var icon: SillIcon {
        switch self {
        case .good: .checkCircle
        case .caution: .warning
        case .alert: .error
        case .info: .info
        }
    }
}

/// Something the person should know, in the flow of the page.
public struct SillNotice<Actions: View>: View {
    let state: SillStatus.State, title: LocalizedStringKey, message: LocalizedStringKey?, actions: Actions
    @Environment(\.colorScheme) private var scheme
    @Environment(\.sillLight) private var home
    public init(_ state: SillStatus.State, title: LocalizedStringKey, message: LocalizedStringKey? = nil, @ViewBuilder actions: () -> Actions) { self.state = state; self.title = title; self.message = message; self.actions = actions() }
    public var body: some View {
        let light = state.light(home), shape = RoundedRectangle.sill(SillRadius.l)
        HStack(alignment: .top, spacing: 14) {
            Image(sill: state.icon).font(.title3).foregroundStyle(light.ink(scheme)).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 3) {
                Text(title).font(.headline).foregroundStyle(Color.sill.ink)
                if let message { Text(message).font(.subheadline).foregroundStyle(Color.sill.inkSoft) }
                HStack { actions }.controlSize(.small).padding(.top, 8)
            }
            Spacer(minLength: 0)
        }
        .padding(18)
        .background(LinearGradient(colors: [light.beam.opacity(0.20), light.beam.opacity(0.07)], startPoint: .bottom, endPoint: .top), in: shape)
        .background(Color.sill.pane, in: shape)
        .sillLight(light)
    }
}
extension SillNotice where Actions == EmptyView { public init(_ state: SillStatus.State, title: LocalizedStringKey, message: LocalizedStringKey? = nil) { self.init(state, title: title, message: message) { EmptyView() } } }

/// A lit filament.
public struct SillProgress: View {
    let value: Double
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    public init(_ value: Double) { self.value = min(1, max(0, value)) }
    public var body: some View {
        GeometryReader { box in
            ZStack(alignment: .leading) {
                Capsule().fill(Color.sill.wellHover)
                Capsule().fill(light.fill(scheme)).frame(width: max(6, box.size.width * value)).shadow(color: light.beam.opacity(0.7), radius: 6)
            }
        }
        .frame(height: 6).animation(.sill.settle, value: value)
        .accessibilityElement().accessibilityLabel("Progress").accessibilityValue(Text(value, format: .percent.precision(.fractionLength(0))))
    }
}

public struct SillRing<Label: View>: View {
    let value: Double, size: CGFloat, label: Label
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    public init(_ value: Double, size: CGFloat = 72, @ViewBuilder label: () -> Label) { self.value = min(1, max(0, value)); self.size = size; self.label = label() }
    public var body: some View {
        ZStack {
            Circle().stroke(Color.sill.wellHover, lineWidth: size * 0.1)
            Circle().trim(from: 0, to: value).stroke(light.fill(scheme), style: .init(lineWidth: size * 0.1, lineCap: .round)).rotationEffect(.degrees(-90)).shadow(color: light.beam.opacity(0.6), radius: 5)
            label.sillType(.body, tabular: true)
        }
        .padding(size * 0.05).frame(width: size, height: size).animation(.sill.settle, value: value)
        .accessibilityElement(children: .combine).accessibilityValue(Text(value, format: .percent.precision(.fractionLength(0))))
    }
}

/// Shows the work while something is being done for the person.
public struct SillSteps: View {
    public struct Step: Identifiable, Sendable, Hashable {
        public enum State: Sendable { case done, now, next, failed }
        public let id: Int, text: String, state: State, note: String?
        public init(id: Int, _ text: String, _ state: State, note: String? = nil) { self.id = id; self.text = text; self.state = state; self.note = note }
    }
    let steps: [Step]
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme
    public init(_ steps: [Step]) { self.steps = steps }
    public var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            ForEach(steps) { s in
                HStack(alignment: .firstTextBaseline, spacing: 12) {
                    Group {
                        switch s.state {
                        case .done: Image(sill: .check).foregroundStyle(SillLight.good.ink(scheme))
                        case .now: Circle().fill(light.fill(scheme)).frame(width: 10, height: 10).shadow(color: light.beam, radius: 6)
                        case .next: Image(sill: .clock).foregroundStyle(Color.sill.inkFaint)
                        case .failed: Image(sill: .error).foregroundStyle(SillLight.alert.ink(scheme))
                        }
                    }.frame(width: 22).accessibilityHidden(true)
                    Text(s.text).fontWeight(s.state == .now ? .medium : .regular).foregroundStyle(s.state == .now ? Color.sill.ink : Color.sill.inkSoft)
                    Spacer(minLength: 0)
                    if let note = s.note { Text(note).monospacedDigit().foregroundStyle(Color.sill.inkFaint) }
                }
                .font(.subheadline)
                .accessibilityElement(children: .combine)
                .accessibilityValue(Text(s.state == .done ? "Done" : s.state == .now ? "In progress" : s.state == .failed ? "Failed" : "Up next"))
            }
        }
    }
}

/// Nothing here yet: an object, a sentence, one thing to do.
public struct SillEmpty<Action: View>: View {
    let object: SillObjectName, title: LocalizedStringKey, message: LocalizedStringKey, action: Action
    public init(_ object: SillObjectName, title: LocalizedStringKey, message: LocalizedStringKey, @ViewBuilder action: () -> Action) { self.object = object; self.title = title; self.message = message; self.action = action() }
    public var body: some View {
        VStack(spacing: 8) {
            SillObject(object, size: 112, glow: 0.7).padding(.bottom, 10)
            Text(title).sillType(.title2).foregroundStyle(Color.sill.ink)
            Text(message).foregroundStyle(Color.sill.inkSoft).frame(maxWidth: 300)
            action.padding(.top, 16)
        }.multilineTextAlignment(.center).padding(.vertical, 48).frame(maxWidth: .infinity)
    }
}
