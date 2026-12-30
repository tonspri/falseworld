// Falseworld v0.15.0: the Auction house (Buy) and shop signs, as in RO Classic Plus (option 6A, "Shop browser").
// Every open vending shop on the server, listed by item with the lowest price, sorted and filtered like theirs.
// Buying still happens at the vendor's own shop, so each listing has "Show the way" and "Warp there". Sell, My trades
// and Take delivery are left out: a market that holds your items would need the server to keep them for you.
//
// Shop signs over vendors read "<first item> and N more" (like theirs) once the list is known, and a click on one
// opens this window on that shop. "Open the shop" in the window does what the game's own sign click did.
import { esc, follow, ownInput, ownWindow } from './kit.js';

// The server's item type, sub type and places -> our categories (theirs: Weapons, Armour, Headgear, Cards,
// Consumables, Materials, Pets, Profession goods).
const WEAPONS = { 1: 'Daggers', 2: 'Swords', 3: 'Swords', 4: 'Spears', 5: 'Spears', 6: 'Axes', 7: 'Axes', 8: 'Maces', 10: 'Staves', 23: 'Staves', 11: 'Bows', 12: 'Knuckles', 13: 'Instruments and whips', 14: 'Instruments and whips', 15: 'Books', 16: 'Katars' };
export const TREE = [
    ['Weapons', ['Swords', 'Daggers', 'Spears', 'Axes', 'Maces', 'Staves', 'Bows', 'Katars', 'Knuckles', 'Books', 'Instruments and whips', 'Other']],
    ['Armour', ['Body armour', 'Shields', 'Garments', 'Footgear', 'Accessories', 'Other']],
    ['Headgear', ['Upper', 'Middle', 'Lower']],
    ['Cards', []], ['Consumables', ['Healing', 'Usable', 'Ammunition']], ['Materials', []], ['Pets', ['Eggs', 'Pet gear']], ['Profession goods', []],
];
// rAthena item types: 0 healing, 2 usable, 3 etc, 4 armour, 5 weapon, 6 card, 7 pet egg, 8 pet armour, 10 ammo,
// 11 delay usable, 12 shadow gear, 18 cash
export function category(type, sub, loc) {
    if (type === 5) return ['Weapons', WEAPONS[sub] || 'Other'];
    if (type === 4 || type === 12) {
        if (loc & (256 | 1024)) return ['Headgear', 'Upper'];
        if (loc & (512 | 2048)) return ['Headgear', 'Middle'];
        if (loc & (1 | 4096)) return ['Headgear', 'Lower'];
        return ['Armour', loc & 16 ? 'Body armour' : loc & 32 ? 'Shields' : loc & 4 ? 'Garments' : loc & 64 ? 'Footgear' : loc & 136 ? 'Accessories' : 'Other'];
    }
    if (type === 6) return ['Cards', ''];
    if (type === 0) return ['Consumables', 'Healing'];
    if (type === 2 || type === 11 || type === 18) return ['Consumables', 'Usable'];
    if (type === 10) return ['Consumables', 'Ammunition'];
    if (type === 7) return ['Pets', 'Eggs'];
    if (type === 8) return ['Pets', 'Pet gear'];
    return ['Materials', ''];
}
// "ok;S,1,Triton,prontera,150,180,Cheap pots;I,1,501,10,45,0,0,0,0,0;..." -> { shops: Map(id -> shop), items: [...] }
export function parseShops(text) {
    const shops = new Map(), items = [];
    const parts = String(text || '').split(';');
    if (parts[0] !== 'ok') return null;
    for (const p of parts.slice(1)) {
        const f = p.split(',');
        if (f[0] === 'S') shops.set(Number(f[1]), { id: Number(f[1]), seller: f[2], map: f[3], x: Number(f[4]), y: Number(f[5]), title: f.slice(6).join(',').trim(), items: [] });
        else if (f[0] === 'I') {
            const [vid, id, amount, price, refine, type, sub, loc, slots] = f.slice(1).map(Number);
            const shop = shops.get(vid);
            if (!shop) continue;
            const it = { shop, id, amount, price, refine, type, sub, loc, slots, cat: category(type, sub, loc) };
            shop.items.push(it); items.push(it);
        }
    }
    return { shops, items };
}
// Rows of the Buy list: one per item (and refine), with every copy for sale, the lowest price and its listings.
export function rows(items, { shop = null, cat = null, sub = null, slots = 'any', query = '', names = new Map(), sort = 'low' } = {}) {
    const by = new Map();
    for (const it of items) {
        if (shop && it.shop.id !== shop) continue;
        if (cat && it.cat[0] !== cat) continue;
        if (sub && it.cat[1] !== sub) continue;
        if (slots !== 'any' && it.slots !== Number(slots)) continue;
        const name = names.get(it.id) || `Item ${it.id}`;
        if (query && !name.toLowerCase().includes(query.toLowerCase())) continue;
        const k = `${it.id}/${it.refine}`;
        if (!by.has(k)) by.set(k, { id: it.id, refine: it.refine, name, cat: it.cat, count: 0, low: Infinity, list: [] });
        const r = by.get(k);
        r.count += it.amount; r.low = Math.min(r.low, it.price); r.list.push(it);
    }
    const out = [...by.values()];
    out.forEach(r => r.list.sort((a, b) => a.price - b.price));
    const cmp = { low: (a, b) => a.low - b.low, high: (a, b) => b.low - a.low, name: (a, b) => a.name.localeCompare(b.name), most: (a, b) => b.count - a.count }[sort] || ((a, b) => a.low - b.low);
    return out.sort((a, b) => cmp(a, b) || a.name.localeCompare(b.name));
}
export const sign = shop => {
    const n = shop.items.length, first = shop.items[0];
    if (!first) return shop.title;
    return { id: first.id, more: n - 1, amount: first.amount };
};
const zeny = n => Number(n).toLocaleString('en-US');

const CSS = `
.w { width: 980px; height: 640px; }
.ah-top { display: flex; align-items: center; gap: 8px; } .zeny { margin-left: auto; padding: 4px 10px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; color: var(--fw-wt-b6bac2, #b6bac2); } .zeny b { color: var(--fw-wt-ffffff, #fff); margin-left: 6px; }
nav.tabs { display: flex; gap: 2px; padding: 0 14px; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); flex: none; } nav.tabs button { padding: 9px 10px 7px; background: none; border: 0; border-bottom: 2px solid transparent; color: var(--fw-wt-9aa0aa, #9aa0aa); font: 600 12.5px inherit; font-family: inherit; cursor: pointer; }
nav.tabs button.on { color: var(--fw-wt-ffffff, #fff); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50); } nav.tabs button:disabled { opacity: .35; cursor: default; }
.ah { flex: 1; min-height: 0; display: flex; }
aside { width: 196px; flex: none; padding: 10px 8px 10px 12px; border-right: 1px solid var(--fw-wl-32373f, #32373f); overflow: auto; }
.find { display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 9px; margin-bottom: 10px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-8b909a, #8b909a); } .find input { flex: 1; min-width: 0; background: none; border: 0; outline: 0; color: var(--fw-wt-ffffff, #fff); font: inherit; }
.tree button { display: block; width: 100%; padding: 5px 8px 5px 18px; background: none; border: 0; border-left: 2px solid transparent; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 600 12.5px inherit; font-family: inherit; text-align: left; cursor: pointer; position: relative; }
.tree button.sub { padding-left: 30px; color: var(--fw-wt-9aa0aa, #9aa0aa); font-weight: 400; } .tree button:hover { background: var(--fw-wb-2a2f35, #2a2f35); } .tree button.on { border-left-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-2f343b, #2f343b); color: var(--fw-wt-ffffff, #fff); }
.tree button.has::before { content: '▸'; position: absolute; left: 6px; color: var(--fw-wt-8b909a, #8b909a); font-size: 10px; } .tree button.has.open::before { content: '▾'; }
main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.bar { display: flex; align-items: center; gap: 10px; padding: 12px 14px 6px; flex-wrap: wrap; } .bar h3 { font-size: 15px; } .bar h3 small { margin-left: 6px; color: var(--fw-wt-8b909a, #8b909a); font: 400 12px inherit; font-family: inherit; }
.chip { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; background: var(--fw-wb-39321f, #39321f); border: 1px solid var(--fw-wl-c9a749, #c9a749); border-radius: 13px; color: var(--fw-wt-b6bac2, #b6bac2); } .chip b { color: var(--fw-wt-f0c85e, #f0c85e); } .chip button { background: none; border: 0; color: var(--fw-wt-c9ccd3, #c9ccd3); cursor: pointer; font-size: 13px; }
.bar .gap { flex: 1; } .bar label { color: var(--fw-wt-b6bac2, #b6bac2); } select { height: 28px; padding: 0 6px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-ffffff, #fff); font: 600 12px inherit; font-family: inherit; }
.head, .row { display: grid; grid-template-columns: minmax(0, 1fr) 96px 110px 80px 112px; align-items: center; gap: 8px; padding: 0 14px; }
.head { height: 32px; color: var(--fw-wt-8b909a, #8b909a); border-bottom: 1px solid var(--fw-wl-32373f, #32373f); } .head span:not(:first-child), .row > span:not(:first-child) { text-align: right; }
.list { flex: 1; min-height: 0; overflow: auto; } .row { min-height: 56px; border-bottom: 1px solid var(--fw-wl-2a3037, #2a3037); cursor: pointer; } .row:hover { background: var(--fw-wb-262b31, #262b31); }
.it { display: flex; align-items: center; gap: 12px; min-width: 0; } .it i { flex: none; width: 46px; height: 46px; display: grid; place-items: center; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; } .it img { image-rendering: pixelated; }
.it span { min-width: 0; flex: 1; } .it b { display: block; color: var(--fw-wt-ffffff, #fff); font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .it small { color: var(--fw-wt-8b909a, #8b909a); } .info { flex: none; height: 26px; padding: 0 9px; background: var(--fw-wb-2b3036, #2b3036); border: 1px solid var(--fw-wl-555a64, #555a64); border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 600 12px inherit; font-family: inherit; cursor: pointer; }
.row .z { color: var(--fw-wt-ffffff, #fff); font-weight: 700; } .row .z i { margin-left: 3px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 400; font-style: normal; }
.open { padding: 4px 14px 12px 72px; background: var(--fw-wb-1d2126, #1d2126); border-bottom: 1px solid var(--fw-wl-2a3037, #2a3037); } .open div { display: grid; grid-template-columns: minmax(0, 1fr) 110px 70px auto; gap: 10px; align-items: center; padding: 5px 0; border-bottom: 1px solid var(--fw-wl-2a3037, #2a3037); }
.open div:last-child { border: 0; } .open small { color: var(--fw-wt-8b909a, #8b909a); } .open .acts { display: flex; gap: 6px; }
.empty { padding: 40px; text-align: center; color: var(--fw-wt-8b909a, #8b909a); }
footer { justify-content: space-between; } footer .pg { display: flex; align-items: center; gap: 8px; }
.card { position: absolute; z-index: 5; right: 20px; top: 92px; width: 320px; padding: 0 0 12px; background: var(--fw-wb-1b2025, #1b2025); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 6px; box-shadow: 0 10px 26px var(--fw-ws-00000099, rgba(0,0,0,.6)); }
.card header { padding: 10px 14px; } .card .ci { display: flex; gap: 12px; padding: 0 14px 10px; } .card .ci i { width: 96px; height: 96px; display: grid; place-items: center; background: var(--fw-wb-ffffff, #fff); border-radius: 4px; } .card .ci img { width: 48px; height: 48px; image-rendering: pixelated; }
.card .ci b { font-size: 15px; color: var(--fw-wt-ffffff, #fff); } .card .ci small { display: block; color: var(--fw-wt-8b909a, #8b909a); margin-top: 4px; } .card p { margin: 0; padding: 4px 14px; color: var(--fw-wt-c9ccd3, #c9ccd3); white-space: pre-line; max-height: 260px; overflow: auto; }
.note { padding: 0 14px 8px; font-size: 11.5px; } .note.bad { color: var(--fw-wt-e89a8a, #e89a8a); }`;
const HTML = `<header><h3>Auction house</h3><span class="fw-g"></span><span class="zeny">Zeny<b>0</b></span><button class="x" aria-label="Close">×</button></header>
<nav class="tabs"><button class="on">Buy</button><button disabled title="Selling needs a market the server keeps: left out">Sell</button><button disabled>My trades</button><button disabled>Take delivery</button></nav>
<div class="ah"><aside><label class="find">⌕<input placeholder="Search every item" aria-label="Search every item"></label><div class="tree"></div></aside>
<main><div class="bar"><h3></h3><span class="shopchip"></span><span class="gap"></span><label>Slots <select class="slots"><option value="any">Any</option><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option></select></label></div>
<div class="bar" style="padding-top:0"><label>Sort <select class="sort"><option value="low">Lowest price</option><option value="high">Highest price</option><option value="name">Name</option><option value="most">Most for sale</option></select></label></div>
<div class="head"><span>Item</span><span>For sale</span><span>Lowest price</span><span>Wanted</span><span>Best buy order</span></div><div class="list"></div><small class="note"></small></main></div>
<footer><small class="fw-dim">Each row is every copy of that item for sale. Open one to see all its listings.</small><span class="pg"><button class="fw-b prev">Prev</button><b class="page">1 / 1</b><button class="fw-b next">Next</button></span></footer><div class="card" hidden></div>`;
const PAGE = 40;

// hsl(), not hex: the build would turn a dark hex text colour into the look's text-on-accent colour (white on this white box).
const SIGN = `.EntityRoom.fw-sign { width: auto !important; max-width: 220px; padding: 0 !important; background: none !important; }
.EntityRoom.fw-sign button { gap: 6px; height: 24px; padding: 0 10px 0 6px !important; background: var(--fw-wb-ffffff, #fff) !important; border: 1px solid var(--fw-wl-d5d8dc, #d5d8dc) !important; border-radius: 6px !important; box-shadow: 0 2px 6px var(--fw-ws-00000059, rgba(0,0,0,.35)); color: hsl(217.5 12.1% 12.9%); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; }
.EntityRoom.fw-sign button::after { border-width: 0 6px 12px 6px !important; bottom: -7px !important; margin-left: -6px !important; transform: rotate(200deg) !important; }
.EntityRoom.fw-sign .image { display: none; } .EntityRoom.fw-sign .fw-bag { width: 16px; height: 16px; flex: none; }`;
const BAG = '<svg class="fw-bag" viewBox="0 0 16 16"><path fill="#e7a35a" d="M5 3.5 4 1.5h8l-1 2c2.6 1.4 4 4.2 4 6.7 0 3-2.3 4.3-7 4.3s-7-1.3-7-4.3c0-2.5 1.4-5.3 4-6.7Z"/><path fill="#7a4a1d" d="M5 3.5h6v1H5z"/><text x="8" y="12" font-size="6" text-anchor="middle" fill="#7a4a1d" font-family="Segoe UI" font-weight="700">z</text></svg>';

export function createAuction(api, comp) {
    let data = null, loading = null, shop = null, cat = null, sub = null, page = 0, openRow = null, note = '', bad = false;
    const names = new Map(), opened = new Set(['Weapons']);
    const ask = (cmd, t = 6000) => Promise.resolve(api.server.request('falseworldshops', cmd, { timeout: t })).then(r => String(r ?? ''));
    const win = ownWindow(api, { pref: 'auction-at', css: CSS, html: HTML, onOpen: () => { load(); draw(); } });
    const $ = win.$;
    ownInput($('.find input'));
    async function load(force = false) {
        if (loading && !force) return loading;
        loading = (async () => {
            const got = parseShops(await ask('list').catch(() => ''));
            if (!got) { note = 'The server did not list its shops. Shops need the mod applied on the server (Apply & restart).'; bad = true; return; }
            data = got; note = ''; bad = false;
            await Promise.all([...new Set(got.items.map(i => i.id))].map(async id => { if (!names.has(id)) names.set(id, (await Promise.resolve(api.items.get(id)).catch(() => null))?.name || `Item ${id}`); }));
            signs();
        })();
        await loading;
        if (win.isOpen()) draw();
        setTimeout(() => { loading = null; }, 20000);   // ask again at most every 20 s
        return loading;
    }
    const icon = async (box, id) => { const u = await Promise.resolve(api.items.icon(id)).catch(() => null); if (u && box.isConnected) box.innerHTML = `<img src="${u}" alt="">`; };
    function draw() {
        const zeny$ = comp('BasicInfoV4', 'BasicInfoV5')?.root.querySelector('.zeny_value')?.textContent || '0';
        $('.zeny b').textContent = zeny$;
        $('.tree').innerHTML = `<button data-c="" class="${!cat ? 'on' : ''}">All items</button>` + TREE.map(([c, subs]) => `<button data-c="${c}" class="${subs.length ? `has${opened.has(c) ? ' open' : ''}` : ''}${cat === c && !sub ? ' on' : ''}">${c}</button>`
            + (opened.has(c) ? subs.map(s => `<button class="sub${cat === c && sub === s ? ' on' : ''}" data-c="${c}" data-s="${s}">${s}</button>`).join('') : '')).join('');
        const all = data ? rows(data.items, { shop, cat, sub, slots: $('.slots').value, query: $('.find input').value.trim(), names, sort: $('.sort').value }) : [];
        const pages = Math.max(1, Math.ceil(all.length / PAGE));
        page = Math.min(page, pages - 1);
        const count = all.reduce((k, r) => k + r.count, 0), s = shop && data?.shops.get(shop);
        $('.bar h3').innerHTML = `${esc(sub || cat || 'All items')}<small>${all.length} item${all.length === 1 ? '' : 's'}, ${zeny(count)} for sale</small>`;
        const near = s && [...signsOn.values()].some(b => Number(b.dataset.fwShop) === shop);
        $('.shopchip').innerHTML = s ? `<span class="chip">Only <b>${esc(s.seller)}'s shop</b><button class="unshop" aria-label="Show every shop">×</button></span>${near ? ' <button class="fw-b gold openshop">Open the shop</button>' : ''}` : '';
        $('.list').innerHTML = !data ? `<p class="empty">${loading ? 'Asking the server for its shops…' : ''}</p>` : !all.length ? `<p class="empty">${shop ? 'This shop has nothing here.' : 'Nobody sells anything here right now.'}</p>`
            : all.slice(page * PAGE, page * PAGE + PAGE).map(r => {
                const k = `${r.id}/${r.refine}`;
                return `<div class="row" data-k="${k}"><span class="it"><i data-icon="${r.id}"></i><span><b>${r.refine ? `+${r.refine} ` : ''}${esc(r.name)}</b><small>${esc(r.cat[1] || r.cat[0])}</small></span><button class="info" data-id="${r.id}">Info</button></span>
                    <span>${zeny(r.count)}</span><span class="z">${zeny(r.low)}<i>z</i></span><span>0</span><span>None</span></div>`
                    + (openRow === k ? `<div class="open">${r.list.map(it => `<div><span>${esc(it.shop.seller)} <small>· ${esc(it.shop.title)} · ${esc(it.shop.map)} ${it.shop.x}, ${it.shop.y}</small></span><span class="z">${zeny(it.price)} z</span><span>× ${zeny(it.amount)}</span>
                        <span class="acts"><button class="fw-b way" data-s="${it.shop.id}">Show the way</button><button class="fw-b gold go" data-s="${it.shop.id}">Warp there</button></span></div>`).join('')}</div>` : '');
            }).join('');
        $('.list').querySelectorAll('[data-icon]').forEach(b => icon(b, Number(b.dataset.icon)));
        $('.page').textContent = `${page + 1} / ${pages}`;
        $('.prev').disabled = page === 0; $('.next').disabled = page >= pages - 1;
        $('.note').textContent = note; $('.note').classList.toggle('bad', bad);
    }
    async function info(id) {
        const it = await Promise.resolve(api.items.get(id)).catch(() => null), card = $('.card');
        card.innerHTML = `<header><h3>Item</h3><span class="fw-g"></span><button class="x cx" aria-label="Close">×</button></header><div class="ci"><i data-icon="${id}"></i><span><b>${esc(it?.name || names.get(id) || `Item ${id}`)}</b><small>Item ID ${id}${it?.slots ? ` · ${it.slots} slot${it.slots > 1 ? 's' : ''}` : ''}</small></span></div><p>${esc(it?.description || '')}</p>`;
        card.hidden = false;
        icon(card.querySelector('[data-icon]'), id);
    }
    async function go(id, warp) {
        const s = data?.shops.get(id);
        if (!s) return;
        if (!warp) {
            dispatchEvent(new CustomEvent('falseworld:route', { detail: { info: `${s.map},${s.x},${s.y}`, name: `${s.seller}'s shop` } }));
            note = `Showing the way to ${s.seller}'s shop (${s.map} ${s.x}, ${s.y}).`; bad = false; return draw();
        }
        const r = await ask(`go ${id}`).catch(() => '');
        note = r.startsWith('ok') ? `Warped next to ${s.seller}. Click their shop sign to buy.` : r.replace(/^err\|/, '') || 'The server did not answer.';
        bad = !r.startsWith('ok');
        if (!bad) win.close(); else draw();
    }
    win.root.addEventListener('click', e => {
        const t = e.target.closest('button, .row');
        if (!t) { if (!e.target.closest('.card')) $('.card').hidden = true; return; }
        if (t.classList.contains('cx')) { $('.card').hidden = true; return; }
        if (t.classList.contains('info')) { e.stopPropagation(); return info(Number(t.dataset.id)); }
        if (t.classList.contains('way') || t.classList.contains('go')) return go(Number(t.dataset.s), t.classList.contains('go'));
        if (t.classList.contains('unshop')) { shop = null; page = 0; return draw(); }
        if (t.classList.contains('prev')) { page--; return draw(); }
        if (t.classList.contains('next')) { page++; return draw(); }
        if (t.dataset.c !== undefined) {
            const c = t.dataset.c || null, sc = t.dataset.s || null;
            if (c && !sc) { if (cat === c && !sub && opened.has(c)) opened.delete(c); else opened.add(c); }   // a second click folds it
            cat = c; sub = sc; page = 0; openRow = null; return draw();
        }
        if (t.classList.contains('openshop')) { for (const b of signsOn.values()) if (Number(b.dataset.fwShop) === shop) return b.fwOpen(); return; }
        if (t.classList.contains('row')) { openRow = openRow === t.dataset.k ? null : t.dataset.k; return draw(); }
    });
    for (const sel of ['.find input']) $(sel).addEventListener('input', () => { page = 0; draw(); });
    for (const sel of ['.slots', '.sort']) $(sel).addEventListener('change', () => { page = 0; draw(); });
    function openShop(id) { shop = id; cat = sub = null; page = 0; openRow = null; if (!win.isOpen()) win.open(); else draw(); }

    // ---- Shop signs over vendors ----
    const signsOn = new Map();   // the sign's shadow root -> its button
    function signs() {
        if (!data) return;
        const byTitle = new Map([...data.shops.values()].map(s => [s.title, s]));
        for (const [root, b] of signsOn) {
            const span = root.querySelector('.title');
            if (!span) continue;
            const was = span.dataset.fwTitle ??= span.textContent.trim();
            const s = byTitle.get(was);
            if (!s || !s.items.length) continue;
            const g = sign(s), first = names.get(g.id) || `Item ${g.id}`;
            const text = `${first}${g.amount > 1 ? ` x${g.amount}` : ''}${g.more ? ` and ${g.more} more` : ''}`;
            if (span.textContent !== text) span.textContent = text;
            b.dataset.fwShop = s.id;
            b.title = `${s.seller}: ${was}`;
        }
    }
    const offSigns = follow(api, n => n === 'EntityRoom', c => {
        const room = c.root.querySelector('.EntityRoom'), b = room?.querySelector('button');
        if (!room || !b) return;
        const sheet = new CSSStyleSheet(); sheet.replaceSync(SIGN); c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        room.classList.add('fw-sign');
        b.insertAdjacentHTML('afterbegin', BAG);
        signsOn.set(c.root, b);
        let pass = false;
        const click = e => {
            if (pass || !b.dataset.fwShop) return;   // not a shop we know: the game's own click
            e.stopImmediatePropagation(); e.preventDefault();
            openShop(Number(b.dataset.fwShop));
        };
        b.addEventListener('click', click, true);
        b.fwOpen = () => { pass = true; try { b.click(); } finally { pass = false; } };
        load().then(signs);
        return () => { b.removeEventListener('click', click, true); room.classList.remove('fw-sign'); b.querySelector('.fw-bag')?.remove(); signsOn.delete(c.root); c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(s => s !== sheet); };
    });
    return { toggle: win.toggle, open: () => { shop = null; win.open(); }, openShop, dispose() { offSigns(); win.dispose(); } };
}
