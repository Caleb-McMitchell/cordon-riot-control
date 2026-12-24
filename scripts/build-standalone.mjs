#!/usr/bin/env node
// Bundles index.html + styles.css + src/*.js into a single self-contained HTML file
// with zero external network dependencies.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

let css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
// Inline local image assets referenced via url('assets/...') as data URIs for offline standalone builds
css = css.replace(/url\((['"]?)(assets\/[^)'"]+)\1\)/g, (match, _quote, relPath) => {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) return match;
  const ext = path.extname(fullPath).toLowerCase();
  const mime =
    ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'application/octet-stream';
  const b64 = fs.readFileSync(fullPath).toString('base64');
  return `url("data:${mime};base64,${b64}")`;
});
// Compact CSS comments & redundant blank lines safely
css = css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\n\s*\n+/g, '\n')
  .replace(/^[ \t]+/gm, '')
  .trim();

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// Strip external Google Fonts links so offline/strict-CSP viewers load cleanly
html = html.replace(/\s*<link[^>]*fonts\.googleapis\.com[^>]*>/g, '');
html = html.replace(/\s*<link[^>]*fonts\.gstatic\.com[^>]*>/g, '');

const modules = [
  'constants.js',
  'maps.js',
  'squads.js',
  'crowd.js',
  'audio.js',
  'renderer.js',
  'engine.js',
  'briefing.js',
  'ui.js',
  'main.js',
];

const jsParts = modules.map((name) => {
  let code = fs.readFileSync(path.join(root, 'src', name), 'utf8');
  code = code.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  code = code.replace(/^export\s+(?=(const|let|var|function|class)\b)/gm, '');
  // Trim leading indentation & pure comment lines to keep standalone file compact
  code = code
    .replace(/^[ \t]*\/\/.*$/gm, '')
    .replace(/^[ \t]+/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
  return `/* ${name} */\n${code}`;
});

const bundledJs = `(function(){\n"use strict";\n${jsParts.join('\n')}\n})();`;

// Verify JS syntax before writing HTML
const tmpJs = path.join(distDir, '_verify.js');
fs.writeFileSync(tmpJs, bundledJs);
execFileSync('node', ['--check', tmpJs], { stdio: 'inherit' });
fs.unlinkSync(tmpJs);

// Use function replacements so '$' sequences in CSS/JS are never interpreted as regex patterns
html = html.replace(
  /<link rel="stylesheet" href="styles\.css"\s*\/>/,
  () => `<style>\n${css}\n</style>`
);
html = html.replace(
  /<script type="module" src="src\/main\.js"><\/script>/,
  () => `<script>\n${bundledJs}\n</script>`
);

const outFile = path.join(distDir, 'cordon-standalone.html');
fs.writeFileSync(outFile, html, 'utf8');
console.log(`Built ${outFile} (${html.length} bytes)`);
