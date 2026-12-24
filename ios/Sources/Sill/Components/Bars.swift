import Charts
import SwiftUI

/// Bars under the sentence they prove. Only the one the sentence is about is lit.
public struct SillBars: View {
    public struct Bar: Identifiable, Sendable, Hashable {
        public let label: String, value: Double
        public var id: String { label }
        public init(_ label: String, _ value: Double) { self.label = label; self.value = value }
    }

    let bars: [Bar], lit: String?, unit: String, height: CGFloat
    @State private var picked: String?
    @Environment(\.sillLight) private var light
    @Environment(\.colorScheme) private var scheme

    public init(_ bars: [Bar], lit: String? = nil, unit: String = "", height: CGFloat = 180) { self.bars = bars; self.lit = lit; self.unit = unit; self.height = height }

    public var body: some View {
        Chart(bars) { bar in
            BarMark(x: .value("Label", bar.label), y: .value("Value", bar.value), width: .fixed(22))
                .clipShape(UnevenRoundedRectangle(topLeadingRadius: 5, topTrailingRadius: 5, style: .continuous))
                .foregroundStyle(bar.label == (picked ?? lit) ? light.fill(scheme) : Color.sill.ink.opacity(0.3))
                .annotation(position: .top, spacing: 6) {
                    if bar.label == (picked ?? lit) { Text(bar.value.formatted(.number.precision(.fractionLength(0 ... 1))) + unit).font(.caption.weight(.semibold)).monospacedDigit().foregroundStyle(Color.sill.ink) }
                }
                .accessibilityLabel(bar.label).accessibilityValue(bar.value.formatted() + unit)
        }
        .chartXSelection(value: $picked)
        .chartYAxis { AxisMarks(position: .leading, values: .automatic(desiredCount: 3)) { AxisGridLine().foregroundStyle(Color.sill.line); AxisValueLabel().foregroundStyle(Color.sill.inkSoft) } }
        .chartXAxis { AxisMarks { AxisValueLabel().foregroundStyle(Color.sill.inkSoft) } }
        .frame(height: height)
        .sensoryFeedback(.selection, trigger: picked) { _, now in now != nil }
    }
}
