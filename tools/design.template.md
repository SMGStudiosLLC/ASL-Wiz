## Overview

Quiet, exact, a little warm. Every screen is graphite or white. One light rises from its lower edge and always tells the person something: its color says what it is about, its height says how much, its side says where, its movement says whether anything is happening. Controls live on that same lower edge, under the thumb.

The dark appearance leads. The light appearance is its own design: a bright overcast room, white panes, and light that stains instead of glows. An instrument, the one live thing on a screen, is dark glass in both.

## Colors

Neutrals carry a breath of violet and are never channel-equal gray. The only color is light.

- One home light per app: ember, tide, sky, iris, rose or moon. `leaf` means good, `honey` means caution, `alert` means danger.
- Each light is a ramp from the sill up: core, bright, body, shade, deep. `beam` is for thin things, `ink` for words, `fill` for switches and bars.
- Never put color on headings, borders or decoration. Never mix a color by hand: edit `tools/lights.mjs`.
- State is always icon, word and color together.

## Typography

Sill Display for titles and readouts, 20px and up. Sill Text for everything else on the web. On iOS the system font takes the text role. Facts in a readout are `ink`, connecting words are `inkGlue`. Digits that change use tabular figures. Nothing under 13px on the web, 11pt on iOS. Light weight only at 60px and up.

## Layout

A 4px scale. The gap between groups is at least twice the gap inside them. Four shapes: a stage (one live thing, one card, the bar), a page (one column, 640 wide at most), an instrument (one fact), a desk (a wide page for rows of work, 1120 at most, whose table folds into a list on a phone). The bar stays at the bottom and never changes. On wide screens the card moves to the side and the bar runs the full width.

## Elevation & Depth

No drop shadows. Panes separate from the room by lightness. Light leaving a lit pane spills below it. Floating controls are glass; content never is.

## Shapes

One corner: a superellipse with exponent 2.7, `corner-shape: superellipse(1.43)` or SwiftUI's `.continuous`. Inner radius is outer radius minus the gap. Buttons, switches and the bar are full rounds.

## Motion & Micro-interaction

Five springs, named for their job: press, quick, settle, lively, swell. They can be interrupted. One thing moves at a time, and only one light breathes. A new color arrives with one swell. With reduced motion, changes are short fades and loops stop.

## Voice & Content Strategy

A capable friend who respects your time. Answers come as sentences. Buttons name what happens. Errors say what happened and what to do. Sentence case, digits, no long dashes, no all capitals.

## Components

Every component in HTML, React and SwiftUI: `skills/sill/references/components.md`. Live: `guide/index.html`.

- The solid button is the strongest contrast in the view, white in the dark and black in the light, with the light catching its lower edge. One per view.
- A switch that is on has its light on. A line icon that is on has one part lit.
- Rendered objects stand for nouns and catch the light around them. Line icons stand for verbs.

## Do's and Don'ts

- Do give the light a real measurement. Don't light a pane for decoration.
- Do write the sentence. Don't make a grid of gray boxes with tiny labels.
- Do undo. Don't ask "Are you sure?" unless there is no undo.
- Do use system controls on iOS. Don't redraw them.
- Do say what failed in words. Don't rely on red.
- Don't use emoji as icons, gradients on text, side stripes on cards, or a second solid button.
