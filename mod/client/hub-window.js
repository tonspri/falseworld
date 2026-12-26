// The Adventure Hub: every instance and daily in one window, with a Ragnarok look (hub-ro.js) and Skia beside it.
// It keeps its own light colours in every look, so this file does not go through the token maker and drops the looks'
// rules from its window.
import { OURS } from './looks-css.js';
import { esc, ownWindow } from './kit.js';
import { span, status, inFilter, order } from './hub.js';
import { sceneUrl } from './hub-scenes.js';
import { PAGE, SKIN, SKY } from './hub-ro.js';
import { hubSkia } from './hub-skia.js';
import { directions, tip } from './hub-words.js';

const I = { way: 'M14.2 1.8 1.6 7.2l5 1.9 1.9 5Z', gate: 'M2.4 14V7.4a5.6 5.6 0 0 1 11.2 0V14h-3.2V7.6a2.4 2.4 0 0 0-4.8 0V14ZM7.2 9.4h1.6V14H7.2Z', scroll: 'M4 1.8h6.6L13 4.2v10H4Zm1.6 4v1.2h5.8V5.8Zm0 2.6v1.2h5.8V8.4Zm0 2.6v1.2h3.8V11Z', find: 'M7 1.8a5.2 5.2 0 1 0 3.2 9.3l3 3 1-1-3-3A5.2 5.2 0 0 0 7 1.8Zm0 1.5a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4Z' };
const svg = k => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const CSS = `
.w { --ink: #1f2f57; --soft: #56658b; --line: #dfe5f2; --blue: #3f6fc6; --deep: #315da9; --tint: #e6eefc; --gold: #f2c25a; --amber: #8a5200;
    background: #f5f7fc !important; border: 0 !important; border-radius: 18px !important; box-shadow: 0 0 0 1px rgba(31,47,87,.12), 0 24px 60px rgba(20,30,62,.34) !important; color: var(--ink); font: 600 14px/1.35 NunitoV, Nunito, "Segoe UI", system-ui, sans-serif; }
.sky { position: absolute; inset: 0 0 auto; height: 230px; background-size: cover; background-position: center 20%; opacity: .5; -webkit-mask: linear-gradient(#000, transparent); mask: linear-gradient(#000, transparent); }
button, input { font: inherit; color: inherit; } button { border: 0; background: none; cursor: pointer; } button:disabled { cursor: default; } svg { width: 16px; height: 16px; fill: currentColor; display: block; flex: none; }
button:focus-visible, article:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; }
header, .top { position: relative; z-index: 2; } header { height: 68px; padding: 0 20px 0 24px; gap: 14px; border: 0; } h2 { margin: 0; font-size: 25px; font-weight: 850; letter-spacing: -.3px; } header .fw-g { flex: 1; }
.reset { color: var(--soft); white-space: nowrap; } .reset b { color: var(--ink); font-weight: 800; font-variant-numeric: tabular-nums; }
.find { display: flex; align-items: center; gap: 8px; width: 210px; height: 38px; padding: 0 14px; border-radius: 19px; background: #fff; box-shadow: inset 0 0 0 1px var(--line); color: var(--soft); } .find:focus-within { box-shadow: inset 0 0 0 2px var(--blue); } .find input { flex: 1; min-width: 0; border: 0; background: none; outline: 0; color: var(--ink); } .find input::placeholder { color: #6a7899; }
header .x { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: #fff; box-shadow: inset 0 0 0 1px var(--line); color: var(--soft); font: 400 21px/1 "Segoe UI", sans-serif; } header .x:hover { color: var(--ink); background: var(--tint); }
.main { position: relative; flex: 1; min-height: 0; display: flex; }
.seg { display: flex; padding: 3px; border-radius: 19px; background: #e8edf7; } .seg button { height: 32px; padding: 0 14px; border-radius: 16px; color: var(--soft); font-weight: 700; white-space: nowrap; } .seg button:hover { color: var(--ink); } .seg button.on { background: #fff; color: var(--ink); box-shadow: 0 1px 3px rgba(31,47,87,.18); } .seg i { font-style: normal; font-weight: 600; margin-left: 5px; color: var(--soft); font-variant-numeric: tabular-nums; }
.scroll { overflow: auto; scrollbar-width: thin; scrollbar-color: #b4c2df transparent; min-height: 0; }
.chip { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 10px; border-radius: 12px; background: #fff; color: var(--soft); font-size: 12.5px; font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; } .chip.ready { background: #ffe9b8; color: #6b4000; } .chip.wait { background: var(--tint); color: #2b559f; } .chip.lock { background: #e9ecf3; color: #535f7c; }
.go { height: 36px; padding: 0 16px; border-radius: 18px; background: var(--blue); color: #fff; font-weight: 800; white-space: nowrap; } .go:hover:not(:disabled) { background: var(--deep); } .go.rest { background: var(--tint); color: #2b559f; } .go.rest:hover { background: #d5e2fa; } .go:disabled { background: #e9ecf3; color: #535f7c; }
.way { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; color: var(--blue); box-shadow: inset 0 0 0 1px var(--line); } .way:hover { background: var(--tint); }
.pic { position: relative; overflow: hidden; background: #dfe8f8; } .scene { position: absolute; inset: 0; background-size: cover; background-position: center 35%; } .pic canvas { position: absolute; left: 0; bottom: 0; width: 100%; height: 90%; image-rendering: pixelated; }
.lock .scene { filter: grayscale(.85) brightness(1.12); opacity: .6; } .lock canvas { opacity: .6; }
.face { width: 48px; height: 48px; flex: none; border-radius: 50%; background: #dfe8f8; }
.none { display: grid; justify-items: center; gap: 14px; padding: 90px 20px; color: var(--soft); font-size: 16px; text-align: center; }
.say { position: absolute; left: 50%; bottom: 20px; translate: -50% 0; padding: 11px 20px; border-radius: 22px; background: var(--ink); color: #fff; font-weight: 700; box-shadow: 0 8px 24px rgba(20,30,62,.35); }
small { display: block; color: var(--soft); font-size: 12.5px; font-weight: 600; } b { font-weight: 800; } .cut { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* Gallery */
.rail { width: 224px; flex: none; display: flex; flex-direction: column; gap: 14px; padding: 6px 4px 20px 20px; min-height: 0; } .rail > * { flex: none; }
.kinds { display: flex; flex-direction: column; gap: 6px; } .kinds button { display: flex; align-items: center; gap: 11px; height: 46px; padding: 0 14px; border-radius: 14px; font-size: 16px; font-weight: 800; text-align: left; } .kinds svg { width: 18px; height: 18px; color: var(--blue); } .kinds span:not(.dia) { flex: 1; } .kinds i { font-style: normal; font-size: 13px; color: var(--soft); font-variant-numeric: tabular-nums; } .kinds button:hover { background: rgba(255,255,255,.8); } .kinds .on { background: var(--blue) !important; color: #fff; box-shadow: 0 4px 12px rgba(63,111,198,.35); } .kinds .on :is(svg, i) { color: #fff; }
.box { padding: 13px 14px; border-radius: 14px; background: #fff; box-shadow: inset 0 0 0 1px var(--line); } .box h3 { margin: 0 0 6px; font-size: 14px; font-weight: 800; } .box div { display: flex; gap: 8px; padding: 3px 0; color: var(--soft); font-size: 13px; } .box span { flex: 1; min-width: 0; } .box b { color: var(--ink); font-variant-numeric: tabular-nums; } .box p { margin: 0; color: var(--soft); font-size: 13px; }
.rail .areas { flex: 1; margin-right: -2px; border-top: 1px solid var(--line); padding-top: 8px; } .areas button { display: flex; align-items: center; width: 100%; min-height: 34px; padding: 3px 12px 3px 14px; border-radius: 11px; text-align: left; color: var(--soft); font-weight: 700; } .areas span { flex: 1; } .areas i { font-style: normal; font-size: 13px; font-variant-numeric: tabular-nums; } .areas i.some { color: var(--amber); font-weight: 800; } .areas button:hover { background: #eaf0fa; color: var(--ink); } .areas .on { background: var(--tint); color: var(--ink); }
.right { flex: 1; min-width: 0; display: flex; flex-direction: column; } .top { display: flex; align-items: center; gap: 12px; flex: none; padding: 6px 24px 14px 20px; } .top div:first-child { flex: 1; min-width: 0; } .top b { font-size: 18px; }
.right .scroll { flex: 1; padding: 3px 18px 24px 20px; } .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(196px, 1fr)); gap: 16px; }
.tile { display: flex; flex-direction: column; border-radius: 16px; background: #fff; box-shadow: 0 0 0 1px var(--line), 0 6px 16px rgba(31,47,87,.07); transition: box-shadow .18s, translate .18s; } .tile.ready { box-shadow: 0 0 0 2px var(--gold), 0 6px 16px rgba(31,47,87,.09); } .tile:hover { translate: 0 -3px; box-shadow: 0 0 0 2px var(--blue), 0 14px 28px rgba(31,47,87,.16); }
.tile .pic { height: 196px; border-radius: 14px 14px 0 0; } .tile .scene { transition: scale .35s cubic-bezier(.2,.7,.3,1); } .tile:hover .scene { scale: 1.05; } .pic .chip { position: absolute; left: 10px; top: 10px; } .pic .chip.lv { left: auto; right: 10px; background: rgba(255,255,255,.92); color: var(--ink); }
.txt { flex: 1; padding: 11px 13px 0; } .txt b { display: block; font-size: 15.5px; line-height: 1.2; } .txt small { margin-top: 3px; } .do { display: flex; gap: 8px; padding: 11px 13px 13px; } .do .go { flex: 1; padding: 0 6px; }
.pair { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 10px; } .right h4 { margin: 18px 0 9px; font-size: 15px; font-weight: 800; } .right h4:first-child { margin-top: 0; }
.line { display: flex; align-items: center; gap: 11px; min-height: 68px; padding: 9px 10px; border-radius: 14px; background: #fff; box-shadow: inset 0 0 0 1px var(--line); } .line:hover { box-shadow: inset 0 0 0 1px #a9c0ea; } .line .n { flex: 1; min-width: 0; } .line b { display: block; line-height: 1.22; } .line .go { height: 32px; padding: 0 13px; font-size: 13px; } .line .way { width: 32px; height: 32px; }
/* a small screen */
.rail:empty { display: none; } h2 { white-space: nowrap; } .txt b, .txt small:not(.cut) { text-wrap: balance; }
.slim header { gap: 10px; } .slim .reset { display: none; } .slim .find { width: 170px; } .slim .top { flex-wrap: wrap; } .slim .top div:first-child { flex: 1 0 120px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } .tile:hover { translate: none; } .tile:hover .scene { scale: none; } }`;
const FILTERS = [['all', 'All'], ['ready', 'Ready'], ['wait', 'Waiting'], ['lock', 'Locked']], KIND = { i: 'Instances', d: 'Dailies' };

export function hubWindow(api, hub) {
    const lady = hubSkia();
    const mons = [[1113, -108], [1002, -62], [1031, -10], [1063, 44]];   // Drops, Poring, Poporing, Lunatic
    const html = `<div class="sky"></div><header><div class="mons" aria-hidden="true">${mons.map(([c, x], i) => `<canvas data-mon="${c}" style="left: ${x}px; animation-delay: ${-i * 0.37}s"></canvas>`).join('')}</div><h2>Adventure Hub</h2><span class="fw-g"></span><span class="reset" title="Most dailies and instances start over at 04:00, server time"></span><label class="find">${svg('find')}<input placeholder="Search" aria-label="Search the hub"></label><button class="x" aria-label="Close" title="Close (Esc)">×</button></header>
        <div class="main"><aside class="rail"></aside><div class="right"><div class="top"></div><div class="scroll"></div></div></div><div class="say" role="status" hidden></div>`;
    const win = ownWindow(api, { pref: 'hub-at', css: CSS + SKIN, html, onOpen: () => { fit(); said = null; render(true); hub.load(); monsters(); lady.load(scale()); lady.greet(); talk(); }, onClose: () => clearInterval(talking) }), { $, root } = win, w = $('.w'), body = $('.right .scroll');
    const sheet = root.querySelector('style'); sheet.textContent = sheet.textContent.replace(OURS, '');
    w.classList.add('hubw'); w.setAttribute('aria-label', 'Adventure Hub'); $('.sky').style.backgroundImage = $('header').style.backgroundImage = SKY; w.style.setProperty('--page', PAGE); hub.watch(win.isOpen);
    let kind = 'i', filter = 'all', area = null, query = '', eye = null, sayTimer = 0, talking = 0, last = [];
    let said = null;   // what Skia says: { key, html } or, about one locked place, { i, html, route, quest }
    const say = m => { $('.say').textContent = m; $('.say').hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').hidden = true; }, 6000); };

    // the same size on every screen up to a point, larger on big ones; never off the screen
    const scale = () => Math.max(1, Math.min(1.8, innerWidth / 1500, innerHeight / 860));
    function fit() {
        const z = scale(), W = Math.min(1160, innerWidth * 0.96 / z), H = Math.min(730, innerHeight * 0.94 / z), at = api.preferences.get('hub-at', null) || [(innerWidth - W * z) / 2, (innerHeight - H * z) / 2];
        w.classList.toggle('slim', W < 900); w.classList.toggle('tiny', W < 680); w.classList.toggle('short', H < 620);
        Object.assign(w.style, { zoom: z, width: `${W}px`, height: `${H}px` });
        win.host.style.left = `${Math.round(Math.max(0, Math.min(innerWidth - W * z, at[0])))}px`; win.host.style.top = `${Math.round(Math.max(0, Math.min(innerHeight - H * z, at[1])))}px`;
    }
    const onSize = () => { if (win.isOpen()) { fit(); pictures(); } };
    addEventListener('resize', onSize);

    const look = e => status(e.row, e.s, e.left)[1], chip = e => { const [t, k] = status(e.row, e.s, e.left); return `<span class="chip ${k}">${t}</span>`; };
    const hit = e => !query || `${e.row.name} ${e.row.npc} ${e.row.area || ''} ${hub.place(e.row.map)}`.toLowerCase().includes(query);
    const goBtn = e => (look(e) === 'lock' || e.s === 'D' ? `<button class="go ask" data-ask="${e.i}">${e.s === 'S' || e.s === 'L' ? 'How to unlock' : 'Why it’s closed'}</button>` : `<button class="go${e.s === 'R' ? '' : ' rest'}" data-go="${e.i}">Go there</button>`);
    const wayBtn = e => `<button class="way" data-way="${e.i}" title="Show the way to ${esc(e.row.npc)}" aria-label="Show the way to ${esc(e.row.npc)}">${svg('way')}</button>`;
    const why = e => (e.s === 'S' ? e.row.why : e.s === 'D' ? e.row.open : e.s === 'R' && e.row.tip || e.row.again || '');
    const pic = (e, tag = true) => `<div class="pic"><div class="scene" data-scene="${e.row.scene || 'village'}"></div><canvas data-art="${(e.row.kind === 'i' ? e.row.boss : e.row.face) || 0}"></canvas>${tag ? chip(e) : ''}</div>`;
    const face = e => `<canvas class="face" data-art="${e.row.face || 0}" data-face="1"></canvas>`;
    const tile = e => `<article class="tile ${look(e)}${asks(e) ? ' asks' : ''}${said?.i === e.i ? ' asked' : ''}" data-i="${e.i}">${pic(e).replace(/<\/div>$/, `${e.row.lv > 1 && look(e) !== 'lock' ? `<span class="chip lv">Lv ${e.row.lv}</span>` : ''}</div>`)}<div class="txt"><b>${esc(e.row.name)}</b><small class="cut" title="${esc(e.row.npc)}, ${esc(hub.place(e.row.map))}">${esc(hub.place(e.row.map))}</small><small>${esc(why(e))}</small></div><div class="do">${goBtn(e)}${asks(e) ? '' : wayBtn(e)}</div></article>`;
    const asks = e => look(e) === 'lock' || e.s === 'D';
    const line = e => `<article class="line ${look(e)}">${face(e)}<div class="n"><b>${esc(e.row.name)}</b><small>${esc(e.row.npc)}, ${esc(hub.place(e.row.map))}</small>${e.s === 'S' ? `<small>${esc(e.row.why)}</small>` : ''}</div>${e.s === 'R' ? '' : chip(e)}${look(e) === 'lock' ? '' : e.s === 'R' ? goBtn(e) : ''}${wayBtn(e)}</article>`;
    const grouped = (l, make, cls) => [...new Set(l.map(e => e.row.area))].map(a => `<h4>${esc(a)}</h4><div class="${cls}">${l.filter(e => e.row.area === a).map(make).join('')}</div>`).join('');

    // small monsters on the title bar, at their own size
    async function monsters() {
        for (const c of root.querySelectorAll('canvas[data-mon]:not([data-done])')) { c.dataset.done = 1; const a = await hub.picture(Number(c.dataset.mon)).catch(() => null); if (!a) { c.remove(); continue; } c.width = a.w; c.height = a.h; c.getContext('2d').putImageData(new ImageData(a.px, a.w, a.h), 0, 0); }
    }
    function pictures() {
        eye?.disconnect(); eye = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) { eye.unobserve(x.target); hub.paint(x.target, Number(x.target.dataset.art), !!x.target.dataset.face); } });
        for (const c of root.querySelectorAll('canvas[data-art]')) eye.observe(c);
        for (const s of root.querySelectorAll('[data-scene]')) s.style.backgroundImage = sceneUrl(s.dataset.scene);
    }
    // everything the server's answer can change on the screen: the same again needs no new drawing
    let drawn = ''; const state = () => { const s = hub.summary(); return hub.problem() + (s ? span(s.reset) + [...hub.list('i'), ...hub.list('d')].map(e => e.i + e.s + status(e.row, e.s, e.left)[0]).join() : ''); };
    function render(top) {
        drawn = state();
        const s = hub.summary(), keep = top ? 0 : body.scrollTop, side = $('.rail .areas')?.scrollTop || 0;
        $('.reset').innerHTML = s ? `Resets in <b>${span(s.reset)}</b>` : '';
        const n = (l, f) => l.filter(e => inFilter(f, e.s)).length, lists = { i: hub.list('i'), d: hub.list('d') }, all = lists[kind];
        if (!s) { $('.rail').innerHTML = $('.top').innerHTML = ''; body.innerHTML = `<div class="none"><span>${esc(hub.problem() || 'Asking the server…')}</span>${hub.problem() ? '<button class="go" data-again>Try again</button>' : ''}</div>`; return; }
        const here = all.filter(e => !area || e.row.area === area), some = here.filter(e => inFilter(filter, e.s) && hit(e)).sort(order), areas = [...new Set(lists.d.map(e => e.row.area))];
        $('.top').innerHTML = `<div><b>${esc(area || KIND[kind])}</b><small>${n(here, 'ready')} of ${here.length} ready</small></div><div class="seg" role="group" aria-label="Filter">${FILTERS.map(([f, t]) => `<button data-f="${f}" class="${f === filter ? 'on' : ''}" aria-pressed="${f === filter}">${t}${f === 'all' ? '' : `<i>${n(here, f)}</i>`}</button>`).join('')}</div>`;
        const soon = lists.i.filter(e => e.s === 'W' && e.left > 0).sort((a, b) => a.left - b.left).slice(0, 4);
        $('.rail').innerHTML = `<nav class="kinds" aria-label="What to show">${['i', 'd'].map(k => `<button data-kind="${k}" class="${k === kind ? 'on' : ''}" aria-pressed="${k === kind}"><span class="dia" style="--d: ${k === 'i' ? '#4b78e0' : '#e0793a'}">${svg(k === 'i' ? 'gate' : 'scroll')}</span><span>${KIND[k]}</span><i>${n(lists[k], 'ready')} ready</i></button>`).join('')}</nav>`
            + (kind === 'd' ? `<div class="areas scroll">${[null, ...areas].map(a => { const k = n(lists.d.filter(e => !a || e.row.area === a), 'ready'); return `<button data-area="${esc(a || '')}" class="${a === area ? 'on' : ''}" aria-pressed="${a === area}"><span>${esc(a || 'All areas')}</span><i class="${k ? 'some' : ''}">${k}</i></button>`; }).join('')}</div>`
                : `${soon.length && said?.i === undefined ? `<section class="box"><h3>Back soon</h3>${soon.map(e => `<div><span class="cut" title="${esc(e.row.name)}">${esc(e.row.name)}</span><b>${span(e.left)}</b></div>`).join('')}</section>` : ''}<div class="skia"><div class="bubble" tabindex="-1"></div></div>`);
        if ($('.rail .areas')) $('.rail .areas').scrollTop = side;
        body.innerHTML = !some.length ? none() : kind === 'i' ? `<div class="grid">${some.map(tile).join('')}</div>` : area ? `<div class="pair">${some.map(line).join('')}</div>` : grouped(some, line, 'pair');
        if ($('.skia')) { $('.skia').append(lady.canvas); lady.start(); bubble(); }
        body.scrollTop = keep; pictures();
    }
    // ---- Skia's words ----
    function bubble(fresh) {
        const b = $('.bubble'); if (!b) return;
        if (!said) { const [key, text] = tip(hub.list('i'), hub.summary(), hub.level(), last); last = [key, ...last].slice(0, 6); said = { key, html: esc(text) }; fresh = true; }
        const about = said.i !== undefined; b.classList.toggle('about', about); b.classList.toggle('new', !!fresh); b.setAttribute('role', about ? 'status' : 'note');
        b.innerHTML = `<div class="words">${said.html}</div>${about ? `<div class="acts">${said.quest ? '<button class="go" data-follow>Show in tracker</button>' : said.route ? '<button class="go" data-lead>Show the way</button>' : ''}<button class="go rest" data-ok>Got it</button></div>` : ''}`;
    }
    // now and then something new, but never while she explains a place or you are reading
    function talk() { clearInterval(talking); talking = setInterval(() => { if (kind === 'i' && said?.i === undefined && !document.hidden && !$('.bubble')?.matches(':hover')) { said = null; bubble(true); } }, 22000); }
    async function ask(i) {
        const e = hub.list('i').find(x => x.i === i); if (!e) return;
        const how = e.row.steps ? await hub.how(i) : null; if (!win.isOpen() || kind !== 'i') return;
        said = { i, ...directions(e, { how, step: hub.step, tracked: hub.tracked, place: hub.place, level: hub.level() }) };
        render(); bubble(true); lady.greet();
        $('.bubble').focus({ preventScroll: true });
    }
    function hush() { const i = said?.i; said = null; render(); root.querySelector(`[data-ask="${i}"]`)?.focus({ preventScroll: true }); }
    const none = () => `<div class="none"><span>${query ? 'Nothing matches your search here.' : { ready: 'Nothing is ready right now.', wait: 'Nothing is resting right now.', lock: 'Nothing here is locked for you.', all: 'Nothing here.' }[filter]}</span></div>`;
    root.addEventListener('click', async e => {
        const b = e.target.closest('button'), d = b?.dataset, t = e.target.closest('.asks'); if (!b) { if (t) ask(Number(t.dataset.i)); return; }
        if (d.ask) return void ask(Number(d.ask));
        if ('ok' in d) return hush();
        if ('lead' in d) { win.close(); return hub.route(said.route); }
        if ('follow' in d) { const q = said.quest; win.close(); return void hub.tracked([q], q); }
        if ('again' in d) return void hub.load(true);
        if (d.way) { win.close(); return hub.way(Number(d.way)); }
        if (d.go) { b.disabled = true; const bad = await hub.warp(Number(d.go)); if (!bad) return win.close(); if (b.isConnected) b.disabled = false; return say(bad); }
        const back = d.kind ? `[data-kind="${d.kind}"]` : d.f ? `[data-f="${d.f}"]` : 'area' in d ? `[data-area="${d.area}"]` : null; if (!back) return;
        if (d.kind) { kind = d.kind; area = null; filter = 'all'; said = null; } else if (d.f) filter = d.f; else area = d.area || null;
        render(true); root.querySelector(back)?.focus({ preventScroll: true });
    });
    const input = $('.find input'); input.addEventListener('input', () => { query = input.value.trim().toLowerCase(); render(true); });
    // Enter and Space on a button of ours press it; the game's chat box would take them
    win.host.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.composedPath()[0].matches?.('button')) e.stopPropagation(); });
    for (const ev of ['keydown', 'keyup', 'keypress']) input.addEventListener(ev, e => { if (e.key !== 'Escape') e.stopPropagation(); });
    // new numbers: drawn anew, with the keyboard still on the same button
    const off = hub.onChange(() => {
        if (!win.isOpen() || drawn === state()) return;
        const on = Object.entries(root.activeElement?.dataset || {})[0];
        render(); if (on) root.querySelector(`button[data-${on[0]}="${window.CSS.escape(on[1])}"]`)?.focus({ preventScroll: true });
    }), offExit = api.on('exit', win.close);
    // the first opening is the slow one (Skia's 3D canvas, 43 cards): once the server answered, do it ahead in moments when nothing else happens
    let ahead = [() => lady.load(scale()), monsters, () => { if (!win.isOpen()) { render(true); body.innerHTML = ''; } }];
    const idle = f => (window.requestIdleCallback || setTimeout)(f, { timeout: 5000 }), next = () => { ahead.shift()?.(); if (ahead.length) idle(next); };
    const offAhead = hub.onChange(s => { if (s && ahead.length === 3) idle(next); });
    return { ...win, dispose() { ahead = []; offAhead(); off(); offExit(); lady.dispose(); eye?.disconnect(); clearTimeout(sayTimer); clearInterval(talking); removeEventListener('resize', onSize); win.dispose(); } };
}
