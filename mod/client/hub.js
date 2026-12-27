// Falseworld Adventure Hub: every instance and every daily NPC in one window, with what is ready now, what is resting
// and for how long, and a way there. The list is hubdata.json; what is open to you comes from npc/falseworld-hub.txt.

import { parseSpr, firstMotion, compose } from './sprite.js';
import { spriteTableFrom } from './dialog.js';
import { loadMapNames } from './extras.js';
import { presence } from './leave.js';
import { resting } from './gate.js';

const TABLES = '/data/luafiles514/lua%20files/datainfo/', FOLDERS = ['npc', '\xb8\xf3\xbd\xba\xc5\xcd'];   // the second: 몬스터 as CP949 bytes
// maps the client's own name table leaves out; the names are from its map signs
const MAPS = { ant_d02_i: 'Garden of Awareness', ba_bath: 'Large Bath Meditathio', ba_in01: 'Inside Varmundt’s Mansion', ba_maison: 'Varmundt’s Mansion Garden', gw_fild01: 'Gray Wolf Forest', icas_in: 'Inside the Ice Castle', icecastle: 'Issgard Ice Castle', iz_d04_i: 'Deep Sea Cave', iz_d05_i: 'Deep Sea Cave', jor_back2: 'Frozen Scale Plains', jor_nest: 'Snake’s Nest', jor_tail: 'Frozen Tail', t_garden: 'Garden of Time', wolfvill: 'Gray Wolf Village' };
const LOCKED = new Set(['L', 'H', 'S']);
const OLD = 60000;   // how long an answer of the server stays good while the window is open; five times that while it is closed

// "ok|<level>|<seconds to 04:00>|<letters>|<place>:<seconds>,..." -> { level, reset, state, left } or null
export function parseHub(text, count) {
    const m = /^ok\|(\d+)\|(\d+)\|([RWLHSDX]+)\|([\d:,]*)$/.exec(String(text || ''));
    if (!m || m[3].length !== count) return null;
    return { level: +m[1], reset: +m[2], state: m[3], left: new Map(m[4].split(',').filter(Boolean).map(p => p.split(':').map(Number))) };
}
export function span(s) {
    const m = Math.max(1, Math.ceil(s / 60)), d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24;
    return d ? `${d} d ${h} h` : h ? `${h} h ${m % 60} m` : `${m} m`;
}
// what the pill says: [text, look]
export function status(row, s, left) {
    if (s === 'R') return ['Ready', 'ready'];
    if (s === 'W') return [left > 0 ? span(left) : 'Resting', 'wait'];
    if (s === 'D') return ['Closed today', 'wait'];
    if (s === 'L') return [`Level ${row.lv}`, 'lock'];
    if (s === 'H') return [`Up to ${row.max}`, 'lock'];
    return ['Story first', 'lock'];
}
export const inFilter = (f, s) => s !== 'X' && (f === 'all' || (f === 'ready' ? s === 'R' : f === 'wait' ? s === 'W' || s === 'D' : LOCKED.has(s)));
// ready first, then what is back soonest, then what your level is nearest to
export const order = (a, b) => 'RWDLHS'.indexOf(a.s) - 'RWDLHS'.indexOf(b.s) || (a.s === 'W' ? a.left - b.left : a.row.lv - b.row.lv) || a.i - b.i;

export function createHub(api) {
    let rows = null, steps = {}, now = null, asked = 0, busy = null, problem = '', names = new Map(), inGame = false, watched = () => false;
    const listeners = new Set();
    const data = () => (rows ? Promise.resolve(rows) : fetch(new URL('./hubdata.json', import.meta.url)).then(r => r.json()).then(j => { steps = j.steps; return (rows = j.rows); }));
    const left = i => (now ? Math.max(0, (now.left.get(i) || 0) - (Date.now() - asked) / 1000) : 0);
    const list = kind => (rows && now ? rows.map((row, i) => ({ row, i, s: now.state[i], left: left(i) })).filter(e => e.row.kind === kind && e.s !== 'X') : []);
    const ready = kind => list(kind).filter(e => e.s === 'R').length;

    function load(force = false, auto = false) {
        if (busy) return busy;
        if (!force && now && Date.now() - asked < 5000) return Promise.resolve(now);
        busy = (async () => {
            try {
                const [r, n] = await Promise.all([data(), loadMapNames()]);
                names = n;
                const got = parseHub(await api.server.request('falseworldhub', 'list', { timeout: 8000, auto }), r.length);
                if (!got) throw new Error('unreadable');
                now = got; asked = Date.now(); problem = '';
            } catch (e) { if (!resting(e)) { console.warn('Falseworld hub:', e?.message || e); problem = 'The server did not answer. The hub needs the mod applied on the server (Apply & restart).'; } }
            busy = null;
            for (const f of listeners) f(summary());
            return now;
        })();
        return busy;
    }
    function summary() {
        if (!now) return null;
        const next = [...list('i'), ...list('d')].filter(e => e.s === 'W' && e.left > 0).sort((a, b) => a.left - b.left)[0];
        return { instances: ready('i'), dailies: ready('d'), of: [list('i').length, list('d').length], reset: Math.max(0, now.reset - (Date.now() - asked) / 1000), next: next && { name: next.row.name, left: next.left } };
    }

    // ---- pictures: from the player's own game files, one at a time so the game never waits for them ----
    let table = null, line = Promise.resolve();
    const art = new Map();
    const tables = () => (table ||= Promise.all(['npcidentity.lub', 'jobname.lub'].map(f => fetch(TABLES + f).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(f)))))).then(([a, b]) => spriteTableFrom(a, b)).catch(() => { table = null; return () => null; }));
    async function picture(cls) {
        const file = (await tables())(cls);
        if (!file) return null;
        const f = encodeURIComponent(file.replace(/[A-Z]/g, c => c.toLowerCase()));
        for (const dir of FOLDERS) try {
            const [a, b] = await Promise.all(['.spr', '.act'].map(x => fetch(`/data/sprite/${encodeURIComponent(dir)}/${f}${x}`)));
            if (!a.ok || !b.ok) continue;
            const spr = await a.arrayBuffer();
            // shortcut: a few NPCs have 7 to 16 MB pictures, slow to unpack; they keep the plain disc. Unpack in a worker if anyone misses them
            return spr.byteLength > 5e6 ? null : compose(parseSpr(spr), firstMotion(await b.arrayBuffer()));
        } catch { /* not in this folder, or not a picture we can read */ }
        return null;
    }
    function paint(canvas, cls, face) {
        if (!cls) return;
        if (!art.has(cls)) { const p = line.then(() => (canvas.isConnected ? picture(cls) : (art.delete(cls), null))); art.set(cls, p); line = p.catch(() => {}); }
        art.get(cls).then(a => {
            if (!a || !canvas.isConnected) return;
            const box = canvas.getBoundingClientRect(), w = canvas.width = Math.round(box.width * devicePixelRatio), h = canvas.height = Math.round(box.height * devicePixelRatio);
            const work = document.createElement('canvas'); work.width = a.w; work.height = a.h; work.getContext('2d').putImageData(new ImageData(a.px, a.w, a.h), 0, 0);
            const g = canvas.getContext('2d'), whole = Math.min(w * 0.92 / a.w, h * 0.94 / a.h), most = 2.6 * w / 250;
            // a boss stands at the bottom, whole; a face in a row: the head fills the disc
            const k = face ? Math.max(w * 0.9 / a.w, Math.min(w * 1.5 / a.w, h * 1.9 / a.h)) : Math.min(whole, most);
            g.imageSmoothingEnabled = k < 1 || face;
            g.drawImage(work, (w - a.w * k) / 2, face ? Math.max(h * 0.08, (h - a.h * k) / 2) : h - a.h * k - 4, a.w * k, a.h * k);
        }).catch(() => {});
    }

    const place = m => names.get(m) || MAPS[m] || m;
    // time goes on: the clocks each half minute; a fresh answer when something is back, when it got old, or after a failure
    const tick = setInterval(() => {
        if (!inGame) return;
        const age = Date.now() - asked;
        if (!now ? problem : (age > 5000 && [...now.left.keys()].some(i => now.state[i] === 'W' && now.left.get(i) && !left(i))) || age > (watched() ? OLD : 5 * OLD)) return void load(true, true);
        for (const f of listeners) f(summary());
    }, 30000);
    // each character has its own answer
    const offMap = presence(api, () => { inGame = true; setTimeout(() => load(true), 1500); }, () => { inGame = false; }), offExit = api.on('exit', () => { now = null; problem = ''; for (const f of listeners) f(null); });
    return { load, summary, list, paint, place, span, problem: () => problem, watch(f) { watched = f; }, picture,
        // for another window or the panel: warp ('' when it worked, else why not), and show the way
        async warp(i) { const a = String(await Promise.resolve(api.server.request('falseworldhub', `go ${i}`, { timeout: 6000 })).catch(() => 'err|The server did not answer. Try again.')); return a.startsWith('ok|') ? '' : a.split('|')[1] || 'That did not work.'; },
        // how a locked place opens: per step of its story 0 not begun, 1 begun, 2 over; null without an answer
        async how(i) { const a = /^ok\|([012]*)$/.exec(String(await Promise.resolve(api.server.request('falseworldhub', `how ${i}`, { timeout: 5000 })).catch(() => ''))); return a && [...a[1]].map(Number); },
        step: k => steps[k], level: () => now?.level || 1,
        // the tracker's quests out of these: [{ id, title }]; with show it brings that one into view
        tracked(ids, show) { const d = { ids, show, found: [] }; window.dispatchEvent(new CustomEvent('falseworld:follow', { detail: d })); return d.found; },
        route: r => window.dispatchEvent(new CustomEvent('falseworld:route', { detail: { info: `${r.map},${r.x},${r.y}`, name: r.npc } })),
        way(i) { const r = rows[i]; window.dispatchEvent(new CustomEvent('falseworld:route', { detail: { info: `${r.map},${r.x},${r.y}`, name: r.npc } })); },
        onChange: f => { listeners.add(f); f(summary()); return () => listeners.delete(f); },
        dispose() { clearInterval(tick); offMap(); offExit(); } };
}
