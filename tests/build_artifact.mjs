#!/usr/bin/env node
/**
 * Bundles Lady Zi v4.0 (`index.html` + `styles.css` + `data.js` + `app.js` + `icon.svg`)
 * into a 100% self-contained single-file interactive HTML artifact with zero external dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = process.argv[2] || path.join(rootDir, 'lady-zi-standalone.html');

const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');
const dataJs = fs.readFileSync(path.join(rootDir, 'data.js'), 'utf8');
const appJs = fs
  .readFileSync(path.join(rootDir, 'app.js'), 'utf8')
  .replace(
    /\/\/ Service Worker Registration \(Offline PWA\)[\s\S]*?if \('serviceWorker' in navigator[\s\S]*?\n  \}/,
    '// Standalone single-file artifact mode (no external sw.js needed)'
  );
const iconSvg = fs.readFileSync(path.join(rootDir, 'icon.svg'), 'utf8').trim();
const iconDataUri = `data:image/svg+xml,${encodeURIComponent(iconSvg)}`;

const safeCss = css.replace(/<\/style/gi, '<\\/style');
const safeJs = `${dataJs}\n${appJs}`.replace(/<\/script/gi, '<\\/script');

let bundled = html
  .replace(/\s*<link rel="manifest" href="\.\/manifest\.webmanifest"\s*\/>/, '')
  .replace(/\s*<link rel="apple-touch-icon" href="\.\/icon\.svg"\s*\/>/, '')
  .replace(
    /<link rel="icon" href="\.\/icon\.svg" type="image\/svg\+xml"\s*\/>/,
    () => `<link rel="icon" href="${iconDataUri}" type="image/svg+xml" />`
  )
  .replace(
    /<link rel="stylesheet" href="\.\/styles\.css"\s*\/>/,
    () => `<style>\n${safeCss}\n  </style>`
  )
  .replace(/\s*<script src="\.\/data\.js" defer><\/script>/, '')
  .replace(/\s*<script src="\.\/app\.js" defer><\/script>/, '')
  .replace(/<\/body>/, () => `  <script>\n${safeJs}\n  </script>\n</body>`);

fs.writeFileSync(outPath, bundled, 'utf8');
const bytes = Buffer.byteLength(bundled, 'utf8');
console.log(`Bundled standalone artifact -> ${outPath} (${(bytes / 1024).toFixed(1)} KB)`);
