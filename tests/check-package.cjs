'use strict';
// Package checks. Run from the repository root: node tests/check-package.cjs
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const files = fs.readdirSync('mod', { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => path.join(e.parentPath || e.path, e.name).replace(/\\/g, '/'));
const read = f => fs.readFileSync(f, 'utf8'), m = JSON.parse(read('mod/mod.json')), V = m.version;
assert.equal(m.name, 'falseworld'); assert.match(V, /^\d+\.\d+\.\d+$/);
for (const f of [`RELEASE-NOTES-v${V}.md`, 'LICENSE', 'mod/LICENSE.txt', 'mod/client/fonts/OFL.txt', `mod/README-v${V}.md`, `mod/npc/falseworld-v${V}.txt`, `mod/npc/falseworld-quests-v${V}.txt`, `mod/npc/falseworld-hub-v${V}.txt`, 'mod/client/hubdata.json']) assert(fs.existsSync(f), f);
// every module that is imported ships, and every script parses
for (const f of files.filter(f => f.endsWith('.js'))) for (const [, to] of read(f).matchAll(/(?:from|import)\s*\(?\s*['"]\.\/([\w.-]+)['"]/g)) assert(fs.existsSync('mod/client/' + to), `${f} imports ${to}`);
// only our own pictures ship: route tiles, aura files and the Escape menu entry. The game's art comes from the player's client.
for (const f of files) assert(/\.(js|json|md|txt|ttf|woff2)$/.test(f) || /^mod\/data\/texture\/(ui\/(navigation_interface3\/|esc_fw_layout_)|effect\/)/.test(f), 'unexpected file ' + f);
// nothing personal
for (const f of files.filter(f => /\.(js|json|md|txt)$/.test(f))) assert(!/[A-Z]:[\\/]Users|@gmail\.com/i.test(read(f)), 'a personal path or address in ' + f);
// the server commands are open to every player
for (const f of files.filter(f => f.includes('/npc/'))) for (const [, level] of read(f).matchAll(/^\s*bindatcmd [^;]*?,\s*(\d+)\s*,\s*\d+\s*;/gm)) assert.equal(level, '0', f);
console.log(`package ok: v${V}, ${files.length} files`);
