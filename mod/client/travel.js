// Falseworld v0.7.0: warper NPCs as a "Traveller Passport" (the look from the RO Classic Plus videos).
// Any NPC response list (NpcMenu) whose options are mostly place names becomes a passport of map stamps: the map's
// own picture from the game, its name, a large preview, and Travel. This needs no list of warper mods: it works for
// standart-npc's Warper, Kafras, and any warper a mod adds later, because it reads the options the NPC sends.
// Choosing presses the game's own option (mousedown selects it, OK sends it), so the NPC script runs as usual.

import { NO_CURSOR } from './cursor.js';
import { MENUS } from './places.js';
const MAPDIR = '\xc0\xaf\xc0\xfa\xc0\xce\xc5\xcd\xc6\xe4\xc0\xcc\xbd\xba'; // 유저인터페이스 as CP949 bytes
const enc = s => [...s].map(c => encodeURIComponent(c)).join('');
export const mapPicture = id => `/data/texture/${enc(MAPDIR)}/map/${encodeURIComponent(id)}.bmp`;

// Some maps have no files of their own: the game's resnametable.txt says whose they use (gld_dun01_2 -> gld_dun01).
export function parseShared(text) {
    const out = new Map();
    for (const m of text.matchAll(/^(?:.*\\map\\)?(\w+)\.(bmp|gat)#(?:.*\\map\\)?(\w+)\.\2#/gm)) out.set(`${m[1].toLowerCase()}.${m[2]}`, m[3].toLowerCase());
    return out;
}
let shared = null;
export const fileOf = (id, ext) => (shared ||= fetch('/data/resnametable.txt').then(r => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0)))
    .then(b => parseShared(new TextDecoder('latin1').decode(b))).catch(() => new Map())).then(m => m.get(`${id}.${ext}`) || id);

// The game's map pictures sit on magenta (its "see-through" colour): make it see-through and crop to the map.
export const isMagenta = (r, g, b) => r >= 200 && g <= 70 && b >= 200;
export function mapBounds(px, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (isMagenta(px[i], px[i + 1], px[i + 2])) { px[i + 3] = 0; continue; }
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}
// maps of a few small rooms: the middle of the picture (what a stamp shows) is nearly all one colour
export const bare = new Set();
export function isBare(px, w, h) {
    const cut = Math.max(0, h - w * .75) / 2, side = Math.max(0, w - h / .75) / 2, n = new Map(); let all = 0, most = 0;
    for (let y = Math.ceil(cut); y < h - cut; y++) for (let x = Math.ceil(side); x < w - side; x++) {
        const i = (y * w + x) * 4, k = px[i + 3] ? (px[i] >> 4) << 8 | (px[i + 1] >> 4) << 4 | px[i + 2] >> 4 : -1, c = (n.get(k) || 0) + 1;
        n.set(k, c); all++; if (c > most) most = c;
    }
    return most > all * .85;
}
// No picture, or a blank one (Bifrost Tower 4): draw the map's walkable ground from its .gat, in the colours of the
// game's dungeon pictures. Square, map in the middle, as those are.
async function ground(id) {
    try {
        const r = await fetch(`/data/${encodeURIComponent(await fileOf(id, 'gat'))}.gat`), v = new DataView(await r.arrayBuffer());
        if (!r.ok || v.getUint32(0) !== 0x47524154) return null;   // GRAT
        const w = v.getUint32(6, true), h = v.getUint32(10, true), m = Math.max(w, h), c = document.createElement('canvas');
        if (v.byteLength < 14 + w * h * 20) return null;
        c.width = c.height = m;
        const g = c.getContext('2d'); g.fillStyle = '#b4aa9b'; g.fillRect(0, 0, m, m); g.fillStyle = '#2a2723';
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (![1, 5].includes(v.getUint32(14 + (y * w + x) * 20 + 16, true))) g.fillRect((m - w) / 2 + x, m - 1 - ((m - h) / 2 + y), 1, 1);
        return c.toDataURL();
    } catch { return null; }
}
// how: '' cropped; 'whole' the full square, for marks on it (onPicture); 'tile' cropped and small, for the World Map
const cleaned = new Map();
export function cleanMap(id, how = '') {
    const key = `${id} ${how}`;
    if (!cleaned.has(key)) cleaned.set(key, new Promise(found => {
        const done = url => found(url || ground(id));
        const img = new Image();
        img.onload = () => {
            try {
                const c = document.createElement('canvas'); const k = how === 'tile' ? Math.min(1, 128 / img.width) : 1;
                c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
                const g = c.getContext('2d'); g.imageSmoothingEnabled = false;   // smoothing would mix pink into the edges
                g.drawImage(img, 0, 0, c.width, c.height);
                const data = g.getImageData(0, 0, c.width, c.height);
                const box = mapBounds(data.data, c.width, c.height);
                if (!box) return done(null);
                g.putImageData(data, 0, 0);
                if (how === 'whole') return done(c.toDataURL());
                const out = document.createElement('canvas'); out.width = box[2]; out.height = box[3];
                const o = out.getContext('2d'); o.drawImage(c, box[0], box[1], box[2], box[3], 0, 0, box[2], box[3]);
                if (how === 'tile' && isBare(o.getImageData(0, 0, box[2], box[3]).data, box[2], box[3])) bare.add(id);
                done(out.toDataURL());
            } catch { done(null); }
        };
        img.onerror = () => { img.onerror = () => done(null); fileOf(id, 'bmp').then(f => (f === id ? done(null) : (img.src = mapPicture(f)))); };
        img.src = mapPicture(id);
    }));
    return cleaned.get(key);
}
export const showMap = (el, id, how) => { el.dataset.map = id; cleanMap(id, how).then(url => { if (el.dataset.map !== id) return; el.style.backgroundImage = url ? `url("${url}")` : ''; el.classList.toggle('none', !url); }); };

const norm = s => String(s).toLowerCase().replace(/\^[0-9a-f]{6}/gi, '').replace(/^[\s~\-•*>]+/, '').replace(/\s+/g, ' ').trim();
const PRICE = /\s+-+>?\s*([\d,.]+)\s*z(?:eny)?\.?$/i;   // a Kafra's "Geffen -> 1200 z", a boat's "Alberta - 600 Zeny"
const NOT_PLACE = /^(cancel|never ?mind|save ?point|quit|no\b)/;

// Known Warper menus by option text, and their options that mean one map wherever they show up ("Entrance" does not).
const menus = MENUS.map(m => new Map(m.map(p => [norm(p[0]), p])));
const known = new Map(), KNOWN_IDS = new Set(MENUS.flat().map(p => p[1]));
for (const m of MENUS) for (const p of m) {
    const k = norm(p[0]);
    if (p.length === 4 && (m[0][1] === 'prontera' || /[\s\d]/.test(k))) known.set(k, known.has(k) && known.get(k)?.[1] !== p[1] ? null : p);
}
known.set('al de baran', known.get('aldebaran'));
// The game's own priced warps (Kafras, boats, Cool Event Corp.), by the words those NPCs use
const PRICED = { 'comodo pharos beacon': 'cmd_fild07', 'mjolnir dead pit': 'mjolnir_02', 'orc dungeon': 'gef_fild10', 'sunken ship': 'alb2trea', 'izlude marina': 'izlude', 'alberta marina': 'alberta',
    'byalan island': 'izlu2dun', 'turtle island': 'tur_dun01', 'toy factory, level 2': 'xmas_dun02', 'clock tower, level 3': 'alde_dun03', 'clock tower, 3rd floor': 'c_tower3', 'lava dungeon, level 2': 'mag_dun02',
    'byalan dungeon, level 3': 'iz_dun02', 'glast heim entrance': 'glast_01', 'splendide camp': 'splendide', 'manuk camp': 'manuk', 'alliance forces post': 'mid_camp' };
// the known menu this is: most options in common, both ways, so a menu with a few options more or less still fits
function menuOf(all) {
    const keys = all.filter(k => !NOT_PLACE.test(k));
    let best = null, most = 0;
    for (const m of menus) {
        const hits = keys.filter(k => m.has(k)).length;
        if ((hits > most || (hits === most && m.size < best?.size)) && hits && hits >= m.size * .6 && hits >= keys.length * .6) { best = m; most = hits; }
    }
    return best;
}

// mapnametable Map(id -> title) -> Map(key -> id), without instance copies (1@tower): the full title, the title before a comma, and the map id itself.
export function placeIndex(names) {
    const out = new Map();
    const put = (k, id) => { k = norm(k); if (k && (!out.has(k) || id.length < out.get(k).length)) out.set(k, id); };
    for (const [id, title] of names) if (!id.includes('@')) { put(title, id); put(title.split(',')[0], id); put(id, id); }
    return out;
}

// The NPC's options -> [{ index, text, map, price, x, y, inside }]; map is null for options that aren't places, inside
// is how many places an option that opens another menu holds, x and y where a known Warper puts you.
export function matchPlaces(options, index) {
    const bare = options.map(t => t.replace(/\^[0-9a-f]{6}/gi, '').replace(PRICE, '').trim()), menu = menuOf(bare.map(norm));
    return options.map((text, i) => {
        const k = norm(bare[i]), price = PRICE.exec(text.replace(/\^[0-9a-f]{6}/gi, ''))?.[1] ?? '';
        const p = menu?.get(k) ?? (!price && known.get(k)) ?? null;
        const last = /[[(](\w+)[\])]$/.exec(k)?.[1], id = last && (KNOWN_IDS.has(last) || index.get(last) === last) ? last : null;   // "Last Warp [gef_fild10]"
        const map = p?.[1] || id || (price && PRICED[k]) || known.get(k)?.[1] || index.get(k) || index.get(k.replace(/\s*\(.*\)$/, '')) || index.get(k.replace(/\s*\[.*\]$/, '')) || null;
        return { index: i, text: bare[i].replace(/^[\s~]+/, ''), map, price, x: p?.[2] || 0, y: p?.[3] || 0, inside: p?.[4] || 0, sure: !!menu, id: !!id };
    });
}

// A warper's list: a known Warper menu, or places with a price (a small town's Kafra has only one), or at least 4 options
// with half or more of them places (and at least 3).
export const isTravelMenu = list => { const n = list.filter(o => o.map).length; return n > 0 && n >= list.length / 2 && (list[0].sure || list.some(o => o.map && o.price) || list.filter(o => o.id).length >= 2 || (list.length >= 4 && n >= 3)); };

// A close-up of a map picture around one spot (percent), for a 4:3 stamp: background position, and where the spot lands
const ZOOM = 2.5;
export function closeUp([l, t]) {
    const at = (p, room) => { const go = Math.min(1, Math.max(0, (p / 100 * ZOOM - room / 2) / (ZOOM - room))); return [go * 100, (p / 100 * ZOOM - go * (ZOOM - room)) / room * 100]; };
    const [bx, x] = at(l, 1), [by, y] = at(t, .75);
    return { bg: `${bx}% ${by}%`, x, y };
}

const CSS = `
:host { position: fixed; z-index: 9050; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.pp { box-sizing: border-box; width: 760px; height: 520px; max-width: 96vw; max-height: 92vh; display: flex; flex-direction: column;
    background: var(--fw-wb-efe6d0, #efe6d0); border: 1px solid var(--fw-wl-1f4d57, #1f4d57); border-radius: 6px; box-shadow: 0 14px 44px var(--fw-ws-0000008c, rgba(0,0,0,.55)); overflow: hidden;
    font: 12px/1.35 Georgia, "Times New Roman", serif; color: var(--fw-wt-3b3226, #3b3226); user-select: none; }
header { display: flex; align-items: center; gap: 10px; height: 40px; flex: none; padding: 0 8px 0 12px; background: var(--fw-wb-1f4d57, #1f4d57); color: var(--fw-wt-f3ead2, #f3ead2); cursor: move; }
.seal { width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid var(--fw-wl-d9c48d, #d9c48d); display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--fw-wt-d9c48d, #d9c48d); }
header h2 { flex: 1; margin: 0; font-size: 15px; letter-spacing: 3px; font-weight: 600; text-transform: uppercase; }
header small { font: 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-b9cfd2, #b9cfd2); }
.x { width: 26px; height: 26px; border: 0; border-radius: 4px; background: none; color: var(--fw-wt-f3ead2, #f3ead2); font-size: 15px; cursor: pointer; }
.x:hover { background: var(--fw-wb-ffffff1f, rgba(255,255,255,.12)); }
.main { flex: 1; display: flex; min-height: 0; }
.grid { flex: 1; overflow: auto; padding: 12px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 10px; align-content: start;
    scrollbar-width: thin; scrollbar-color: var(--fw-wa-b7a77f, #b7a77f) transparent; }
.stamp { position: relative; cursor: pointer; }
.stamp .pic { position: relative; aspect-ratio: 4 / 3; border: 3px solid var(--fw-wl-fffaf0, #fffaf0); outline: 1px solid var(--fw-wl-c9b88f, #c9b88f); box-shadow: 0 2px 4px var(--fw-ws-3c280a40, rgba(60,40,10,.25));
    background: var(--fw-wb-e4d8bb, #e4d8bb) center / cover no-repeat; filter: sepia(.55) saturate(.8); transition: filter .12s; }
.stamp:hover .pic, .stamp.on .pic { filter: none; }
.stamp.on .pic { outline: 2px solid var(--fw-wl-1f4d57, #1f4d57); }
.stamp .pic::after { content: ''; position: absolute; right: -8px; bottom: -8px; width: 28px; height: 28px; border-radius: 50%;
    border: 2px solid var(--fw-wl-a032288c, rgba(160,50,40,.55)); transform: rotate(-12deg); }
.stamp span { display: block; margin-top: 5px; font-size: 12px; font-weight: 600; line-height: 1.25; overflow-wrap: anywhere; }
.stamp em { display: block; font: 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-7a6a4a, #7a6a4a); }
.none::before { content: 'No picture'; position: absolute; inset: 0; display: grid; place-items: center; font: 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-7a6a4a, #7a6a4a); }
.pin { position: absolute; width: 11px; height: 11px; margin: -5.5px; border-radius: 50%; background: var(--fw-wb-c8322b, #c8322b); border: 2px solid var(--fw-wl-fffaf0, #fffaf0); box-sizing: border-box; box-shadow: 0 0 0 1px var(--fw-ws-3b3226, #3b3226); }
.side { width: 230px; flex: none; border-left: 1px solid var(--fw-wl-d3c59f, #d3c59f); padding: 14px; display: flex; flex-direction: column; gap: 8px; background: var(--fw-wb-f5eedc, #f5eedc); }
.big { position: relative; aspect-ratio: 1; border: 4px solid var(--fw-wl-fffaf0, #fffaf0); outline: 1px solid var(--fw-wl-c9b88f, #c9b88f); background: var(--fw-wb-e4d8bb, #e4d8bb) center / contain no-repeat; box-shadow: 0 3px 8px var(--fw-ws-3c280a4d, rgba(60,40,10,.3)); }
.side small { font: 10px var(--fw-font, "Segoe UI"), system-ui, sans-serif; letter-spacing: 1px; text-transform: uppercase; color: var(--fw-wt-8a7a5a, #8a7a5a); }
.side h3 { margin: 0; font-size: 18px; }
.side .id { font: 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-8a7a5a, #8a7a5a); }
.side .grow { flex: 1; }
.go { height: 32px; border: 0; border-radius: 4px; background: var(--fw-wb-1f4d57, #1f4d57); color: var(--fw-wt-f3ead2, #f3ead2); font: 600 13px Georgia, serif; letter-spacing: 1px; cursor: pointer; }
.go:hover:not(:disabled) { background: var(--fw-wb-2a6573, #2a6573); }
.go:disabled { opacity: .45; cursor: default; }
footer { display: flex; align-items: center; gap: 6px; flex: none; padding: 8px 12px; border-top: 1px solid var(--fw-wl-d3c59f, #d3c59f); background: var(--fw-wb-e7dcc0, #e7dcc0);
    font: 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-6e5f43, #6e5f43); }
footer .grow { flex: 1; }
footer button { height: 24px; padding: 0 10px; border: 1px solid var(--fw-wl-b7a77f, #b7a77f); border-radius: 4px; background: var(--fw-wb-f5eedc, #f5eedc); color: var(--fw-wt-3b3226, #3b3226); font: 600 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; cursor: pointer; }
footer button:hover { border-color: var(--fw-wl-1f4d57, #1f4d57); color: var(--fw-wt-1f4d57, #1f4d57); }
`;

export function createTravel(api, comp, loadNames, { mapSize, onPicture }) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${NO_CURSOR}</style><div class="pp"><header><span class="seal">K</span><h2>Traveller Passport</h2><small class="who"></small><button class="x" title="Close">✕</button></header>
        <div class="main"><div class="grid"></div><div class="side"><small>Destination</small><div class="big"></div><h3 class="dest">Pick a stamp</h3><span class="id"></span><span class="grow"></span>
            <button class="go" disabled>Travel</button></div></div>
        <footer><span class="grow note"></span></footer></div>`;
    host.style.display = 'none';
    document.body.append(host);
    const $ = s => root.querySelector(s);
    let menu = null, observer = null, current = [], chosen = null, names = null;

    const pressOption = i => {
        const div = menu?.root.querySelector(`.content div[data-index="${i}"]`);
        if (!div) return false;
        div.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        menu.root.querySelector('.ok')?.click();
        return true;
    };
    // several options on one map (guild castles, some instances), or a map of a few small rooms: show the spot itself
    const spotOf = async o => { if (!o.x) return null; const several = current.filter(c => c.map === o.map && c.x).length > 1; await cleanMap(o.map, 'tile'); const size = (several || bare.has(o.map)) && await mapSize(o.map); return size ? onPicture(size, o.x, o.y) : null; };
    const pin = (el, x, y) => { el.innerHTML = '<i class="pin"></i>'; el.firstChild.style.cssText = `left:${x}%;top:${y}%`; };
    const close = () => { host.style.display = 'none'; menu?.host.classList.remove('fw-travel'); };

    const detail = o => (o.price ? (Number(o.price) === 0 ? 'Free' : `${o.price} z`) : o.inside ? `${o.inside} ${o.inside === 1 ? 'place' : 'places'}` : '');
    async function check() {
        if (!menu) return;
        const opts = [...menu.root.querySelectorAll('.content div[data-index]')].map(d => d.textContent);
        if (!opts.length || menu.host.style.display === 'none') return close();
        names ||= await loadNames().then(placeIndex);
        const list = matchPlaces(opts, names);
        if (!isTravelMenu(list)) return close();
        current = list; chosen = null;
        const places = list.filter(o => o.map), other = list.filter(o => !o.map);
        $('.grid').innerHTML = '';
        for (const o of places) {
            const el = document.createElement('div');
            el.className = 'stamp'; el.dataset.i = o.index;
            el.innerHTML = '<div class="pic"></div><span></span><em></em>';
            const pic = el.querySelector('.pic');
            showMap(pic, o.map, 'tile');
            spotOf(o).then(s => { if (!s) return; const c = closeUp(s); showMap(pic, o.map, 'whole'); pic.style.backgroundSize = `${ZOOM * 100}% auto`; pic.style.backgroundPosition = c.bg; pin(pic, c.x, c.y); });
            el.querySelector('span').textContent = el.title = o.text;
            el.querySelector('em').textContent = detail(o);
            $('.grid').append(el);
        }
        $('footer').querySelectorAll('button').forEach(b => b.remove());
        for (const o of other) {
            const b = document.createElement('button');
            b.dataset.i = o.index; b.textContent = o.text;
            $('footer').append(b);
        }
        $('.note').textContent = `${places.length} ${places.some(o => o.inside) ? 'areas' : places.length === 1 ? 'destination' : 'destinations'}`;
        $('.dest').textContent = 'Pick a stamp'; $('.id').textContent = ''; $('.big').style.backgroundImage = ''; $('.big').innerHTML = ''; $('.big').classList.remove('none'); delete $('.big').dataset.map; $('.go').disabled = true; $('.go').textContent = 'Travel'; $('.grid').scrollTop = 0;
        menu.host.classList.add('fw-travel');
        host.style.display = '';
    }
    function pick(i) {
        const o = current.find(c => c.index === i);
        if (!o) return;
        chosen = o;
        root.querySelectorAll('.stamp').forEach(s => s.classList.toggle('on', Number(s.dataset.i) === i));
        $('.dest').textContent = o.text; $('.id').textContent = o.inside ? detail(o) : [o.map, detail(o)].filter(Boolean).join(' · ');
        $('.go').textContent = o.inside ? 'Open' : 'Travel';
        $('.big').innerHTML = '';
        showMap($('.big'), o.map);
        spotOf(o).then(s => { if (!s || chosen !== o) return; showMap($('.big'), o.map, 'whole'); pin($('.big'), ...s); });
        $('.go').disabled = false;
    }
    root.addEventListener('click', e => {
        const stamp = e.target.closest('.stamp');
        if (stamp) return pick(Number(stamp.dataset.i));
        const other = e.target.closest('footer button');
        if (other) { pressOption(Number(other.dataset.i)); return close(); }
        if (e.target.closest('.go') && chosen) { pressOption(chosen.index); return close(); }
        if (e.target.closest('.x')) { menu?.root.querySelector('.cancel')?.click(); close(); }
    });
    root.addEventListener('dblclick', e => { const s = e.target.closest('.stamp'); if (s) { pressOption(Number(s.dataset.i)); close(); } });
    $('header').addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = m => { host.style.transform = 'none'; host.style.left = `${m.clientX - dx}px`; host.style.top = `${Math.max(0, m.clientY - dy)}px`; };
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    for (const ev of ['mousedown', 'pointerdown', 'wheel', 'contextmenu']) host.addEventListener(ev, e => e.stopPropagation());

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(':host(.fw-travel) { opacity: 0 !important; pointer-events: none !important; }');
    function attach(c) {
        if (c?.name !== 'NpcMenu' || c === menu) return;
        observer?.disconnect();
        menu = c;
        if (!c.root.adoptedStyleSheets.includes(sheet)) c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];   // every append is a new c, the same root
        let busy = false;
        observer = new MutationObserver(() => { if (busy) return; busy = true; queueMicrotask(() => { busy = false; check(); }); });
        observer.observe(c.root, { subtree: true, childList: true });
        observer.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        check();
    }
    const offAppend = api.on('ui:append', attach);
    const offRemove = api.on('ui:remove', c => { if (menu && c.root === menu.root) close(); });
    attach(comp('NpcMenu'));
    return () => {
        offAppend(); offRemove(); observer?.disconnect();
        if (menu) { menu.host.classList.remove('fw-travel'); menu.root.adoptedStyleSheets = menu.root.adoptedStyleSheets.filter(s => s !== sheet); }
        host.remove();
    };
}
