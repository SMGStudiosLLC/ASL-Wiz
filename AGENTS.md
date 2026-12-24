# Sill, for agents

A design system for web and iOS. Quiet graphite or white surfaces, one light rising from the lower edge, and the light always tells the person something.

**Before any UI work, read `skills/sill/SKILL.md`.** It is the method and the rules. Then open only what the task needs.

| Need | Open |
| --- | --- |
| A screen to start from | `guide/screens/*.html` (drive, weather, today, make, timer, customize, desk), or `ios/Gallery/Gallery/GalleryApp.swift` |
| How to write a component | `skills/sill/references/components.md` (HTML, React, SwiftUI together) |
| Which light, how high, which side | `skills/sill/references/light.md` |
| A recipe: AI task, form, paying, search, empty, loading | `skills/sill/references/patterns.md` |
| Button names, errors, readouts | `skills/sill/references/words.md` |
| Springs, haptics | `skills/sill/references/feel.md` |
| Browser and iOS limits | `skills/sill/references/platforms.md` |
| Exact icon and object names | `skills/sill/references/names.md` |
| A whole screen in React | `starters/react/examples/Workout.tsx` |
| Why a rule exists, what was tried | `skills/sill/references/why.md` |
| Values in one file | `DESIGN.md` |

## The ten rules

1. Every screen answers one question. Write the answer as a sentence and mark the facts: `<p class="sill-readout"><b>21°</b> now in <b>Baku</b></p>`.
2. One lit pane per view. Its height is a real measurement, or it rests at 0.45, or it is off.
3. The words say everything the light says.
4. One solid button per view, named for what happens.
5. Rendered objects for nouns, line icons for verbs.
6. Color only for light, states and selection. Never on headings, borders or decoration.
7. States are icon plus word plus color. Failure is always words.
8. The bar stays at the bottom and never changes its buttons.
9. On iOS use system controls. Never rebuild a switch, a list or a tab bar.
10. No raw colors, sizes or durations. Use tokens: `var(--sill-...)`, `var(--light-...)`, `Color.sill...`, `.sillType(...)`, `Animation.sill...`.

## Using it in an app

`node tools/add.mjs ../my-app` does all of this for you, for web, React or iOS, and adds the skill, examples and checks to the app. By hand:

- Web: `<link rel="stylesheet" href="sill/web/css/sill.css">`, then `web/js/sill.js` and `web/js/icons.js` as modules (`web/js/chart.js` when a page has a chart). Set `data-light` on `<body>`.
- React: in the sill folder run `npm install && npm run build -w web/react`, then copy `web/react/dist` into the app, for example to `src/sill`, and import from `./sill` and `./sill/sill.css`. Copying avoids loading React twice, which linking the package can do. Serve `web/objects` at `/objects/`.
- iOS: add the `ios` folder as a local package. `import Sill`.

## Changing Sill itself

Edit sources, never generated files. Then `npm test`, which builds and checks everything except the iPhone half. That one is built, tested and photographed by `.github/workflows/ios.yml`.

| Edit | Makes |
| --- | --- |
| `tokens/*.tokens.json`, `tools/lights.mjs` | CSS variables, TypeScript, Swift, Figma, `DESIGN.md` |
| `web/css/src/*.css` | `web/css/sill.css` |
| `icons/line.mjs` | SVGs, React and iOS icons (`node tools/icons.mjs`) |
| `tools/objects/models.py` | renders (`render.py`, then `export_objects.py`; needs Blender's `bpy`) |

## Before you say it is done

```bash
npm install                                   # once, in the sill folder
node tools/check.mjs <your code>
node tools/look.mjs <url> --shots shots
```

Fix every error. Look at the shots. Say what you could not check.
