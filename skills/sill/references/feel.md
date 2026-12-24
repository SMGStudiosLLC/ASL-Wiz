# Motion, haptics, sound

## Springs

Five, shared by CSS and SwiftUI. `duration` and `bounce` mean the same on both.

| Name | duration, bounce | For | CSS | SwiftUI |
| --- | --- | --- | --- | --- |
| press | 0.18, 0 | a control answering a finger | `var(--sill-press)` | `.sill.press` |
| quick | 0.26, 0 | menus, switches, segments | `var(--sill-quick)` | `.sill.quick` |
| settle | 0.42, 0 | sheets, anything that travels | `var(--sill-settle)` | `.sill.settle` |
| lively | 0.48, 0.24 | after a throw, or a win | `var(--sill-lively)` | `.sill.lively` |
| swell | 0.9, 0 | light changing | `var(--sill-swell)` | `.sill.swell` |

`transition: translate var(--sill-settle), opacity 180ms ease;`

Why springs: they can be interrupted halfway and keep their speed. That is the whole reason. There is no proof they look better.

## Rules

- Answer a touch on the way down, inside a tenth of a second.
- What follows a finger follows it exactly, one to one. On release, use the speed as well as the distance to decide where it lands.
- One thing moves at a time. The thing touched, or the thing that answers.
- Nothing appears from nothing. Come from where you live: a menu from its button, a toast from the sill, a sheet from the lower edge.
- Move `translate`, `scale`, `opacity`. Never size, position or margin.
- Actions from the keyboard do not animate.
- Only one light breathes or works at a time. Everything else is still when the screen settles.
- Less motion means shorter fades, not nothing: changes still have to be seen. Loops stop.

## Haptics

Same event, same feel, always. On iOS, `.sensoryFeedback`.

| Moment | Haptic |
| --- | --- |
| The solid button goes down | light impact, 0.7 (built in) |
| A switch, a segment, a wheel | selection (native controls do it) |
| A slider reaches an end or a notch | alignment |
| A toast rises | light impact (built in) |
| Done, reached, paid | success |
| Needs you | warning |
| Did not work | error |
| A turn in 100 m | two taps for left, three for right |

Never a haptic without something visible, and never in a loop. On the web, skip them.

## Sound

Off unless the product is about sound. If you add one, make it one: a short, warm two-note rise for the best moment in the product, and never use it for anything else.
