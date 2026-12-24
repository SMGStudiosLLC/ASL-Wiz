---
name: sill
description: Design and build screens with the Sill design system, on the web (plain HTML/CSS or React) and on iOS (SwiftUI). Use whenever a task touches UI in a project that contains Sill, or when asked for something "in our style", "with the glow", "like the weather card", or "with Sill". Covers choosing the light, picking a screen shape, components, words, motion, haptics, accessibility, and the checks to pass before calling it done.
---

# Sill

Every screen is quiet graphite or white. One light rises from its lower edge, and the light always tells the person something. A sill is where light enters a room and where you set things down, so the lower edge is also where the controls live, under the thumb.

Four words, and only four, have special meaning:

- **Room**: the background.
- **Pane**: a surface that groups things. An **instrument** is a pane of dark glass, in either appearance.
- **Light**: the glow, and the only color in the system.
- **Sill**: the lower edge, and the bar that lives there.

Never use these words in copy a person reads. They are for us.

## The method

Work in this order. Each step takes a line or two of thought, and skipping one shows.

1. **The question.** Write the question the person has when they open this screen, in their words. "When do I have to leave?" If the brief has several, the one they ask most is the readout, and the others become sections below it in the order they are asked. If two are asked equally often by different people, make two screens.
2. **The answer.** Write it as one sentence with the facts marked. "Home by **6:40** if you leave in **10 minutes**." That is the readout. If one number is the whole answer, set it alone and large.
3. **The light.** Decide what it measures here (table below). If nothing on the screen can be measured, the light rests on one pane at 0.45, or stays off. Decorating with it teaches people to ignore it.
4. **The shape.** Stage, page or instrument (see Shapes).
5. **The one action.** The solid button. Name it for what happens: "Leave now". Everything else is quiet, plain, or in a menu.
6. **The states.** Before building, write one line each for: empty, loading, working, done, failed, offline, very long text, and nothing left to do. Give each an address while you build, like `?state=empty`, so it can be seen and checked.
7. **Build** from the closest example screen in `guide/screens/`, using only Sill parts and tokens.
8. **Cut one thing.** There is always one: a caption repeating a title, an icon next to a word that needs none, a second button.
9. **Check.** Run the gate and look at every screen (end of this file).

## The light

| Say it with | What it means | Values |
| --- | --- | --- |
| Color | What this is about, or its state | one home light per app; `good`, `caution`, `alert` for states |
| Height | How much, how far along, how soon | 0 to 1, from a real measurement |
| Side | Where: a turn, a tab, a choice | -1 to 1 |
| Movement | Whether anything is happening | rest, breathe (listening), work (busy), notice (once: look here) |

Rules that keep it meaningful:

- **One lit pane per view**, two if the second is small and about something else. If everything glows, nothing does.
- **The words always say it too.** Turn the light off in your head. If the screen lost information, the words are not finished.
- **A new color arrives with one swell.** `light()`, the React components and the SwiftUI views do this for you. People miss silent color changes at the edge of their sight.
- **Failure is words and an icon.** No glow reads as "it failed". Drop the light to 0.1 and say what happened.
- **Keep small text out of the lowest eighth** of a lit pane, where the light is brightest. Buttons are fine there.
- **An app picks one home light** and keeps it for years. Not leaf, honey or alert, which are taken by states. Say why it fits in one line.

More, with worked choices for 20 kinds of app: `references/light.md`.

## Shapes

- **Stage.** One live thing fills the screen: a map, a camera, a canvas, the app someone is making. One card at a time sits over it, and the bar stays put. The live thing never leaves. `Stage` / `SillStage` / `.sill-stage`.
- **Page.** A single column to read or work down, 640 wide at most. Lists, settings, articles, a conversation. `Page` / `ScrollView` / `.sill-page`.
- **Instrument.** One fact, full screen or a card: a timer, the weather, a score. `Instrument` / `SillInstrument` / `.sill-instrument`.
- **Desk.** A wide page, 1120 at most, for work that is mostly rows: invoices, orders, people. Readout, then one lit pane about what needs doing, then a line of filters, then the table. On a phone the table folds into a list by itself. `<Page wide>` / `.sill-page[data-wide]` / `NavigationSplitView`. Start from `guide/screens/desk.html`.

On wide screens a stage's card moves to the side and the bar runs the full width. A page stays narrow; reading does not get better by being wider.

The bar never scrolls away and what is on it never moves. The one action may change its name as the task moves on (Finish set, then Skip rest) but not its place. Places to go on the left, the one action on the right, five things at most.

Which button goes in the bar? If the main action is always the same (New trip), it goes in the bar. If it depends on what is on the screen (Remind Northwind), it goes in the pane it is about, and the bar holds only places. A single screen with no other places needs no bar, or a bar with one button: `<div class="sill-bar"><button class="sill-button" data-kind="solid">Mark as taken</button></div>`.

Pages and toasts leave room for the bar by themselves. On iOS use a native `TabView` for places: it moves to the side by itself on a folding iPhone and on iPad.

Recipes for common screens: `references/patterns.md`.

## Building blocks

- **Objects for nouns, lines for verbs.** A trip, a bell, a person's photo gets a rendered object (69 of them). Share, search, undo gets a line icon (146). A row uses one or the other, never both.
- **One solid button per view.** Quiet for the rest. Plain for the way out. Alert only for removing something.
- **Undo before asking.** Do it, show a toast with Undo. Ask first only when it cannot be undone, costs money, or other people will see it.
- **Show the work.** When something takes longer than a second or two on the person's behalf, list the real steps with `Steps`. Never invent one.
- **Corners are concentric.** Inner radius = outer radius minus the gap.
- **No shadows.** A pane separates from the room by lightness. Light leaving a lit pane does the job a shadow used to.

Every component, with HTML, React and SwiftUI side by side: `references/components.md`.

## Words

Sentence case. Name the result on buttons. Facts first. Numbers with units. An error says what happened and what to do: "Could not save. You are offline, so we kept it on this phone." No exclamation marks except a real celebration, no long dashes, no all capitals. Full guide: `references/words.md`.

## What gives away a copy

If you see one of these, you have drifted:

- A glow that means nothing, or a glow on every card.
- Color on a heading, a border, or an icon that is not a state or a selection.
- Gray boxes with a tiny capital label over a number. Write the sentence.
- Two solid buttons side by side.
- A drop shadow. A gradient on text. A thin colored line down the side of a card.
- An emoji where an object or an icon belongs.
- The bar changing its buttons as you scroll.
- iOS screens with home-made switches, lists or navigation bars.

## Before you say it is done

```bash
npm install                                # once, in the sill folder
node tools/check.mjs path/to/your/code     # raw values, unlabeled controls, drift
node tools/look.mjs http://localhost:3000  # opens it: dark, light, phone, laptop, large text, right to left
```

Then look at the screenshots yourself and answer these. Any "no" means keep going.

1. In a quarter-size black and white copy, does the right thing stand out first?
2. With the light off, does the screen still say everything?
3. Can someone tell what to press in two seconds?
4. Are loading, empty, failed and done all real, and did you see each one?
5. Does it read well at twice the text size, and with motion reduced?
6. On a phone, is everything used often in the lower half?
7. Did you remove one thing?

Say plainly what you did not check, such as a real device or VoiceOver by ear.

## Files

- `references/light.md`: choosing colors and measurements, with worked examples
- `references/components.md`: every component on every platform
- `references/patterns.md`: screen recipes, including AI, forms, payment, empty and error states
- `references/words.md`: how the interface talks
- `references/feel.md`: motion, haptics and sound
- `references/platforms.md`: web and iOS specifics, browser support, fallbacks
- `references/names.md`: every icon and object name
- `references/why.md`: the evidence, what is a bet, what was tried and dropped
