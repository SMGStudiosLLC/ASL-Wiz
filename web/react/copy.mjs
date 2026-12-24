// Puts the behavior script, stylesheet, fonts and objects beside the compiled code, so one folder is all an app needs.
import { cpSync } from 'node:fs';
cpSync('../js/sill.js', 'dist/behavior.js'); cpSync('src/behavior.d.ts', 'dist/behavior.d.ts'); cpSync('../js/chart.js', 'dist/chart.js'); cpSync('src/chart.d.ts', 'dist/chart.d.ts');
cpSync('../css/sill.css', 'dist/sill.css'); cpSync('../css/fonts', 'dist/fonts', { recursive: true }); cpSync('../objects', 'dist/objects', { recursive: true });
