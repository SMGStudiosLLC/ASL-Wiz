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

**Page**: `<main class="sill-page">`, `data-wide` for a desk. **Stack**: `<div class="sill-stack" data-gap="2|4|6|8">`. **Line**: `<div class="sill-line" data-spread>`. **Tiles**: `<div class="sill-tiles" style="--tile: 240px">`. SwiftUI: `SillPage { }`, `VStack(spacing: SillSpace.s4)`, `HStack`, `SillTiles { }` for panes of equal height. Buttons side by side go in `SillButtons { }`, which stacks them when the text is large. To hold something at the bottom while the page scrolls, `.sillDock { SillPrompt(...) }`.

Do not put an instrument inside a pane, or a pane inside a pane. Use space, or a `well` background, to group inside one.

## Words and pictures

**Readout**: `data-size` s, m (default), l, xl. Bold is a fact. With nothing bold, the whole sentence is the fact and shows bright. As the page's title, make it the heading: `<h1 class="sill-readout">`, `<Readout as="h1">`. If the readout already names the thing, the pane below does not repeat it.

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
<Object3D name="bell" size={96} glow />     // pictures come from /objects/, or wrap the app in <ObjectsFrom path="...">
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
| Stepper | `<div class="sill-stepper" data-min="20" data-unit=" kg"><button data-step="-2.5">..<output data-value="60">60 kg</output>..` | `<Stepper label value onChange step={2.5} format>` | native `Stepper` |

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

**Countdown**: `useCountdown` keeps time by the clock, so it is right after the phone was locked, and can keep the screen on.

```tsx
const rest = useCountdown({ awake: true, onEnd: () => setReady(true) });      // rest.start(90)  rest.add(30)  rest.stop()
<Instrument level={rest.share * 0.7}><Readout size="xl" role="timer">{clock(rest.left)}</Readout></Instrument>
```

HTML: `const rest = countdown(90, { tick: (left, share) => ..., end, awake: true })` from `sill.js`. SwiftUI: `Text(timerInterval:)` for the figures and `TimelineView` for the light.

**Table**: for rows of figures. With `data-sort`, `sill.js` sorts it when a header is pressed, and a cell can carry its real value in `data-value`. `<Table>` in React sorts by itself. With `data-stack` each line becomes a small card on a phone: the first cell and the `data-main` cell on top, the rest below, named by `data-label`. Put a line of filters above it.

```html
<div class="sill-filters"><h2 class="sill-title-3">Who owes you</h2><button class="sill-chip" aria-pressed="false">Late only</button>
  <div class="sill-field" data-quiet><label for="q">Find a client</label><input id="q" class="sill-input" type="search" placeholder="Find a client"></div></div>
<div class="sill-table-wrap" data-stack tabindex="0" role="group" aria-label="Invoices"><table class="sill-table" data-sort>
  <thead><tr><th>Client</th><th>Due</th><th data-num aria-sort="descending"><button class="sill-sort">Amount</button></th></tr></thead>
  <tbody><tr><td>Northwind<small>Invoice 1042</small></td><td data-label="Due">Dec 3</td><td data-num data-main>$3,200</td></tr></tbody></table></div>
```
```tsx
<Filters><h2 className="sill-title-3">Who owes you</h2><Chip pressed={late} onClick={toggle}>Late only</Chip><Field label="Find a client" hideLabel type="search" /></Filters>
<Table label="Invoices" rows={rows} rowKey={r => r.id} initialSort={{ key: 'amount', down: true }}
  columns={[{ key: 'client', label: 'Client' }, { key: 'due', label: 'Due', sort: byDue }, { key: 'amount', label: 'Amount', num: true, main: true, sort: byAmount, render: r => money(r.amount) }]}
  actions={r => <Button size="s" onClick={() => remind(r)}>Remind</Button>} />
```

`data-dense` (`dense`) for many short lines. Add up in a `<tfoot>`. Past 100 lines, load more as the person scrolls; do not number pages. Late rows get a `Status`, not a colored row. SwiftUI: native `Table` on iPad and Mac, a `List` of `SillRow` on iPhone.

**While a list loads**: `<div class="sill-list"><div class="sill-row" aria-busy="true"></div>...` with about as many rows as will arrive. `<ListLoading rows={4} />`. SwiftUI: `.redacted(reason: .placeholder)`.

**Strip**: `<div class="sill-strip">` a sideways line that fades where there is more. Holds `sill-moment` columns for hours or days.

## Telling

**Status**: icon, word and color. `<span class="sill-status" data-light="good"><svg data-icon="check-circle"></svg>Backed up</span>`, `<Status state="good">Backed up</Status>`, `SillStatus(.good, "Backed up")`. States: good, caution, alert, and info, which is gray because nothing is wrong. `data-light="moon"` in HTML. `data-boxed` for a pill.

**Notice**: stays in the page until dealt with.

```html
<div class="sill-notice" role="status" data-light="caution"><svg data-icon="warning"></svg><strong>Your card expires in March</strong><p>Add a new one so your trips keep going.</p><div class="sill-buttons"><button class="sill-button" data-size="s">Update card</button></div></div>
```

`<Notice state="caution" title actions>`, `SillNotice(.caution, title:, message:) { Button... }`.

**Toast**: passes by, offers Undo. `toast('Trip archived', { icon: 'archive', action: 'Undo', onAction, light: 'good', time: 6000 })` from `sill.js` or `sill-ui`; everything but the words is optional, and it returns a function that closes it. SwiftUI: `.sillToast($toast)` with `SillToast("Trip archived", action: "Undo") { }`. Never for an error someone has to act on.

**Progress**: `<progress class="sill-progress" value=".7">`, `<Progress value label note />`, `SillProgress(0.7)`. Leave out `value` when it is unknown. **Ring**: `<Ring value label>`, `SillRing(0.68) { Text("68%") }`.

**Chart**: bars or a line, with the sentence it proves above it. In one series only the bar the sentence is about is lit (`lit`), the rest stay quiet. Up to five series take `series-1` to `series-5` in order and get names above. Reads out by pointer and arrow keys, and carries a hidden table.

```html
<p class="sill-readout" data-size="s">You drove <b>9.4 km</b> on <b>Friday</b></p>
<div id="week"></div>
<script type="module">import { chart } from './js/chart.js';
chart(week, { type: 'bars', label: 'Kilometers per day', labels: days, values: km, lit: 4, unit: ' km' });</script>
```
```tsx
<Chart type="line" label="Savings" labels={months} values={saved} target={{ name: 'Goal', value: 500 }} format={n => '$' + n} />
```
```swift
SillBars([.init("Mon", 4.2), .init("Tue", 6.1)], lit: "Tue", unit: " km")
```

**Steps**: `<ol class="sill-steps"><li data-state="done|now|next|failed">`, `<Steps steps={[{ text, state, note }]} />`, `SillSteps([.init(id: 1, "Read your notes", .done, note: "2s")])`.

**Empty**: `<div class="sill-empty"><span class="sill-object">...</span><h2 class="sill-title-3">Nothing on the way</h2><p>...</p><button ...></button></div>`, `<Empty object="package" title action>`, `SillEmpty(.package, title:, message:) { Button... }`. **Badge**, **Avatar**, **Skeleton**, **Kbd** as named.

## Over the page

**Sheet**: a side task, dragged away or closed. `<dialog class="sill-sheet" closedby="any">` with `<span class="sill-grab" aria-hidden="true"></span><header class="sill-sheet-head"><h2 class="sill-title-2">Title</h2><button class="sill-button" data-icon data-size="s" data-close aria-label="Close">...</button></header>` first; open with `data-open="id"`. `<Sheet open onClose title>`. SwiftUI: native `.sheet` with detents.

**Dialog**: one question that has no undo. `<dialog class="sill-dialog" data-must>`, `<Dialog must actions>`. SwiftUI: native `.alert` or `.confirmationDialog`. The safe choice gets the focus.

**Tip**: `<div id="t" popover="hint" class="sill-tip">` plus `aria-describedby="t"` on its button. Only for a name or a shortcut. Nothing important lives in a tip, since fingers cannot hover.

## Layout

**Bar**: `<div class="sill-bar"><nav class="sill-glass">` with 2 to 5 links (`aria-current="page"`), then one round or solid button. The light slides to where you are. `<SillBar places action>`. SwiftUI: native `TabView` for places, `SillBar { }` for a stage's own controls.

**Stage**: `sill-stage` holding `sill-canvas`, `sill-over`, `sill-bar`. `<Stage canvas card sill>`. `SillStage { canvas } card: { } sill: { }`.

**Page**, **Stack**, **Tiles**, **Line**, **Buttons**: spacing helpers, no looks of their own.
