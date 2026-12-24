// Falseworld v0.14.0: Gear sets as in the approved draft 6: six sets per character, each with a name and an icon, worn
// with one click from the window or from a button beside the hotbar. A set remembers items by kind, refine and cards,
// and puts them on through the game's own Equipment window, so the game and server check everything as always.

import { adopt, esc, follow, ownInput, ownWindow } from './kit.js';
import { cardsOf } from './equipment.js';
import { probeData, probeName } from './bag.js';

// key (the Equipment window's slot), name, the game's bit for it; in the order the window shows them, two by two
export const SLOTS = [['head_top', 'Head (top)', 256], ['head_mid', 'Head (mid)', 512], ['head_bottom', 'Head (low)', 1], ['armor', 'Armor', 16], ['weapon', 'Weapon', 2], ['shield', 'Shield', 32],
    ['garment', 'Garment', 4], ['shoes', 'Shoes', 64], ['accessory1', 'Accessory', 8], ['accessory2', 'Accessory', 128], ['ammo', 'Ammo', 32768]];
const BOTH_HANDS = 136;   // an accessory fits either side
const kindOf = d => ({ id: Number(d.ITID), refine: Number(d.RefiningLevel ?? d.refine) || 0, cards: cardsOf(d) });
export const same = (a, b) => !!a && !!b && a.id === b.id && a.refine === b.refine && String(a.cards) === String(b.cards);

// ---- The game's two windows, read and used as a player would ----
export const equipment = comp => comp('EquipmentV4');
export const inventory = comp => comp('InventoryV3');
// what is worn in some slots: key -> { index, at: its bits, ...kind }
export function wornIn(comp, slots) {
    const out = {}, c = equipment(comp), bits = new Map();
    for (const [key, , bit] of slots) {
        const item = c?.root.querySelector(key === 'ammo' ? '.ammo .item, .ammo.item' : `td.${key} .item`), d = item && probeData(item);
        if (!d) continue;
        const index = Number(item.dataset.index ?? d.index);
        bits.set(index, (bits.get(index) || 0) | bit);
        out[key] = { index, ...kindOf(d), name: item.querySelector('.itemName')?.textContent.trim() || '' };
    }
    for (const w of Object.values(out)) w.at = bits.get(w.index);
    return out;
}
// the gear you carry. The inventory shows one tab at a time (and favourites only in Fav): open both, read them, and go
// back to the tab that was open, all before anything is painted.
export function carried(comp) {
    const c = inventory(comp);
    if (!c) return [];
    const tab = k => c.root.querySelector(`.tabs .${k}`), was = c.root.querySelector('.tabs .selected'), out = [];
    const show = t => t?.dispatchEvent(new MouseEvent('mousedown', { bubbles: false }));
    for (const k of ['equip', 'fav']) {
        show(tab(k));
        for (const item of c.root.querySelectorAll('.content .item')) {
            const d = probeData(item);
            if (d && Number(d.location)) out.push({ data: d, index: Number(d.index), fits: Number(d.location), ...kindOf(d), name: probeName(c, item) });
        }
    }
    show(was || tab('equip'));
    return out;
}
const hand = (host, payload) => {
    const t = new DataTransfer();
    t.setData('Text', JSON.stringify(payload));
    host.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: t }));
};
export const putOn = (comp, x, at) => hand(equipment(comp).host, { type: 'item', from: 'Inventory', data: { ...x.data, location: at } });
export const takeOff = (comp, index) => hand(inventory(comp).host, { type: 'item', from: 'Equipment', data: { index } });

// What is left to do to wear a set: { off: [index], on: [{ want, at, x }], missing: [want] }
export function plan(set, worn, bag) {
    const off = new Set(), on = [], missing = [], used = new Set();
    const wants = new Map();   // one entry per item, however many slots it covers
    for (const [key, , bit] of SLOTS) {
        const w = set[key];
        if (!w) { if (worn[key]) off.add(worn[key].index); continue; }
        if (!wants.has(w)) wants.set(w, { key, at: w.at || bit });
    }
    const groups = new Map();
    for (const [w, at] of wants) { const k = `${w.id}/${w.refine}/${w.cards}/${at.at}`; if (!groups.has(k)) groups.set(k, [w, at]); }
    for (const [w, { key, at }] of groups.values()) {
        if (same(worn[key], w)) { off.delete(worn[key].index); continue; }
        const fits = x => !used.has(x.index) && (x.fits & at);
        const x = bag.find(b => same(b, w) && fits(b)) || bag.find(b => b.id === w.id && fits(b));
        if (x) { used.add(x.index); on.push({ want: w, at, x }); continue; }
        // close enough already: the same item with another refine or card
        if (worn[key]?.id === w.id) { off.delete(worn[key].index); continue; }
        const elsewhere = Object.values(worn).find(o => same(o, w) && o.at !== at);
        if (elsewhere) off.add(elsewhere.index); else missing.push(w);
    }
    return { off: [...off], on, missing };
}

const CSS = `
.w { width: 518px; height: 463px; }
.gb { display: flex; flex: 1; min-height: 0; }
nav { width: 148px; border-right: 1px solid var(--fw-wl-3a3f47, #3a3f47); padding-top: 8px; flex: none; }
nav button { display: flex; gap: 9px; align-items: center; width: 100%; height: 50px; padding: 0 9px; border: 0; border-left: 2px solid transparent; background: none; color: var(--fw-wt-f2f3f5, #f2f3f5); font: inherit; text-align: left; cursor: pointer; }
nav button:hover { background: var(--fw-wb-2a2f35, #2a2f35); } nav .on { border-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-2f343b, #2f343b) !important; }
nav span { flex: 1; min-width: 0; } nav span b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } nav small { display: block; } nav u { color: var(--fw-wt-8b909a, #8b909a); text-decoration: none; }
.cell { position: relative; flex: none; width: 35px; height: 35px; border: 1px dashed var(--fw-wl-30363d, #30363d); border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; background: var(--fw-wb-171c20, #171c20); font-style: normal; }
.cell:has(img) { border-style: solid; background: var(--fw-wb-1b2025, #1b2025); } .cell img { image-rendering: pixelated; } .cell b { position: absolute; right: 2px; bottom: 0; font-size: 11px; line-height: 13px; text-shadow: 0 0 2px #000, 0 0 2px #000; }
.gr { position: relative; flex: 1; padding: 9px 11px; min-width: 0; } .gh { display: flex; gap: 11px; } .gh > div { flex: 1; }
.big { width: 60px; height: 60px; } .big img { width: 48px; height: 48px; }
.gh input { width: 100%; height: 30px; padding: 0 9px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-ffffff, #fff); font: inherit; outline: 0; } .gh input:focus { border-color: var(--fw-wl-c9a749, #c9a749); }
.row { display: flex; margin-top: 5px; }
.gl { display: grid; grid-template-columns: 1fr 1fr; margin: 8px 0 6px; }
.gl > div { display: flex; gap: 8px; align-items: center; height: 40px; padding: 0 8px; border-bottom: 1px solid var(--fw-wl-2a3037, #2a3037); color: var(--fw-wt-9aa0aa, #9aa0aa); line-height: 15px; min-width: 0; }
.gl > div.over { background: var(--fw-wb-39321f, #39321f); } .gl > div.out b { color: var(--fw-wt-e89a8a, #e89a8a); }
.gl span { min-width: 0; flex: 1; } .gl b { display: block; color: var(--fw-wt-ffffff, #fff); font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .gl b.no { color: var(--fw-wt-8b909a, #8b909a); }
.gl s, .gl img { flex: none; width: 30px; height: 30px; } .gl s { border: 1px dashed var(--fw-wl-434852, #434852); border-radius: 3px; background: var(--fw-wb-1b2025, #1b2025); } .gl img { padding: 3px; image-rendering: pixelated; }
.note { font-size: 11.5px; } .note.bad { color: var(--fw-wt-e89a8a, #e89a8a); } .wide { flex: 1; }
.icons { position: absolute; z-index: 2; left: 11px; right: 11px; top: 76px; padding: 8px; display: flex; flex-wrap: wrap; gap: 4px; max-height: 180px; overflow: auto; background: var(--fw-wb-1b2025, #1b2025); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; box-shadow: 0 6px 18px var(--fw-ws-00000080, rgba(0,0,0,.5)); }
.icons button { width: 36px; height: 36px; padding: 0; border: 1px solid var(--fw-wl-30363d, #30363d); border-radius: 4px; background: var(--fw-wb-171c20, #171c20); cursor: pointer; } .icons button:hover { border-color: var(--fw-wl-dfbb50, #dfbb50); } .icons img { image-rendering: pixelated; }`;
const HTML = `<header><h3>Gear sets</h3><span class="fw-g"></span><button class="x" aria-label="Close">×</button></header>
<div class="gb"><nav></nav><div class="gr"><div class="gh"><i class="cell big"></i><div><input maxlength="24" aria-label="Name of this set"><div class="row"><button class="fw-b" data-a="icon">Change icon</button><span class="fw-g"></span><button class="fw-b dash" data-a="pin"></button></div></div></div>
<div class="icons" hidden></div><div class="gl well"></div><small class="note"></small></div></div>
<footer><button class="fw-b" data-a="clear">Clear</button><button class="fw-b" data-a="save">Save worn gear</button><button class="fw-b gold wide" data-a="equip"></button></footer>`;
const HINT = 'Slots left empty are taken off when you switch to this set.';
const BAR = `.fw-sets { display: flex; gap: 4px; padding: 4px; border-radius: 6px; background: var(--fw-wb-23262fe6, rgba(35,38,47,.9)); box-shadow: 0 0 0 1px var(--fw-ws-4a4f5ce6, rgba(74,79,92,.9)) inset, 0 4px 14px var(--fw-ws-00000066, rgba(0,0,0,.4)); order: 5; }
.fw-sets button { position: relative; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 4px; background: linear-gradient(var(--fw-wb-1b1e26, #1b1e26), var(--fw-wb-262a33, #262a33)); box-shadow: 0 0 0 1px var(--fw-ws-4a4f5cf2, rgba(74,79,92,.95)) inset; cursor: pointer; }
.fw-sets button:hover, .fw-sets button.busy { box-shadow: 0 0 0 1px var(--fw-ws-e8b84bbf, rgba(232,184,75,.75)) inset; }
.fw-sets img { width: 30px; height: 30px; image-rendering: pixelated; } .fw-sets b { position: absolute; top: 2px; right: 3px; color: #e6e8ee; font: 700 10px/1 var(--fw-font, "Segoe UI"), sans-serif; text-shadow: 0 1px 1px #000; }`;

export function createGearSets(api, comp, { hotbar = true } = {}) {
    const icons = new Map();
    const icon = id => { if (!icons.has(id)) icons.set(id, Promise.resolve(api.items.icon(id)).catch(() => null)); return icons.get(id); };
    const names = new Map();
    const nameOf = async w => { if (!names.has(w.id)) names.set(w.id, (await Promise.resolve(api.items.get(w.id)).catch(() => null))?.name || ''); return `${w.refine ? `+${w.refine} ` : ''}${names.get(w.id) || w.name || `Item ${w.id}`}`; };
    const picture = async (box, id) => { const u = id && await icon(id); if (u && box.isConnected) { const i = new Image(); i.src = u; i.alt = ''; box.querySelector('img')?.remove(); box.prepend(i); } };
    const who = () => String(api.snapshot()?.player?.characterId || 0);
    const blank = i => ({ name: `Set ${i + 1}`, icon: 0, pinned: false, items: {} });
    let sets = [], owner = null, sel = 0, message = '', bad = false, running = 0;
    function load() {
        if (who() === owner) return;
        owner = who();
        const saved = api.preferences.get('gear-sets', {})[owner] || [];
        sets = Array.from({ length: 6 }, (_, i) => ({ ...blank(i), ...saved[i] }));
        sel = 0;
    }
    const save = () => api.preferences.set('gear-sets', { ...api.preferences.get('gear-sets', {}), [owner]: sets });
    const pieces = s => new Set(Object.values(s.items).map(w => `${w.id}/${w.at}`)).size;
    const iconOf = s => s.icon || (s.items.weapon || s.items.armor || Object.values(s.items)[0])?.id || 0;
    const win = ownWindow(api, { pref: 'gear-sets-at', css: CSS, html: HTML, onOpen: () => { load(); message = ''; draw(); } });
    const $ = win.$;
    ownInput($('input'));

    function draw() {
        const s = sets[sel];
        $('nav').innerHTML = sets.map((x, i) => `<button class="${i === sel ? 'on' : ''}" data-i="${i}"><i class="cell"><b>${i + 1}</b></i><span><b>${esc(x.name)}</b><small>${pieces(x) ? `${pieces(x)} piece${pieces(x) === 1 ? '' : 's'}` : 'Empty'}</small></span><u>⠿</u></button>`).join('');
        $('nav').querySelectorAll('.cell').forEach((c, i) => picture(c, iconOf(sets[i])));
        $('.big').replaceChildren(); picture($('.big'), iconOf(s));
        if (win.root.activeElement !== $('input')) $('input').value = s.name;
        $('[data-a=pin]').textContent = s.pinned ? 'Take off hotbar' : '⠿ Add to hotbar';
        $('[data-a=pin]').hidden = !hotbar;
        $('[data-a=equip]').textContent = running ? 'Changing...' : `Equip ${s.name}`;
        $('[data-a=equip]').disabled = !!running || !pieces(s);
        $('.gl').innerHTML = SLOTS.map(([key, label]) => `<div data-slot="${key}" ${s.items[key] ? 'title="Right-click to take it out of the set"' : ''}>${s.items[key] ? '' : '<s></s>'}<span>${label}<b class="${s.items[key] ? '' : 'no'}">${s.items[key] ? '' : 'Drag gear here'}</b></span></div>`).join('');
        for (const box of $('.gl').children) { const w = s.items[box.dataset.slot]; if (w) { picture(box, w.id); nameOf(w).then(t => { box.querySelector('b').textContent = t; }); } }
        $('.note').textContent = message || HINT; $('.note').classList.toggle('bad', !!message && bad);
        bar();
    }
    const say = (text, isBad = false) => { message = text; bad = isBad; if (win.isOpen()) draw(); };
    const changed = () => { save(); message = ''; draw(); };

    async function equip(i) {
        load();
        const set = sets[i]?.items, me = ++running;
        if (!set || !pieces(sets[i])) { running = 0; return; }
        if (!equipment(comp) || !inventory(comp)) { running = 0; return say('Your inventory is not loaded yet. Try again in a moment.', true); }
        say(''); bar();
        const asked = new Map();   // an item just asked for is not asked again until the game had time to answer
        let left = null;
        for (const end = Date.now() + 5000; Date.now() < end && me === running;) {
            left = plan(set, wornIn(comp, SLOTS), carried(comp));
            if (!left.off.length && !left.on.length) break;
            const now = Date.now(), due = k => !(asked.get(k) > now - 1200) && asked.set(k, now);
            for (const index of left.off) if (due(`-${index}`)) takeOff(comp, index);
            if (!left.off.length) for (const { x, at } of left.on) if (due(x.index)) putOn(comp, x, at);
            await new Promise(r => setTimeout(r, 150));
        }
        if (me !== running) return;
        running = 0;
        const lost = await Promise.all([...(left?.missing || []), ...(left?.on || []).map(o => o.want)].map(nameOf));
        say(lost.length ? `Not worn: ${lost.join(', ')}${left.missing.length ? ' (not in your inventory)' : ''}.` : `${sets[i].name} is on.`, lost.length > 0);
        bar();
    }

    function pick() {   // icons to choose from: this set's gear, then the gear you carry
        const box = $('.icons');
        if (!(box.hidden = !box.hidden)) {
            const ids = [...new Set([...Object.values(sets[sel].items), ...carried(comp)].map(x => x.id))].slice(0, 60);
            box.innerHTML = ids.map(id => `<button data-id="${id}" aria-label="Use this icon"></button>`).join('') || '<small>Carry some gear to choose its icon.</small>';
            box.querySelectorAll('button').forEach(b => picture(b, Number(b.dataset.id)));
        }
    }
    win.root.addEventListener('click', e => {
        const set = sets[sel], tab = e.target.closest('nav button'), img = e.target.closest('.icons button'), a = e.target.closest('[data-a]')?.dataset.a;
        if (tab) { sel = Number(tab.dataset.i); message = ''; $('.icons').hidden = true; win.root.activeElement?.blur(); draw(); }
        else if (img) { set.icon = Number(img.dataset.id); $('.icons').hidden = true; changed(); }
        else if (a === 'icon') pick();
        else if (a === 'pin') { set.pinned = !set.pinned; changed(); }
        else if (a === 'clear') { set.items = {}; set.icon = 0; changed(); }
        else if (a === 'save') { const w = wornIn(comp, SLOTS); set.items = Object.fromEntries(Object.entries(w).map(([k, { index, ...x }]) => [k, x])); changed(); }
        else if (a === 'equip') equip(sel);
    });
    $('input').addEventListener('input', e => { sets[sel].name = e.target.value.trim() || `Set ${sel + 1}`; save(); draw(); });
    $('.gl').addEventListener('contextmenu', e => { e.preventDefault(); const k = e.target.closest('[data-slot]')?.dataset.slot, w = k && sets[sel].items[k]; if (w) { for (const [s, x] of Object.entries(sets[sel].items)) if (s === k || (same(x, w) && x.at === w.at && x.at & (x.at - 1))) delete sets[sel].items[s]; changed(); } });
    // gear dragged from the inventory or the Equipment window
    const over = e => { e.preventDefault(); e.stopPropagation(); for (const b of $('.gl').children) b.classList.toggle('over', b === e.target.closest('[data-slot]')); };
    $('.w').addEventListener('dragover', over);
    $('.w').addEventListener('drop', e => {
        over(e); for (const b of $('.gl').children) b.classList.remove('over');
        let drag = window._OBJ_DRAG_; try { drag = JSON.parse(e.dataTransfer.getData('Text')) || drag; } catch {}
        const key = e.target.closest('[data-slot]')?.dataset.slot, bit = SLOTS.find(s => s[0] === key)?.[2], d = drag?.type === 'item' && drag.data, fits = Number(d?.location) || Number(d?.WearState) || 0;
        if (!key || !d) return;
        if (!(fits & bit)) return say('That does not go in this slot.', true);
        const at = fits === BOTH_HANDS ? bit : fits, w = { ...kindOf(d), at };
        for (const [k, , b] of SLOTS) if (b & at) sets[sel].items[k] = w;
        changed();
    });

    // the sets put beside the hotbar
    let row = null;
    function bar() {
        if (!row) return;
        load();
        const on = sets.map((s, i) => ({ s, i })).filter(x => x.s.pinned);
        row.hidden = !on.length; row.style.display = on.length ? '' : 'none';
        row.innerHTML = on.map(({ s, i }) => `<button data-i="${i}" title="Wear ${esc(s.name)}"><b>${i + 1}</b></button>`).join('');
        [...row.children].forEach((b, n) => picture(b, iconOf(on[n].s)));
    }
    const offBar = !hotbar ? () => {} : follow(api, n => n === 'ShortCut', c => {
        const undo = adopt(c.root, BAR), parent = c.root.querySelector('#ShortCut');
        row = document.createElement('div'); row.className = 'fw-sets';
        row.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !running) equip(Number(b.dataset.i)); });
        for (const ev of ['mousedown', 'pointerdown']) row.addEventListener(ev, e => e.stopPropagation());
        parent.append(row); bar();
        const mine = row;
        return () => { undo(); mine.remove(); if (row === mine) row = null; };
    });
    const offMap = api.on('map:enter', () => setTimeout(() => { if (who() !== owner) { load(); bar(); } }, 500));
    return { toggle: win.toggle, open: win.open, dispose() { running = -1; offBar(); offMap(); win.dispose(); } };
}
