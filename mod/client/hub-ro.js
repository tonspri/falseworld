// The Adventure Hub's Ragnarok dress (research/ragnarok-ui-style-2026-12-25.md). The landscapes are drawn here;
// Skia and the Porings come from the player's own game files while the game runs, and are left out when missing.

const url = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, W = 1160;
const dice = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, n = v => Math.round(v * 10) / 10;
const many = (seed, count, f) => { const r = dice(seed); return Array.from({ length: count }, (_, i) => f(r, i)).join(''); };
const spark = (x, y, s, c = '#fff', o = 1) => `<path transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" d="M0-6Q.8-.8 6 0 .8.8 0 6-.8.800-6 0-.8-.8 0-6Z" fill="${c}" opacity="${o}"/>`;
// a bank of round clouds from x0 to x1, its foot at y: a blue shade behind, white in front
const bank = (seed, x0, x1, y, r0, r1) => { const r = dice(seed), c = []; for (let x = x0; x <= x1; x += r0 * 0.9) { const k = Math.sin(Math.PI * (x - x0) / (x1 - x0)) ** 0.6, q = r0 + (r1 - r0) * k * (0.55 + r() * 0.45); c.push([x, y - q * 0.35, q]); }
    const all = (dx, dy, f) => `<g fill="${f}">${c.map(([x, cy, q]) => `<circle cx="${n(x + dx)}" cy="${n(cy + dy)}" r="${n(q)}"/>`).join('')}</g>`; return all(-3, -4, '#b9d4fb') + all(0, 0, '#fff') + `<g fill="#dfeafe">${c.filter((_, i) => i % 2).map(([x, cy, q]) => `<ellipse cx="${n(x)}" cy="${n(cy + q * 0.55)}" rx="${n(q * 0.7)}" ry="${n(q * 0.25)}"/>`).join('')}</g>`; };
const wisp = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse rx="46" ry="7"/><circle cx="-14" cy="-6" r="10"/><circle cx="6" cy="-10" r="14"/><circle cx="24" cy="-5" r="9"/></g>`;

// ---- Origin: a royal blue sky, clouds over the window's edge ----
const originSky = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 130" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="s" x1="0" x2="1" y2=".25"><stop stop-color="#2c50c4"/><stop offset=".55" stop-color="#4a7ae2"/><stop offset="1" stop-color="#86b8f7"/></linearGradient></defs><rect width="${W}" height="84" fill="url(#s)"/>
    <g fill="none" stroke="#fff" opacity=".2"><circle cx="250" cy="66" r="92"/><circle cx="250" cy="66" r="84" stroke-dasharray="2 7" stroke-width="5"/><circle cx="250" cy="66" r="60"/><path d="M250 6 302 96H198ZM250 126 198 36H302Z"/></g>
    ${many(31, 34, r => `<circle cx="${n(r() * W)}" cy="${n(r() * 70)}" r="${n(0.6 + r() * 1.1)}" fill="#fff" opacity="${n(0.3 + r() * 0.6)}"/>`)}${spark(420, 22, 1.5)}${spark(640, 52, 1)}${spark(726, 16, 1.3, '#ffe9a8')}${spark(60, 14, 1)}${wisp(560, 34, 1, 0.3)}${wisp(880, 26, 1.2, 0.5)}
    ${bank(9, 690, 1190, 92, 15, 34)}${bank(4, -20, 110, 92, 9, 17)}${bank(17, 430, 640, 90, 9, 18)}</svg>`;
const originPage = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560"><g fill="none" stroke="#5f86d6" opacity=".13"><circle cx="280" cy="280" r="262"/><circle cx="280" cy="280" r="244" stroke-width="9" stroke-dasharray="2 13"/><circle cx="280" cy="280" r="190"/><path d="M280 90 445 375H115ZM280 470 115 185H445Z"/><circle cx="280" cy="280" r="92"/></g></svg>`;

export const SKY = url(originSky), PAGE = url(originPage);

// ---- pictures from the player's own client ----
const UI = `/data/texture/${[...'\xc0\xaf\xc0\xfa\xc0\xce\xc5\xcd\xc6\xe4\xc0\xcc\xbd\xba'].map(c => encodeURIComponent(c)).join('')}/`, kept = new Map();   // 유저인터페이스 as CP949 bytes
// a picture of the game's interface as a canvas, its magenta made see-through; null when missing
export function clientArt(file) {
    if (!kept.has(file)) kept.set(file, fetch(UI + file).then(r => (r.ok ? r.blob() : Promise.reject(new Error(file)))).then(createImageBitmap).then(img => {
        const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = img.width; c.height = img.height; g.drawImage(img, 0, 0);
        if (file.endsWith('.bmp')) { const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 200 && p[i + 1] < 70 && p[i + 2] > 200) p[i + 3] = 0; g.putImageData(d, 0, 0); }
        return c;
    }).catch(() => null));
    return kept.get(file);
}

// ---- the styles ----
const BOTH = `
header { height: 84px; } h2 { font-size: 30px; -webkit-text-stroke: 6px var(--rim); paint-order: stroke fill; letter-spacing: .2px; } .sky { height: var(--sky); opacity: 1; -webkit-mask: none; mask: none; background-position: center top; background-size: 100% var(--sky); }
header { background-size: 100% var(--sky); background-position: center top; background-repeat: no-repeat; }
.reset { height: 38px; line-height: 38px; padding: 0 15px; border-radius: 19px; background: rgba(255,255,255,.92); }
.mons { position: absolute; left: 50%; bottom: 0; } .mons canvas { position: absolute; bottom: 0; image-rendering: pixelated; transform-origin: 50% 100%; animation: hop 1.5s infinite; } @keyframes hop { 0%, 100% { transform: none; } 18% { transform: scale(1.07, .9); } 42% { transform: translateY(-5px) scale(.96, 1.05); } 62% { transform: scale(1.05, .94); } }
.main { padding-top: 14px; } .rail { gap: 12px; padding-bottom: 0; }
.kinds { gap: 9px; } .kinds i { white-space: nowrap; } .kinds button { height: 50px; padding: 0 11px 0 9px; gap: 8px; } .kinds svg { width: 17px; height: 17px; } .dia { position: relative; display: grid; place-items: center; width: 32px; height: 32px; flex: none; } .dia::before { content: ''; position: absolute; inset: 4px; rotate: 45deg; border-radius: 6px; background: var(--d); box-shadow: 0 0 0 2px #fff, 0 2px 5px rgba(31,47,87,.4); } .kinds .dia svg { position: relative; color: #fff; }
.skia { flex: 1 1 0 !important; min-height: 0; display: flex; flex-direction: column; overflow: hidden; padding-top: 2px; margin: 0 -4px 0 -14px; } .bubble { position: relative; flex: none; display: flex; flex-direction: column; justify-content: center; gap: 10px; min-height: 92px; margin: 0 4px 11px 14px; padding: 10px 13px; border-radius: 14px; background: #fff; color: var(--ink); font-size: 13px; line-height: 1.36; box-shadow: 0 0 0 2px var(--rail); outline: 0; } .bubble::after { content: ''; position: absolute; left: calc(50% - 6px); bottom: -7px; width: 12px; height: 12px; rotate: 45deg; background: #fff; box-shadow: 2px 2px 0 var(--rail); }
.words { text-align: center; text-wrap: pretty; } .about .words { text-align: left; } .words span { display: block; } .words span + span { margin-top: 6px; } .words i { font-style: normal; font-size: 12.5px; color: var(--soft); }
.acts { display: flex; flex-direction: column; gap: 7px; } .acts .go { height: 32px; padding: 0 12px; font-size: 13px; } .bubble.about { box-shadow: 0 0 0 2px #f0b54a; } .bubble.about::after { box-shadow: 2px 2px 0 #f0b54a; }
.asks { cursor: pointer; } .tile.asked { box-shadow: 0 0 0 1.5px #fff, 0 0 0 4px #f0b54a !important; }
@media (prefers-reduced-motion: no-preference) { .bubble.new .words { animation: speak .3s ease-out; } @keyframes speak { from { opacity: 0; translate: 0 4px; } } } .skia canvas { display: block; flex: none; margin: 0 auto; } .skia canvas[hidden] { display: none; }
.rail .areas { margin-bottom: 14px; }
.top b, .right h4 { display: inline-block; padding: 3px 22px 4px; clip-path: polygon(9px 0, 100% 0, calc(100% - 9px) 100%, 0 100%); background: var(--band); color: #fff; } .top b { font-size: 17px; } .top b::before, .top b::after, .right h4::before, .right h4::after { content: '✦'; font-size: .62em; vertical-align: 2px; opacity: .85; margin-right: 8px; } .top b::after, .right h4::after { margin: 0 0 0 8px; } .top small { margin: 3px 0 0 4px; }
.tile { padding: 6px; border-radius: 14px; } .tile .pic { height: 186px; border-radius: 9px; } .tile .pic::after { content: ''; position: absolute; inset: 5px; border: 1.5px solid rgba(255,255,255,.85); border-radius: 6px; pointer-events: none; }
.txt { padding: 9px 6px 0; text-align: center; } .do { padding: 10px 6px 5px; }
.pic .chip { z-index: 1; } .pic .chip:not(.lv) { left: 13px; top: 0; height: 34px; padding: 0 9px 8px; border-radius: 0; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 8px), 0 100%); } .pic .chip.lv { right: 11px; top: 11px; }
.reset:empty, .short .skia canvas, .tiny .mons { display: none; } .slim h2 { font-size: 25px; }`;
const ORIGIN = `
.w { --ink: #22366f; --soft: #4d6296; --line: #cfddf5; --blue: #3f63d2; --deep: #2f50b8; --tint: #dfeaff; --gold: #f0b54a; --rim: #21409f; --rail: #a9c4f2; --band: linear-gradient(90deg, #3d62cf, #4a72d9); --sky: 130px; background: var(--page) no-repeat right -120px bottom -190px, linear-gradient(160deg, #fffef4, #fdfcf1 45%, #eef4ff) #fdfcf1 !important; border-radius: 14px !important; box-shadow: 0 0 0 2px #fff, 0 0 0 4px #5a82dc, 0 24px 60px rgba(20,30,62,.4) !important; }
header { background-color: #3a60cc; border-radius: 14px 14px 0 0; } h2 { color: #fff; font-family: Fraunces, Georgia, serif; font-weight: 600; }
header .x { color: #22366f; font-size: 24px; }
.kinds button { background: linear-gradient(110deg, #fffef6, #f4f8ff); box-shadow: 0 0 0 1.5px #c9daf6, 0 3px 8px rgba(63,99,210,.12); border-radius: 10px; } .kinds .on { background: linear-gradient(110deg, #c4f1fb, #a9d8fb) #b6e4fb !important; color: #1d3577; box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px #6fa4ec, 0 4px 12px rgba(63,99,210,.28); } .kinds .on i { color: #1d3577; }
.kinds button::after { content: '✦'; position: absolute; right: 7px; top: 2px; font-size: 9px; color: #8fb6f2; } .kinds button { position: relative; } .box { border-radius: 10px; background: rgba(255,255,255,.92); }
.seg { background: #dfe9fb; } .seg button.on { background: linear-gradient(#5b84e6, #3f63d2) #3f63d2; color: #fff; } .seg button.on i { color: #fff; }
.go { background: linear-gradient(#5479e0, #3f63d2 60%, #3a5cc8) #3f63d2; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.55), inset 0 -2px 0 rgba(255,221,130,.55), 0 2px 8px rgba(63,99,210,.45); } .go:hover:not(:disabled) { background: linear-gradient(#6a8df0, #4a70de) #3f63d2; } .go.rest { background: #fff; color: #3355bb; box-shadow: inset 0 0 0 1.5px #9db9ee; } .go.rest:hover { background: #e9f1ff !important; } .go:disabled { box-shadow: none; }
.way { background: linear-gradient(#ffcf73, #f3a63a); color: #5a3300; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.7), 0 2px 6px rgba(200,130,20,.35); } .way:hover { background: linear-gradient(#ffdc92, #f7b551); }
.tile { background: linear-gradient(#cfe6ff, #f1f8ff 45%, #fff); box-shadow: 0 0 0 1.5px #a5c3f3, 0 6px 16px rgba(63,99,210,.13); } .tile.ready { background: linear-gradient(#bdf0f6, #ebfbfd 45%, #fff); box-shadow: 0 0 0 1.5px #fff, 0 0 0 3.5px #efbd5c, 0 6px 16px rgba(63,99,210,.16); } .tile.lock { background: linear-gradient(#dde2ec, #f6f7fa); box-shadow: 0 0 0 1.5px #c5ccda; } .tile:hover { box-shadow: 0 0 0 1.5px #fff, 0 0 0 4px #5a82dc, 0 14px 28px rgba(31,47,87,.22); }
.txt b { margin: 0 -6px; padding: 3px 6px 4px; border-radius: 13px; background: #dbe8ff; } .chip.ready { background: linear-gradient(#ffdd86, #f8c255) #f8c255; color: #5a3300; } .pic .chip.wait { background: #3f63d2; color: #fff; } .pic .chip.lock { background: #77829b; color: #fff; }
.line { border-radius: 10px; background: linear-gradient(90deg, #fff, #f8fbff); } .line.ready { box-shadow: inset 0 0 0 1px #b9d0f5, inset 4px 0 0 #f0b54a; }`;
const CALM = '\n@media (prefers-reduced-motion: reduce) { .mons canvas { animation: none; } }';
export const SKIN = BOTH + ORIGIN + CALM;
