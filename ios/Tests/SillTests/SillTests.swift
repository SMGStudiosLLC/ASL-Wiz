import SwiftUI
import Testing
import UIKit
@testable import Sill

@MainActor struct SillTests {
    @Test func everyIconHasASymbol() {
        let missing = SillIcon.allCases.filter { UIImage(systemName: $0.symbol) == nil }.map { "\($0.rawValue): \($0.symbol)" }
        #expect(missing.isEmpty, "no such SF Symbol: \(missing.joined(separator: ", "))")
    }
    @Test func everyIconAndObjectIsBundled() {
        #expect(SillIcon.allCases.allSatisfy { UIImage(named: "sill.\($0.rawValue)", in: SillFonts.bundle, with: nil) != nil })
        #expect(SillObjectName.allCases.allSatisfy { UIImage(named: "sill.object.\($0.rawValue)", in: SillFonts.bundle, with: nil) != nil && UIImage(named: "sill.glow.\($0.rawValue)", in: SillFonts.bundle, with: nil) != nil })
    }
    @Test func houseFaceLoads() {
        let f = SillFonts.display(size: 40, weight: 300, tabular: false), b = SillFonts.display(size: 40, weight: 800, tabular: false)
        #expect(f.familyName == "Sill Display", "got \(f.familyName)")
        #expect(("Sunset" as NSString).size(withAttributes: [.font: f]).width < ("Sunset" as NSString).size(withAttributes: [.font: b]).width)
        let t = SillFonts.display(size: 40, weight: 500, tabular: true)
        #expect(abs(("1111" as NSString).size(withAttributes: [.font: t]).width - ("8888" as NSString).size(withAttributes: [.font: t]).width) < 0.5)
    }
    @Test func numbersKeepTheirUnits() {
        #expect(SillReadout.tied("**75 kg** for **5 reps**") == "**75\u{00A0}kg** for **5 reps**")
        #expect(SillReadout.tied("in 3 minutes, 34 km/h") == "in 3 minutes, 34\u{00A0}km/h")
    }
}
