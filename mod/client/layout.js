// Falseworld v0.7.0: Edit layout mode, like RO Classic Plus's. Open it from the Escape menu ("Edit layout"):
// - Presets: Default, Guild Wars 2, World of Warcraft, Diablo 4 (each places every HUD piece for this screen size);
// - your own saved layouts (Save as, pick from the list);
// - Show grid, grid size, Snap;
// - every HUD piece grouped (You, Combat, World, Chat & system, Alerts) with a checkbox to show/hide it and whether
//   it is on screen right now ("not showing" when the game hasn't opened it);
// - drag the gold boxes on screen, or a box's corner to resize the piece (double click: normal size); Undo, Revert (back to how it was when you opened), Reset all, Done (saves).
// A piece is moved with a CSS transform offset from where it normally sits, so it works however the piece is
// placed (our own pieces and the game's windows alike); the default layout is "no offsets".

import { NO_CURSOR } from './cursor.js';
const PREF = 'layout-v2';
const SAVES = 'layout-saves-v1';
const DEFAULT = () => ({ style: 'classic', offsets: {}, sizes: {}, hidden: ['clock'] });

// Pieces you can resize, and the spot of each that stays put (x, y: 0 to 1). The player's corner stacks its rows, so
// those are zoomed (the rows below make room); the rest are scaled. The minimap has its own setting, the chat its own
// edges. shortcut: party frames keep their size, the game places every member's on its own; revisit if players ask.
const SIZED = { frame: [0, 0], bexp: [0, 0], jexp: [0, 0], buffs: [1, 0], hotbar: [.5, 1], tracker: [1, 0], mapname: [.5, 0], menu: [1, 1], ping: [.5, 0], clock: [.5, 0], itemalerts: [.5, 0], announce: [.5, 0] };
const STACKED = ['frame', 'bexp', 'jexp'];
export const pieceSize = v => Math.max(0.6, Math.min(2, Math.round((Number(v) || 1) * 20) / 20));
// The corner at c was dragged to p while the spot a stays put: how much bigger the piece got.
export const stretch = (a, c, p) => { const x = c[0] - a[0], y = c[1] - a[1]; return ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1); };

export const snap = (v, on, grid = 8) => (on ? Math.round(v / grid) * grid : Math.round(v));

// Where each preset puts a piece: (W, H, size of each piece by id) -> { id: [x, y] } (top-left corners).
// A piece missing from a preset stays where it normally is.
export const PRESETS = {
    default: { label: 'Default', style: 'classic', place: () => ({}) },
    gw2: { label: 'Guild Wars 2', style: 'gw2', desc: 'Health orb between skill bars 1 and 2, SP arc above it.', place: (W, H, s) => ({
        menu: s.menu && [12, 12], buffs: s.buffs && [12, 60],
        minimap: s.minimap && [W - s.minimap[0] - 16, 16],
        tracker: s.tracker && s.minimap && [W - s.tracker[0] - 16, 16 + s.minimap[1] + 24],
        chat: s.chat && [12, H - s.chat[1] - 12],
    }) },
    wow: { label: 'World of Warcraft', style: 'wow', desc: 'Portrait frame in the corner, skill bars 1 and 2 side by side.', place: (W, H, s) => ({
        frame: s.frame && [16, 16],
        minimap: s.minimap && [W - s.minimap[0] - 16, 16],
        buffs: s.buffs && s.minimap && [W - s.minimap[0] - s.buffs[0] - 32, 16],
        tracker: s.tracker && [W - s.tracker[0] - 16, Math.round(H * 0.38)],
        chat: s.chat && [12, H - s.chat[1] - 12], menu: s.menu && [W - s.menu[0] - 12, H - s.menu[1] - 12],
    }) },
    d4: { label: 'Diablo 4', style: 'd4', desc: 'HP and SP globes beyond either end of skill bar 1.', place: (W, H, s) => ({
        minimap: s.minimap && [W - s.minimap[0] - 16, 16],
        tracker: s.tracker && s.minimap && [W - s.tracker[0] - 16, 16 + s.minimap[1] + 24],
        chat: s.chat && [12, Math.round(H * 0.42)], buffs: s.buffs && [12, 12],
        menu: s.menu && [W - s.menu[0] - 12, H - s.menu[1] - 12],
    }) },
};
// Little pictures of each preset, as in their editor.
const THUMB = {
    default: '<rect x="6" y="6" width="34" height="13" rx="2"/><rect x="90" y="6" width="22" height="22" rx="2"/><rect x="36" y="50" width="56" height="8" rx="2"/><rect x="6" y="40" width="26" height="18" rx="2"/>',
    gw2: '<rect x="36" y="50" width="56" height="8" rx="2"/><circle cx="64" cy="40" r="7" class="hp"/><path d="M52 36 a13 13 0 0 1 24 0" class="arc"/><rect x="6" y="40" width="26" height="18" rx="2"/><rect x="96" y="36" width="20" height="20" rx="2"/>',
    wow: '<circle cx="12" cy="12" r="6"/><rect x="20" y="8" width="22" height="8" rx="2"/><rect x="36" y="44" width="56" height="6" rx="2"/><rect x="36" y="52" width="56" height="6" rx="2"/><rect x="108" y="20" width="6" height="26" rx="2"/><rect x="96" y="4" width="20" height="14" rx="2"/>',
    d4: '<circle cx="24" cy="50" r="10" class="hp"/><circle cx="104" cy="50" r="10" class="sp"/><rect x="38" y="50" width="52" height="8" rx="2" class="gold"/>',
};

const GROUPS = [
    ['You', [['frame', 'Player info'], ['bexp', 'Base EXP bar'], ['jexp', 'Job EXP bar'], ['buffs', 'Buffs']]],
    ['Combat', [['hotbar', 'Skill bar'], ['party', 'Party frames']]],
    ['World', [['minimap', 'Minimap'], ['tracker', 'Quest & achievement tracker'], ['mapname', 'Map name']]],
    ['Chat & system', [['chat', 'Chat'], ['menu', 'Menu bar'], ['ping', 'FPS and ping'], ['clock', 'Clock']]],
    ['Alerts', [['itemalerts', 'Item alerts'], ['announce', 'Announcements']]],
];

const CSS = `
:host { position: fixed; inset: 0; z-index: 9600; font: 12px/1.4 var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-e6e6e6, #e6e6e6); user-select: none; --grid: 16px; }
[hidden] { display: none !important; }
.shade { position: absolute; inset: 0; background: var(--fw-wb-0a0c104d, rgba(10,12,16,.30)); }
.shade.grid { background-image: linear-gradient(var(--fw-wb-e8b84b1f, rgba(232,184,75,.12)) 1px, transparent 1px), linear-gradient(90deg, var(--fw-wb-e8b84b1f, rgba(232,184,75,.12)) 1px, transparent 1px);
    background-size: var(--grid) var(--grid); }
.box { position: absolute; border: 1.5px dashed var(--fw-wl-e8b84b, #e8b84b); border-radius: 4px; background: var(--fw-wb-e8b84b14, rgba(232,184,75,.08)); cursor: move; }
.box:hover, .box.drag { background: var(--fw-wb-e8b84b2e, rgba(232,184,75,.18)); border-style: solid; }
.box span { position: absolute; left: -1px; top: -20px; padding: 1px 6px; border-radius: 3px 3px 0 0; background: var(--fw-wb-e8b84b, #e8b84b); color: var(--fw-wt-23262f, #23262f); font-weight: 600; font-size: 11px; white-space: nowrap; }
.box.top span { top: -1px; border-radius: 3px 0 3px 0; }
.hint { margin: 10px 0 0; color: var(--fw-wt-a7acb8, #a7acb8); }
.grip { position: absolute; width: 14px; height: 14px; box-sizing: border-box; border: 2px solid var(--fw-wl-23262f, #23262f); border-radius: 3px; background: var(--fw-wb-e8b84b, #e8b84b); touch-action: none; }
.grip:hover, .grip.drag { background: var(--fw-wb-ffffff, #fff); }
.box.off { border-color: var(--fw-wl-7d8390, #7d8390); background: var(--fw-wb-7d83901f, rgba(125,131,144,.12)); } .box.off span { background: var(--fw-wb-7d8390, #7d8390); }
.panel { position: absolute; right: 12px; top: 12px; bottom: 12px; width: 290px; display: flex; flex-direction: column; background: var(--fw-wb-23262f, #23262f);
    border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px; box-shadow: 0 10px 34px var(--fw-ws-0000008c, rgba(0,0,0,.55)); overflow: hidden; }
.panel.folded { bottom: auto; }
.panel.folded .scroll, .panel.folded .foot { display: none; }
.panel header { display: flex; align-items: center; height: 38px; flex: none; padding: 0 8px 0 14px; border-bottom: 1px solid var(--fw-wl-3c404b, #3c404b); font-weight: 600; font-size: 14px; cursor: move; }
.panel header .grow { flex: 1; }
.fold { width: 24px; height: 24px; border: 0; background: none; color: var(--fw-wt-9aa0ab, #9aa0ab); cursor: pointer; font-size: 13px; }
.scroll { flex: 1; overflow-y: auto; padding: 4px 12px 10px; scrollbar-width: thin; scrollbar-color: var(--fw-wa-4a4e59, #4a4e59) transparent; }
h5 { margin: 12px 0 6px; font-size: 11px; font-weight: 600; color: var(--fw-wt-9aa0ab, #9aa0ab); }
.presets { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.preset { border: 0; padding: 0; background: none; color: var(--fw-wt-c9ccd3, #c9ccd3); text-align: left; cursor: pointer; font: inherit; }
.preset svg { display: block; width: 100%; aspect-ratio: 128 / 64; background: var(--fw-wb-15181f, #15181f); border: 1px solid var(--fw-wl-2f323b, #2f323b); border-radius: 4px; }
.preset svg * { fill: none; stroke: var(--fw-wt-6b7180, #6b7180); stroke-width: 1.4; }
.preset svg .hp { fill: var(--fw-wt-b8423c, #b8423c); stroke: none; } .preset svg .sp { fill: var(--fw-wt-3f74c4, #3f74c4); stroke: none; } .preset svg .gold { fill: var(--fw-wt-c49a3e, #c49a3e); stroke: none; }
.preset svg .arc { stroke: var(--fw-wt-3f74c4, #3f74c4); stroke-width: 2.4; }
.preset span { display: block; margin-top: 3px; font-size: 11px; }
.preset.on svg { border-color: var(--fw-wl-e8b84b, #e8b84b); } .preset.on span { color: var(--fw-wt-ffffff, #fff); font-weight: 600; }
.saves { display: flex; gap: 6px; margin-top: 10px; }
select, input[type=text] { flex: 1; min-width: 0; height: 26px; border-radius: 4px; border: 1px solid var(--fw-wl-3c404b, #3c404b); background: var(--fw-wb-15181f, #15181f); color: var(--fw-wt-e6e6e6, #e6e6e6); font: inherit; padding: 0 6px; }
.card { margin-top: 10px; border: 1px solid var(--fw-wl-2f323b, #2f323b); border-radius: 5px; padding: 2px 10px; }
.row { display: flex; align-items: center; gap: 8px; height: 30px; }
.row > span { flex: 1; } .row.dim > span { color: var(--fw-wt-7d8390, #7d8390); }
input[type=range] { flex: 1; accent-color: var(--fw-wa-e8b84b, #e8b84b); }
.switch { appearance: none; width: 32px; height: 18px; border-radius: 9px; background: var(--fw-wb-3c404b, #3c404b); position: relative; cursor: pointer; margin: 0; }
.switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 14px; height: 14px; border-radius: 50%; background: var(--fw-wb-c9ccd3, #c9ccd3); transition: left .12s; }
.switch:checked { background: var(--fw-wb-8a6d2c, #8a6d2c); } .switch:checked::after { left: 16px; background: var(--fw-wb-e8b84b, #e8b84b); }
label.piece { display: flex; align-items: center; gap: 8px; height: 26px; cursor: pointer; color: var(--fw-wt-e6e6e6, #e6e6e6); }
label.piece input { accent-color: var(--fw-wa-e8b84b, #e8b84b); width: 15px; height: 15px; margin: 0; }
label.piece em { margin-left: auto; font-style: normal; font-size: 11px; color: var(--fw-wt-7d8390, #7d8390); }
label.piece.off { color: var(--fw-wt-7d8390, #7d8390); }
.foot { display: flex; gap: 6px; flex: none; padding: 10px 12px; border-top: 1px solid var(--fw-wl-3c404b, #3c404b); }
.foot .grow { flex: 1; }
button.b { height: 28px; padding: 0 10px; border-radius: 4px; border: 1px solid var(--fw-wl-3c404b, #3c404b); background: var(--fw-wb-32353e, #32353e); color: var(--fw-wt-c9ccd3, #c9ccd3); font: 600 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; cursor: pointer; }
button.b:hover:not(:disabled) { color: var(--fw-wt-ffffff, #fff); } button.b:disabled { opacity: .4; cursor: default; }
button.gold { background: var(--fw-wb-e8b84b, #e8b84b); border-color: var(--fw-wl-e8b84b, #e8b84b); color: var(--fw-wt-23262f, #23262f); padding: 0 16px; }
`;

export function createLayout(api, comp) {
    const ours = sel => { for (const h of document.body.children) { const e = h.shadowRoot?.querySelector(sel); if (e) return e; } return null; };
    const all = (...names) => api.components.current().filter(c => names.includes(c.name)).map(c => c.host);
    const FIND = {
        frame: () => [ours('.fw .frame')], bexp: () => [ours('.fw .exp-row:not(.job-row)')], jexp: () => [ours('.fw .exp-row.job-row')],
        buffs: () => all('StatusIcons'), hotbar: () => all('ShortCut'), party: () => all('PartyMemberExternal'),
        minimap: () => all('MiniMapV2', 'MiniMap'), tracker: () => [ours('.fw-tracker')], mapname: () => all('MapName'),
        chat: () => all('ChatBox'), menu: () => [ours('.fw .menu'), ours('.fw .more')], ping: () => [ours('.ping'), ...all('FPS')],
        clock: () => [ours('.fw-clock')], itemalerts: () => all('ItemObtain'), announce: () => all('Announce'),
    };
    const ids = Object.keys(FIND);
    const els = id => FIND[id]().filter(Boolean);
    const rectOf = id => {
        const list = els(id).map(e => e.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0);
        if (!list.length) return null;
        return list.reduce((a, b) => ({ left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }));
    };
    const showing = id => !!rectOf(id) && els(id).some(e => getComputedStyle(e).display !== 'none');

    const clone = o => JSON.parse(JSON.stringify(o));
    const load = () => {
        const v2 = api.preferences.get(PREF, null);
        if (v2) return { ...DEFAULT(), ...v2 };
        const v1 = api.preferences.get('layout-v1', null); // v0.6.0: "frame" moved the whole corner
        if (!v1) return DEFAULT();
        const st = DEFAULT();
        st.offsets = { ...v1.offsets };
        if (v1.offsets?.frame) st.offsets.bexp = st.offsets.jexp = v1.offsets.frame;
        st.hidden = [...new Set([...(v1.hidden || []), 'clock'])];
        return st;
    };
    let saved = load();
    let work = null, opened = null, undo = [], preset = null;
    const prefs = { grid: true, size: 16, snap: true, folded: false, ...api.preferences.get('layout-ui-v1', {}) };
    const savePrefs = () => { try { api.preferences.set('layout-ui-v1', prefs); } catch {} };

    const zoomOf = e => parseFloat(e.style.zoom || getComputedStyle(e).zoom) || 1;
    const hid = new WeakSet(), placed = new WeakMap(), sized = new WeakMap();
    const sizeOf = (state, id) => (SIZED[id] ? pieceSize(state.sizes?.[id]) : 1);
    // An offset saved on a bigger screen can put a piece wholly outside this one: bring it back to the nearest edge.
    function onScreen(e, dx, dy) {
        const r = dx || dy ? e.getBoundingClientRect() : null;
        if (work || !r?.width) return [dx, dy];
        const [ox, oy] = placed.get(e) || [0, 0], W = window.innerWidth, H = window.innerHeight;
        const l = r.left - ox + dx, t = r.top - oy + dy;
        if (l + r.width > 8 && l < W - 8 && t + r.height > 8 && t < H - 8) return [dx, dy];
        return [dx + Math.max(0, Math.min(W - r.width, l)) - l, dy + Math.max(0, Math.min(H - r.height, t)) - t];
    }
    function apply(state = work || saved) {
        const style = state.style || 'classic';
        if (document.documentElement.dataset.fwHud !== style) document.documentElement.dataset.fwHud = style;
        for (const id of ids) {
            const [dx, dy] = state.offsets[id] || [0, 0];
            const hide = state.hidden.includes(id), s = sizeOf(state, id), stacked = STACKED.includes(id);
            for (const e of els(id)) {
                const at = (x, y) => { const z = zoomOf(e); return `${x || y ? `translate(${x / z}px, ${y / z}px)` : ''}${s !== 1 && !stacked ? ` scale(${s})` : ''}`.trim(); };
                if ((sized.get(e) || 1) !== s) {
                    sized.set(e, s);
                    if (stacked) e.style.zoom = s === 1 ? '' : s;
                    else {
                        const [ox, oy] = SIZED[id];
                        // the menu's full list stands 50 px above the menu bar and grows from the same corner
                        e.style.transformOrigin = s === 1 ? '' : `${ox * 100}% ${e.matches('.more') ? 'calc(100% + 50px)' : `${oy * 100}%`}`;
                        if (s === 1) e.style.removeProperty('--fw-piece'); else e.style.setProperty('--fw-piece', s);
                        e.style.transform = at(...(placed.get(e) || [0, 0]));   // the new size first: onScreen measures it
                    }
                }
                const [x, y] = onScreen(e, dx, dy);
                const t = at(x, y);
                if (e.style.transform !== t) e.style.transform = t;
                placed.set(e, [x, y]);
                // only what we hid ourselves is ours to show: Ragnarok Survivor hides the town's HUD the same way
                // (v0.12.0 put the skill bar back on top of its run)
                if (hide && !work) { if (!hid.has(e) && e.style.visibility !== 'hidden') { e.style.visibility = 'hidden'; hid.add(e); } }
                else if (hid.delete(e) && !e.dataset.rsvHidden) e.style.visibility = '';
                const o = hide && work ? '0.35' : '';
                if (e.style.opacity !== o) e.style.opacity = o;
            }
        }
    }

    // ---- the editor ----
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${NO_CURSOR}</style><div class="shade"></div><div class="boxes"></div>
        <div class="panel"><header>Edit layout<span class="grow"></span><button class="fold" title="Fold">⌃</button></header>
        <div class="scroll">
            <p class="hint">Drag a box to move it, or its corner to resize it. If this panel is in the way, drag its title bar.</p>
            <h5>Presets</h5><div class="presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="preset" data-preset="${k}" title="${p.desc || 'The standard Falseworld HUD.'}"><svg viewBox="0 0 128 64">${THUMB[k]}</svg><span>${p.label}</span></button>`).join('')}</div>
            <div class="saves"><select class="saved"></select><button class="b saveas">Save as</button></div>
            <div class="saves naming" hidden><input type="text" class="name" maxlength="30" placeholder="Layout name"><button class="b gold ok">Save</button></div>
            <div class="card">
                <div class="row"><span>Show grid</span><input type="checkbox" class="switch grid-on"></div>
                <div class="row size-row"><span>Grid size</span><input type="range" class="size" min="8" max="64" step="8"><em class="size-v"></em></div>
                <div class="row"><span>Snap</span><input type="checkbox" class="switch snap-on"></div>
            </div>
            ${GROUPS.map(([g, list]) => `<h5>${g}</h5>${list.map(([id, label]) => `<label class="piece" data-id="${id}"><input type="checkbox" data-id="${id}"><span>${label}</span><em></em></label>`).join('')}`).join('')}
        </div>
        <div class="foot"><button class="b undo">Undo</button><button class="b revert">Revert</button><button class="b resetall">Reset all</button><span class="grow"></span><button class="b gold done">Done</button></div></div>`;
    host.style.display = 'none';
    document.body.append(host);
    const $ = s => root.querySelector(s);

    const saves = () => api.preferences.get(SAVES, {}) || {};
    function fillSaves() {
        const list = Object.keys(saves());
        $('.saved').innerHTML = list.length ? `<option value="">Saved layouts…</option>${list.map(n => `<option></option>`).join('')}` : '<option value="">No saved layouts yet</option>';
        [...$('.saved').options].slice(1).forEach((o, i) => { o.value = o.textContent = list[i]; });
    }
    function paint() {
        const wrap = $('.boxes');
        wrap.innerHTML = '';
        for (const [, list] of GROUPS) for (const [id, label] of list) {
            const r = showing(id) ? rectOf(id) : null;
            const lab = root.querySelector(`label.piece[data-id="${id}"]`);
            const hidden = work.hidden.includes(id);
            lab.querySelector('input').checked = !hidden;
            lab.classList.toggle('off', hidden);
            lab.querySelector('em').textContent = hidden ? 'hidden' : r ? '' : 'not showing';
            if (!r) continue;
            const b = document.createElement('div');
            b.className = `box${hidden ? ' off' : ''}${r.top < 20 ? ' top' : ''}`;
            b.dataset.id = id;
            Object.assign(b.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.right - r.left}px`, height: `${r.bottom - r.top}px` });
            b.innerHTML = '<span></span>';
            const s = sizeOf(work, id);
            b.firstChild.textContent = s === 1 ? label : `${label} ${Math.round(s * 100)}%`;
            if (SIZED[id]) {
                const [ox, oy] = SIZED[id], g = document.createElement('i');
                g.className = 'grip'; g.title = 'Drag to resize. Double-click for the normal size.';
                g.style[ox === 1 ? 'left' : 'right'] = g.style[oy === 1 ? 'top' : 'bottom'] = '-7px';
                g.style.cursor = (ox === 1) === (oy === 1) ? 'nwse-resize' : 'nesw-resize';
                b.append(g);
            } else b.title = { minimap: 'Its size is in Settings, Layout and size.', chat: 'Drag its top or right edge while you play to resize it.' }[id] || '';
            wrap.append(b);
        }
        root.querySelectorAll('.preset').forEach(p => p.classList.toggle('on', p.dataset.preset === preset));
        $('.shade').classList.toggle('grid', prefs.grid);
        $('.shade').style.setProperty('--grid', `${prefs.size}px`);
        $('.grid-on').checked = prefs.grid; $('.snap-on').checked = prefs.snap;
        $('.size').value = prefs.size; $('.size-v').textContent = `${prefs.size} px`;
        $('.size-row').classList.toggle('dim', !prefs.grid && !prefs.snap);
        $('.panel').classList.toggle('folded', prefs.folded);
        $('.undo').disabled = !undo.length;
        $('.revert').disabled = JSON.stringify(work) === JSON.stringify(opened);
    }
    const change = fn => { undo.push(clone(work)); fn(); apply(); paint(); };

    // A preset: work out each piece's offset so its top-left lands where the preset wants it.
    function usePreset(k) {
        change(() => {
            preset = k;
            work = { ...DEFAULT(), style: PRESETS[k].style, hidden: work.hidden.slice(), sizes: { ...work.sizes } };
        });
        // the style moves the frame, EXP and hotbar itself; the rest is placed once it has drawn
        requestAnimationFrame(() => requestAnimationFrame(() => { if (work && preset === k) placePreset(k); }));
    }
    // Offsets that put each piece's top-left where the preset wants it (work has no offsets yet: rects are natural).
    function placePreset(k) {
        const natural = {}, size = {};
        for (const id of ids) {
            const r = rectOf(id);
            if (r) { natural[id] = [r.left, r.top]; size[id] = [r.right - r.left, r.bottom - r.top]; }
        }
        const want = PRESETS[k].place(window.innerWidth, window.innerHeight, size);
        for (const [id, xy] of Object.entries(want)) if (xy && natural[id]) work.offsets[id] = [Math.round(xy[0] - natural[id][0]), Math.round(xy[1] - natural[id][1])];
        apply(); paint();
    }

    function open() {
        document.documentElement.dataset.fwEdit = '1';
        work = clone(saved); opened = clone(saved); undo = []; preset = null;
        fillSaves();
        host.style.display = '';
        apply(); paint();
    }
    function close(keep) {
        if (keep) { saved = work; try { api.preferences.set(PREF, saved); } catch {} }
        work = null;
        delete document.documentElement.dataset.fwEdit;
        host.style.display = 'none';
        apply();
    }

    let pressed = { id: '', at: 0 };
    const setSize = v => { prefs.size = Math.max(8, Math.min(64, Math.round(v / 8) * 8)); $('.size').value = prefs.size; savePrefs(); paint(); };
    root.addEventListener('pointerdown', e => {
        const range = e.target.closest('input.size');
        if (range) {
            e.preventDefault(); e.stopPropagation();
            const at = m => { const r = range.getBoundingClientRect(); setSize(8 + Math.max(0, Math.min(1, (m.clientX - r.left) / r.width)) * 56); };
            at(e);
            const up = () => { window.removeEventListener('pointermove', at, true); window.removeEventListener('pointerup', up, true); };
            window.addEventListener('pointermove', at, true); window.addEventListener('pointerup', up, true);
            return;
        }
        const b = e.target.closest('.box');
        const head = e.target.closest('.panel header');
        if ((!b && !head) || e.target.closest('button')) return;
        e.preventDefault();
        const x0 = e.clientX, y0 = e.clientY;
        if (head) {
            const panel = $('.panel'), r = panel.getBoundingClientRect();
            const move = m => Object.assign(panel.style, { right: 'auto', bottom: prefs.folded ? 'auto' : '12px', left: `${r.left + m.clientX - x0}px`, top: `${Math.max(0, r.top + m.clientY - y0)}px` });
            const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
            window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
            return;
        }
        const id = b.dataset.id, [ox, oy] = work.offsets[id] || [0, 0];
        // the boxes are drawn again on every change, so the browser never sees a double click on a corner
        const grip = e.target.closest('.grip'), twice = grip && pressed.id === id && e.timeStamp - pressed.at <= 500;   // Windows' own double-click time
        pressed = { id: grip && !twice ? id : '', at: e.timeStamp };
        if (twice) { if (sizeOf(work, id) !== 1) change(() => { delete work.sizes[id]; preset = null; }); return; }
        undo.push(clone(work)); preset = null;
        if (grip) {
            const r = b.getBoundingClientRect(), [ax, ay] = SIZED[id], s0 = sizeOf(work, id);
            const a = [r.left + r.width * ax, r.top + r.height * ay], c = [ax === 1 ? r.left : r.right, ay === 1 ? r.top : r.bottom];
            const move = m => { work.sizes = { ...work.sizes, [id]: pieceSize(s0 * stretch(a, c, [c[0] + m.clientX - x0, c[1] + m.clientY - y0]) || 0.6) }; apply(); paint(); };
            const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); if (sizeOf(work, id) === s0) undo.pop(); paint(); };
            window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
            return;
        }
        b.classList.add('drag');
        const move = m => { work.offsets[id] = [snap(ox + m.clientX - x0, prefs.snap, prefs.size), snap(oy + m.clientY - y0, prefs.snap, prefs.size)]; apply(); paint(); };
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); paint(); };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    root.addEventListener('change', e => {
        const t = e.target, id = t.dataset?.id;
        if (id) change(() => { work.hidden = work.hidden.filter(h => h !== id); if (!t.checked) work.hidden.push(id); });
        else if (t.classList.contains('grid-on')) { prefs.grid = t.checked; savePrefs(); paint(); }
        else if (t.classList.contains('snap-on')) { prefs.snap = t.checked; savePrefs(); paint(); }
        else if (t.classList.contains('saved') && t.value) { const s = saves()[t.value]; if (s) change(() => { work = { ...DEFAULT(), ...clone(s) }; preset = null; }); }
    });
    root.addEventListener('input', e => { if (e.target.classList.contains('size')) setSize(Number(e.target.value)); });
    root.addEventListener('click', e => {
        const p = e.target.closest('.preset');
        if (p) return usePreset(p.dataset.preset);
        if (e.target.closest('.fold')) { prefs.folded = !prefs.folded; savePrefs(); return paint(); }
        if (e.target.closest('.saveas')) { $('.naming').hidden = false; return $('.name').focus(); }
        if (e.target.closest('.ok')) {
            const n = $('.name').value.trim();
            if (!n) return;
            try { api.preferences.set(SAVES, { ...saves(), [n]: clone(work) }); } catch {}
            $('.naming').hidden = true; $('.name').value = '';
            fillSaves(); $('.saved').value = n; return;
        }
        if (e.target.closest('.undo') && undo.length) { work = undo.pop(); preset = null; apply(); return paint(); }
        if (e.target.closest('.revert')) return change(() => { work = clone(opened); preset = null; });
        if (e.target.closest('.resetall')) return change(() => { work = DEFAULT(); preset = 'default'; });
        if (e.target.closest('.done')) close(true);
    });
    const onKey = e => {
        if (!work) return;
        if (e.composedPath()[0]?.tagName === 'INPUT' && e.key !== 'Escape') { e.stopPropagation(); return; }
        if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(false); }
        else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && undo.length) { e.stopPropagation(); work = undo.pop(); apply(); paint(); }
    };
    window.addEventListener('keydown', onKey, true);
    for (const ev of ['mousedown', 'mouseup', 'click', 'wheel', 'contextmenu', 'keyup']) host.addEventListener(ev, e => e.stopPropagation());

    // Keep the saved layout on pieces that come and go (windows re-made on map change, ours made later).
    const offAppend = api.on('ui:append', () => setTimeout(() => apply(), 0));
    const offMap = api.on('map:enter', () => setTimeout(() => apply(), 300));
    const timer = setInterval(() => { if (!work) apply(); }, 2000);
    apply();

    let offMenu = null;
    if (typeof api.ui?.menuButton === 'function') {
        try { offMenu = api.ui.menuButton({ background: 'esc_fw_layout_a.bmp', hover: 'esc_fw_layout_b.bmp', down: 'esc_fw_layout_c.bmp', title: 'Edit layout', onClick: () => { comp('Escape')?.root.querySelector('.cancel')?.click(); open(); } }); } catch {}
    }
    return {
        open, close,
        size: id => sizeOf(saved, id),
        setSize(id, v) { saved.sizes = { ...saved.sizes, [id]: pieceSize(v) }; try { api.preferences.set(PREF, saved); } catch {} apply(); },
        dispose() {
            offAppend(); offMap(); clearInterval(timer); window.removeEventListener('keydown', onKey, true);
            if (typeof offMenu === 'function') offMenu();
            work = null; saved = { offsets: {}, hidden: [] }; apply(); delete document.documentElement.dataset.fwHud; delete document.documentElement.dataset.fwEdit;
            host.remove();
        },
    };
}
