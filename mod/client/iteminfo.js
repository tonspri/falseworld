// The item description as wide as you like: drag its right edge, or the game's own corner, which by itself only changes
// the height. The comparison beside it follows. Kept; double-click the edge for the normal width.
import { adopt, follow } from './kit.js';

const NORMAL = 280, MOST = 720, PREF = 'item-width', LOW = { ItemInfo: 140, ItemCompare: 120 };
export const itemWidth = (w, room) => Math.round(Math.max(NORMAL, Math.min(MOST, Math.max(NORMAL, room), Number(w) || NORMAL)));
const CSS = n => `
.${n} { width: var(--fw-iw, 280px) !important; }
.${n} .title { width: calc(var(--fw-iw, 280px) - 95px) !important; }
.${n} .description { width: calc(var(--fw-iw, 280px) - 110px) !important; }
.${n} .description .description-inner { width: calc(var(--fw-iw, 280px) - 130px) !important; }
/* the game's picture is 280 wide with a frame of its own, which would show as a seam; the frame is in the styles too */
:host([data-fw-wide]) .${n} .container { background-image: none !important; }
.fw-wide { position: absolute; top: 18px; right: -2px; bottom: 18px; width: 7px; z-index: 60; border-radius: 4px; cursor: ew-resize; touch-action: none; }
.fw-wide:hover, .fw-wide.on { background: var(--fw-wb-e8b84bbf, rgba(232,184,75,.75)); }`;

export function createItemWidth(api) {
    const puts = new Map();
    let width = api.preferences.get(PREF, NORMAL);
    const putAll = () => { for (const f of puts.values()) f(); };
    return follow(api, n => n in LOW, c => {
        const box = c.root.querySelector('.container'), text = c.root.querySelector('.description'), inner = c.root.querySelector('.description-inner'), corner = c.root.querySelector('.extend');
        if (!box || !text || !inner) return null;
        const main = c.name === 'ItemInfo', undo = adopt(c.root, CSS(c.name)), edge = document.createElement('div');
        edge.className = 'fw-wide'; edge.title = 'Drag for a wider window. Double-click for the normal width.';
        if (main) c.root.append(edge);
        const zoom = () => c.host.getBoundingClientRect().width / c.host.offsetWidth || 1;
        // the height the game gives a text (its own limits); a window that showed the whole text keeps doing so
        const full = () => Math.max(LOW[c.name], Math.min(inner.offsetHeight + 45, 448));
        const put = () => {
            const whole = box.offsetHeight >= full() - 1;
            const w = itemWidth(width, window.innerWidth / zoom() - 10);
            c.host.style.setProperty('--fw-iw', `${w}px`); c.host.toggleAttribute('data-fw-wide', w > NORMAL);
            const h = whole ? full() : Math.min(box.offsetHeight, full());
            if (inner.offsetHeight) { box.style.height = `${h}px`; text.style.height = `${h - 45}px`; }
            if (main) return;
            // the game puts the comparison left of the item, by the width it had before
            const item = api.components.current().find(o => o.name === 'ItemInfo');
            if (item?.host.isConnected) c.host.style.left = `${Math.max(0, item.host.getBoundingClientRect().left - c.host.getBoundingClientRect().width)}px`;
        };
        const down = e => {
            if (e.button) return;
            const own = e.currentTarget === edge;
            if (own) { e.preventDefault(); e.stopPropagation(); }
            const x = e.clientX, from = c.host.offsetWidth, z = zoom(), room = (window.innerWidth - c.host.getBoundingClientRect().left) / z - 4;
            edge.classList.toggle('on', own);
            const move = m => { width = itemWidth(from + (m.clientX - x) / z, room); putAll(); };
            const up = () => { for (const ev of ['pointerup', 'pointercancel']) window.removeEventListener(ev, up, true); window.removeEventListener('pointermove', move, true); edge.classList.remove('on'); try { api.preferences.set(PREF, width); } catch {} };
            window.addEventListener('pointermove', move, true);
            for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, up, true);
        };
        const stop = e => e.stopPropagation();
        edge.addEventListener('pointerdown', down);
        edge.addEventListener('mousedown', stop);   // or the game starts moving the window
        edge.addEventListener('dblclick', e => { e.stopPropagation(); width = NORMAL; putAll(); try { api.preferences.set(PREF, width); } catch {} });
        if (main) corner?.addEventListener('pointerdown', down);
        puts.set(c.root, put); put();
        return () => { puts.delete(c.root); corner?.removeEventListener('pointerdown', down); edge.remove(); undo(); c.host.style.removeProperty('--fw-iw'); c.host.removeAttribute('data-fw-wide'); };
    });
}
