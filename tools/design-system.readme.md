# Sill

Every screen is quiet graphite or white. One light rises from its lower edge, and the light always tells the person something. A sill is where light enters a room and where you set things down, so the lower edge is also where the controls live, under the thumb.

## The idea in four lines

- **Color** says what this is about, or its state.
- **Height** says how much, how far along, how soon. It is a real measurement.
- **Side** says where: a turn, a tab, a choice.
- **Movement** says whether anything is happening.

The words say all of it too. Turn the light off in your head: if the screen lost information, the words are not finished.

## Ten rules

1. A screen answers one question. Write the answer as a sentence and mark the facts: "**21°** now in **Baku**".
2. One lit pane per view. Its height is measured, or it rests at 0.45, or it is off.
3. The words say everything the light says.
4. One solid button per view, named for what happens.
5. Rendered objects for nouns, line icons for verbs.
6. Color only for light, states and selection. Never on headings, borders or decoration.
7. A state is an icon, a word and a color together. Failure is always words.
8. The bar stays at the lower edge and never changes its buttons.
9. On iOS use system controls. Never rebuild a switch, a list or a tab bar.
10. No raw colors, sizes or durations. Use the tokens.

## Foundations

**Color.** Two neutral sets, dark and light, with a breath of violet. The light appearance is its own design, a bright overcast room, not dark mode turned over. Nine lights, each a ramp: `core`, `bright`, `body`, `shade`, `deep`, plus `beam` for thin things, `ink` for words, `fill` for switches. An app picks one home light from ember, tide, sky, iris, rose or moon. `leaf` means good, `honey` means caution, `alert` means danger.

**Type.** Sill Display from 20px up, Sill Text below. On iOS the system font takes the text role. Facts are `ink`, connecting words are `ink-glue`. Nothing under 13px.

**Shape.** One corner, a superellipse: `corner-shape: superellipse(1.43)`, `.continuous` in SwiftUI. Inner radius is the outer one minus the gap. Buttons and the bar are full rounds.

**Depth.** No shadows. Panes separate by lightness. Light leaving a lit pane spills below it. Glass only on floating controls.

**Motion.** Five springs: press, quick, settle, lively, swell. One thing moves at a time. A new color arrives with one swell.

## Voice

A capable friend who respects your time. Sentence case, digits, units. Buttons name what happens. Errors say what happened and what to do: "Could not save. You are offline, so we kept it on this phone."

## Using it here

Load `components/bundle.css`, then React 18, then `components/bundle.js`. Everything is on `window.Sill`: components (`Sill.Instrument`, `Sill.Readout`, `Sill.Button`), `Sill.toast()`, `Sill.light()`, `Sill.icon(name)`, `Sill.objectURL(name)`. The 69 objects are inside the bundle. Without React, use the same class names in plain HTML; each component page shows them.

Put `data-light="ember"` on the body to choose the home light. Follow the system appearance, or set `data-theme` to `dark` or `light`.

## Before you hand it over

Look at every screen in dark and light, on a phone and a laptop, with text twice as large, with motion reduced. Then answer: does the right thing stand out in black and white? Does the screen say everything with the light off? Did you see loading, empty, failed and done? Did you remove one thing?
