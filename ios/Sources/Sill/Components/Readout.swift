import SwiftUI

/// Says a fact as a sentence. Bold marks the facts; the rest is glue.
///
///     SillReadout("**21°** now in **Baku**, feels **17°**")
public struct SillReadout: View {
    let plain: AttributedString?, type: SillType, loading: Bool
    @Environment(\.colorScheme) private var scheme

    public init(_ markdown: String, type: SillType = .readoutM, loading: Bool = false) {
        plain = try? AttributedString(markdown: Self.tied(markdown), options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace))
        self.type = type; self.loading = loading
    }

    /// A number never parts from its unit at the end of a line: "75 kg" stays together.
    static func tied(_ text: String) -> String {
        text.replacing(/([0-9]) (kg|g|mg|lb|oz|km\/h|km|m|cm|mm|mi|ft|l|ml|h|min|s|mph|bpm|kcal|kWh|kW|GB|MB|AM|PM|%|°C|°F)(?![A-Za-z\/])/) { "\($0.output.1)\u{00A0}\($0.output.2)" }
    }

    private var styled: AttributedString {
        var s = plain ?? AttributedString()
        for run in s.runs {
            let fact = run.inlinePresentationIntent?.contains(.stronglyEmphasized) == true
            s[run.range].foregroundColor = fact ? .sill.ink : .sill.inkGlue
            s[run.range].inlinePresentationIntent = nil
        }
        return s
    }

    public var body: some View {
        Text(styled).sillType(type)
            .contentTransition(.numericText())
            .redacted(reason: loading ? .placeholder : [])
            .accessibilityLabel(loading ? Text("Loading") : Text(String((plain ?? AttributedString()).characters)))
            .frame(maxWidth: .infinity, alignment: .leading)
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// One figure with its name and what it means.
public struct SillStat: View {
    let label: LocalizedStringKey, value: String, note: LocalizedStringKey?
    public init(_ label: LocalizedStringKey, value: String, note: LocalizedStringKey? = nil) { self.label = label; self.value = value; self.note = note }
    public var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label).font(.subheadline.weight(.medium)).foregroundStyle(Color.sill.inkSoft)
            Text(value).sillType(.title1, tabular: true).contentTransition(.numericText()).foregroundStyle(Color.sill.ink)
            if let note { Text(note).font(.subheadline).foregroundStyle(Color.sill.inkSoft) }
        }.accessibilityElement(children: .combine)
    }
}
