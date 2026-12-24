# Sill

A design system for web and iOS. Every screen is quiet graphite or white, with one light rising from its lower edge, and the light always tells you something.

Open the guide: `npm run guide`, then http://localhost:4173. It has seven working screens, every component, 69 rendered objects, 146 line icons, and code to copy.

## What is here

| Folder | What it is |
| --- | --- |
| `web/css` | One stylesheet with its fonts. Works on any page, nothing to build |
| `web/js` | Small behavior script and the line icons |
| `web/react` | Typed React components over the same HTML |
| `web/objects` | The rendered objects, each with a mask that lets it catch colored light |
| `ios` | A Swift package for iOS 18 and later, and `ios/Gallery`, an app that shows it all |
| `icons` | Line icons as SVG files, a sprite, and their source |
| `fonts` | Sill Display and Sill Text |
| `tokens` | Every value, in the W3C token format, plus files Figma can import |
| `skills/sill`, `AGENTS.md`, `DESIGN.md` | For AI agents: the method, an index, the values |
| `guide` | The guide and its example screens |
| `starters` | The first screen a new app gets |
| `tools` | What builds and checks all of it |

## Start

One command puts Sill into an app, new or existing, together with the instructions its agent needs:

```bash
npm install                                          # once, in this folder
node tools/add.mjs ../my-app                         # an existing app: it works out React, iOS or plain web
node tools/add.mjs ../my-app --ios --name "Wayfare"  # an empty folder: also writes a first screen (or --react, --web)
```

It never changes your files, except to add one marked section to `AGENTS.md` or `CLAUDE.md`. Run it again to update. Then tell your agent what you want built; it will find the rest.

By hand:

- **Web**: copy `web/css/sill.css`, `web/css/fonts`, `web/js` and `web/objects`, link the stylesheet, load `sill.js` and `icons.js` as modules, and set `data-light="sky"` on the body.
- **React**: `npm run build -w web/react`, copy `web/react/dist` into the app as `src/sill`, then `import { Instrument } from './sill'` and `import './sill/sill.css'`.
- **iOS**: in Xcode, File, Add Package Dependencies, Add Local, choose the `ios` folder.

## Commands

```bash
npm run guide     # build the guide and serve it
npm run build     # tokens and styles into CSS, TypeScript, Swift, Figma, DESIGN.md
npm run check     # contrast, characters, names
npm test          # everything that can be checked without a Mac, in about half a minute
node tools/check.mjs my-app          # check code built with Sill
node tools/look.mjs http://localhost:3000   # open it in every mode and report what breaks
node tools/app-icon.mjs compass ember icons --name "Wayfare"   # a full app icon set
```

## Licenses

The fonts are modified from Wix Madefor under the SIL Open Font License 1.1 (`fonts/OFL.txt`) and stay under it. Everything else here is yours to license as you choose; no license has been set yet.
