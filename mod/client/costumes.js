// Falseworld v0.14.0: the Costumes window as in the approved drafts 7 and 13C: what you wear, the costumes this
// character carries by slot (worn and taken off through the game's own windows), and the Effects tab's auras, which
// belong to the account and are worn and unlocked on the server (npc/falseworld.txt).

import { esc, ownInput, ownWindow } from './kit.js';
import { AURAS, parseState } from './auras.js';
import { drawEffect, loadEffect } from './effects.js';
import { carried, equipment, inventory, putOn, takeOff, wornIn } from './gear.js';

export const KINDS = [['costume_head_top', 'Upper', 1024, 'Hats & crowns', 'y'], ['costume_head_mid', 'Middle', 2048, 'Masks & eyewear', 'b'],
    ['costume_head_bottom', 'Lower', 4096, 'Mouth & collars', 'gn'], ['shadow_garment', 'Garment', 8192, 'Back items', 'p']];
const ANY = 1024 | 2048 | 4096 | 8192, AURA = 4;
const SWITCH = '<button class="fw-sw" role="switch" aria-label="Other players’ auras"></button>';
const LOCK = '<svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M2.5 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="#6d727c" stroke-width="1.6"/><rect x="1" y="5.5" width="9" height="7" rx="1.4" fill="#6d727c"/></svg>';

const CSS = `
.w { width: 858px; height: 640px; } header { height: 52px; }
.ci { width: 30px; height: 30px; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 50%; text-align: center; line-height: 28px; font-style: normal; font-weight: 700; }
.c4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 11px 14px; flex: none; }
.c4 > div { height: 58px; display: flex; gap: 9px; align-items: center; padding: 0 8px; color: var(--fw-wt-b6bac2, #b6bac2); min-width: 0; } .c4 span { min-width: 0; } .c4 b { display: block; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.c4 s { flex: none; width: 36px; height: 36px; border: 1px dashed var(--fw-wl-434852, #434852); border-radius: 3px; background: var(--fw-wb-1b2025, #1b2025); } img { image-rendering: pixelated; } .c4 img { flex: none; width: 36px; height: 36px; padding: 3px; }
em { display: table; font-style: normal; font-weight: 600; border-radius: 3px; padding: 0 6px; margin-bottom: 5px; }
.y { background: var(--fw-wb-4a3c1c, #4a3c1c); color: var(--fw-wt-f0c85e, #f0c85e); } .b { background: var(--fw-wb-1c3854, #1c3854); color: var(--fw-wt-7fb8f0, #7fb8f0); } .gn { background: var(--fw-wb-1c4028, #1c4028); color: var(--fw-wt-74d08f, #74d08f); } .p { background: var(--fw-wb-3d2459, #3d2459); color: var(--fw-wt-bd8cf0, #bd8cf0); } .no { background: var(--fw-wb-32373f, #32373f); color: var(--fw-wt-b6bac2, #b6bac2); }
.tabs { border-top: 1px solid var(--fw-wl-32373f, #32373f); padding: 0 14px; } .tabs button { width: 163px; font-size: 13px; } .tabs small { display: block; font-weight: 400; font-size: 12px; }
.cb { display: flex; flex: 1; min-height: 0; } .cl { width: 370px; flex: none; display: flex; flex-direction: column; background: var(--fw-wb-161b1f, #161b1f); border-right: 1px solid var(--fw-wl-32373f, #32373f); }
.ct { display: flex; justify-content: space-between; padding: 13px 15px; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); } .cl .fw-sr { width: auto; height: 32px; margin: 9px 8px; flex: none; }
.al { flex: 1; min-height: 0; overflow: auto; scrollbar-width: thin; scrollbar-color: var(--fw-wa-6b5622, #6b5622) transparent; } .al h4 { margin: 10px 16px 4px; font-size: 12px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 600; } .al p { margin: 0; text-align: center; color: var(--fw-wt-8b909a, #8b909a); padding: 20px; }
.ce { display: flex; gap: 12px; align-items: center; width: calc(100% - 16px); height: 58px; margin: 4px 8px; padding: 0 12px; border: 1px solid transparent; border-radius: 4px; background: none; color: var(--fw-wt-f2f3f5, #f2f3f5); font: inherit; text-align: left; cursor: pointer; }
.ce:hover { border-color: var(--fw-wl-32373f, #32373f); background: var(--fw-wb-1d2327, #1d2327); } .ce.on { border-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-2a2518, #2a2518); } .ce span { flex: 1; min-width: 0; } .ce small { display: block; } .ce img { width: 30px; height: 30px; margin: 0 3px; } .ce s { width: 36px; height: 36px; }
.ce canvas { width: 40px; height: 40px; border-radius: 50%; background: var(--fw-wb-14161a, #14161a); } .lk canvas { opacity: .45; filter: saturate(.5); } .lk b { color: var(--fw-wt-9aa0aa, #9aa0aa); }
.op { display: flex; justify-content: space-between; align-items: center; height: 39px; padding: 0 15px; background: var(--fw-wb-22272d, #22272d); border-top: 1px solid var(--fw-wl-32373f, #32373f); flex: none; }
.cp { flex: 1; min-width: 0; display: flex; gap: 16px; padding: 14px 18px; } .stage { position: relative; flex: none; width: 200px; overflow: hidden; border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; background: linear-gradient(var(--fw-wb-2a2e36, #2a2e36), var(--fw-wb-2a2e36, #2a2e36) 22%, var(--fw-wb-111419, #111419)); }
.stage canvas { position: absolute; left: 50%; top: 50%; width: 198px; height: 340px; transform: translate(-50%, -50%); image-rendering: pixelated; } .stage div { position: absolute; z-index: 1; left: 0; right: 0; bottom: 8px; display: flex; justify-content: center; gap: 8px; } .stage .fw-b { width: 32px; padding: 0; font-size: 16px; }
.cd { flex: 1; min-width: 0; display: flex; flex-direction: column; } .cd h3 { font-size: 17px; } .cd em { margin: 8px 0 0; width: max-content; } hr { width: 100%; border: 0; border-top: 1px solid var(--fw-wl-32373f, #32373f); margin: 8px 0; }
.ds { flex: 1; min-height: 0; overflow: auto; scrollbar-width: thin; scrollbar-color: var(--fw-wa-6b5622, #6b5622) transparent; white-space: pre-line; } .ds p { margin: 0 0 14px; color: var(--fw-wt-b6bac2, #b6bac2); line-height: 1.45; } .ds progress { display: block; width: 100%; height: 6px; margin: 4px 0 14px; accent-color: var(--fw-wa-dfbb50, #dfbb50); } .ds .bad { color: var(--fw-wt-e89a8a, #e89a8a); }
.act { height: 40px !important; flex: none; margin-top: 8px; } .cf { border-top: 1px solid var(--fw-wl-32373f, #32373f); padding: 9px 18px; color: var(--fw-wt-8b909a, #8b909a); flex: none; }`;
const HTML = `<header><i class="ci">C</i><h3>Costumes<small></small></h3><span class="fw-g"></span><button class="x" aria-label="Close">×</button></header>
<div class="c4">${KINDS.map(([, n, , , c]) => `<div class="well"><s></s><span><em class="${c}">${n}</em><b>Nothing</b></span></div>`).join('')}</div>
<div class="tabs">${[...KINDS.map(k => [k[1], k[3]]), ['Effects', 'Auras']].map(([a, b], i) => `<button data-tab="${i}">${a}<small>${b}</small></button>`).join('')}</div>
<div class="cb"><div class="cl"><div class="ct"><b></b><span class="fw-dim"></span></div><label class="fw-sr">⌕ <input placeholder="Search this tab" aria-label="Search this tab"></label><div class="al"></div><div class="op"><b>Other players’ auras</b>${SWITCH}</div></div>
<div class="cp"><div class="stage"><canvas width="396" height="680"></canvas><div><button class="fw-b" data-turn="1" aria-label="Turn left">‹</button><button class="fw-b" data-turn="7" aria-label="Turn right">›</button></div></div><div class="cd"><h3></h3><em></em><hr><div class="ds"></div><button class="fw-b lg act"></button></div></div></div><div class="cf"></div>`;

export function createCostumes(api, comp, others) {
    let tab = 0, sel = null, query = '', list = [], worn = {}, dir = 0, aura = null, trouble = '', busy = false, frame = 0, look = null, timer = 0;
    const icons = new Map();
    const picture = async (box, id) => { if (!icons.has(id)) icons.set(id, Promise.resolve(api.items.icon(id)).catch(() => null)); const u = await icons.get(id); if (u && box.isConnected) { const i = new Image(); i.src = u; i.alt = ''; box.querySelector('s')?.replaceWith(i); } };
    const ask = async text => String(await api.server.request('falseworldaura', text, { timeout: 5000 }) ?? '');
    const win = ownWindow(api, { pref: 'costumes-at', css: CSS, html: HTML, onOpen() { trouble = ''; read(); draw(); server(); timer = setInterval(() => { if (!busy && on(wornIn(comp, SLOTS)) !== on(worn)) again(); }, 700); play(); }, onClose() { clearInterval(timer); cancelAnimationFrame(frame); person?.dispose(); person = null; } });
    const $ = win.$;
    ownInput($('.fw-sr input'));

    // ---- What the character carries and wears ----
    const SLOTS = KINDS.map(([k, n, bit]) => [k, n, bit]);
    function read() {
        worn = equipment(comp) ? wornIn(comp, SLOTS) : {};
        const on = [...new Map(Object.values(worn).map(w => [w.index, w])).values()].map(w => ({ ...w, fits: w.at, worn: true }));
        const bag = inventory(comp) ? carried(comp).filter(x => x.fits & ANY) : [];
        for (const x of bag) names.set(`${x.id}/${x.refine}`, x.name);
        list = [...on, ...bag].sort((a, b) => a.name.localeCompare(b.name));
        for (const x of list) x.name = names.get(`${x.id}/${x.refine}`) || x.name || `Item ${x.id}`;
    }
    const names = new Map();
    const on = w => Object.values(w).map(x => x.index).join();
    const again = () => { const was = key(); read(); if (key() !== was) { draw(); seeLook(); } };   // what you wear changed, or you came back to this window
    const key = () => list.map(x => x.index + (x.worn ? 'w' : '')).join();
    async function server() {
        try {
            const r = await ask('list');
            aura = parseState(r);
            trouble = aura ? '' : r.replace(/^err\|/, '');
        } catch { trouble = 'The server did not answer. Auras need the mod applied on the server (Apply & restart).'; }
        if (win.isOpen()) draw();
        seeLook();
    }
    async function seeLook() {
        try {
            const r = (await ask('look')).split('|');
            if (r[0] !== 'ok') return;
            const n = r.slice(1).map(Number);
            look = { job: n[0], sex: n[1], head: n[2], headpalette: n[3], bodypalette: n[4], accessory: n[5], accessory2: n[6], accessory3: n[7], robe: n[8] };
            if (person) person.look = null;
        } catch {}
    }

    // ---- Drawing ----
    const ofTab = () => list.filter(x => x.fits & KINDS[tab][2]);
    const state = a => (a.id === aura?.worn ? 'Worn' : a.goal && !aura?.open.has(a.id) ? 'Locked' : 'Unlocked');
    function draw() {
        const A = tab === AURA, q = query.toLowerCase();
        $('header small').textContent = A ? 'Auras are shared by every character on your account' : 'The costumes this character is carrying';
        KINDS.forEach(([k], i) => { const box = $('.c4').children[i], w = worn[k]; box.querySelector('b').textContent = w ? w.name : 'Nothing'; box.firstElementChild.replaceWith(document.createElement('s')); if (w) picture(box, w.id); });
        win.root.querySelectorAll('.tabs button').forEach((b, i) => b.classList.toggle('on', i === tab));
        $('.op').hidden = !A; $('.op .fw-sw').setAttribute('aria-checked', String(others.on()));
        $('.ct b').textContent = A ? 'Auras' : 'Your costumes';
        $('.cf').textContent = A ? 'Costumes this character is carrying show up in the other tabs by themselves.' : 'Costumes in your inventory show up here by themselves.';
        const all = A ? AURAS : ofTab(), id = x => (A ? x.id : x.index);
        $('.ct span').textContent = A ? `${AURAS.filter(a => state(a) !== 'Locked').length} of ${AURAS.length} unlocked` : `${all.length} owned`;
        if (!all.some(x => id(x) === sel)) sel = A ? aura?.worn || AURAS[0].id : all.length ? id(all.find(x => x.worn) || all[0]) : null;
        const box = $('.al'), top = box.scrollTop, seen = all.filter(x => x.name.toLowerCase().includes(q));
        let group = '';
        box.innerHTML = seen.map(x => {
            const s = A ? state(x) : x.worn ? 'Worn' : '', g = !A ? '' : x.goal ? 'Made for Falseworld' : 'From the game';
            const head = g !== group ? `<h4>${group = g}</h4>` : '';
            return `${head}<button class="ce${id(x) === sel ? ' on' : ''}${s === 'Locked' ? ' lk' : ''}" data-id="${id(x)}">${A ? '<canvas width="80" height="80"></canvas>' : '<s></s>'}<span><b>${esc(x.name)}</b><small>${s === 'Locked' ? `Unlock: ${x.goal[0]}` : A && s !== 'Worn' && !x.goal ? 'From the game' : s || 'Click to wear'}</small></span>${s === 'Locked' ? LOCK : ''}</button>`;
        }).join('') || `<p>${q ? 'Nothing here with that name.' : `No ${KINDS[tab]?.[1].toLowerCase()} costumes in your inventory.`}</p>`;
        box.scrollTop = top;
        box.querySelectorAll('.ce').forEach((b, i) => (A ? swatch(b.querySelector('canvas'), seen[i]) : picture(b, seen[i].id)));
        detail(all.find(x => id(x) === sel));
    }
    async function detail(x) {
        const A = tab === AURA, act = $('.act'), tag = $('.cd em'), d = $('.ds');
        $('.cd h3').textContent = x?.name || (A ? '' : 'No costume picked'); tag.hidden = act.hidden = !x;
        const bad = trouble ? `<p class="bad">${esc(trouble)}</p>` : '';
        if (!x) { d.innerHTML = `${bad}<p>Costumes change how you look, not your stats. Put one in your inventory and it shows up here.</p>`; return; }
        const s = A ? state(x) : x.worn ? 'Worn' : 'Not worn';
        tag.textContent = s; tag.className = s === 'Worn' || s === 'Locked' ? 'y' : A ? 'gn' : 'no';
        act.textContent = s === 'Locked' ? 'Locked' : s === 'Worn' ? 'Take off' : 'Equip';
        act.disabled = busy || s === 'Locked' || (A && !aura); act.classList.toggle('gold', s !== 'Locked');
        if (A) {
            const n = aura?.progress.get(x.id) || 0;
            d.innerHTML = `${bad}${x.goal ? `<p>${s === 'Locked' ? 'Unlock' : 'Unlocked by'}: ${esc(x.goal[0])}.</p>${s === 'Locked' && aura ? `<p>${n.toLocaleString('en-US')} of ${x.goal[1].toLocaleString('en-US')}</p><progress max="${x.goal[1]}" value="${n}"></progress>` : ''}` : ''}<p>An aura around you that ${x.goal ? 'everyone with Falseworld' : 'everyone on the server'} sees. Every character on your account can wear it, one aura at a time.</p><p>Other players’ auras can be hidden on your screen with the switch under the list.</p>`;
            return;
        }
        d.innerHTML = bad;
        const it = await Promise.resolve(api.items.get(x.id)).catch(() => null);
        if (x.index === sel && tab !== AURA) d.innerHTML = `${bad}<p>${esc(it?.description || 'This costume has no description.')}</p>`;
    }
    async function swatch(canvas, a) {
        const g = canvas.getContext('2d');
        for (const [, file, high, back, wide] of a.parts.slice(0, 1)) try { drawEffect(g, await loadEffect(file), 2, 40, back ? 40 : 88, back ? .95 : .8, high, wide); } catch {}
    }
    // ---- The character on the stage, with the aura of the Effects tab around it ----
    let person = null;
    function play() {
        const canvas = $('.stage canvas'), g = canvas.getContext('2d'), Z = 4, X = canvas.width / 2, Y = 560;   // v0.15.0: feet lower, so the figure (not its feet) is centred
        const own = document.createElement('canvas'); own.width = canvas.width; own.height = canvas.height; own.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;width:198px;height:340px';
        $('.stage').append(own);
        let stage = null; try { stage = api.screens.stage(own, { scale: Z }); } catch {}
        person = { look: null, dispose() { stage?.dispose(); own.remove(); } };
        const fx = new Map(), here = person;
        let actor = null;
        const t0 = performance.now();
        const parts = (front, t) => {
            const a = tab === AURA ? AURAS.find(x => x.id === sel) : AURAS.find(x => x.id === aura?.worn);
            for (const [, file, high, back, wide] of a?.parts || []) {
                if (back === front) continue;
                if (!fx.has(file)) { fx.set(file, null); loadEffect(file).then(f => fx.set(file, f)).catch(() => {}); }
                if (fx.get(file)) drawEffect(g, fx.get(file), t, X, Y, Z, high, wide);
            }
        };
        (function next() {
            if (here !== person || !win.isOpen()) return;
            frame = requestAnimationFrame(next);
            if (stage && look && person.look !== look) { person.look = look; stage.clear(); actor = stage.add(look, { x: .5, y: Y / canvas.height, direction: dir }); }
            actor?.place({ direction: dir });
            const t = (performance.now() - t0) / 1000;
            g.clearRect(0, 0, canvas.width, canvas.height);
            g.imageSmoothingEnabled = false;
            parts(false, t); g.drawImage(own, 0, 0); parts(true, t);
        })();
    }

    // ---- Using it ----
    async function use() {
        if (busy) return;
        busy = true;
        try {
            if (tab === AURA) {
                const a = AURAS.find(x => x.id === sel), r = await ask(a.id === aura?.worn ? 'off' : `wear ${a.id}`);
                const next = parseState(r);
                if (next) { aura = next; trouble = ''; } else trouble = r.replace(/^err\|/, '') || 'The server did not answer.';
            } else {
                const x = list.find(i => i.index === sel);
                if (!x || !equipment(comp) || !inventory(comp)) return;
                const was = key();
                if (x.worn) takeOff(comp, x.index); else putOn(comp, x, x.fits);
                for (let i = 0; i < 14 && key() === was; i++) { await new Promise(r => setTimeout(r, 100)); read(); }
                trouble = key() === was ? 'The game did not change this costume. Try again in a moment.' : '';
                seeLook();
            }
        } catch { trouble = 'The server did not answer.'; } finally { busy = false; if (win.isOpen()) draw(); }
    }
    $('.w').addEventListener('mouseenter', () => { if (!busy) again(); });
    win.root.addEventListener('click', e => {
        const t = e.target.closest('[data-tab]'), c = e.target.closest('.ce'), turn = e.target.closest('[data-turn]');
        if (t) { tab = Number(t.dataset.tab); sel = null; query = $('.fw-sr input').value = ''; trouble = ''; $('.al').scrollTop = 0; draw(); if (tab === AURA) server(); }
        else if (c) { sel = Number(c.dataset.id); draw(); if (tab !== AURA && !list.find(x => x.index === sel)?.worn) use(); }
        else if (turn) dir = (dir + Number(turn.dataset.turn)) % 8;
        else if (e.target.closest('.act')) use();
        else if (e.target.closest('.op .fw-sw')) { others.set(!others.on()); draw(); }
    });
    $('.fw-sr input').addEventListener('input', e => { query = e.target.value.trim(); draw(); });
    // open on the Effects tab (the auras and their goals), e.g. from the link in Equipment
    const effects = () => { if (!win.isOpen()) win.open(); tab = AURA; sel = null; draw(); server(); };
    return { toggle: win.toggle, open: win.open, effects, dispose() { clearInterval(timer); cancelAnimationFrame(frame); person?.dispose(); person = null; win.dispose(); } };
}
