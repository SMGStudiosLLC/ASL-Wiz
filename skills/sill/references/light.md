# Choosing the light

## The home light

| Light | Belongs to | Think of it for |
| --- | --- | --- |
| ember | going somewhere, warmth, making a move | maps, travel, delivery, cooking, fitness |
| tide | steadiness, water, care | health, habits, finance that is calm |
| sky | information, talking, the open | weather, messages, news, search |
| iris | making, imagination, night | creative tools, music making, AI work |
| rose | people, love, taste | social, music, dating, gifts |
| moon | quiet, private, off | notes, reading, security, focus |
| honey | caution, and mornings, money, food when no state uses it nearby | recipes, a timer. Avoid as a home light |
| leaf | done, healthy, growing | state only |
| alert | danger | state only |

Pick by asking what the person feels in the good version of the moment. Then check the neighbors: if the three closest competitors are all blue, sky needs a strong reason.

Keep one home light. A screen about something else can borrow another light for one pane (sunset on a weather screen is ember), and `good`, `caution` and `alert` work everywhere.

## What the height measures

Find the number that answers the question. It becomes `level`.

| Screen | level | lean | pulse |
| --- | --- | --- | --- |
| Directions | how close the next turn is | the side of the turn | rest |
| Weather | how high the sun is | morning left, evening right | rest |
| Timer | time left | 0 | rest, then notice at zero |
| Download, upload | share finished | 0 | rest. The progress bar carries the detail |
| Assistant working | steps finished, from 0.4 up | 0 | work |
| Assistant listening | 0.45 | 0 | breathe |
| Habit or goal | share of today's goal | 0 | notice when reached |
| Battery, storage | what is left | 0 | rest, with `caution` under 20 percent |
| Audio | loudness, smoothed over 120 ms | balance | rest |
| Queue or arrival | how soon | which side to go to | notice at "now" |
| Payment | off until ready, 0.45 when the total is final | 0 | work while paying, then `good` |
| Reading, writing, settings | off | | |

| Money owed | share of it that is late, `caution` while any is | 0 | rest |
| A dose, a class, a bus | how soon, by the rule below | 0 | notice when it is time |

**How soon, as a number.** Choose the window: the time in which a person would start getting ready. Four hours for a medicine, thirty minutes for a bus, a day for a deadline. Then `level = 0.22 + 0.5 * (1 - left / window)`, and 0.22 when it is further away than that. At the moment itself, 0.75 with one `notice`. After it, `caution`, and the words say how late. Never `alert` for lateness alone: danger is a different thing.

Smooth a live signal before it reaches the light. It should move like weather, not like a meter.

```js
import { light } from './sill.js';
light(card, { level: 1 - metersLeft / 520, lean: turn === 'right' ? 0.9 : -0.9 });
light(card, { color: 'good', level: 0.6 });   // swells once by itself
```

```swift
SillInstrument(level: near, lean: turn == .right ? 0.9 : -0.9) { ... }
    .sillLight(arrived ? .good : .ember)
```

## Strength

- 0: off. Most panes, most of the time.
- 0.22: present. A small second pane.
- 0.45: rest. The default for the one lit pane.
- 0.7: high. Close, nearly done.
- 1: full. Rare. An ending, or a whole-screen timer at its start.

## How the color is built

Measured from a glow, then written as a recipe in `tools/lights.mjs`. From the sill up: core, bright, body, shade, deep, and then the pane. As it brightens it gets paler and its hue moves toward yellow or cyan, whichever is nearer. As it dims it moves the other way. That drift is why it looks like light and not like a gradient.

- `beam` is the pure color at full strength, for thin things only: a progress bar, a route, the caret.
- `ink` is for colored words and icons. It passes 4.5:1 on every surface.
- `fill` is for switches, checks and bars. It passes 3:1 on every surface.

To add a light, add one line to `tools/lights.mjs` and run `npm run build`. The gate checks it. Do not mix a color by hand.
