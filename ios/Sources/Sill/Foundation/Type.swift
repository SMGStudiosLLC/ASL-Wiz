import CoreText
import SwiftUI
import UIKit

enum SillFonts {
    static var bundle: Bundle { .module }
    /// Registers the bundled faces once, the first time any of them is asked for.
    static let ready: Bool = {
        for name in ["SillDisplay", "SillText"] {
            if let url = Bundle.module.url(forResource: name, withExtension: "ttf") { CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil) }
        }
        return true
    }()

    static func display(size: CGFloat, weight: CGFloat, tabular: Bool) -> UIFont {
        _ = ready
        let wght = NSNumber(value: 0x7767_6874)
        var attributes: [UIFontDescriptor.AttributeName: Any] = [
            .family: "Sill Display",
            UIFontDescriptor.AttributeName(rawValue: kCTFontVariationAttribute as String): [wght: weight],
        ]
        if tabular { attributes[.featureSettings] = [[UIFontDescriptor.FeatureKey.type: kNumberSpacingType, UIFontDescriptor.FeatureKey.selector: kMonospacedNumbersSelector]] }
        return UIFont(descriptor: UIFontDescriptor(fontAttributes: attributes), size: size)
    }
}

/// Titles and readouts speak in the house face. Body, labels and captions use the system font,
/// so they match the keyboard, the alerts and everything else the phone draws.
private struct TypeModifier: ViewModifier {
    let type: SillType, tabular: Bool
    @ScaledMetric private var size: CGFloat
    init(_ type: SillType, tabular: Bool) {
        self.type = type; self.tabular = tabular
        _size = ScaledMetric(wrappedValue: type.size, relativeTo: type.relativeTo)
    }
    func body(content: Content) -> some View {
        if type.display {
            // big type grows with the reader's setting, but not without end
            let points = min(size, type.size * (type.size > 60 ? 1.35 : 1.9))
            content.font(Font(SillFonts.display(size: points, weight: type.weight, tabular: tabular) as CTFont))
                .tracking(type.tracking * points / type.size)
                .modifier(Leading(multiple: type.leading))
        } else {
            let base = Font.system(type.relativeTo, weight: type.weight >= 600 ? .semibold : type.weight >= 500 ? .medium : .regular)
            content.font(tabular ? base.monospacedDigit() : base)
        }
    }
}

private struct Leading: ViewModifier {
    let multiple: CGFloat
    func body(content: Content) -> some View {
        if #available(iOS 26, *) { content.lineHeight(.multiple(factor: multiple)) } else { content }
    }
}

extension View {
    /// Set text in one of the system's type roles. Follows Dynamic Type.
    public func sillType(_ type: SillType, tabular: Bool = false) -> some View { modifier(TypeModifier(type, tabular: tabular)) }
}
