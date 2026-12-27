// Falseworld v0.14.0: Inventory and Storage as in the approved drafts 1 and 11: tabs across the top, a grid of 40 px
// cells, search, sort by name, and Weight and Zeny (Inventory) or the slot count (Storage).
// The game's own item nodes stay in its own list, so drag, double click, right click, Shift+click and tooltips are its
// own; we only style, hide (search) and reorder (sort) them.

import { adopt, follow, FONT, ownInput, PARTS, scrollCss, shown, titleCss } from './kit.js';
import { readBasic } from './hud.js';

const CELL = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><rect x=".5" y=".5" width="39" height="39" rx="4" fill="#171c20" stroke="#30363d" stroke-dasharray="3 3"/></svg>')}")`;
const GRID = id => `
:host { width: var(--fw-w, 567px) !important; }
:host(:not([style*="height: 17px"])) { height: var(--fw-h, 338px) !important; }
:host([style*="height: 17px"]) { height: 47px !important; }
:host([style*="height: 17px"]) .fw-sr { display: none; }
${titleCss(id, 45)}
#${id} { position: relative !important; display: flex !important; flex-direction: column; width: 100% !important; height: 100% !important; }
#${id} .panel { flex: 1; min-height: 0; display: flex; flex-direction: column; background: none !important; overflow: visible; }
#${id} .tabs { display: flex !important; flex-direction: row !important; gap: 2px; width: auto !important; height: auto !important; padding: 0 11px; background: none !important; border: 0; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); flex: none; }
#${id} .tabs button { writing-mode: horizontal-tb !important; left: 0 !important; flex: none !important; width: auto !important; height: auto !important; padding: 8px 12px 6px !important; margin: 0; background: none !important; border: 0 !important;
    border-bottom: 2px solid transparent !important; border-radius: 0 !important; transform: none !important; color: var(--fw-wt-9aa0aa, #9aa0aa); font: 600 12px ${FONT}; cursor: pointer; }
#${id} .tabs button:hover { color: var(--fw-wt-ffffff, #fff); }
#${id} .container { position: relative; flex: 1; min-height: 0; margin: 8px 11px 2px 7px; padding: 0 !important; background: var(--fw-wb-161b1f, #161b1f) !important; border: 1px solid var(--fw-wl-32373f, #32373f) !important; border-radius: 4px; box-shadow: none !important; overflow: hidden; }
#${id} .content { display: grid !important; grid-template-columns: repeat(auto-fill, 40px) !important; grid-auto-rows: 40px !important; gap: 4px !important; align-content: start; box-sizing: border-box;
    margin: 8px 0 8px 8px !important; padding: 0 !important; background: ${CELL} 0 0 / 44px 44px repeat local !important; }
#${id} .content .item { position: relative; width: 40px !important; height: 40px !important; margin: 0 !important; box-sizing: border-box; border: 1px solid var(--fw-wl-30363d, #30363d); border-radius: 4px; background: var(--fw-wb-1b2025, #1b2025); }
#${id} .content .item:hover { border-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-26292a, #26292a); }
#${id} .content .item[data-fw-out] { display: none !important; }
#${id} .content .item .icon, #${id} .content .item .switch1 { position: absolute; top: 7px !important; left: 7px !important; width: 24px; height: 24px; image-rendering: pixelated; }
#${id} .content .item .amount { position: absolute !important; top: auto !important; bottom: 0 !important; right: 2px !important; color: #fff; font: 700 11px/14px ${FONT}; text-shadow: 0 0 2px #000, 0 0 2px #000, 0 1px 1px #000; }
#${id} .overlay { display: none; height: auto !important; padding: 3px 8px !important; background: var(--fw-wb-14161cf7, rgba(20,22,28,.97)) !important; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px !important; color: var(--fw-wt-e6e8ec, #e6e8ec) !important; font: 12px ${FONT}; text-shadow: none !important; }
#${id} .overlay.grey { color: var(--fw-wt-9aa0aa, #9aa0aa) !important; }
#${id} .footer { display: flex !important; align-items: center; gap: 8px; height: auto !important; min-height: 46px; padding: 7px 34px 7px 11px; box-sizing: border-box; background: none !important; border: 0 !important; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47) !important; flex: none; }
.fw-none { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: var(--fw-wt-8b909a, #8b909a); pointer-events: none; }
${PARTS}`;

const INVENTORY = `${GRID('InventoryV3')}
#InventoryV3 .middle { flex: 1; min-height: 0; display: flex; flex-direction: column; }
#InventoryV3 .tabs .tab.selected { color: var(--fw-wt-ffffff, #fff); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; }
#InventoryV3 .content { width: round(down, calc(100% - 4px), 44px) !important; min-height: round(down, calc(100% - 16px), 44px) !important; }
#InventoryV3 .footer > div { position: static !important; width: auto; height: auto; }
#InventoryV3 .footer > .hidden { display: none !important; }
#InventoryV3 .expand { order: 3; color: var(--fw-wt-8b909a, #8b909a); font: 12px ${FONT}; } #InventoryV3 .item_expansion { display: none !important; }
#InventoryV3 .droplock { order: 0; } #InventoryV3 .compare { order: 1; } #InventoryV3 .deallock_on, #InventoryV3 .deallock_off { order: 1; }
#InventoryV3 .droplock button, #InventoryV3 .compare button, #InventoryV3 .footer .deal_lock { width: 28px !important; height: 28px !important; background-color: var(--fw-wb-2b3036, #2b3036) !important; background-position: center !important; border: 1px solid var(--fw-wl-434852, #434852) !important; border-radius: 4px; cursor: pointer; }
#InventoryV3 .droplock button:hover, #InventoryV3 .compare button:hover { border-color: var(--fw-wl-c9a749, #c9a749) !important; }
/* a new item: the game lays a white picture under it; ours is a gold dot and edge */
#InventoryV3 .content .item .new_item { inset: 0; width: auto; height: auto; background-image: none !important; border-radius: 3px; }
#InventoryV3 .content .item .new_item[style*="url("] { box-shadow: inset 0 0 0 1px var(--fw-ws-dfbb50, #dfbb50); }
#InventoryV3 .content .item .new_item[style*="url("]::after { content: ''; position: absolute; top: 3px; right: 3px; width: 6px; height: 6px; border-radius: 50%; background: var(--fw-wb-dfbb50, #dfbb50); }
#InventoryV3 .footer.fw-tight { gap: 5px; } #InventoryV3 .footer.fw-tight .fw-chip { padding: 4px 6px; font-size: 11px; } #InventoryV3 .footer.fw-tight .fw-g { display: none; } #InventoryV3 .footer.fw-tight .fw-sort { margin-right: auto !important; }
#InventoryV3 .sort { display: none !important; }
#InventoryV3 .fw-sort { order: 2; } #InventoryV3 .footer .fw-g { order: 4; } #InventoryV3 .fw-chip { order: 5; }
#InventoryV3 .footer div, #InventoryV3 .footer div button { position: relative !important; inset: auto !important; margin: 0 !important; }
#InventoryV3 span.name { border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; background: var(--fw-wb-14161cf7, rgba(20,22,28,.97)); color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px ${FONT}; text-shadow: none; }
#InventoryV3 .lockoverlay { background: var(--fw-wb-000000, #000) !important; }
${scrollCss('#InventoryV3 .scroll-host')} #InventoryV3 .scroll-host { scrollbar-width: thin !important; } #InventoryV3 .ro-custom-scrollbar { display: none !important; }
`;

const STORAGE = `${GRID('Storage')}
#Storage .titlebar .left small { margin-top: 2px; }
#Storage table, #Storage tbody, #Storage tbody tr, #Storage tfoot tr, #Storage tfoot td:last-child { display: contents !important; }
#Storage td.tabs button { display: none !important; } #Storage td.tabs button.fw-tab { display: block !important; } #Storage .fw-tab.on { color: var(--fw-wt-ffffff, #fff); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; }
#Storage td.container { display: block; width: auto !important; }
#Storage .content { width: calc(100% - 8px) !important; height: calc(100% - 8px) !important; min-height: 0 !important; margin: 8px 0 0 8px !important; }
#Storage .content .name, #Storage .filter-buttons, #Storage .item_num_display, #Storage .search-container { display: none !important; }
#Storage tfoot td { display: none; } #Storage tfoot td.filter-buttons { display: none !important; }
#Storage .footer .close { position: static !important; order: 3; width: auto !important; height: 28px !important; padding: 0 12px; background: var(--fw-wb-e1bb4e, #e1bb4e) !important; border-radius: 4px; color: var(--fw-wt-1d2025, #1d2025); font: 600 12px/28px ${FONT}; cursor: pointer; }
#Storage .footer .close::before { content: 'Close storage' !important; }
#Storage .footer { order: 9; }
/* the game writes the name and clears the label's inline display, but its own style sheet keeps it hidden */
#Storage .overlay { pointer-events: none; } #Storage .overlay:not(:empty, [style*="none"]) { display: block !important; }
${scrollCss('#Storage .content')} #Storage .content { scrollbar-width: thin !important; }
`;

const SEARCH = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="5" cy="5" r="3.6"/><path d="m7.8 7.8 3 3"/></svg>';
const itemsOf = c => [...c.root.querySelectorAll('.content .item')];
// "Red Potion: 340 ea" -> "Red Potion"
export const nameOf = overlay => String(overlay || '').replace(/:\s*[\d,]+\s*(ea|Quantity)?\s*$/i, '').trim();

// The game writes an item's full name into its hover label at once: ask it, then take the label away again.
export function probeName(c, item) {
    const label = c.root.querySelector('.overlay');
    if (!label) return '';
    item.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    const name = nameOf(label.textContent);
    item.dispatchEvent(new MouseEvent('mouseout', { bubbles: true }));
    return name;
}
// All the game knows about an item, as it would hand it to a drag: { index, ITID, type, location, RefiningLevel, slot, ... }
export function probeData(item) {
    const before = window._OBJ_DRAG_;
    try {
        item.dispatchEvent(new DragEvent('dragstart', { bubbles: true, dataTransfer: new DataTransfer() }));
        const d = window._OBJ_DRAG_;
        return d && d !== before && d.type === 'item' ? d.data : null;
    } catch { return null; }
    finally { item.dispatchEvent(new DragEvent('dragend', { bubbles: true })); if (before) window._OBJ_DRAG_ = before; }
}

// Search and sort for one window.
function shelf(api, c, names, pref) {
    const content = c.root.querySelector('.content');
    let query = '', sorted = api.preferences.get(pref, true), busy = false;
    const none = document.createElement('div');
    none.className = 'fw-none';
    function run() {
        if (busy) return;
        busy = true;
        try { arrange(); } finally { busy = false; }
    }
    function arrange() {
        const items = itemsOf(c), hover = items.find(i => i.matches(':hover'));
        if (query || sorted) for (const i of items) if (!i.dataset.fwName) i.dataset.fwName = names(i);
        const order = sorted ? new Map([...items].sort((a, b) => a.dataset.fwName.localeCompare(b.dataset.fwName, undefined, { numeric: true })).map((i, n) => [i, n + 1])) : null;
        let left = 0;
        for (const i of items) {
            const out = query && !i.dataset.fwName.toLowerCase().includes(query);
            if (out) i.dataset.fwOut = '1'; else { delete i.dataset.fwOut; left++; }
            i.style.order = order ? order.get(i) : '';
        }
        none.textContent = query ? 'Nothing here with that name.' : 'Nothing here.';
        if (left) none.remove(); else if (!none.isConnected) c.root.querySelector('.container').append(none);
        if (hover && !hover.dataset.fwOut && !window._OBJ_DRAG_) hover.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); // we took its label away
    }
    let queued = 0;
    const soon = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; run(); }); };
    const watch = new MutationObserver(soon);
    watch.observe(content, { childList: true });

    const search = document.createElement('label');
    search.className = 'fw-sr';
    search.innerHTML = `${SEARCH}<input type="text" placeholder="Search..." aria-label="Search">`;
    ownInput(search);
    search.querySelector('input').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); run(); });
    const sort = document.createElement('button');
    sort.className = 'fw-b fw-sort';
    sort.title = 'Sort by name';
    const label = () => { sort.textContent = `Sort: ${sorted ? 'On' : 'Off'}`; sort.classList.toggle('ring', sorted); };
    sort.addEventListener('click', () => { sorted = !sorted; api.preferences.set(pref, sorted); label(); run(); });
    for (const ev of ['mousedown', 'pointerdown']) sort.addEventListener(ev, e => e.stopPropagation());
    label(); soon();
    return { search, sort, run: soon, stop() { watch.disconnect(); cancelAnimationFrame(queued); search.remove(); sort.remove(); none.remove(); for (const i of itemsOf(c)) { delete i.dataset.fwOut; delete i.dataset.fwName; i.style.order = ''; } } };
}

function inventory(api, c, comp) {
    const undo = adopt(c.root, INVENTORY), $ = s => c.root.querySelector(s);
    const s = shelf(api, c, i => probeName(c, i), 'inv-sort');
    $('.titlebar .right').prepend(s.search);
    const gap = document.createElement('span'); gap.className = 'fw-g';
    const chip = label => { const e = document.createElement('span'); e.className = 'fw-chip'; e.innerHTML = `${label} <b></b>`; return e; };
    const weight = chip('Weight'), zeny = chip('Zeny');
    $('.footer').append(s.sort, gap, weight, zeny);
    const fill = () => {
        const b = shown(c.host) && comp('BasicInfoV5', 'BasicInfoV4');
        if (!b) return;
        const d = readBasic(b.root);
        weight.querySelector('b').textContent = d.weight.toLocaleString('en-US');
        weight.title = `${d.weight.toLocaleString('en-US')} of ${d.weightMax.toLocaleString('en-US')}`;
        zeny.querySelector('b').textContent = d.zeny;
    };
    const timer = setInterval(fill, 1000);
    fill();
    // a small window with a lot of zeny: the bottom row closes up
    const foot = $('.footer'), narrow = new ResizeObserver(() => foot.classList.toggle('fw-tight', foot.clientWidth < 470));
    narrow.observe(foot);
    return () => { narrow.disconnect(); foot.classList.remove('fw-tight'); clearInterval(timer); s.stop(); gap.remove(); weight.remove(); zeny.remove(); undo(); };
}

// The game's Storage shows one of its 7 kinds at a time. Its item handlers look items up by number in the whole
// storage, so we visit the kinds a tab of ours covers, one after the other, and put all their nodes back together.
const TABS = [['All', [0, 1, 2, 3, 4, 5, 6]], ['Use', [0, 1]], ['Eqp', [2, 3]], ['Ammo', [4]], ['Etc', [6]], ['Cards', [5]]];
function storage(api, c) {
    const undo = adopt(c.root, STORAGE), $ = s => c.root.querySelector(s);
    const content = $('.content'), bar = $('td.tabs');
    const s = shelf(api, c, i => i.querySelector('.name')?.textContent.trim() || '', 'store-sort');
    const right = document.createElement('div'); right.className = 'right'; right.append(s.search);
    $('.titlebar').append(right);
    const count = document.createElement('small'); $('.titlebar .left').append(count);
    const gap = document.createElement('span'); gap.className = 'fw-g';
    s.sort.style.order = 1; gap.style.order = 2;
    $('.footer').append(s.sort, gap);
    const tabs = TABS.map(([name], i) => { const b = document.createElement('button'); b.className = 'fw-tab'; b.textContent = name; b.addEventListener('click', () => show(i)); bar.append(b); return b; });
    // the game puts the label where its own list had the item: beside the item in our grid, or above it at the right edge
    const win = $('#Storage'), label = $('.overlay');
    const beside = e => {
        const item = e.target.closest?.('.item');
        if (!item || !label) return;
        const w = win.getBoundingClientRect(), i = item.getBoundingClientRect(), z = w.width / win.offsetWidth || 1;
        const x = (i.right - w.left) / z - win.clientLeft + 3, y = (i.top - w.top) / z - win.clientTop, most = win.clientWidth - label.offsetWidth - 4;
        label.style.left = `${Math.round(Math.max(4, Math.min(x, most)))}px`;
        label.style.top = `${Math.round(x > most ? y - label.offsetHeight - 3 : y)}px`;
    };
    win.addEventListener('mouseover', beside);
    let on = 0, run = 0, filling = false, later = 0;
    // the game loads the tab's picture first and fills the list right after: that picture landing is our sign
    const landed = kind => new Promise(done => {
        const o = new MutationObserver(() => { o.disconnect(); clearTimeout(t); done(); });
        const t = setTimeout(() => { o.disconnect(); done(); }, 800);
        bar.style.backgroundImage = '';   // so the same kind again still counts as a change
        o.observe(bar, { attributes: true, attributeFilter: ['style'] });
        $('.tabs').querySelectorAll('button:not(.fw-tab)')[kind].dispatchEvent(new MouseEvent('mousedown', { bubbles: false }));
    });
    // one at a time, also when tabs are clicked quickly: a list that lands late would be taken for the next one
    let turn = Promise.resolve();
    async function show(i) {
        on = i;
        tabs.forEach((b, n) => b.classList.toggle('on', n === i));
        const me = ++run, all = [];
        filling = true;
        for (const kind of TABS[i][1]) {
            await (turn = turn.then(() => (me === run ? landed(kind) : null)));
            if (me !== run) return;
            all.push(...itemsOf(c));
        }
        content.replaceChildren(...new Map(all.map(n => [n.dataset.index, n])).values());
        filling = false;
        s.run();
    }
    // something put in or taken out, of a kind the game isn't showing: fill again
    const numbers = () => { const now = $('.current').textContent; count.textContent = `${now} / ${$('.limit').textContent}`; };
    const watch = new MutationObserver(() => { numbers(); clearTimeout(later); later = setTimeout(() => { if (shown(c.host)) show(on); }, 250); });
    watch.observe($('.current'), { childList: true, characterData: true, subtree: true });
    watch.observe($('.limit'), { childList: true, characterData: true, subtree: true });
    numbers(); show(0);
    return () => { run++; clearTimeout(later); watch.disconnect(); win.removeEventListener('mouseover', beside); s.stop(); right.remove(); count.remove(); gap.remove(); tabs.forEach(b => b.remove()); undo(); };
}

export const createBags = (api, comp) => follow(api, n => n === 'InventoryV3' || n === 'Storage', c => (c.name === 'Storage' ? storage(api, c) : inventory(api, c, comp)));
