// Falseworld v0.14.0: windows you can resize with the mouse; sizes are kept per window, a double click on the grip
// goes back to the normal size.
// - Inventory and Storage: drag the bottom right corner, any size (their grids fill whatever room there is).
// - Chat box: drag its top edge, right edge or top right corner, any size; its bottom edge stays put.
// - Status (our own window, status.js) grows as a whole too.
// - Equipment and Skill tree grow as a whole, with the game's own window scale (api.ui.scale), which keeps drag, drop
//   and clicks right.

const PREF = 'sizes-v1';
export const GRIP = `
.fw-size { position: absolute; right: 0; bottom: 0; width: 16px; height: 16px; z-index: 60; cursor: nwse-resize; touch-action: none;
  background: linear-gradient(135deg, transparent 50%, var(--fw-wb-7d8390, #7d8390) 50% 56%, transparent 56% 68%, var(--fw-wb-7d8390, #7d8390) 68% 74%, transparent 74%); }
.fw-size:hover { background: linear-gradient(135deg, transparent 50%, var(--fw-wb-e8b84b, #e8b84b) 50% 56%, transparent 56% 68%, var(--fw-wb-e8b84b, #e8b84b) 68% 74%, transparent 74%); }
`;
// its width and height are in bag.js, which reads --fw-w and --fw-h
const INVENTORY = `
:host([style*="height: 17px"]) .fw-size { display: none; }
.fw-size { position: absolute; right: 2px; bottom: 2px; width: 24px; height: 24px; z-index: 60; cursor: nwse-resize; touch-action: none;
  background: repeating-linear-gradient(135deg, transparent 0 5px, var(--fw-wb-8b909a, #8b909a) 5px 6px); clip-path: polygon(100% 0, 100% 100%, 0 100%); }
.fw-size:hover { background: repeating-linear-gradient(135deg, transparent 0 5px, var(--fw-wb-f0c85e, #f0c85e) 5px 6px); }
.footer .extend { display: none !important; }
`;
const CHAT = `
:host([data-fw-size]) { width: var(--fw-w) !important; }
#chatbox .chat-function { right: 22px; }
.fw-size { position: absolute; z-index: 60; touch-action: none; }
.fw-size[data-e=n] { top: 0; left: 0; right: 20px; height: 6px; cursor: ns-resize; }
.fw-size[data-e=e] { right: 0; top: 20px; bottom: 0; width: 6px; cursor: ew-resize; }
.fw-size[data-e=ne] { top: 1px; right: 1px; width: 18px; height: 18px; cursor: nesw-resize; background: repeating-linear-gradient(45deg, transparent 0 4px, var(--fw-wb-8b909a, #8b909a) 4px 5px); clip-path: polygon(0 0, 100% 0, 100% 100%); }
.fw-size:not([data-e=ne]):hover { background: var(--fw-wb-e8b84bbf, rgba(232,184,75,.75)); }
.fw-size[data-e=ne]:hover { background: repeating-linear-gradient(45deg, transparent 0 4px, var(--fw-wb-f0c85e, #f0c85e) 4px 5px); }
`;
const SCALED = `${GRIP}
.footer .extend { right: 17px !important; }
`;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const inventorySize = (w, h, W, H, min = 400) => [Math.round(clamp(w, min, Math.max(min, W - 10))), Math.round(clamp(h, 200, Math.max(200, H - 10)))];
// the chat as big as you like, as long as it stays on the screen: H is the room above its bottom edge
export const chatSize = (w, h, W, H) => [Math.round(clamp(w, 260, Math.max(260, W))), Math.round(clamp(h, 28, Math.max(28, H)))];

const kindOf = name => name === 'InventoryV3' ? 'Inventory' : name === 'Storage' ? 'Storage' : name === 'ChatBox' ? 'ChatBox'
    : /^Equipment(V\d)?$/.test(name) ? 'Equipment' : /^SkillList(V\d)?$/.test(name) ? 'SkillList' : null;

export function createSizes(api, { bags = true, own = null } = {}) {
    const small = kind => kind === 'Inventory' && !!own?.get('compactInventory');   // compact windows keep a size of their own
    const keyOf = kind => (small(kind) ? 'InventoryCompact' : kind), least = kind => (small(kind) ? 302 : 400), puts = new Map();
    own?.on('compactInventory', () => { for (const put of puts.values()) put(); });
    const saved = { ...api.preferences.get(PREF, {}) };
    const save = () => { try { api.preferences.set(PREF, saved); } catch {} };
    const scale = api.ui?.scale;
    const canScale = kind => { try { return !!scale?.supported() && scale.windows().includes(kind); } catch { return false; } };
    const done = new Map();   // component root -> undo

    function attach(c) {
        const kind = kindOf(c?.name || '');
        if (!kind || done.has(c.root) || (!bags && (kind === 'Inventory' || kind === 'Storage'))) return;
        const scaled = kind === 'Equipment' || kind === 'SkillList';
        if (scaled && !canScale(kind)) return;
        const win = c.root.querySelector(`#${kind === 'ChatBox' ? 'chatbox' : c.name}`);
        if (!win) return;
        const { host } = c;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(kind === 'Inventory' || kind === 'Storage' ? INVENTORY : kind === 'ChatBox' ? CHAT : SCALED);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        const unpositioned = getComputedStyle(win).position === 'static';
        if (unpositioned) win.style.position = 'relative';
        const grips = (kind === 'ChatBox' ? ['n', 'e', 'ne'] : ['se']).map(edge => {
            const g = document.createElement('div');
            g.className = 'fw-size'; g.dataset.e = edge;
            g.title = 'Drag to resize. Double-click for the normal size.';
            win.append(g);
            return g;
        });
        const log = c.root.querySelector('.contentwrapper');
        const logHeight = () => parseFloat(getComputedStyle(log).height) || 42;   // what style.height sets: no border, or every drag adds it again
        const above = () => Math.max(60, (win.getBoundingClientRect().bottom) / zoom() - (win.offsetHeight - (log ? log.offsetHeight : 0)));   // room for the log, up to the screen's top
        const zoom = () => { const w = win.offsetWidth; return w ? win.getBoundingClientRect().width / w : 1; };

        function put() {
            const v = saved[keyOf(kind)];
            if (scaled) { scale.set(kind, v || 1); return; }
            if (!v) { delete host.dataset.fwSize; host.style.removeProperty('--fw-w'); host.style.removeProperty('--fw-h'); return; }
            const [w, h] = kind === 'ChatBox' ? chatSize(v[0], v[1], window.innerWidth / zoom(), window.innerHeight / zoom() - 60) : inventorySize(v[0], v[1], window.innerWidth, window.innerHeight, least(kind));
            host.style.setProperty('--fw-w', `${w}px`);
            host.dataset.fwSize = '1';
            if (kind === 'ChatBox') chatHeight(h);
            else { host.style.setProperty('--fw-h', `${h}px`); c.root.querySelector('.scroll-host')?._roScrollbarRestart?.(); }
        }
        function chatHeight(h) {
            if (!log || !log.offsetParent) return;   // only the input line is shown (F10)
            const grow = (h - logHeight()) * zoom();
            if (!grow) return;
            log.style.height = `${h}px`;
            host.style.top = `${Math.max(0, (parseFloat(host.style.top) || 0) - grow)}px`;
            const on = c.root.querySelector('.content.active');
            if (on) on.scrollTop = on.scrollHeight;
        }

        const down = e => {
            e.stopPropagation();
            if (e.button) return;
            e.preventDefault();
            const edge = e.currentTarget.dataset.e, r = win.getBoundingClientRect(), z = zoom(), room = kind === 'ChatBox' ? above() : 0, x0 = e.clientX, y0 = e.clientY;
            const h0 = kind === 'ChatBox' ? (log ? logHeight() : 42) : win.offsetHeight, w0 = win.offsetWidth;
            const base = scaled ? scale.get(kind) : 1;
            const move = m => {
                const dx = edge === 'n' ? 0 : m.clientX - x0, dy = edge === 'e' ? 0 : m.clientY - y0;
                if (scaled) saved[kind] = Math.round(100 * clamp(base * Math.max((r.width + dx) / r.width, (r.height + dy) / r.height), 0.7, 2.5)) / 100;
                else saved[keyOf(kind)] = kind === 'ChatBox' ? chatSize(w0 + dx / z, h0 - dy / z, (window.innerWidth - r.left) / z, room)
                    : inventorySize(w0 + dx / z, h0 + dy / z, window.innerWidth, window.innerHeight, least(kind));
                put();
            };
            const up = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); save(); };
            window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
        };
        const stop = e => e.stopPropagation();
        const reset = e => { e.stopPropagation(); delete saved[keyOf(kind)]; save(); put(); if (kind === 'ChatBox') chatHeight(84); };
        for (const grip of grips) {
            grip.addEventListener('pointerdown', down);
            grip.addEventListener('mousedown', stop);   // or the game starts moving the window
            grip.addEventListener('dblclick', reset);
        }
        if (saved[keyOf(kind)]) put();
        if (kind === 'Inventory') puts.set(c.root, put);
        done.set(c.root, () => {
            puts.delete(c.root);
            grips.forEach(g => g.remove());
            if (unpositioned) win.style.position = '';
            // the client puts a window's own scale back itself, and refuses scale.set during clean-up
            if (!scaled) { delete host.dataset.fwSize; host.style.removeProperty('--fw-w'); host.style.removeProperty('--fw-h'); }
            c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(s => s !== sheet);
        });
    }
    // the game re-makes its windows on every map; it may also keep a window and only show it again
    const offAppend = api.on('ui:append', c => { if (!kindOf(c?.name || '')) return; done.get(c.root)?.(); done.delete(c.root); attach(c); });
    for (const c of api.components.current()) attach(c);
    return () => { offAppend(); for (const undo of done.values()) undo(); done.clear(); };
}

// The skill bar sits bottom centre and the chat bottom left, so a wide chat or a small screen makes them meet. How far
// to move the bar: [right, up] (px) so it clears the chat; right if it fits before `end`, else up above the chat.
export function dodge(bar, chat, end) {
    if (!bar || !chat || bar.left >= chat.right + 8 || bar.right <= chat.left || bar.top >= chat.bottom || bar.bottom <= chat.top) return [0, 0];
    const dx = Math.ceil(chat.right + 8 - bar.left);
    return bar.right + dx <= end ? [dx, 0] : [0, Math.floor(chat.top - 8 - bar.bottom)];
}
