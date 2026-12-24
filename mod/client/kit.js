// Falseworld v0.14.0: the look the approved drafts share (drafts 1 to 13), and the few things every window needs:
// adopting a style sheet, following a game window as it comes and goes, and a window frame for the ones we add.

import { NO_CURSOR } from './cursor.js';

export const FONT = 'var(--fw-font, "Segoe UI"), "Noto Sans", system-ui, Arial, sans-serif';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const shown = host => !!host?.isConnected && getComputedStyle(host).display !== 'none';

export const BOX = `background: linear-gradient(var(--fw-wb-2d3238, #2d3238), var(--fw-wb-22272d, #22272d) 45%) !important; border: 1px solid var(--fw-wl-14171b, #14171b) !important; border-radius: 6px !important;
    box-shadow: inset 0 0 0 1px var(--fw-ws-3a3f47, #3a3f47), 0 6px 22px var(--fw-ws-00000073, rgba(0,0,0,.45)) !important; color: var(--fw-wt-f2f3f5, #f2f3f5); font: 12px/1.4 ${FONT}; box-sizing: border-box;`;
const BTN = `height: 28px; padding: 0 10px; box-sizing: border-box; background: var(--fw-wb-2b3036, #2b3036); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 600 12px ${FONT}; white-space: nowrap; cursor: pointer;`;

// The parts inside our windows, and the ones we add to the game's: all start with "fw-" there so they can't clash.
export const PARTS = `
.fw-b { ${BTN} } .fw-b:hover { border-color: var(--fw-wl-6a707c, #6a707c); } .fw-b:disabled { opacity: .55; cursor: default; }
.fw-b.gold { background: var(--fw-wb-e1bb4e, #e1bb4e); border-color: var(--fw-wl-e1bb4e, #e1bb4e); color: var(--fw-wt-1d2025, #1d2025); } .fw-b.gold:hover:not(:disabled) { background: var(--fw-wb-ecca66, #ecca66); }
.fw-b.ring { border-color: var(--fw-wl-c9a749, #c9a749); color: var(--fw-wt-f0c85e, #f0c85e); background: var(--fw-wb-39321f, #39321f); } .fw-b.lg { height: 34px; padding: 0 20px; } .fw-b.dash { border-style: dashed; }
.fw-b:focus-visible, .fw-sw:focus-visible { outline: 2px solid var(--fw-wl-dfbb50, #dfbb50); outline-offset: 1px; }
.fw-g { flex: 1; } .fw-dim { color: var(--fw-wt-8b909a, #8b909a); }
.fw-chip { padding: 4px 10px; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; background: var(--fw-wb-1b2025, #1b2025); color: var(--fw-wt-b6bac2, #b6bac2); white-space: nowrap; } .fw-chip b { color: var(--fw-wt-ffffff, #fff); }
.fw-sr { display: flex; align-items: center; gap: 6px; height: 27px; width: 140px; padding: 0 9px; box-sizing: border-box; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-8b909a, #8b909a); }
.fw-sr:focus-within { border-color: var(--fw-wl-c9a749, #c9a749); }
.fw-sr input { flex: 1; min-width: 0; height: auto !important; padding: 0 !important; background: none !important; border: 0 !important; outline: 0; color: var(--fw-wt-ffffff, #fff); font: 12px ${FONT}; }
.fw-sw { position: relative; flex: none; width: 36px; height: 19px; padding: 0; border: 0; border-radius: 10px; background: var(--fw-wb-3a3f47, #3a3f47); cursor: pointer; }
.fw-sw::after { content: ''; position: absolute; left: 2px; top: 2px; width: 15px; height: 15px; border-radius: 50%; background: var(--fw-wb-22272d, #22272d); transition: left .12s; }
.fw-sw[aria-checked=true] { background: var(--fw-wb-c9a749, #c9a749); } .fw-sw[aria-checked=true]::after { left: 19px; }
`;
const SCROLL = 'scrollbar-width: thin; scrollbar-color: var(--fw-wa-6b5622, #6b5622) transparent;';

// The title bar of a game window (#id): its own bar, taller, with our title, "–" and "×".
export const titleCss = (id, h = 42) => `
#${id} { ${BOX} }
#${id} .titlebar { display: flex !important; align-items: center; gap: 10px; width: auto !important; height: ${h}px !important; box-sizing: border-box; padding: 0 12px 0 11px; background: none !important;
    border: 0 !important; border-bottom: 1px solid var(--fw-wl-3a3f47, #3a3f47) !important; border-radius: 0 !important; flex: none; }
#${id} .titlebar > ui-image, #${id} .titlebar .clear, #${id} .titlebar .left .base { display: none !important; }
#${id} .titlebar .left { float: none !important; flex: 1; margin: 0 !important; height: auto !important; min-width: 0; }
#${id} .titlebar .right { float: none !important; display: flex !important; align-items: center; gap: 4px; margin: 0 !important; }
#${id} .titlebar .text, #${id} .titlebar .left > span { display: inline-block; width: auto !important; height: auto !important; margin: 0 !important; color: var(--fw-wt-ffffff, #fff) !important; text-shadow: none !important; vertical-align: baseline !important;
    font: 700 14px/1.1 ${FONT} !important; }
#${id} .titlebar small { display: block; margin-top: 2px; color: var(--fw-wt-8b909a, #8b909a); font: 400 12px/1.1 ${FONT}; }
#${id} .titlebar .right .base { position: relative; width: 24px !important; height: 24px !important; padding: 0; border: 0; background: none !important; cursor: pointer; }
#${id} .titlebar .right .base::before { position: absolute; inset: 0; color: var(--fw-wt-b6bac2, #b6bac2); font: 17px/23px ${FONT}; text-align: center; }
#${id} .titlebar .right .base:hover::before { color: var(--fw-wt-ffffff, #fff); }
#${id} .titlebar .close::before { content: '\\00d7'; } #${id} .titlebar .mini::before { content: '\\2013'; }
`;
export const scrollCss = sel => `${sel} { ${SCROLL} }`;

export const WIN = `
:host { position: fixed; z-index: 8990; font: 12px/1.4 ${FONT}; user-select: none; }
* { box-sizing: border-box; } [hidden] { display: none !important; }
.w { position: relative; display: flex; flex-direction: column; overflow: hidden; ${BOX} }
header { display: flex; align-items: center; gap: 10px; height: 42px; padding: 0 12px 0 11px; border-bottom: 1px solid var(--fw-wl-3a3f47, #3a3f47); flex: none; cursor: move; }
h3 { margin: 0; font-size: 14px; line-height: 1.1; } h3 small { display: block; margin-top: 2px; font-weight: 400; font-size: 12px; color: var(--fw-wt-8b909a, #8b909a); }
small { color: var(--fw-wt-8b909a, #8b909a); }
.x { width: 24px; height: 24px; padding: 0; border: 0; background: none; color: var(--fw-wt-b6bac2, #b6bac2); font: 17px ${FONT}; cursor: pointer; } .x:hover { color: var(--fw-wt-ffffff, #fff); }
footer { display: flex; align-items: center; gap: 8px; min-height: 47px; padding: 7px 11px; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47); flex: none; }
.well { background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; }
.tabs { display: flex; gap: 2px; padding: 0 11px; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); flex: none; }
.tabs button { padding: 8px 12px 6px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--fw-wt-9aa0aa, #9aa0aa); font: 600 12px ${FONT}; cursor: pointer; text-align: left; }
.tabs button.on { color: var(--fw-wt-ffffff, #fff); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50); } .tabs button:hover { color: var(--fw-wt-ffffff, #fff); }
${PARTS}`;

// Follow game windows by name: start(component) when one appears (and for those already there); its return undoes it.
export function follow(api, test, start) {
    const on = new Map();
    const stop = c => { on.get(c.root)?.(); on.delete(c.root); };
    const add = c => { if (!c?.root || !test(c.name || '')) return; stop(c); const undo = start(c); if (undo) on.set(c.root, undo); };
    const offs = [api.on('ui:append', add)];
    for (const c of api.components.current()) add(c);
    return () => { offs.forEach(f => f()); for (const undo of on.values()) undo(); on.clear(); };
}

export function adopt(root, css) {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    return () => { root.adoptedStyleSheets = root.adoptedStyleSheets.filter(s => s !== sheet); };
}

// Typing in a field of ours must not reach the game (hotkeys), nor a press start moving its window.
export function ownInput(el) {
    for (const ev of ['keydown', 'keyup', 'keypress', 'mousedown', 'pointerdown', 'click', 'dblclick']) el.addEventListener(ev, e => {
        if (ev !== 'keydown' || e.key !== 'Escape') e.stopPropagation(); else { e.stopPropagation(); el.blur(); }
    });
    return el;
}

// A window of our own: draggable by its header, its place kept, closed by × or Esc (not while keep() says a key is being picked).
export function ownWindow(api, { pref, css, html, onOpen, onClose, keep }) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${WIN}${css}${NO_CURSOR}</style><div class="w" role="dialog">${html}</div>`;
    host.style.display = 'none';
    host.dataset.fwWin = pref;   // looks.js finds the big windows by it
    document.body.append(host);
    const $ = s => root.querySelector(s), win = $('.w');
    const isOpen = () => host.style.display !== 'none';
    let pos = api.preferences.get(pref, null);
    function place() {
        const w = win.offsetWidth, h = win.offsetHeight, W = window.innerWidth, H = window.innerHeight;
        const [x, y] = pos || [(W - w) / 2, (H - h) / 2 - 20];
        host.style.left = `${Math.round(Math.max(0, Math.min(W - Math.min(w, 120), x)))}px`;
        host.style.top = `${Math.round(Math.max(0, Math.min(H - 44, y)))}px`;
    }
    function open() { host.style.display = ''; place(); onOpen?.(); }
    function close() { if (!isOpen()) return; host.style.display = 'none'; onClose?.(); }
    // on the host, so the buttons inside (listened for on the shadow root) still get theirs
    for (const ev of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']) host.addEventListener(ev, e => e.stopPropagation());
    $('.x').addEventListener('click', close);
    $('header').addEventListener('pointerdown', e => {
        if (e.button || e.target.closest('button, input')) return;
        const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = m => { pos = [m.clientX - dx, m.clientY - dy]; place(); };
        const up = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); if (pos) api.preferences.set(pref, pos.map(Math.round)); };
        window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true);
    });
    const onKey = e => { if (e.code === 'Escape' && isOpen() && !keep?.()) { e.preventDefault(); e.stopPropagation(); close(); } };
    window.addEventListener('keydown', onKey, true);
    return { host, root, $, open, close, isOpen, toggle: () => (isOpen() ? close() : open()),
        dispose() { window.removeEventListener('keydown', onKey, true); host.remove(); } };
}
