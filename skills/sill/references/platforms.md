# Platforms

## Web

One stylesheet, 18 KB compressed, plus two 30 KB fonts. No build step. Everything sits in cascade layers, so any plain CSS an app writes wins.

- Appearance follows the system. Force it on any element with `data-appearance="dark"` or `"light"`; `appearance('dark')` remembers it.
- `data-light` on any element colors everything inside. Put the home light on `<body>`.
- Colors use `light-dark()`, so a subtree can flip by itself. An instrument does.
- `prefers-reduced-transparency` only reports in Chromium. Offer your own switch: `data-transparency="less"` on `<html>`. Same for `data-motion="less"`.

What each part leans on, as of December 2026, and what happens without it:

| Feature | Without it |
| --- | --- |
| `corner-shape` (Chrome, Edge, Safari 27.3; not Firefox) | ordinary round corners, a little smaller |
| anchor positioning (new in all) | menus open in the corner. If you support browsers older than 2026, place them with script |
| `popover="hint"`, `closedby` (new in all) | tips and light dismiss come from `sill.js` |
| scroll and view transitions | not used by the system |
| `field-sizing` | text areas keep their first height and scroll |
| `backdrop-filter` | bars turn solid |

React: thin wrappers over the same HTML, React 18 and up, works with server rendering, and in Next.js straight from a server component. Components take real HTML attributes. State lives in your app.

Safari on iPhone floats its toolbar over the page and colors the space behind it to match a full-width fixed element at the very bottom. `.sill-bar` is that element, which is why it spans the screen. If you build your own fixed bar, make its outer element full width too, or the page shows through under the toolbar.

Bundlers: Next.js and Vite rewrite some of this CSS for older browsers. That is fine; `tools/tests/bundler.cjs` compares every example screen before and after. If you add a color that depends on the appearance, put `light-dark()` on the element that uses it, not in a variable higher up.

Other frameworks: use the HTML. Tailwind: load `sill.css` and use its variables in arbitrary values, `bg-[var(--sill-pane)]`. Do not rebuild the components in utilities.

## iOS

iOS 18 and up. Liquid Glass from iOS 26 through `.sillGlass()`, a system material before that.

- **Native first.** `NavigationStack`, `TabView`, `List`, `.sheet`, `Menu`, `Toggle`, `Slider`, `Picker`, `TextField`, `ShareLink`. The light reaches them through `.sillLight(_)`, which also sets the tint.
- Titles and readouts use Sill Display. Everything else is the system font, so it matches the keyboard and alerts. All of it follows Dynamic Type.
- Glass only on things that float: bars and round controls. Never on content, never on glass. People can set glass from clear to fully tinted, so test both ends.
- 44 points for anything tapped, 28 at the very least, with space around it.
- Never fix a width. On the folding iPhone and in landscape the bars move to the side, and `SillStage` moves its card. Read size classes and safe areas.
- `ConcentricRectangle` inside a pane picks up the pane's corner on iOS 26.
- App icon: use Icon Composer with flat layers. Do not bake in the glow, the system adds its own light. A good Sill icon is one object or letter on graphite with the home light as the lowest layer.

## Reach

Text 4.5:1, large text and marks 3:1, checked for every pair by the gate. Targets 44. Everything reachable by keyboard in reading order, with a visible outline. Text to 200 percent without loss, page usable at 320 wide. Color never alone. These meet WCAG 2.2 AA, which is what the law in the EU and most contracts ask for.
