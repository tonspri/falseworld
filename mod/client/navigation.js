// Falseworld v0.17.0: the Navigation window, as in RO Classic Plus. It opens where the game opens its own (the minimap
// button, its hotkey), and on a click on the World Map with that map: its picture, its monsters, Show the way and Warp
// (the server's "go" request; it has the rules). One search over maps, NPCs and monsters, the maps on the way as a
// list, and a big picture of the map. The route itself is still the game's own, drawn by route.js.
// RO Classic Plus also has a "Paid transport" switch; this server's table has no paid ways in it, so there is none here.
import { esc, follow, ownInput, ownWindow } from './kit.js';
import { fileOf, showMap } from './travel.js';
import { wayTo } from './ways.js';

const TOWNS = ['prontera', 'izlude', 'geffen', 'payon', 'alberta', 'morocc', 'aldebaran', 'comodo', 'yuno', 'hugel'];
const CSS = `.w { width: 720px; height: min(600px, 94vh); } .b { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 9px; padding: 11px 12px; } .fw-sr { width: 100%; height: 34px; } .fw-sr input { font-size: 13px; }
.kinds { display: flex; gap: 2px; padding: 2px; background: var(--fw-wb-1b2025, #1b2025); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; align-self: flex-start; } .kinds button { height: 22px; padding: 0 11px; border: 0; border-radius: 3px; background: none; color: var(--fw-wt-a7acb8, #a7acb8); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; } .kinds button.on { background: var(--fw-wb-30363d, #30363d); color: var(--fw-wt-ffffff, #fff); }
.two { flex: 1; min-height: 0; display: grid; grid-template-columns: 280px 1fr; gap: 10px; } .left { display: flex; flex-direction: column; min-height: 0; padding: 8px; } .left h2 { margin: 0; font-size: 16px; color: var(--fw-wt-ffffff, #fff); } .left .at { color: var(--fw-wt-a7acb8, #a7acb8); } .left .at b { color: var(--fw-wt-ffffff, #fff); } .left .nx { margin: 7px 0; padding: 6px 0; border: solid var(--fw-wl-32373f, #32373f); border-width: 1px 0; color: var(--fw-wt-ffffff, #fff); } .left .nx i { color: var(--fw-wt-5b9be6, #5b9be6); font-style: normal; margin-right: 5px; }
.list { flex: 1; overflow: auto; scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; } .list h4 { margin: 8px 2px 5px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 400; } .list button { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 29px; padding: 4px 9px; border: 0; border-left: 2px solid transparent; border-radius: 3px; background: none; color: var(--fw-wt-a7acb8, #a7acb8); font: 12px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; cursor: pointer; }
.list button:hover { background: var(--fw-wb-22282d, #22282d); color: var(--fw-wt-ffffff, #fff); } .list span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .list em { font-style: normal; color: var(--fw-wt-8b909a, #8b909a); } .list .d { width: 8px; height: 8px; flex: none; border: 1px solid var(--fw-wl-7a808b, #7a808b); border-radius: 50%; }
.list .here { background: var(--fw-wb-2b2a22, #2b2a22); color: var(--fw-wt-ffffff, #fff); font-weight: 600; } .list .here .d { background: var(--fw-wb-dfbb50, #dfbb50); border-color: var(--fw-wl-dfbb50, #dfbb50); } .list .here em { color: var(--fw-wt-ffffff, #fff); } .list .next .d { background: var(--fw-wb-5b9be6, #5b9be6); border-color: var(--fw-wl-5b9be6, #5b9be6); } .list .next em { color: var(--fw-wt-5b9be6, #5b9be6); } .list .end { border-left-color: var(--fw-wl-dfbb50, #dfbb50); color: var(--fw-wt-ffffff, #fff); font-weight: 600; } .list .see { background: var(--fw-wb-22282d, #22282d); }
.chips { display: flex; flex-wrap: wrap; gap: 5px; } .chips .fw-b { width: auto; display: inline-block; } .clear { margin-top: 8px; width: 100%; } .right { display: flex; flex-direction: column; min-width: 0; min-height: 0; } .pic { position: relative; flex: 1; min-height: 0; background: var(--fw-wb-0b0d0f, #0b0d0f); border: 1px solid var(--fw-wl-14171b, #14171b); display: grid; place-items: center; overflow: hidden; }
.pic div { position: relative; height: 100%; aspect-ratio: 1; max-width: 100%; background: center/100% 100% no-repeat; }   .pic div.none::after { content: 'No picture of this map.'; position: absolute; inset: 0; display: grid; place-items: center; color: var(--fw-wt-8b909a, #8b909a); } .pic i { position: absolute; width: 9px; height: 9px; margin: -4.5px; border-radius: 50%; background: var(--fw-wb-ee3333, #e33); border: 1px solid var(--fw-wl-ffffff, #fff); } .pic i.me { background: var(--fw-wb-ffffff, #fff); border-color: var(--fw-wl-222222, #222); } .pic i.to { background: var(--fw-wb-f0c85e, #f0c85e); } .cap { display: flex; justify-content: space-between; margin-top: 5px; color: var(--fw-wt-a7acb8, #a7acb8); } .cap b { color: var(--fw-wt-ffffff, #fff); }
.say { margin: 7px 0 0; padding: 6px 9px; border-left: 2px solid var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-2b2a22, #2b2a22); color: var(--fw-wt-f0dda6, #f0dda6); } .say.bad { border-color: var(--fw-wl-d0565a, #d0565a); background: var(--fw-wb-2f2224, #2f2224); color: var(--fw-wt-f3b9b4, #f3b9b4); } .acts { display: flex; gap: 6px; margin-top: 8px; } .acts .fw-b { flex: 1; margin: 0; }
.mobs { flex: none; max-height: 116px; margin-top: 7px; padding: 6px 9px; overflow: auto; scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; } .mobs h4 { margin: 0 0 3px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 600; } .mobs div { display: grid; grid-template-columns: 1fr 1fr; gap: 1px 14px; } .mobs span { display: flex; justify-content: space-between; gap: 6px; color: var(--fw-wt-e6e8ec, #e6e8ec); } .mobs em { flex: none; font-style: normal; color: var(--fw-wt-8b909a, #8b909a); }`;
const HTML = `<header><h3>Navigation</h3><span class="fw-g"></span><button class="x" aria-label="Close">×</button></header><div class="b"><label class="fw-sr">⌕<input placeholder="Where do you want to go?" aria-label="Where do you want to go?"></label>
<div class="kinds">${['All', 'Maps', 'NPCs', 'Mobs'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div class="two"><div class="well left"></div><div class="right"><div class="pic"><div></div></div><div class="cap"><span></span><span></span></div><div class="well mobs"></div></div></div></div>`;

// a map's width and height in cells, from the head of its ground file
const sizes = new Map();
export const mapSize = map => {
    if (!sizes.has(map)) sizes.set(map, fileOf(map, 'gat').then(f => fetch(`/data/${encodeURIComponent(f)}.gat`)).then(async r => {
        const rd = r.body.getReader(), { value } = await rd.read();
        rd.cancel();
        const v = new DataView(value.buffer, value.byteOffset, value.byteLength);
        return r.ok && String.fromCharCode(...value.slice(0, 4)) === 'GRAT' ? [v.getUint32(6, true), v.getUint32(10, true)] : null;
    }).catch(() => null));
    return sizes.get(map);
};
// a cell's place on the square map picture, in percent (the map sits in its middle)
export const onPicture = ([w, h], x, y) => { const m = Math.max(w, h); return [((m - w) / 2 + x) / m * 100, 100 - ((m - h) / 2 + y) / m * 100]; };

// Search: [{ kind, name, map, x, y, note }], what starts with the words first
export function search({ npcs, mobs, maps }, names, text, kind) {
    const q = text.trim().toLowerCase(), out = [];
    if (q.length < 2) return out;
    const title = id => names.get(id) || id;
    if (kind === 'All' || kind === 'Maps') for (const id of maps) if (id.includes(q) || title(id).toLowerCase().includes(q)) out.push({ kind: 'Map', name: title(id), map: id, note: id });
    if (kind === 'All' || kind === 'NPCs') for (const n of npcs) if (n.name.toLowerCase().includes(q)) out.push({ kind: 'NPC', ...n, note: title(n.map) });
    if (kind === 'All' || kind === 'Mobs') for (const [map, list] of mobs) for (const [name, lv] of list) if (name.toLowerCase().includes(q)) out.push({ kind: 'Mob', name, map, note: `Lv ${lv} · ${title(map)}` });
    const rank = r => (r.name.toLowerCase() === q || (r.kind === 'Map' && r.map === q) ? 0 : r.name.toLowerCase().startsWith(q) ? 1 : 2);
    return out.sort((a, b) => rank(a) - rank(b) || (b.kind === 'Map') - (a.kind === 'Map') || a.name.localeCompare(b.name)).slice(0, 80);
}

export function createNavigation(api, comp, { ways, mapNames }) {
    let kind = 'All', query = '', live = null, seeing = '', names = new Map(), data = null, seen = new Map(), timer = 0, escAt = 0, found = [], note = '', bad = false, busy = false;
    let place = null;   // the map picked on the World Map: { id, name }
    const recent = () => api.preferences.get('navi-recent', []);
    const onMap = e => { place = e.detail; see(place.id); query = ''; input.value = ''; note = ''; if (win.isOpen()) draw(); else win.open(); };
    addEventListener('falseworld:map', onMap);
    mapNames().then(m => { names = m; }).catch(() => {});
    const win = ownWindow(api, { pref: 'navi-at', css: CSS, html: HTML, onOpen: () => { note = ''; ready(); timer = setInterval(tick, 1000); }, onClose: () => clearInterval(timer) });
    const { $, root } = win, input = ownInput($('.fw-sr input'));
    const title = id => names.get(id) || (place?.id === id && place.name) || id;
    const tell = (text, isBad = true) => { note = text; bad = isBad; };
    async function ready() { [data, names, seen] = await Promise.all([ways.load(), mapNames().catch(() => new Map()), ways.reach()]); draw(); }
    function tick() { if (live) draw(); else caption(); }

    function go(t) {
        let { map, x, y } = t;
        query = ''; input.value = '';
        if (map === ways.here() && !x) { tell('You are on this map.', false); see(map); return draw(); }
        if (!x) { const link = seen.get(map)?.link; if (!link) { place = { id: map, name: t.kind === 'Mob' ? '' : t.name }; see(map); tell(`There is no way to ${title(map)} on foot from here.`); return draw(); } x = link.tx; y = link.ty; }   // a map or a monster: the cell where you come in
        const before = live;
        dispatchEvent(new CustomEvent('falseworld:route', { detail: { info: `${map},${x},${y}`, name: t.name } }));
        if (live === before && live?.info !== `${map},${x},${y}`) tell('The route did not start. The quest tracker must be on (mod manager) and the chat box on screen.');
        else { note = ''; place = null; see(map); try { api.preferences.set('navi-recent', [{ name: t.name, map, x, y }, ...recent().filter(r => r.name !== t.name)].slice(0, 6)); } catch {} }
        draw();
    }
    // straight there: to the cell where you would walk in, or a random one when no way leads in
    async function warp(map) {
        if (busy || !/^[\w@-]+$/.test(map)) return;
        const l = seen.get(map)?.link || [...data.links.values()].flat().find(a => a.to === map);
        busy = true; tell(`Warping to ${title(map)}…`, false); draw();
        try {
            // a server can have maps that your game files don't: the game would stay black there
            if (!await mapSize(map)) tell('Your game files do not have this map, so the game could not open it.');
            const reply = bad ? '' : String(await api.server.request('falseworld', `go ${map}${l ? ` ${l.tx} ${l.ty}` : ''}`, { timeout: 5000 }) ?? '');
            if (reply.startsWith('ok')) { tell(`Warped to ${title(map)}.`, false); place = null; comp('WorldMap')?.root.querySelector('.titlebar .close')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); win.close(); }
            else if (!bad) tell(reply.replace(/^err\|/, '') || 'The warp did not answer.');
        } catch { tell('The warp did not answer. Is the mod applied on the server (Apply & restart)?'); }
        busy = false;
        draw();
    }
    const wrote = new Map(), put = (el, html) => { if (wrote.get(el) !== html) { wrote.set(el, html); el.innerHTML = html; } };   // redrawn each second: an unchanged list stays, so it never swallows a click
    const see = map => { seeing = map; };
    const row = (cls, name, right, attr) => `<button class="${cls}" ${attr}><i class="d"></i><span>${esc(name)}</span><em>${esc(right)}</em></button>`;
    function draw() {
        if (!win.isOpen() || !data) return;
        root.querySelectorAll('.kinds button').forEach(b => b.classList.toggle('on', b.dataset.k === kind));
        const el = $('.left'), top = $('.list')?.scrollTop || 0;
        const said = note ? `<p class="say${bad ? ' bad' : ''}" role="status">${esc(note)}</p>` : '', warpTo = id => `<button class="fw-b${place ? ' gold' : ''}" data-warp="${esc(id)}"${busy ? ' disabled' : ''}>Warp there</button>`;
        if (query.trim().length > 1) {
            found = search(data, names, query, kind);
            put(el, `${said}<div class="list">${found.map((r, i) => `<button data-f="${i}"><span>${esc(r.name)}<br><small>${esc(r.note)}</small></span><em>${r.kind}</em></button>`).join('') || '<p class="fw-dim">Nothing by that name.</p>'}</div>`);
        } else if (place) {
            const way = wayTo(seen, place.id), n = way ? way.length - 1 : -1, out = [...new Set((data.links.get(place.id) || []).map(l => l.to))].filter(m => m !== place.id);
            put(el, `<h2>${esc(title(place.id).split(',')[0])}</h2><div class="at">${esc(place.id)}</div><div class="nx">${n === 0 ? 'You are here.' : n > 0 ? `${n} map${n > 1 ? 's' : ''} away on foot` : 'No way on foot from here'}</div>${n ? `<div class="acts"><button class="fw-b" data-way="1"${n > 0 ? '' : ' disabled'}>Show the way</button>${warpTo(place.id)}</div>` : ''}${said}<div class="list">${out.length ? `<h4>Leads to</h4>${out.map(m => row('', title(m), '', `data-place="${esc(m)}"`)).join('')}` : ''}</div><button class="fw-b clear back">${live ? 'Back to the route' : 'Search and towns'}</button>`);
        } else if (live) {
            const [map, x, y] = live.info.split(','), way = wayTo(seen, map) || [{ map }], nav = comp('Navigation');
            const step = way[0].link ? `Warp to ${title(way[1].map)}` : `Walk to ${x}, ${y}`;
            put(el, `<h2>${esc(live.name)}</h2><div class="at">${esc(title(map))} <b>${x}, ${y}</b></div><div class="nx"><i>Next</i>${esc(step)}</div>${said}<div class="list">${way.map((s, i) => row(`${i === 0 ? 'here' : i === 1 ? 'next' : ''}${i && i === way.length - 1 ? ' end' : ''}${s.map === seeing ? ' see' : ''}`, title(s.map), i === 0 ? 'here' : i === way.length - 1 ? 'end' : i === 1 ? 'next' : '', `data-see="${esc(s.map)}"`)).join('')}</div><div class="acts">${map === ways.here() ? '' : warpTo(map)}<button class="fw-b clear"${nav ? '' : ' disabled'}>Clear route</button></div>`);
        } else {
            const old = recent();
            put(el, `${said}<div class="list"><h4>Towns</h4><div class="chips">${TOWNS.filter(t => data.maps.has(t)).map(t => `<button class="fw-b" data-town="${t}">${esc(title(t).split(',')[0])}</button>`).join('')}</div>${old.length ? `<h4>Recent</h4>${old.map((r, i) => `<button data-old="${i}"><span>${esc(r.name)}<br><small>${esc(title(r.map))} ${r.x}, ${r.y}</small></span></button>`).join('')}` : ''}</div>`);
        }
        $('.list').scrollTop = top;
        picture();
    }
    async function picture() {
        const map = seeing || ways.here(), pic = $('.pic div');
        if (!map) return;
        if (pic.dataset.map !== map) { pic.style.backgroundImage = ''; showMap(pic, map, 'whole'); put(pic, ''); $('.mobs').scrollTop = 0; }
        const mobs = data?.mobs.get(map) || [];
        put($('.mobs'), `<h4>${mobs.length ? 'Monsters' : 'No monsters live here.'}</h4>${mobs.length ? `<div>${mobs.map(([n, lv]) => `<span>${esc(n)}<em>Lv ${lv}</em></span>`).join('')}</div>` : ''}`);
        caption();
        const size = await mapSize(map);
        if (!size || pic.dataset.map !== map) return;
        const at = (x, y, cls) => { const [l, t] = onPicture(size, x, y); return `<i class="${cls}" style="left:${l}%;top:${t}%"></i>`; };
        const [to, x, y] = live ? live.info.split(',') : [], me = ways.me(), link = live && (wayTo(seen, to) || []).find(s => s.map === map)?.link;
        put(pic, (link ? at(link.x, link.y, '') : '') + (to === map ? at(Number(x), Number(y), 'to') : '') + (map === ways.here() && me ? at(me[0], me[1], 'me') : ''));
    }
    function caption() {
        const me = ways.me(), [a, b] = root.querySelectorAll('.cap span');
        const map = seeing || ways.here();
        a.textContent = title(map) === map ? map : `${title(map)} (${map})`;
        b.innerHTML = me ? `You <b>${Math.round(me[0])}, ${Math.round(me[1])}</b>` : '';
    }

    input.addEventListener('input', () => { query = input.value; note = ''; place = null; draw(); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && found[0] && query.trim().length > 1) go(found[0]); });
    root.addEventListener('click', e => {
        const b = e.target.closest('button'), d = b?.dataset;
        if (!b) return;
        if (d.k) { kind = d.k; draw(); }
        else if (d.f) go(found[d.f]);
        else if (d.way) go({ name: title(place.id).split(',')[0], map: place.id });
        else if (d.warp) warp(d.warp);
        else if (d.place) { place = { id: d.place, name: '' }; note = ''; see(d.place); draw(); }
        else if (b.classList.contains('back')) { place = null; note = ''; seeing = ''; draw(); }
        else if (d.town) go({ name: title(d.town).split(',')[0], map: d.town });
        else if (d.old) go(recent()[d.old]);
        else if (d.see) { see(d.see); draw(); }
        else if (b.classList.contains('clear')) { dispatchEvent(new CustomEvent('falseworld:stop')); seeing = ''; draw(); }
    });

    // the tracker tells which route is on the ground; and the map changed: the way from here
    const onLive = e => { live = e.detail; if (win.isOpen()) draw(); };
    addEventListener('falseworld:live', onLive);
    const offMap = api.on('map:enter', () => { seeing = ''; place = null; if (win.isOpen()) ready(); });
    const onEsc = e => { if (e.key === 'Escape') escAt = performance.now(); };
    addEventListener('keydown', onEsc, true);
    const unfollow = follow(api, n => n === 'Navigation', c => {
        const vis = () => getComputedStyle(c.host).display !== 'none', quiet = () => c.host.classList.contains('fw-quiet');
        let was = vis();
        const o = new MutationObserver(() => {
            const now = vis();
            if (now && !was && !quiet()) {   // opened by the player: ours instead, with what the game searches for
                const box = c.root.querySelector('.search-input'), text = box?.value.trim() || '';
                if (box) box.value = '';
                c.host.style.display = 'none';
                was = false; o.takeRecords();
                if (win.isOpen() && !text) return win.close();
                query = text; input.value = text; place = null; seeing = '';
                win.open();
                return;
            }
            if (!now && was && quiet() && live) {   // the same button, or Esc, while a route runs: the game lets go of it, so start it again
                const again = live;
                was = now;
                dispatchEvent(new CustomEvent('falseworld:route', { detail: again }));
                if (performance.now() - escAt > 200) win.toggle();
                was = vis(); o.takeRecords();
                return;
            }
            was = now;
        });
        o.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        return () => o.disconnect();
    });
    // for the Quests window's map page: each gives what there is to say, or ''
    const way = async (map, name) => { await ready(); go({ map, name }); return note; };
    const jump = async map => { await ready(); await warp(map); return note; };
    return { open: win.open, toggle: win.toggle, way, warp: jump, dispose() { removeEventListener('falseworld:map', onMap); removeEventListener('falseworld:live', onLive); removeEventListener('keydown', onEsc, true); clearInterval(timer); offMap?.(); unfollow(); win.dispose(); } };
}
