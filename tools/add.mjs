// Puts Sill into an app, new or existing, together with the instructions an agent needs.
//   node tools/add.mjs ../my-app                      looks at the folder and decides: iOS, React or plain web
//   node tools/add.mjs ../my-app --react              or say which: --web, --react, --ios
//   node tools/add.mjs ../my-app --ios --name "Wayfare"
// In an empty folder it also writes a first screen you can run. In an existing app it never touches your files,
// except to add one marked section to AGENTS.md or CLAUDE.md. Run it again to bring an app up to date.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sill = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const opt = k => { const i = args.indexOf('--' + k); return i < 0 ? undefined : args.splice(i, 2)[1]; }, given = opt('name');
const flag = ['web', 'react', 'ios'].find(k => args.includes('--' + k)), folder = args.find(a => !a.startsWith('--'));
if (!folder) { console.log('Which folder? For example: node tools/add.mjs ../my-app'); process.exit(1); }
const app = resolve(folder); mkdirSync(app, { recursive: true });
if (app + '/' === sill || sill.startsWith(app + '/') === false && app.startsWith(sill)) { console.log('That folder is inside Sill itself. Choose your app folder.'); process.exit(1); }

const there = readdirSync(app).filter(f => !f.startsWith('.') && !/^(node_modules|README\.md|LICENSE|AGENTS\.md|CLAUDE\.md)$/.test(f)), empty = !there.length, did = [], next = [];
const pkg = existsSync(join(app, 'package.json')) ? JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')) : null, has = d => !!(pkg?.dependencies?.[d] ?? pkg?.devDependencies?.[d]);
const kind = flag ?? (there.some(f => /\.(xcodeproj|xcworkspace)$/.test(f) || f === 'Package.swift') ? 'ios' : has('react') ? 'react' : 'web');
const copy = (from, to) => cpSync(join(sill, from), join(app, to), { recursive: true }), fresh = (from, to, edit = t => t) => { const p = join(app, to); if (existsSync(p)) return; mkdirSync(join(p, '..'), { recursive: true }); writeFileSync(p, edit(readFileSync(join(sill, from), 'utf8'))); };
const title = given ?? basename(app).replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase()), Name = title.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('') || 'App';
let parts = '';

if (kind === 'web') {
  // Vue, Svelte, Astro and the like serve whatever is in public or static
  const home = there.includes('public') ? 'public/sill' : there.includes('static') ? 'static/sill' : 'sill', url = home === 'sill' ? 'sill/' : '/sill/';
  parts = home + '/'; copy('web/css/sill.css', home + '/sill.css'); copy('web/css/fonts', home + '/fonts'); copy('web/js', home); copy('web/objects', home + '/objects'); did.push(home + '/: styles, fonts, behavior, icons, charts, objects');
  if (empty) { fresh('starters/web/index.html', 'index.html', t => t.replace('App name', title)); did.push('index.html: a first screen'); }
  next.push(empty ? 'Serve the folder and open it: npx serve ' + (relative(process.cwd(), app) || '.') : `Link ${url}sill.css in your page, load ${url}sill.js and ${url}icons.js as modules, and put data-light="ember" on the body`);
}
if (kind === 'react') {
  if (!existsSync(join(sill, 'web/react/dist/index.js'))) { console.log('Building the React components first'); execFileSync('npm', ['run', 'build', '-w', 'web/react'], { cwd: sill, stdio: 'inherit' }); }
  const src = empty || existsSync(join(app, 'src')) ? 'src/sill' : existsSync(join(app, 'app')) ? 'app/sill' : 'sill'; parts = src + '/';
  cpSync(join(sill, 'web/react/dist'), join(app, src), { recursive: true, filter: f => !/dist\/objects/.test(f.replace(/\\/g, '/')) }); copy('web/objects', 'public/objects'); did.push(`${src}/: components, styles, fonts, icons, charts`, 'public/objects/: the rendered objects');
  if (empty) { for (const f of ['index.html', 'package.json', 'tsconfig.json', 'vite.config.ts', 'src/main.tsx', 'src/App.tsx']) fresh('starters/react/' + f, f, t => t.replace('App name', title).replace('"name": "app"', `"name": "${Name.toLowerCase()}"`)); did.push('src/App.tsx: a first screen, with Vite around it'); }
  next.push(...(empty ? ['npm install', 'npm run dev'] : [`Import '${src.startsWith('src') ? './sill/sill.css' : './sill/sill.css'}' once, near the top of the app`, 'Put data-light="ember" on the body']));
}
if (kind === 'ios') {
  parts = 'Packages/Sill/'; for (const f of ['Package.swift', 'Sources', 'Tests']) copy('ios/' + f, 'Packages/Sill/' + f); did.push('Packages/Sill/: the Swift package');
  if (empty) {
    fresh('ios/Gallery/Gallery.xcodeproj/project.pbxproj', `${Name}.xcodeproj/project.pbxproj`, t => t.replaceAll('app.sill.gallery', `com.example.${Name.toLowerCase()}`).replaceAll('Gallery', Name).replace('relativePath = ..;', 'relativePath = Packages/Sill;').replaceAll('INFOPLIST_KEY_CFBundleDisplayName = Sill;', `INFOPLIST_KEY_CFBundleDisplayName = "${title.replace(/"/g, '')}";`));
    fresh('starters/ios/App.swift', `${Name}/${Name}App.swift`, t => t.replaceAll('AppNameApp', Name + 'App')); copy('ios/Gallery/Gallery/Assets.xcassets', `${Name}/Assets.xcassets`); did.push(`${Name}.xcodeproj and ${Name}/: an app with a first screen`);
    next.push(`Open ${Name}.xcodeproj in Xcode and press Run`, 'Set your own bundle identifier and team before putting it on a phone');
  } else next.push('In Xcode: File, Add Package Dependencies, Add Local, choose Packages/Sill', 'Add import Sill where you use it');
}

// ---- what an agent reads: the skill, example screens, and the two checks, all inside the app
const at = '.claude/skills/sill', objects = kind === 'react' ? 'public/objects' : kind === 'ios' ? 'Packages/Sill/Sources/Sill/Resources/Objects.xcassets' : parts + 'objects';
const repo = t => t.replaceAll('guide/screens/', `${at}/examples/`).replace(' (in `starters/react/examples/`, and among the examples inside an app)', '').replace(/node tools\/(check|look)\.mjs/g, `node ${at}/tools/$1.mjs`)
  .replace(/^npm install .*$/m, 'npm i -D axe-core                                           # once, for the second check. It also needs Playwright with a browser')
  .replaceAll("'sill-ui/sill.css'", "'./sill/sill.css'").replaceAll("'sill-ui'", "'./sill'").replaceAll('`sill-ui`', '`./sill`').replaceAll('`web/objects/names.json`', '`references/names.md`').replaceAll('`web/objects`', '`' + objects + '`')
  .replace(/`(icons\/line\.mjs|tools\/objects\/models\.py|tools\/lights\.mjs|tools\/tests\/bundler\.cjs)`/g, "`$1` in Sill's own folder");
mkdirSync(join(app, at, 'references'), { recursive: true }); writeFileSync(join(app, at, 'SKILL.md'), repo(readFileSync(join(sill, 'skills/sill/SKILL.md'), 'utf8')));
for (const f of readdirSync(join(sill, 'skills/sill/references'))) writeFileSync(join(app, at, 'references', f), repo(readFileSync(join(sill, 'skills/sill/references', f), 'utf8')));
if (kind === 'ios') { mkdirSync(join(app, at, 'examples'), { recursive: true }); copy('ios/Gallery/Gallery/GalleryApp.swift', `${at}/examples/screens.swift.txt`); } else copy('guide/screens', `${at}/examples`);
if (kind === 'react') copy('starters/react/examples', `${at}/examples`);
for (const f of ['check.mjs', 'look.mjs', 'color.mjs']) copy('tools/' + f, `${at}/tools/${f}`);
did.push(at + '/: the method, every part, example screens, and two checks');

const note = `<!-- sill:start -->
## Design

Every screen in this app is built with Sill. Before any UI work, read \`${at}/SKILL.md\`. It is the method, and its \`references\` folder has every part with code${kind === 'ios' ? ' (use the SwiftUI column)' : kind === 'react' ? ' (use the React column)' : ' (use the HTML)'}.

- Sill lives in \`${parts}\`. Do not edit it here; it is replaced when Sill is updated.
- Start a new screen from the closest one in \`${at}/examples/\`. They are for reading: their file paths belong to Sill's own folder.
- One lit pane and one solid button per view. The words say everything the light says. No raw colors, sizes or durations.
- Before saying UI work is done: \`node ${at}/tools/check.mjs ${kind === 'ios' ? Name : kind === 'react' ? 'src' : '.'}\`${kind === 'ios' ? '. Then run it in dark, light, and the largest text size' : `, then \`node ${at}/tools/look.mjs <url> --shots shots\` and look at the pictures`}.
<!-- sill:end -->`;
const file = existsSync(join(app, 'AGENTS.md')) || !existsSync(join(app, 'CLAUDE.md')) ? 'AGENTS.md' : 'CLAUDE.md', p = join(app, file), old = existsSync(p) ? readFileSync(p, 'utf8') : `# ${title}\n`;
writeFileSync(p, old.includes('<!-- sill:start -->') ? old.replace(/<!-- sill:start -->[\s\S]*<!-- sill:end -->/, () => note) : old.trimEnd() + '\n\n' + note + '\n'); did.push(file + ': one section that points to it');
if (file === 'AGENTS.md' && !existsSync(join(app, 'CLAUDE.md'))) { writeFileSync(join(app, 'CLAUDE.md'), '@AGENTS.md\n'); did.push('CLAUDE.md: one line that loads AGENTS.md'); }

console.log(`\nSill is in ${title} (${{ web: 'plain web', react: 'React', ios: 'iOS' }[kind]})\n\n${did.map(d => '  ' + d).join('\n')}\n\nNext\n${next.map((n, i) => `  ${i + 1}. ${n}`).join('\n')}\n`);
