// Falseworld v0.21.0: night skies for the character screens. Each one is drawn (gradient, stars, light along the
// horizon, floor grid, pools of light); css recolours the panels to match. scene.js keeps the pale one.

const stops = (g, a) => { for (const [p, c] of a) g.addColorStop(p, c); return g; };
function floor(g, w, h, top, line, power, gridRows) {
    for (const y of gridRows(h)) { g.strokeStyle = `rgba(${line},${power * (0.25 + 0.75 * (y - top) / (h - top))})`; g.beginPath(); g.moveTo(0, Math.round(y) + .5); g.lineTo(w, Math.round(y) + .5); g.stroke(); }
    const n = Math.ceil(w * 3 / 90);
    for (let k = -n; k <= n; k++) { g.strokeStyle = stops(g.createLinearGradient(0, top, 0, h), [[0, `rgba(${line},0)`], [1, `rgba(${line},${power})`]]); g.beginPath(); g.moveTo(w / 2, top); g.lineTo(w / 2 + k * 216, h); g.stroke(); }
}
const pool = (g, x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = stops(g.createRadialGradient(0, 0, 0, 0, 0, rx), [[0, `rgba(${c},${a})`], [.55, `rgba(${c},${a * .45})`], [1, `rgba(${c},0)`]]); g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
function stars(g, w, top, c, n) { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const y = r() ** 1.5 * top; g.fillStyle = `rgba(${c},${(.25 + r() * .7) * (1 - y / top * .7)})`; const z = r() > .9 ? 1.5 : .8; g.beginPath(); g.arc(r() * w, y, z, 0, 7); g.fill(); } }
const base = (sky, line, power, glow, ga, extra) => (c, w, h, gridRows) => {
    const g = c.getContext('2d'), top = h * .12; g.fillStyle = stops(g.createLinearGradient(0, 0, 0, h), sky); g.fillRect(0, 0, w, h);
    extra?.(g, w, h, top);
    pool(g, w / 2, top, w * .62, h * .17, glow, ga);                    // light along the horizon
    floor(g, w, h, top, line, power, gridRows);
    pool(g, w * .6, h * .42, w * .42, h * .17, glow, ga * .55);         // light under the line-up
    pool(g, w / 2, h * .79, w * .2, h * .1, glow, ga * .95);            // and under your character
};
const css = (v) => `
.scr { background: ${v.bg}; } .title { color: ${v.ink}; } .title p, .pager { color: ${v.soft}; }
.slot, .races button, .pager button { background: ${v.chip}; border-color: ${v.edge}; color: ${v.ink}; box-shadow: 0 2px 8px rgba(0,0,0,.35); }
.slot.empty { color: ${v.dim}; background: ${v.faint}; } .slot.empty i { background: ${v.edge}; }
.slot.on, .races button.on { border-color: ${v.on}; color: ${v.onInk}; box-shadow: 0 0 0 1px ${v.on} inset, 0 0 14px ${v.aura}; }
.ring { border-color: ${v.on}; background: ${v.aura}; } .panel { background: ${v.panel}; border-color: ${v.edge}; box-shadow: 0 12px 34px rgba(0,0,0,.45); }
.turn { background: ${v.chip}; border: 1px solid ${v.edge}; }
.stats div, .bar, .tabs, .skill .ic, input.name { background: ${v.well}; } .skill .ic, input.name { border-color: ${v.edge}; } .grid button { background: ${v.cell}; border-color: ${v.edge}; }
.panel h6, .skill span, .stats span, .sub button, .tabs button, .bottom .note { color: ${v.dim}; } .panel p, .meta { color: ${v.soft}; }
.btn { background: ${v.raise}; border-color: ${v.edge}; } .tabs button.on { background: ${v.raise}; }
.btn.blue { background: ${v.go}; border-color: ${v.go}; color: ${v.goInk}; } .btn.blue:hover:not(:disabled) { background: ${v.go}; filter: brightness(1.08); }
input.name:focus, .grid button.on { border-color: ${v.on}; } .grid button.on { box-shadow: 0 0 0 1px ${v.on} inset; } .sub button.on { border-color: ${v.on}; }`;
export const SKIES = {
    moon: { speck: '150,185,255', paint: base([[0, '#0a1030'], [.12, '#2a3a78'], [.3, '#1c2857'], [1, '#0d1433']], '140,170,245', .2, '120,155,255', .4, (g, w, h, top) => { stars(g, w, top, '225,233,255', 150); }),
        css: css({ bg: '#0d1433', ink: '#f1f4ff', dim: '#a9b5dc', soft: '#c7d0ee', chip: 'rgba(24,34,78,.94)', faint: 'rgba(18,26,62,.8)', edge: '#3d4d8c', on: '#8fb2ff', onInk: '#dbe6ff', aura: 'rgba(120,160,255,.3)', panel: 'rgba(20,28,66,.95)', well: '#0f1739', cell: '#141d47', raise: '#2b3870', go: '#3b6ce0', goInk: '#fff' }) },
    gold: { speck: '232,184,75', paint: base([[0, '#0e1014'], [.12, '#2d313b'], [.3, '#1f222a'], [1, '#111317']], '190,196,210', .13, '236,190,95', .15, (g, w, h, top) => stars(g, w, top, '240,236,225', 80)),
        css: css({ bg: '#14161b', ink: '#f3f3f1', dim: '#a2a8b4', soft: '#c3c8d1', chip: 'rgba(35,38,47,.96)', faint: 'rgba(27,30,37,.85)', edge: '#454a57', on: '#e8b84b', onInk: '#f6d98c', aura: 'rgba(232,184,75,.22)', panel: 'rgba(30,33,41,.97)', well: '#15181f', cell: '#1b1e25', raise: '#363a45', go: '#e8b84b', goInk: '#23262f' }) },
    aurora: { speck: '130,235,215', paint: base([[0, '#06141f'], [.12, '#175260'], [.3, '#123243'], [1, '#081722']], '120,215,215', .16, '95,215,200', .32, (g, w, h, top) => { stars(g, w, top, '225,250,250', 110);
            for (const [y, a, c, f] of [[.35, .5, '80,235,180', 1.1], [.6, .38, '95,160,255', 1.7], [.2, .28, '185,130,255', .8]]) for (let x = 0; x < w; x += 3) { const Y = top * (y + .22 * Math.sin(x / w * 6.3 * f + y * 9) + .07 * Math.sin(x / w * 31)), H = top * (.75 + .3 * Math.sin(x / w * 17 + y * 5)), k = a * (.45 + .55 * Math.sin(x / w * 23 * f + y * 20) ** 2) * Math.sin(Math.PI * x / w); g.fillStyle = stops(g.createLinearGradient(0, Y - H, 0, Y + 14), [[0, `rgba(${c},0)`], [.8, `rgba(${c},${k})`], [1, `rgba(${c},0)`]]); g.fillRect(x, Y - H, 3, H + 14); } }),
        css: css({ bg: '#081722', ink: '#eefafa', dim: '#98bcc2', soft: '#bdd7da', chip: 'rgba(14,44,58,.95)', faint: 'rgba(10,33,45,.82)', edge: '#2d5f6d', on: '#66dcc4', onInk: '#c4f7ec', aura: 'rgba(90,220,195,.25)', panel: 'rgba(12,37,50,.96)', well: '#081c28', cell: '#0c2835', raise: '#1c4c5b', go: '#2fae98', goInk: '#04201c' }) },
};

export const SKY_NAMES = [['auto', 'Auto'], ['light', 'Light'], ['gold', 'Charcoal'], ['moon', 'Moonlit'], ['aurora', 'Aurora']];
const AUTO = { now: 'gold', a: 'moon', e: 'moon' };   // the light looks keep the pale sky
export const skyFor = (choice, look) => SKIES[choice === 'auto' ? AUTO[look] : choice] || null;
