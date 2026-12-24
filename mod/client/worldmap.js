// Falseworld v0.15.0: the World Map as in RO Classic Plus. The game's own world map (its art, where every map sits,
// the region list, level ranges, click to find a map in Navigation) in a charcoal window: "Monsters" and "All maps"
// switches, maximise, wheel zoom and drag, every map's minimap laid on its place when All maps is on, dungeons as
// red name plates, and the hover card with the map's picture, name, id and its monsters with their levels (from the
// navigation table the app builds from the server's own spawns). A click opens that map in our Navigation window.
import { adopt, follow, FONT } from './kit.js';
import { cleanMap } from './travel.js';
import { wayTo } from './ways.js';

const MOBS = '/data/luafiles514/lua%20files/navigation/navi_mob_krpri.lub';
// { "map", n, n, n, "Name", "AEGIS", level, n } rows -> map -> [[name, level], ...] (each monster once, by level)
export function parseMobs(text) {
    const out = new Map();
    for (const m of String(text).matchAll(/\{\s*"([^"]+)"\s*,\s*-?\d+\s*,\s*-?\d+\s*,\s*-?\d+\s*,\s*"([^"]*)"\s*,\s*"[^"]*"\s*,\s*(\d+)/g)) {
        const [, map, name, lv] = m;
        if (!out.has(map)) out.set(map, new Map());
        out.get(map).set(name, Number(lv));
    }
    return new Map([...out].map(([k, v]) => [k, [...v].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))]));
}

// The game's data has a picture but no maps for these two regions, so their lists are ours. Its own text file still
// names maps that are in no region: these. Pw02's three went on the three squares painted there, Lutie on the snow.
// [id, name, left, top, width, height on the 1280 x 1024 picture, dungeon]
export const REGIONS = [
    [/pw.?02/i, [['ch1_geffen', 'Village', 315, 371, 105, 102], ['hem_fild', 'King’s Eye', 420, 371, 106, 102], ['hem_dun02', 'Ghost Hunter', 526, 371, 105, 102],
        ['ch1_gfn03', 'West of Encroached Geffenia', 270, 505, 60, 40, 1], ['ch1_gfn01', 'East of Encroached Geffenia', 455, 505, 60, 40, 1], ['hem_dun01', 'Destroyed Verus', 610, 505, 60, 40, 1]]],
    [/north/i, [['xmas', 'Lutie, the Snow Village', 765, 850, 95, 85], ['xmas_fild01', 'Lutie Field', 765, 935, 95, 85], ['xmas_dun01', 'Toy Factory 1F', 885, 868, 60, 36, 1], ['xmas_dun02', 'Toy Factory 2F', 885, 922, 60, 36, 1]]],
];

const CSS = `
:host { width: auto !important; height: auto !important; z-index: 8986 !important; }
#WorldMap { position: fixed !important; inset: 7vh 9vw !important; width: auto !important; height: auto !important; display: flex; flex-direction: column; background: linear-gradient(var(--fw-wb-2d3238, #2d3238), var(--fw-wb-22272d, #22272d) 45%) !important;
  border: 1px solid var(--fw-wl-14171b, #14171b); border-radius: 6px; box-shadow: 0 0 0 1px var(--fw-ws-3a3f47, #3a3f47) inset, 0 16px 40px var(--fw-ws-00000099, rgba(0,0,0,.6)); overflow: hidden; font: 12px ${FONT}; color: var(--fw-wt-e6e8ec, #e6e8ec); }
#WorldMap.fw-at { inset: auto !important; left: var(--fw-x) !important; top: var(--fw-y) !important; width: var(--fw-w) !important; height: var(--fw-h) !important; }
#WorldMap.fw-max { inset: 0 !important; width: auto !important; height: auto !important; border-radius: 0; } #WorldMap .titlebar { cursor: move; }
#WorldMap .fw-grip { position: absolute; right: 2px; bottom: 2px; width: 22px; height: 22px; z-index: 40; cursor: nwse-resize; touch-action: none; background: repeating-linear-gradient(135deg, transparent 0 5px, var(--fw-wb-8b909a, #8b909a) 5px 6px); clip-path: polygon(100% 0, 100% 100%, 0 100%); } #WorldMap .fw-grip:hover { background: repeating-linear-gradient(135deg, transparent 0 5px, var(--fw-wb-f0c85e, #f0c85e) 5px 6px); } #WorldMap.fw-max .fw-grip { display: none; }
#WorldMap .border { display: flex; flex-direction: column; height: 100% !important; min-height: 0; }
#WorldMap .titlebar { display: flex !important; align-items: center; gap: 8px; height: 40px !important; padding: 0 10px 0 14px; background: none !important; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); flex: none; }
#WorldMap .titlebar::before { content: 'World Map'; font: 700 14px ${FONT}; color: var(--fw-wt-ffffff, #fff); }
#WorldMap .titlebar .left, #WorldMap .titlebar .right { float: none !important; display: flex; align-items: center; gap: 8px; margin: 0 !important; height: auto !important; }
#WorldMap .titlebar .right { margin-left: auto !important; }
#WorldMap .titlebar .right > :not(.fw-wm) { display: none !important; }
#WorldMap select { height: 26px !important; padding: 0 6px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-ffffff, #fff); font: 600 12px ${FONT}; }
#WorldMap .fw-wm { height: 26px; padding: 0 11px; background: var(--fw-wb-2b3036, #2b3036); border: 1px solid var(--fw-wl-555a64, #555a64); border-radius: 4px; color: var(--fw-wt-c9ccd3, #c9ccd3); font: 600 12px ${FONT}; cursor: pointer; }
#WorldMap .fw-wm:hover { color: var(--fw-wt-ffffff, #fff); border-color: var(--fw-wl-8b909a, #8b909a); } #WorldMap .fw-wm.on { background: var(--fw-wb-39321f, #39321f); border-color: var(--fw-wl-c9a749, #c9a749); color: var(--fw-wt-f0c85e, #f0c85e); }
#WorldMap .fw-wm.sq { width: 28px; padding: 0; font-size: 15px; }
#WorldMap .map { position: relative; flex: 1; min-height: 0; height: auto !important; overflow: hidden; background: var(--fw-wb-0d0f12, #0d0f12); cursor: grab; }
#WorldMap .map .content { position: absolute; left: 0; top: 0; height: auto !important; transform-origin: 0 0; }
#WorldMap .worldmap { display: block !important; overflow: visible !important; height: auto !important; }
#WorldMap .worldmap .section { border-radius: 2px; }
#WorldMap .worldmap .section.allmapvisible { background-size: cover; background-position: center; border: 1px solid var(--fw-wl-0000008c, rgba(0,0,0,.55)) !important; box-shadow: 0 0 0 1px var(--fw-ws-ffffff14, rgba(255,255,255,.08)) inset; }
#WorldMap .worldmap .section:hover { background-color: var(--fw-wb-46a0ff73, rgba(70,160,255,.45)) !important; outline: 2px solid var(--fw-wl-8fc7ff, #8fc7ff); z-index: 3; }
#WorldMap .worldmap .section.currentmap { outline: 2px solid var(--fw-wl-f0c85e, #f0c85e); z-index: 2; }
#WorldMap .worldmap .section .displayname { display: none; }
#WorldMap .worldmap .section.is-dungeon .displayname { display: block; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 1px 6px; white-space: nowrap;
  background: var(--fw-wb-a32e33, #a32e33); border: 1px solid var(--fw-wl-5c1418, #5c1418); border-radius: 3px; color: #fff; font: 700 10px ${FONT}; text-shadow: 0 1px 1px #000; pointer-events: none; }
#WorldMap .worldmap .section .mapname, #WorldMap .worldmap .section .mapid { display: none !important; }
#WorldMap .fw-id { display: none; position: absolute; left: 50%; min-width: 100%; box-sizing: border-box; transform: translateX(-50%); bottom: 0; padding: 0 1px; background: var(--fw-wb-0d0f12cc, rgba(13,15,18,.8)); color: var(--fw-wt-ffffff, #fff); font: 600 11.5px/14px "Bahnschrift SemiCondensed", "Arial Narrow", ${FONT}; letter-spacing: -.3px; z-index: 5; text-align: center; white-space: nowrap; pointer-events: none; }
#WorldMap .worldmap.fw-ids .fw-id { display: block; } #WorldMap .worldmap.fw-ids .section:not(.is-dungeon) .displayname { display: none !important; } #WorldMap .worldmap .section.is-dungeon .fw-id { left: 50%; right: auto; top: calc(50% + 9px); bottom: auto; transform: translateX(-50%); padding: 0 4px; border-radius: 2px; background: var(--fw-wb-0d0f12d9, rgba(13,15,18,.85)); }
#WorldMap .fw-q { position: absolute; right: 2px; top: 2px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px; box-sizing: border-box; background: var(--fw-wb-e1bb4e, #e1bb4e); color: var(--fw-wt-1d2025, #1d2025); font: 700 13px/18px ${FONT}; text-align: center; pointer-events: none; z-index: 4; box-shadow: 0 1px 2px var(--fw-ws-000000, #000); }
#WorldMap .worldmap .section.fw-step { outline: 2px solid var(--fw-wl-4fc3ff, #4fc3ff); background-color: var(--fw-wb-4fc3ff47, rgba(79,195,255,.28)); z-index: 2; } #WorldMap .worldmap .section.fw-step.fw-end { outline-color: var(--fw-wl-6fd66f, #6fd66f); background-color: var(--fw-wb-6fd66f4d, rgba(111,214,111,.3)); }
#WorldMap .fw-num { position: absolute; left: 2px; top: 2px; min-width: 18px; height: 18px; border-radius: 9px; background: var(--fw-wb-1f7fd0, #1f7fd0); color: #fff; font: 700 12px/18px ${FONT}; text-align: center; pointer-events: none; z-index: 4; } #WorldMap .fw-end > .fw-num { background: var(--fw-wb-3a9a3a, #3a9a3a); }
#WorldMap .fw-line { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
#WorldMap .worldmap .level-range-text { display: none; }
#WorldMap .worldmap.show-lvls .level-range-text { display: block !important; position: absolute; left: 50%; bottom: -2px; transform: translate(-50%, 100%); white-space: nowrap; padding: 0 4px;
  background: var(--fw-wb-0d0f12d9, rgba(13,15,18,.85)); border-radius: 3px; color: var(--fw-wt-f0c85e, #f0c85e); font: 600 9.5px ${FONT}; pointer-events: none; }
#map-tooltip { position: fixed !important; z-index: 50; width: 228px; padding: 0; background: var(--fw-wb-161b1ffa, rgba(22,27,31,.98)); border: 1px solid var(--fw-wl-3a3f47, #3a3f47); border-radius: 6px; box-shadow: 0 10px 26px var(--fw-ws-00000099, rgba(0,0,0,.6)); overflow: hidden; font: 12px ${FONT}; color: var(--fw-wt-e6e8ec, #e6e8ec); }
#map-tooltip .tooltip-img { width: 150px !important; height: 150px !important; margin: 10px auto 6px; background-size: contain !important; background-repeat: no-repeat; background-position: center; border: 1px solid var(--fw-wl-32373f, #32373f); background-color: var(--fw-wb-0b0d0f, #0b0d0f); background-image: var(--fw-pic, none) !important; }
#WorldMap .fw-ours { position: absolute; left: 14px; bottom: 12px; padding: 4px 9px; border-radius: 4px; background: var(--fw-wb-0d0f12d9, rgba(13,15,18,.85)); color: var(--fw-wt-a7acb8, #a7acb8); font: 12px ${FONT}; pointer-events: none; }
#map-tooltip .tooltip-mapname { padding: 0 10px; text-align: center; font: 700 13px ${FONT}; color: var(--fw-wt-ffffff, #fff); }
#map-tooltip .tooltip-mapid { padding: 0 10px 8px; text-align: center; color: var(--fw-wt-8b909a, #8b909a); font-size: 11px; }
#map-tooltip .fw-mobs { padding: 6px 10px 9px; border-top: 1px solid var(--fw-wl-32373f, #32373f); } #map-tooltip .fw-mobs b { display: block; margin-bottom: 3px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 600; }
#map-tooltip .fw-mobs div { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 10px; } #map-tooltip .fw-mobs span { display: flex; justify-content: space-between; gap: 4px; white-space: nowrap; overflow: hidden; }
#map-tooltip .fw-mobs u { min-width: 0; overflow: hidden; text-overflow: ellipsis; text-decoration: none; } #map-tooltip .fw-mobs i { flex: none; font-style: normal; color: var(--fw-wt-8b909a, #8b909a); }`;

export function createWorldMap(api, { rewards, ways, own } = {}) {
    let live = null;
    let mobs = null;
    const loadMobs = () => (mobs ||= fetch(MOBS).then(r => (r.ok ? r.text() : '')).then(parseMobs).catch(() => new Map()));
    return follow(api, n => n === 'WorldMap', c => {
        const undo = adopt(c.root, CSS), $ = s => c.root.querySelector(s), win = $('#WorldMap'), area = $('.map'), content = $('.map .content'), added = [];
        const btn = (html, cls, title, on) => { const b = document.createElement('button'); b.className = `fw-wm ${cls}`; b.innerHTML = html; b.title = title; b.addEventListener('click', on); b.addEventListener('mousedown', e => e.stopPropagation()); $('.titlebar .right').append(b); added.push(b); return b; };
        const press = sel => $(sel)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const mons = btn('Monsters', 'mons', 'Show the monsters’ levels on the map', () => { press('.titlebar .showlvl'); state(); });
        const all = btn('All maps', 'all', 'Show every map on its place', () => { press('.titlebar .togglemaps'); state(); tiles(); });
        btn('□', 'sq', 'Maximise', () => { win.classList.toggle('fw-max'); fit(); });
        btn('×', 'sq', 'Close', () => press('.titlebar .close'));
        function state() { mons.classList.toggle('on', !!$('.worldmap.show-lvls')); all.classList.toggle('on', !!$('.worldmap .section.allmapvisible')); $('.worldmap')?.classList.toggle('fw-ids', all.classList.contains('on')); marks(); }
        // on every map: its real name (shown with All maps), the quests you can take there, and the route's steps
        const put = (s, cls, text) => { let e = s.querySelector(`:scope > .${cls}`); if (!text) return e?.remove(); if (!e) { e = document.createElement('div'); e.className = cls; s.append(e); } if (e.textContent !== String(text)) e.textContent = text; };
        const isMap = s => /^[\w@-]+$/.test(s.id);
        function marks() {
            const secs = [...c.root.querySelectorAll('.worldmap .section')].filter(isMap), n = new Map();
            for (const q of rewards?.open() || []) n.set(q.npc[1], (n.get(q.npc[1]) || 0) + 1);
            for (const s of secs) { put(s, 'fw-id', s.id); put(s, 'fw-q', n.has(s.id) ? '!' : ''); s.querySelector('.fw-q')?.setAttribute('title', `${n.get(s.id)} quests to take`); }
            path(secs);
        }
        async function path(secs) {
            const to = live?.info.split(',')[0], way = to && ways ? wayTo(await ways.reach().catch(() => new Map()), to) || [] : [];
            if (to !== live?.info.split(',')[0]) return;
            const step = new Map(way.map((w, i) => [w.map, i])), pts = [];
            for (const s of secs) { const i = step.get(s.id); s.classList.toggle('fw-step', i !== undefined); s.classList.toggle('fw-end', i !== undefined && i === way.length - 1); put(s, 'fw-num', i === undefined ? '' : i + 1); if (i !== undefined && !pts[i]) pts[i] = [s.offsetLeft + s.offsetWidth / 2, s.offsetTop + s.offsetHeight / 2]; }
            const v = view(), line = v?.querySelector(':scope > .fw-line'), p = pts.filter(Boolean);
            if (!v || p.length < 2) return line?.remove();
            const html = `<polyline points="${p.map(a => a.map(Math.round).join()).join(' ')}" fill="none" stroke="${own?.get('mapColor') || '#4fc3ff'}" stroke-width="${own?.get('mapLine') || 3}" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`;
            if (line) line.innerHTML = html; else v.insertAdjacentHTML('beforeend', `<svg class="fw-line">${html}</svg>`);
        }
        // every map's minimap on its place (All maps on)
        function tiles() { for (const s of c.root.querySelectorAll('.worldmap .section.allmapvisible:not([data-fw-tile])')) { s.dataset.fwTile = '1'; cleanMap(s.id, 'tile').then(u => { if (u && s.dataset.fwTile) s.style.backgroundImage = `url("${u}")`; }); } for (const s of c.root.querySelectorAll('.worldmap .section[data-fw-tile]:not(.allmapvisible)')) { delete s.dataset.fwTile; s.style.backgroundImage = ''; } }
        // zoom and drag
        let z = 1, x = 0, y = 0, base = 1;
        const view = () => $('.map-view');
        function apply() { content.style.transform = `translate(${x}px, ${y}px) scale(${base * z})`; }
        function fit() {
            const v = view(), r = area.getBoundingClientRect();
            if (!v || !r.width) return;
            const w = v.offsetWidth, h = v.offsetHeight;
            base = Math.min(r.width / w, r.height / h); z = 1;
            x = (r.width - w * base) / 2; y = (r.height - h * base) / 2;
            apply();
        }
        const wheel = e => {
            e.preventDefault(); e.stopPropagation();
            const r = area.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, old = base * z;
            z = Math.max(1, Math.min(6, z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
            const now = base * z;
            x = px - (px - x) * now / old; y = py - (py - y) * now / old;
            apply();
        };
        let drag = null;
        const down = e => { if (e.button !== 0) return; drag = { sx: e.clientX, sy: e.clientY, x, y, moved: false }; };
        const move = e => { if (!drag) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy; if (Math.hypot(dx, dy) > 4) drag.moved = true; if (drag.moved) { x = drag.x + dx; y = drag.y + dy; apply(); } };
        const up = () => { setTimeout(() => { drag = null; }); };
        const noClick = e => { if (drag?.moved) { e.stopPropagation(); e.preventDefault(); } };   // a drag is not a click on a map
        area.addEventListener('wheel', wheel, { passive: false });
        area.addEventListener('mousedown', down);
        addEventListener('mousemove', move); addEventListener('mouseup', up);
        area.addEventListener('click', noClick, true);
        // a map: ours shows it (navigation.js). The game's own click would put its name in its search and show where you are
        const asks = e => { const s = e.target.closest('.section'); if (!s?.id || drag?.moved) return; e.stopPropagation(); e.preventDefault(); if (tip) tip.style.display = 'none'; const detail = { id: s.id, name: s.dataset.displayname || '' }; if (dispatchEvent(new CustomEvent('falseworld:questmap', { cancelable: true, detail }))) dispatchEvent(new CustomEvent('falseworld:map', { detail })); };
        // the maps of a region the game has none for
        async function fill() {
            const v = view(), mine = REGIONS.find(([re]) => re.test(`${v?.id} ${v?.dataset.name}`))?.[1];
            if (!mine || v.querySelector('.section')) return;
            const mobs = await loadMobs(), here = api.snapshot?.()?.map;
            if (v !== view() || v.querySelector('.section')) return;
            for (const [id, name, l, t, w, h, dun] of mine) {
                const s = document.createElement('div'), lv = (mobs.get(id) || []).map(m => m[1]);
                s.id = id; s.className = `section${dun ? ' is-dungeon' : ''}${id === here ? ' currentmap' : ''}${$('.worldmap .section.allmapvisible') || all.classList.contains('on') ? ' allmapvisible' : ''}`; s.dataset.displayname = name;
                s.style.cssText = `left:${l / 12.8}%;top:${t / 10.24}%;width:${w / 12.8}%;height:${h / 10.24}%`;
                s.innerHTML = `<div class="displayname">${name}</div><div class="mapname">${name}</div><div class="mapid">${id}</div>${lv.length ? `<div class="level-range-text">${Math.min(...lv)} ~ ${Math.max(...lv)}</div>` : ''}`;
                v.append(s);
            }
            v.insertAdjacentHTML('beforeend', '<div class="fw-ours">The game lists no maps here. Falseworld placed these.</div>');
            state(); tiles();
        }
        area.addEventListener('click', asks, true);
        // its place and size, kept: drag the title bar or the corner
        let box = api.preferences.get('worldmap-at', null);
        function frame() {
            if (box) { box[2] = Math.max(480, Math.min(innerWidth, box[2])); box[3] = Math.max(320, Math.min(innerHeight, box[3])); box[0] = Math.max(0, Math.min(innerWidth - box[2], box[0])); box[1] = Math.max(0, Math.min(innerHeight - box[3], box[1])); }
            win.classList.toggle('fw-at', !!box);
            if (box) ['x', 'y', 'w', 'h'].forEach((k, i) => win.style.setProperty(`--fw-${k}`, `${Math.round(box[i])}px`));
        }
        const pull = size => e => {
            if (e.button || win.classList.contains('fw-max') || e.target.closest('button, select')) return;
            e.preventDefault(); e.stopPropagation();
            const r = win.getBoundingClientRect(), from = [r.left, r.top, r.width, r.height], sx = e.clientX, sy = e.clientY;
            const go = m => { const dx = m.clientX - sx, dy = m.clientY - sy; box = size ? [from[0], from[1], Math.min(innerWidth - from[0], from[2] + dx), Math.min(innerHeight - from[1], from[3] + dy)] : [from[0] + dx, from[1] + dy, from[2], from[3]]; frame(); if (size) fit(); };
            const end = () => { removeEventListener('pointermove', go, true); removeEventListener('pointerup', end, true); if (box) try { api.preferences.set('worldmap-at', box.map(Math.round)); } catch {} };
            addEventListener('pointermove', go, true); addEventListener('pointerup', end, true);
        };
        const grip = document.createElement('div'), bar = $('.titlebar'), moveIt = pull(false), still = e => { if (!e.target.closest('button, select')) e.stopPropagation(); };
        grip.className = 'fw-grip'; grip.title = 'Drag to resize';
        grip.addEventListener('pointerdown', pull(true)); grip.addEventListener('mousedown', e => e.stopPropagation());
        win.append(grip); added.push(grip);
        bar.addEventListener('pointerdown', moveIt); bar.addEventListener('mousedown', still, true);   // the game's own drag would move it twice
        frame();
        // the hover card: the monsters of that map
        const tip = $('#map-tooltip'), list = document.createElement('div');
        list.className = 'fw-mobs';
        tip?.append(list); added.push(list);
        async function card() {
            const id = tip?.querySelector('.tooltip-mapid')?.textContent.trim();
            if (!id) return;
            tip.style.removeProperty('--fw-pic');
            cleanMap(id).then(u => { if (u && tip.querySelector('.tooltip-mapid').textContent.trim() === id) tip.style.setProperty('--fw-pic', `url("${u}")`); });
            const m = (await loadMobs()).get(id) || [];
            if (tip.querySelector('.tooltip-mapid').textContent.trim() !== id) return;
            list.hidden = !m.length;
            list.innerHTML = m.length ? `<b>Monsters</b><div>${m.slice(0, 12).map(([n, lv]) => `<span><u>${n.replace(/[<&]/g, '')}</u><i>Lv ${lv}</i></span>`).join('')}</div>` : '';
            const r = tip.getBoundingClientRect();   // the game placed it before the list made it taller
            if (r.bottom > innerHeight - 8) tip.style.top = `${Math.max(8, innerHeight - 8 - r.height)}px`;
        }
        const watch = new MutationObserver(() => { card(); state(); tiles(); });
        if (tip) watch.observe(tip.querySelector('.tooltip-mapid'), { childList: true, characterData: true, subtree: true });
        // a new region or the window shown again: fit it
        const again = new MutationObserver(() => requestAnimationFrame(() => { fit(); state(); tiles(); fill(); }));
        again.observe(content, { childList: true });
        for (const k of ['mapColor', 'mapLine']) own?.on(k, marks);
        const onLive = e => { live = e.detail; marks(); }, offOpen = rewards?.on(marks), shownAgain = new MutationObserver(() => { if (getComputedStyle(c.host).display !== 'none') rewards?.refresh(); });
        addEventListener('falseworld:live', onLive); shownAgain.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        again.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        const resized = () => { frame(); fit(); };
        addEventListener('resize', resized);
        requestAnimationFrame(() => { fit(); fill(); });
        return () => {
            watch.disconnect(); again.disconnect(); shownAgain.disconnect(); offOpen?.(); removeEventListener('falseworld:live', onLive); c.root.querySelectorAll('.fw-id, .fw-q, .fw-num, .fw-line').forEach(e => e.remove()); c.root.querySelectorAll('.fw-step').forEach(e => e.classList.remove('fw-step', 'fw-end')); removeEventListener('resize', resized); removeEventListener('mousemove', move); removeEventListener('mouseup', up);
            area.removeEventListener('wheel', wheel); area.removeEventListener('mousedown', down); area.removeEventListener('click', noClick, true);
            area.removeEventListener('click', asks, true); content.style.transform = ''; tip?.style.removeProperty('--fw-pic'); c.root.querySelectorAll('.fw-ours').forEach(e => e.remove()); win.classList.remove('fw-max', 'fw-at'); bar.removeEventListener('pointerdown', moveIt); bar.removeEventListener('mousedown', still, true); added.forEach(e => e.remove()); undo();
        };
    });
}
