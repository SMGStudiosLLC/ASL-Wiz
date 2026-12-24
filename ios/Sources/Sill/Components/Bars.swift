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

    /// The first round number above the tallest bar.
    private var top: Double {
        let most = max(bars.map(\.value).max() ?? 1, 0.0001), power = pow(10, floor(log10(most)))
        return ([1, 2, 3, 4, 5, 6, 8, 10].first { most / power <= $0 * 1.0001 } ?? 10) * power
    }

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
        .chartYScale(domain: 0 ... top)
        .chartYAxis { AxisMarks(position: .leading, values: [0, top / 2, top]) { AxisGridLine().foregroundStyle(Color.sill.line); AxisValueLabel().foregroundStyle(Color.sill.inkSoft) } }
        .chartXAxis { AxisMarks { AxisValueLabel().foregroundStyle(Color.sill.inkSoft) } }
        .frame(height: height)
        .sensoryFeedback(.selection, trigger: picked) { _, now in now != nil }
    }
}
