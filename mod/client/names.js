// Falseworld v0.7.0: NPC name pills over heads, like RO Classic Plus's billboards (parchment pill, icon by role).
// The app gives mods no list of NPCs, so our server command answers "list": every visible NPC on your map within
// 30 cells (name, x, y, sprite class), skipping portals and hidden ones. Each frame (graphics hook) we project those
// cells to the screen with the camera the game draws with, and place a pill above each. The NPC dialog (dialog.js)
// also asks this list for the class of the NPC you talk to, to draw its portrait.

import { NO_CURSOR } from './cursor.js';
import { presence } from './leave.js';
import { resting } from './gate.js';
export const HEAD = 2.9; // how far above the ground the pill sits (world units, about a character's height)

// "ok;Name,x,y[,class];..." -> [{ name, x, y, cls }] (cls 0 when the server sent none)
export function parseNpcs(text) {
    const [head, ...rest] = String(text).split(';');
    if (head !== 'ok') return [];
    return rest.map(e => {
        const m = /^(.*?),(\d+),(\d+)(?:,(-?\d+))?$/.exec(e);
        return m && m[1].trim() ? { name: m[1].trim(), x: +m[2], y: +m[3], cls: +(m[4] || 0) } : null;
    }).filter(Boolean);
}

// a name to compare: no hidden "#1" part, no marks the server swaps for spaces, any case
export const plain = s => String(s).replace(/#.*$/, '').replace(/[;,|\s]+/g, ' ').trim().toLowerCase();

// The pill's icon from the NPC's name: what it is for.
const ICONS = [
    [/warp|teleport|kafra|transport|airship|ship|navigat|guide/i, 'warp'],
    [/guild|recruit|captain|commander|knight/i, 'banner'],
    [/shop|dealer|merchant|vendor|trader|seller|store|smith|refine|upgrade/i, 'coin'],
    [/notice|board|quest|bulletin|request|news|order/i, 'note'],
    [/storage|reward|gift|box|chest|loyal|bank/i, 'box'],
    [/heal|priest|nurse|sister|father/i, 'heal'],
];
export const iconFor = name => (ICONS.find(([re]) => re.test(name)) || [null, 'star'])[1];
const SVG = {
    warp: '<circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="6" r="1.6"/>',
    banner: '<path d="M2.5 1h7v9L6 7.6 2.5 10z"/>',
    coin: '<circle cx="6" cy="6" r="4.5"/><path d="M6 3.3v5.4" stroke="#f6ecd8" stroke-width="1.3"/>',
    note: '<path d="M2.5 1h7v10h-7z"/><path d="M4 4h4M4 6h4M4 8h3" stroke="#f6ecd8" stroke-width="1"/>',
    box: '<path d="M1.5 4h9v6.5h-9z"/><path d="M1 2h10v2.5H1z"/><path d="M6 2v8.5" stroke="#f6ecd8" stroke-width="1"/>',
    heal: '<path d="M4.5 1.5h3v3h3v3h-3v3h-3v-3h-3v-3h3z"/>',
    star: '<path d="M6 1l1.5 3.2 3.5.4-2.6 2.4.7 3.5L6 8.8 2.9 10.5l.7-3.5L1 4.6l3.5-.4z"/>',
};

// World point -> CSS pixels on the canvas (null when behind the camera). Matrices are column-major (WebGL).
export function project(p, mv, pr, w, h) {
    const m = (a, v) => [0, 1, 2, 3].map(r => a[r] * v[0] + a[4 + r] * v[1] + a[8 + r] * v[2] + a[12 + r] * v[3]);
    const c = m(pr, m(mv, [p[0], p[1], p[2], 1]));
    if (c[3] <= 0) return null;
    return [(c[0] / c[3] + 1) / 2 * w, (1 - c[1] / c[3]) / 2 * h];
}

const CSS = `
:host { position: fixed; inset: 0; z-index: 40; pointer-events: none; overflow: hidden; }
.pill { position: absolute; left: 0; top: 0; display: none; align-items: center; gap: 6px; padding: 1px 10px 1px 2px; border-radius: 4px;
    white-space: nowrap; transform: translate(-50%, -100%); background: linear-gradient(var(--fw-wb-fbf3e4, #fbf3e4), var(--fw-wb-f1e3c9, #f1e3c9)); border: 1px solid var(--fw-wl-a5483d, #a5483d);
    color: var(--fw-wt-2f2620, #2f2620); box-shadow: 0 2px 5px var(--fw-ws-00000059, rgba(0,0,0,.35)); font: 500 12px/18px var(--fw-font, "Segoe UI"), system-ui, sans-serif; }
.pill i { width: 16px; height: 16px; border-radius: 3px; background: var(--fw-wb-b14b3e, #b14b3e); color: #f6ecd8; display: flex; align-items: center; justify-content: center; }
.pill svg { width: 11px; height: 11px; fill: currentColor; }
.pill.text { padding: 0; border: 0; background: none !important; box-shadow: none; color: #fff !important; font-weight: 600; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 4px rgba(0,0,0,.8); } .pill.text i { display: none; }
`;

export const PILLS_PREF = 'names-v1'; // { pills: bool, style }: the in-game switch (Alt+V panel) and choice (Settings)
export const NAME_STYLES = [['boxes', 'Boxes'], ['text', 'Plain text'], ['off', 'Off']];
// "Guide#prt" -> "Guide": the part after # only tells NPCs apart in the scripts
export const shownName = s => String(s).replace(/#.*$/, '').trim();

export function createNames(api, { pills: allowed = true } = {}) {
    const kept = api.preferences?.get?.(PILLS_PREF, {}) || {};
    let look = kept.style === 'text' ? 'text' : 'boxes', showPills = allowed && kept.pills !== false;
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${NO_CURSOR}</style>`;
    document.body.append(host);
    let npcs = [], pills = [], alt = null, inGame = false, timer = 0, mine = 0, me = [0, 0], at = null; // at: where you stood when the list came

    const height = (x, z) => (alt && typeof alt.cellHeight === 'function') ? -alt.cellHeight(x, z) : 0;
    function setList(list) {
        npcs = list;
        for (const p of pills) p?.remove();
        pills = (showPills ? list : []).map(n => {
            const name = shownName(n.name);
            if (!name) return null;   // "#helper": the script hides it
            const d = document.createElement('div');
            d.className = look === 'text' ? 'pill text' : 'pill';
            d.innerHTML = `<i><svg viewBox="0 0 12 12">${SVG[iconFor(n.name)]}</svg></i><span></span>`;
            d.querySelector('span').textContent = name;
            root.append(d);
            return d;
        });
    }
    async function load(tries = 4) {
        const ask = ++mine;
        try {
            const text = await api.server.request('falseworldnpcs', 'list', { timeout: 5000, auto: true });
            if (ask === mine) { at = me; setList(parseNpcs(text)); }
        } catch (e) { if (ask === mine && (tries > 1 || resting(e))) timer = setTimeout(() => load(resting(e) ? tries : tries - 1), resting(e) ? 5000 : 2000); }
    }
    function render(stage, ctx) {
        if (ctx?.player) me = [ctx.player[0], ctx.player[1]];
        // the list covers 30 cells around you: ask again once you have walked a good part of that
        if (inGame && at && ctx?.player && Math.hypot(me[0] - at[0], me[1] - at[1]) > 12) { at = null; clearTimeout(timer); load(); }
        if (stage !== 'models' || !inGame || !pills.length || !ctx?.modelView || !ctx.gl?.canvas) return;
        const cv = ctx.gl.canvas, r = cv.getBoundingClientRect();
        const [px, pz] = me;
        npcs.forEach((n, i) => {
            const d = pills[i];
            if (!d) return;
            const far = Math.abs(n.x - px) > 18 || Math.abs(n.y - pz) > 18;
            const s = far ? null : project([n.x + 0.5, height(n.x, n.y) - HEAD, n.y + 0.5], ctx.modelView, ctx.projection, r.width, r.height);
            if (!s || s[0] < -50 || s[1] < -20 || s[0] > r.width + 50 || s[1] > r.height + 20) { if (d.style.display !== 'none') d.style.display = 'none'; return; }
            d.style.display = 'flex';
            d.style.translate = `${Math.round(r.left + s[0])}px ${Math.round(r.top + s[1])}px`;
        });
    }
    const unhook = api.graphics?.hook?.({ name: 'Falseworld NPC names', init(gl, map) { alt = map ? map.altitude : null; }, render, free() { alt = null; } }) || (() => {});
    const offMap = presence(api, () => { inGame = true; at = null; setList([]); clearTimeout(timer); timer = setTimeout(load, 1500); }, () => { inGame = false; setList([]); });
    // The nearest NPC with this name (the NPC dialog asks, to draw its portrait). Scripts often write it a little
    // differently in the text ("[Kafra]" for "Kafra Employee"), so a part of the name counts when nothing matches whole.
    const matching = name => { const k = plain(name); const same = npcs.filter(n => plain(n.name) === k);
        return same.length || k.length < 3 ? same : npcs.filter(n => plain(n.name).length > 2 && (plain(n.name).includes(k) || k.includes(plain(n.name)))); };
    const find = name => matching(name)
        .sort((a, b) => Math.hypot(a.x - me[0], a.y - me[1]) - Math.hypot(b.x - me[0], b.y - me[1]))[0] || null;
    // the Alt+V panel's switch: kept in preferences, so it holds after a restart
    const setPills = on => { showPills = allowed && !!on; try { api.preferences.set(PILLS_PREF, { pills: !!on, style: look }); } catch {} setList(npcs); };
    const setStyle = s => { if (s !== 'off') look = s; setPills(s !== 'off'); };
    return { find, has: cls => npcs.some(n => n.cls === cls), setPills, pills: () => showPills, setStyle, style: () => (showPills ? look : 'off'), allowed, dispose() { unhook(); offMap(); clearTimeout(timer); host.remove(); } };
}
