// Falseworld v0.20.0: the looks. Settings, Look switches every window at once: Current (charcoal and gold, as always),
// A Starlight, B White Guild, C Traveller's Journal, E Valhalla and F Classic.
//
// Colours: the build turns every colour in our style text into a variable with today's colour as its fallback
// (tokens.js lists them). A look gives each variable the colour that does the same job in its own palette, so all
// windows follow, the game's too. Current sets nothing. Shapes: looks-css.js. The choice sits on <html data-fw-look>.
import { TOKENS } from './tokens.js';
import { NO_CURSOR } from './cursor.js';
import { adopt, follow, shown } from './kit.js';
import { GAME, NAV_CSS } from './looks-css.js';

const FONTS = [['Jakarta', 'PlusJakartaSans-VariableFont_wght.ttf', '200 800'], ['InstSerif', 'InstrumentSerif-Regular.ttf'], ['InstSans', 'InstrumentSans-Variable.woff2', '400 700'], ['Fraunces', 'Fraunces_72pt_Soft-SemiBold.ttf', '600'],
    ['NunitoV', 'Nunito-VariableFont_wght.ttf', '200 1000'], ['Marcellus', 'MarcellusSC-Regular.ttf'], ['DMS', 'DMSans-Variable.woff2', '100 1000'], ['Mplus', 'mplus-Medium.ttf', '400 600'], ['Mplus', 'mplus-Bold.ttf', '700'], ['Mplus', 'mplus-ExtraBold.ttf', '800']];

// paper window, raise button, card row, well inset field, edge outer line; on: text on the accent; soft: chosen row
const A = { dark: 1, paper: '#2b2f68', raise: '#454b96', card: '#363b7c', well: '#212456', ink: '#f6f7ff', dim: '#c9cff0', faint: '#b9c0e8', line: '#5359a0', edge: '#6a71b8', accent: '#eef2ff', on: '#262a60', gold: '#dfe7ff', soft: '#4b52a3' };
const B = { paper: '#ffffff', raise: '#e9edf3', card: '#f7f9fb', well: '#f1f4f8', ink: '#17243a', dim: '#4d5b71', faint: '#5e6b81', line: '#dde3eb', edge: '#ccd4df', accent: '#d43c43', on: '#ffffff', gold: '#bb2b33', soft: '#fdecec' };
const C = { paper: '#f8f2e3', raise: '#e8dcc0', card: '#f4ecd9', well: '#efe6d1', ink: '#33291c', dim: '#5f513b', faint: '#6f5f46', line: '#dccfb3', edge: '#28654a', accent: '#28654a', on: '#fdf9ee', gold: '#245c43', soft: '#dfe8d3' };
const E = { paper: '#f7f8fc', raise: '#e2e7f4', card: '#f0f3fa', well: '#eceff8', ink: '#131f45', dim: '#475380', faint: '#5a6590', line: '#d6dced', edge: '#c69a3c', accent: '#1f3a86', on: '#ffffff', gold: '#1f3a86', soft: '#fbf1d8' };
const NAVY = { dark: 1, paper: '#16224f', raise: '#2a3a78', card: '#1d2b60', well: '#0f1a40', ink: '#f4f6fd', dim: '#c3cbe6', faint: '#a5afd4', line: '#34457f', edge: '#c69a3c', accent: '#e3b956', on: '#16204a', gold: '#f0cd7c', soft: '#33417c' };
const F = { paper: '#ffffff', raise: '#e2ecf9', card: '#f7faff', well: '#f1f6fd', ink: '#1f3154', dim: '#4d6087', faint: '#576a91', line: '#cfdef2', edge: '#9ab8df', accent: '#3569bd', on: '#ffffff', gold: '#2c5cab', soft: '#fff3c4' };
export const LOOKS = {
    now: { name: 'Current', note: 'Charcoal and gold, as it was.' },
    a: { name: 'Starlight', note: 'Indigo night glass, round buttons, a character page on the whole screen.', w: A, h: A, font: 'Jakarta', title: 'InstSerif', weight: 400 },
    b: { name: 'White Guild', note: 'Clean white cards, slate text, one coral accent.', w: B, h: B, font: 'InstSans', title: 'InstSans', weight: 700 },
    c: { name: 'Traveller’s Journal', note: 'An open book: paper pages, bookmarks, forest green.', w: C, h: C, font: 'NunitoV', title: 'Fraunces', weight: 600 },
    e: { name: 'Valhalla', note: 'Navy and white with fine gold. Your health sits above the hotbar.', w: E, h: NAVY, font: 'DMS', title: 'Marcellus', weight: 400 },
    f: { name: 'Classic, grown up', note: 'The old blue and white windows, redrawn cleanly.', w: F, h: F, font: 'Mplus', title: 'Mplus', weight: 800 },
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const lum = c => c.map(v => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// the same hue, moved toward the look's ink until it reads on `on`
export function readable(c, on, ink, need = 4.6) { let out = c; for (let t = 0.05; contrast(out, on) < need && t <= 1; t += 0.05) out = mix(c, ink, t); return out; }

// One variable's colour in a palette. name: "wb-161b1f", "hb3-23262f", "ws-4a4f5ce6" (see work/falseworld-tokens.cjs)
export function tone(name, look) {
    const [, zone, role, three, hex, al] = /^([wh])([a-z])(3?)-([0-9a-f]{6})([0-9a-f]{2})?$/.exec(name), p = look[zone];
    const c = rgb(`#${hex}`), a = al ? parseInt(al, 16) / 255 : 1, max = Math.max(...c), min = Math.min(...c), L = max / 255, chroma = max - min;
    const P = k => rgb(p[k]), cream = L > 0.6 && L - min / 255 < 0.32 && c[0] >= c[1] && c[1] >= c[2] && chroma > 12, grey = chroma <= 28 && !(c[0] - c[2] > 18 && L < 0.4), goldish = !grey && c[0] >= c[1] && c[1] >= c[2] && c[1] > c[0] * 0.6 && c[0] - c[2] > 18;
    const ground = P('well'), ink = P('ink');
    let out = c, alpha = a;
    if (role === 'b' || role === 'a') {
        if (cream && role === 'b') out = P(L > 0.93 ? 'paper' : L > 0.8 ? 'card' : 'raise');
        else if (goldish) out = role === 'a' ? mix(P('accent'), P('paper'), 0.35) : L > 0.6 ? (max > 240 && a === 1 ? mix(P('accent'), p.dark ? [255, 255, 255] : [0, 0, 0], 0.12) : P('accent')) : L > 0.5 ? mix(P('accent'), P('paper'), 0.2) : P('soft');
        else if (grey) {
            if (max === 0 && a < 0.7) { out = p.dark ? [8, 10, 34] : ink; alpha = p.dark ? a * 0.8 : a * 0.3; }
            else if (L > 0.6 && a < 0.6) { out = ink; alpha = p.dark ? a : a * 0.8; }
            else if (L > 0.6) out = p.dark ? P('dim') : [255, 255, 255];
            else if (L > 0.33) out = mix(P('faint'), P('paper'), 0.45);
            else out = P(L < 0.15 ? 'well' : hex === '2d3238' || L < 0.195 ? 'paper' : L < 0.215 ? 'raise' : 'raise');
            if (role === 'a') out = mix(P('faint'), P('paper'), 0.4);
            if (a > 0.75 && a < 1) alpha = Math.max(a, 0.94);
        } else if (L < 0.36) out = mix(c.map(v => Math.min(255, Math.round(v * 200 / max))), P('paper'), p.dark ? 0.7 : 0.84);
    } else if (role === 't') {
        if (goldish) out = L < 0.45 ? ink : L < 0.65 && c[0] - c[2] < 80 ? P('dim') : c[0] - c[2] < 60 && L > 0.8 ? ink : P('gold');
        else if (grey) out = L >= 0.9 ? ink : L >= 0.68 ? P('dim') : L > 0.4 ? P('faint') : P('on');
        else out = readable(c, ground, ink);
        if (a < 1) alpha = Math.max(a, 0.8);
    } else if (role === 'l') {
        if (goldish) out = P('accent');
        else if (grey) { if (L > 0.6 && a < 0.7) { out = ink; alpha = Math.min(1, a * 1.4); } else out = P(L < 0.1 ? 'edge' : L < 0.4 ? 'line' : 'faint'); }
        else if (!p.dark) out = readable(c, ground, ink, 3);
    } else if (role === 's') {
        if (max === 0) { out = p.dark ? [10, 11, 40] : mix(ink, [0, 0, 0], 0.2); alpha = p.dark ? a : a * 0.45; }
        else if (goldish) out = P('accent'); else if (grey) out = L < 0.1 ? P('edge') : P('line');
    } else if (role === 'x') { if (max < 60) { out = p.dark ? c : P('paper'); alpha = p.dark ? a : 0; } }
    return three ? out.join(', ') : alpha < 1 ? `rgba(${out.join(', ')}, ${+alpha.toFixed(3)})` : `#${out.map(v => v.toString(16).padStart(2, '0')).join('')}`;
}
// empty places of a bag, drawn behind its items
const cell = p => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="56" height="56" rx="6" fill="${p.raise}" opacity=".45"/></svg>`)}")`;
const sheetOf = id => {
    const l = LOOKS[id], v = [...TOKENS.map(n => [n, tone(n, l)]), ...['w', 'h'].flatMap(z => Object.entries(l[z]).filter(([k]) => k !== 'dark').map(([k, c]) => [`${z}-${k}`, c])), ['font', l.font], ['title', l.title], ['weight', l.weight], ['cell', cell(l.w)], ...(id === 'e' ? [['note', 'calc(var(--fw-bar-top, 80px) + 132px)'], ['talk', 'calc(var(--fw-bar-top, 80px) + 134px)']] : [])];
    return `html[data-fw-look=${id}] { ${v.map(([k, x]) => `--fw-${k}: ${x};`).join(' ')} }`;
};
export const lookPreview = id => {
    const l = LOOKS[id], p = l.w || { paper: '#23262f', well: '#161b1f', raise: '#343a41', ink: '#f2f3f5', accent: '#e1bb4e', line: '#3a3f47' }, h = l.h || p;
    const v = { p: p.paper, w: p.raise, i: p.ink, a: p.accent, l: p.line, h: h.paper, hw: h.raise, ha: h.accent };
    return `<span class="lkp" data-k="${id}" style="${Object.entries(v).map(([k, c]) => `--${k}:${c}`).join(';')};--t:${l.title || "'Segoe UI'"};--tw:${l.weight || 700}"><i class="me"><u></u><s></s></i><i class="wi"><b>Aa</b>${'<em></em>'.repeat(8)}</i><i class="ba">${'<em></em>'.repeat(5)}</i></span>`;
};

// x: { press(id): opens a window of the game by its Basic Info button, quests(), settings() }
export function createLooks(api, comp, own, x) {
    const page = document.documentElement, style = document.createElement('style');
    style.textContent = FONTS.map(([n, f, w]) => `@font-face { font-family: ${n}; src: url("${new URL(`./fonts/${f}`, import.meta.url)}"); font-weight: ${w || 400}; font-display: swap; }`).join('\n') + Object.keys(LOOKS).filter(k => k !== 'now').map(sheetOf).join('\n');
    document.head.append(style);
    const id = () => (LOOKS[own.get('look')] ? own.get('look') : 'now');
    const offGame = follow(api, () => true, c => { c.host.dataset.fwN = c.name; return adopt(c.root, GAME); });

    // art at whole screen pixels: twice its size at 100%, the whole step below at 125% (above would not fit the slot)
    const steps = () => { const d = window.devicePixelRatio || 1; page.style.setProperty('--fw-x2', Math.max(1, Math.floor(2 * d)) / d); };
    steps(); window.addEventListener('resize', steps);

    // ---- Tabs beside the big windows, and the Character page (Equipment and Inventory side by side) ----
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), back = document.createElement('div');
    const TABS = [['page', 'Character', 'M5 6.5V5a3 3 0 0 1 6 0v1.5M3.5 6.5h9l.7 7H2.800z'], ['quests', 'Quests', 'M4 2h8v12H4zM6.500 5.500h3M6.500 8h3'], ['map', 'World map', 'M2 4l4-1.500 4 1.500 4-1.500v9.500l-4 1.500-4-1.500-4 1.500zM6 2.500V12M10 4v9.500'], ['settings', 'Settings', 'M2 5h7M12 5h2M2 11h2M7 11h7M10.500 3.500v3M5.500 9.500v3']];
    root.innerHTML = `<style>${NAV_CSS}${NO_CURSOR}</style><nav aria-label="Windows">${TABS.map(([k, n, d]) => `<button data-k="${k}"><svg viewBox="0 0 16 16"><path d="${d}"/></svg><span>${n}</span></button>`).join('')}</nav>`;
    host.style.display = back.style.display = 'none';
    back.className = 'fw-night';
    back.style.cssText += ';position:fixed;inset:0;z-index:8987;background:radial-gradient(120% 90% at 30% 20%,rgba(66,72,152,.95),rgba(30,32,82,.97))';
    document.body.append(back, host);
    const nav = root.querySelector('nav');
    for (const ev of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']) for (const e of [nav, back]) e.addEventListener(ev, m => m.stopPropagation());
    const kindOf = { quests: () => document.querySelector('[data-fw-win=questwin-v2]'), settings: () => document.querySelector('[data-fw-win=settings-at]'),
        map: () => comp('WorldMap')?.host, equip: () => comp('EquipmentV4')?.host, item: () => comp('InventoryV3')?.host };
    const box = (k, h) => ({ quests: '.w', settings: '.w', map: '#WorldMap', equip: '#EquipmentV4', item: '#InventoryV3' }[k] && h.shadowRoot ? h.shadowRoot.querySelector({ quests: '.w', settings: '.w', map: '#WorldMap', equip: '#EquipmentV4', item: '#InventoryV3' }[k]) : null)?.getBoundingClientRect();
    const isOn = k => { const h = kindOf[k](); return shown(h) && h.style.visibility !== 'hidden' ? box(k, h) : null; };
    let seen = [], paged = false;
    const close = k => { const h = kindOf[k](); if (!isOn(k)) return; if (k === 'quests' || k === 'settings') h.shadowRoot.querySelector('.x').click(); else if (k === 'map') h.shadowRoot.querySelector('.titlebar .close, .close')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); else x.press(k); };
    const others = keep => { for (const k of Object.keys(kindOf)) if (!keep.includes(k)) close(k); };
    // side by side in the middle, the same height
    function setPage() {
        const e = kindOf.equip(), i = kindOf.item();
        if (!e || !i) return;
        const R = isOn('equip'); if (!R) return;
        i.style.setProperty('--fw-page-h', `${Math.round(R.height)}px`);
        i.dataset.fwPage = e.dataset.fwPage = '1';
        const w = isOn('item')?.width || 640, gap = id() === 'c' ? 0 : 10, left = Math.max(8, Math.round((window.innerWidth - R.width - w - gap) / 2)), top = Math.max(56, Math.round((window.innerHeight - R.height) / 2 - 40));
        Object.assign(e.style, { left: `${left}px`, top: `${top}px` }); Object.assign(i.style, { left: `${left + Math.round(R.width) + gap}px`, top: `${top}px` });
    }
    function openPage() {
        others(['equip', 'item']);
        for (const k of ['equip', 'item']) if (!isOn(k)) x.press(k);
        paged = true;
        requestAnimationFrame(() => { setPage(); tick(); });
    }
    const go = k => { if (k === 'page') return openPage(); others([k]); if (!isOn(k)) (k === 'map' ? () => x.press('map') : x[k])(); };
    nav.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.k); });
    back.addEventListener('click', () => { close('equip'); close('item'); });
    function tick() {
        const look = id(), rects = Object.keys(kindOf).map(k => [k, look === 'now' ? null : isOn(k)]).filter(([, r]) => r && r.width);
        seen = [...seen.filter(k => rects.some(([q]) => q === k)), ...rects.map(([k]) => k).filter(k => !seen.includes(k))];
        const both = seen.includes('equip') && seen.includes('item');
        if (paged && !both) { paged = false; for (const k of ['equip', 'item']) { const h = kindOf[k](); if (h) { delete h.dataset.fwPage; h.style.removeProperty('--fw-page-h'); } } }
        const night = look === 'a' && paged ? '' : 'none';
        if (back.style.display !== night) back.style.display = night;
        page.toggleAttribute('data-fw-page', paged);
        const top = seen.at(-1);
        host.style.display = top && look !== 'f' ? '' : 'none';
        if (!top || look === 'f') return;
        const list = paged ? rects.filter(([k]) => k === 'equip' || k === 'item') : rects.filter(([k]) => k === top), l = Math.min(...list.map(([, r]) => r.left)), t = Math.min(...list.map(([, r]) => r.top)), r = Math.max(...list.map(([, q]) => q.right));
        const mine = top === 'equip' || top === 'item' ? 'page' : top;
        for (const b of nav.children) { const on = b.dataset.k === mine; if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); b.setAttribute('aria-current', on); } }
        const w = nav.offsetWidth, h = nav.offsetHeight, side = look === 'b' || look === 'c';
        const right = side && l < w && window.innerWidth - r > w;
        nav.classList.toggle('right', right);
        const at = side ? [right ? r : Math.max(0, l - w), right || l - w > 370 ? t + (look === 'c' ? 22 : 0) : Math.max(t + (look === 'c' ? 22 : 0), 150)] : [Math.max(0, Math.min(window.innerWidth - w, (l + r - w) / 2)), Math.max(0, t - h - (look === 'e' ? 0 : 8))];
        const to = `translate(${Math.round(at[0])}px, ${Math.round(at[1])}px)`;
        if (host.style.transform !== to) host.style.transform = to;
    }
    let raf = 0;
    const loop = () => { tick(); raf = seen.length ? requestAnimationFrame(loop) : 0; };
    const idle = setInterval(() => { if (!raf) loop(); }, 150);
    // the frame of Valhalla sits on the hotbar, whatever number of rows that has
    const bar = setInterval(() => { const r = comp('ShortCut')?.root.querySelector('#ShortCut')?.getBoundingClientRect(); page.style.setProperty('--fw-bar-top', `${r?.height ? Math.round(window.innerHeight - r.top) : 80}px`); }, 300);
    const put = () => { if (id() === 'now') page.removeAttribute('data-fw-look'); else page.dataset.fwLook = id(); window.dispatchEvent(new Event('resize')); };
    own.on('look', put);
    put();
    return { openPage, dispose() { offGame(); clearInterval(idle); clearInterval(bar); cancelAnimationFrame(raf); window.removeEventListener('resize', steps); host.remove(); back.remove(); style.remove(); page.removeAttribute('data-fw-look'); page.removeAttribute('data-fw-page'); for (const k of ['--fw-x2', '--fw-bar-top']) page.style.removeProperty(k); } };
}
