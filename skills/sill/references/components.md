# Components

HTML needs `sill.css`, and `sill.js` plus `icons.js` as modules. React needs `import 'sill-ui/sill.css'` once. SwiftUI needs `import Sill`. Where SwiftUI says "native", use the system control: it already takes the light's color.

Shared HTML habits: variants are data attributes, states are the real ARIA or HTML state (`aria-current`, `aria-busy`, `disabled`, `:checked`), icons are `<svg data-icon="bell"></svg>`.

## Surfaces

**Pane**: groups things. Quiet by default, lit when given a level.

```html
<section class="sill-pane">...</section>
<section class="sill-pane" data-lit data-light="sky" style="--level: .4">...</section>
```
```tsx
<Pane>...</Pane>   <Pane light="sky" level={0.4} lean={0} pulse="work">...</Pane>
```
```swift
SillPane { ... }   SillPane(level: 0.4, pulse: .work) { ... }.sillLight(.sky)
```

**Instrument**: dark glass in both appearances, for the one live thing. Same attributes. `<i class="sill-grain"></i>` as first child stops banding (React and SwiftUI add it).

```html
<section class="sill-instrument" data-light="ember" style="--level: .6; --lean: .8"><i class="sill-grain"></i>...</section>
```

Do not put an instrument inside a pane, or a pane inside a pane. Use space, or a `well` background, to group inside one.

## Words and pictures

**Readout**: `data-size` s, m (default), l, xl. Bold is a fact.

```html
<p class="sill-readout"><b>21°</b> now in <b>Baku</b></p>
<p class="sill-readout" aria-busy="true"><span><b>21°</b> now</span></p>   <!-- bars the same length as the words -->
```
```tsx
<Readout lines={[<><b>21°</b> now</>, <>in <b>Baku</b></>]} busy={loading} />
```
```swift
SillReadout("**21°** now in **Baku**", type: .readoutM, loading: isLoading)
```

**Text roles**: `sill-title-1/2/3`, `sill-body-l`, `sill-body`, `sill-label`, `sill-small`, `sill-caption`. SwiftUI: `.sillType(.title2)`. Modifiers: `sill-soft`, `sill-faint`, `sill-num` (digits that hold their width), `sill-lit-text`.

**Stat**: a figure, its name, and what it means. `<dl class="sill-stat"><dt>Wind</dt><dd>34</dd><dd class="sill-stat-note">km/h</dd></dl>`, `<Stat label value note />`, `SillStat("Wind", value: "34", note: "km/h")`.

**Icon**: `<svg data-icon="search"></svg>`, `<Icon name="search" on />`, `Image(sill: .search)`. `data-on` lights the part that lights. In SwiftUI this is the matching SF Symbol; `Image(sillDrawn: .search)` is the drawn one. Names: `icons/line.mjs`.

**Object**: rendered, 69 of them, names in `web/objects/names.json`. `glow` lets it catch the light; use it on lit surfaces and empty states, not in plain rows.

```html
<span class="sill-object" style="--_s: 96px"><img src="objects/bell.webp" alt=""><i style="mask-image: url(objects/bell.glow.webp)"></i></span>
```
```tsx
<Object3D name="bell" size={96} glow />     // serve web/objects at /objects/, or wrap the app in <ObjectsFrom path="...">
```
```swift
SillObject(.bell, size: 96, glow: 0.8)
```

Smallest useful size is 22. Give it `alt` only when no word beside it says the same thing.

## Actions

**Button**: kind `solid`, quiet (default), `plain`, `alert`. Size s, m, l. `wide`. Busy keeps the label.

```html
<button class="sill-button" data-kind="solid" data-size="l"><svg data-icon="plus"></svg>New trip</button>
<button class="sill-button" data-icon aria-label="More"><svg data-icon="more"></svg></button>
<button class="sill-button" data-kind="solid" aria-busy="true">Saving</button>
```
```tsx
<Button kind="solid" size="l" icon="plus" busy={saving}>New trip</Button>   <IconButton icon="more" label="More" />
```
```swift
Button("New trip", systemImage: SillIcon.plus.symbol) { }.buttonStyle(.sillSolid).controlSize(.large).sillBusy(saving)
Button("More", systemImage: SillIcon.more.symbol) { }.buttonStyle(.sillRound).labelStyle(.iconOnly)
```

Styles in SwiftUI: `sillSolid`, `sillSolidWide`, `sillQuiet`, `sillQuietWide`, `sillPlain`, `sillAlert`, `sillRound`, `sillRoundSolid`.

**Menu**: native popover. `<button popovertarget="m" style="anchor-name:--m">` with `<div id="m" popover class="sill-menu" style="position-anchor:--m">` holding buttons, links, `<hr>`. React `<Menu trigger={p => <Button {...p}>More</Button>}><MenuItem icon="edit">Rename</MenuItem></Menu>`. SwiftUI: native `Menu`.

## Choices

| | HTML | React | SwiftUI |
| --- | --- | --- | --- |
| Switch, acts now | `<input type="checkbox" role="switch" class="sill-switch">` | `<Switch>` | native `Toggle` |
| Check, waits for Save | `<label class="sill-option"><input type="checkbox" class="sill-check">Text</label>` | `<Checkbox>Text</Checkbox>` | native `Toggle` |
| Radio | same with `type="radio"` `sill-radio` | `<Radio name="r">Text</Radio>` | native `Picker` |
| Segments, 2 to 5 | `<fieldset class="sill-segments">` of labels with radios, or `role="tablist"` | `<Segments label options value onChange>` | `Picker` with `.segmented` |
| Chip | `<button class="sill-chip" aria-pressed="true">` | `<Chip pressed>` | `.sillQuiet` small button |
| Slider | `<input type="range" class="sill-slider">` | `<Slider label value onChange>` | native `Slider` |
| Stepper | `<div class="sill-stepper" data-min="1"><button data-step="-1">..<output>2</output>..` | `<Stepper label value onChange>` | native `Stepper` |

## Fields

Label above, always visible. Hint below. An error replaces the hint, with the icon, and says how to fix it.

```html
<div class="sill-field"><label for="e">Email</label><input id="e" class="sill-input" type="email" autocomplete="email" aria-invalid="true" aria-describedby="ee">
  <p class="sill-error" id="ee"><svg data-icon="error"></svg>Add the part after the dot, like .com</p></div>
```
```tsx
<Field label="Email" type="email" error={bad && 'Add the part after the dot, like .com'} />   <TextArea />   <Select><option /></Select>
```

SwiftUI: native `TextField` inside a `Form` with `.sillList()`.

**Prompt**: where someone says what they want. Enter sends, Shift+Enter adds a line, and neither fires in the middle of typing Japanese or Chinese. `<form class="sill-prompt"><textarea rows="1"></textarea><button ...></form>`, `<Prompt onSend onAttach busy onStop />`, `SillPrompt("Ask or describe anything", text: $text) { send() }`.

## Lists

```html
<div class="sill-list">
  <a class="sill-row" href="/trips"><span class="sill-object">...</span><span class="sill-row-text">Trips<small>Next: Friday</small></span><span class="sill-row-value">4</span></a>
  <label class="sill-row"><svg data-icon="moon"></svg><span class="sill-row-text">Sleep mode</span><input type="checkbox" role="switch" class="sill-switch"></label>
</div>
```
```tsx
<List title="Your things"><Row object="map" title="Trips" detail="Next: Friday" value="4" href="/trips" /></List>
```
```swift
List { NavigationLink { Trips() } label: { SillRow("Trips", detail: "Next: Friday", object: .globe, value: "4") } }.sillList()
```

Links and buttons get a chevron by themselves; `data-plain` removes it. `data-spaced` on the list makes each row its own pane, for a short list of big choices (`SillChoice` in SwiftUI). `<details class="sill-more">` opens in place.

**Table**: `<div class="sill-table-wrap" tabindex="0"><table class="sill-table">`, `data-num` on number cells and their headers. SwiftUI: native `Table` on iPad, rows on iPhone.

**Strip**: `<div class="sill-strip">` a sideways line that fades where there is more. Holds `sill-moment` columns for hours or days.

## Telling

**Status**: icon, word and color. `<span class="sill-status" data-light="good"><svg data-icon="check-circle"></svg>Backed up</span>`, `<Status state="good">Backed up</Status>`, `SillStatus(.good, "Backed up")`. `data-boxed` for a pill.

**Notice**: stays in the page until dealt with. `<Notice state="caution" title actions>`, `SillNotice(.caution, title:, message:) { Button... }`.

**Toast**: passes by, offers Undo. `toast('Trip archived', { action: 'Undo', onAction })`, `.sillToast($toast)` with `SillToast("Trip archived", action: "Undo") { }`. Never for an error someone has to act on.

**Progress**: `<progress class="sill-progress" value=".7">`, `<Progress value label note />`, `SillProgress(0.7)`. Leave out `value` when it is unknown. **Ring**: `<Ring value label>`, `SillRing(0.68) { Text("68%") }`.

**Steps**: `<ol class="sill-steps"><li data-state="done|now|next|failed">`, `<Steps steps={[{ text, state, note }]} />`, `SillSteps([.init(id: 1, "Read your notes", .done, note: "2s")])`.

**Empty**: `<Empty object="package" title action>`, `SillEmpty(.package, title:, message:) { Button... }`. **Badge**, **Avatar**, **Skeleton**, **Kbd** as named.

## Over the page

**Sheet**: a side task, dragged away or closed. `<dialog class="sill-sheet" closedby="any">` with a `sill-grab` and `sill-sheet-head`; open with `data-open="id"`. `<Sheet open onClose title>`. SwiftUI: native `.sheet` with detents.

**Dialog**: one question that has no undo. `<dialog class="sill-dialog" data-must>`, `<Dialog must actions>`. SwiftUI: native `.alert` or `.confirmationDialog`. The safe choice gets the focus.

**Tip**: `<div id="t" popover="hint" class="sill-tip">` plus `aria-describedby="t"` on its button. Only for a name or a shortcut. Nothing important lives in a tip, since fingers cannot hover.

## Layout

**Bar**: `<div class="sill-bar"><nav class="sill-glass">` with 2 to 5 links (`aria-current="page"`), then one round or solid button. The light slides to where you are. `<SillBar places action>`. SwiftUI: native `TabView` for places, `SillBar { }` for a stage's own controls.

**Stage**: `sill-stage` holding `sill-canvas`, `sill-over`, `sill-bar`. `<Stage canvas card sill>`. `SillStage { canvas } card: { } sill: { }`.

**Page**, **Stack**, **Tiles**, **Line**, **Buttons**: spacing helpers, no looks of their own.
