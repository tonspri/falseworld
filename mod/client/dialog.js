// Falseworld v0.7.0: the NPC dialog in RO Classic Plus's look: a wide charcoal box at the bottom centre, the NPC's
// own sprite drawn large (pixel-sharp) at its left, the NPC's name in a tab above, a hint for the keys and a gold
// "Next page" button. The response list (NpcMenu) sits just above the box, at its right.
// - The name: NPC scripts start a page with "[Name]"; that line becomes the tab (and is hidden from the text).
// - The portrait: the NPC's sprite class comes from our server list (names.js), then the game's own tables
//   (npcidentity.lub: JT_NAME = class, jobname.lub: [jobtbl.JT_NAME] = "sprite") give the sprite file to draw.
// - Click on the text or press Space for the next page (Enter is the game's own).

import { parseSpr, firstMotion, drawHead } from './sprite.js';

const TABLES = '/data/luafiles514/lua%20files/datainfo/';
const MONSTER = '\xb8\xf3\xbd\xba\xc5\xcd'; // 몬스터 as CP949 bytes
const enc = s => [...s].map(c => encodeURIComponent(c)).join('');
const bytes = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return s; };

// class -> sprite name (as Latin-1 characters of the CP949 file name), from the two tables' text.
export function spriteTable(identity, jobname) {
    const jt = new Map();
    for (const m of identity.matchAll(/\bJT_(\w+)\s*=\s*(-?\d+)/g)) if (!jt.has(+m[2])) jt.set(+m[2], m[1]);
    const names = new Map();
    for (const m of jobname.matchAll(/\[\s*jobtbl\.JT_(\w+)\s*\]\s*=\s*"([^"]*)"/g)) names.set(m[1], m[2]);
    return cls => names.get(jt.get(cls)) || null;
}
// Lua 5.1 bytecode: run only the table-building instructions of the main chunk (and its nested functions are skipped).
export function lubGlobals(buf, G = new Map()) {
    const dv = new DataView(buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
    const u8 = new Uint8Array(dv.buffer);
    if (u8[0] !== 0x1b || u8[1] !== 0x4c || u8[4] !== 0x51 || u8[7] !== 4 || u8[8] !== 4 || u8[10] !== 8) return G;
    let p = 12;
    const int = () => { const v = dv.getInt32(p, true); p += 4; return v; };
    const str = () => { const n = int(); let s = ''; for (let i = 0; i < n - 1; i++) s += String.fromCharCode(u8[p + i]); p += n; return n ? s : null; };
    function fn() {
        str(); int(); int(); p += 4;
        const code = []; for (let i = int(); i--;) code.push(int() >>> 0);
        const K = [];
        for (let i = int(); i--;) { const t = u8[p++]; K.push(t === 0 ? null : t === 1 ? !!u8[p++] : t === 3 ? (p += 8, dv.getFloat64(p - 8, true)) : str()); }
        for (let i = int(); i--;) fn();
        { const n = int(); p += 4 * n; }
        for (let i = int(); i--;) { str(); int(); int(); }
        for (let i = int(); i--;) str();
        return { code, K };
    }
    const { code, K } = fn();
    const R = [];
    const rk = x => (x & 0x100 ? K[x & 0xff] : R[x]);
    for (const i of code) {
        const op = i & 0x3f, A = (i >>> 6) & 0xff, C = (i >>> 14) & 0x1ff, B = i >>> 23, Bx = i >>> 14;
        if (op === 0) R[A] = R[B];
        else if (op === 1) R[A] = K[Bx];
        else if (op === 5) R[A] = G.get(K[Bx]);
        else if (op === 6) R[A] = R[B] instanceof Map ? R[B].get(rk(C)) : undefined;
        else if (op === 7) G.set(K[Bx], R[A]);
        else if (op === 9) { if (R[A] instanceof Map) R[A].set(rk(B), rk(C)); }
        else if (op === 10) R[A] = new Map();
    }
    return G;
}

// The game ships both tables as compiled Lua (bytecode); a hand-made data folder may have them as text.
export function spriteTableFrom(identity, jobname) {
    const isLub = b => new Uint8Array(b, 0, Math.min(4, b.byteLength)).join() === '27,76,117,97';
    if (isLub(identity) && isLub(jobname)) {
        const t = lubGlobals(jobname, lubGlobals(identity)).get('JobNameTable');
        return cls => (t instanceof Map && typeof t.get(cls) === 'string' ? t.get(cls) : null);
    }
    return spriteTable(bytes(identity), bytes(jobname));
}
const NO_FACE = new Set([45, 111, 139, 2337]);   // portals and hidden NPCs: the game draws nothing either
// "[Kafra Employee]" -> "Kafra Employee"
export const nameLine = text => { const m = /^\s*\[([^\]\n]{1,60})\]\s*$/.exec(text); return m ? m[1].trim() : null; };

const CSS = `
:host { position: fixed !important; left: 50% !important; top: auto !important; bottom: var(--fw-talk, 140px) !important; transform: translateX(-50%) !important;
    width: 820px !important; max-width: 94vw; height: auto !important; }
#NpcBox { position: relative !important; box-sizing: border-box; width: 100% !important; height: auto !important; min-height: 160px;
    padding: 34px 22px 14px 22px !important; background: var(--fw-wb-23262ff7, rgba(35,38,47,.97)) !important; border: 1px solid var(--fw-wl-3c404b, #3c404b) !important;
    border-radius: 6px !important; box-shadow: 0 12px 36px var(--fw-ws-00000080, rgba(0,0,0,.5)); font: 15px/1.6 var(--fw-font, "Segoe UI"), system-ui, sans-serif !important; color: var(--fw-wt-eceef2, #eceef2); }
#NpcBox.fw-face { padding-left: 196px !important; }
#NpcBox .border { width: auto !important; height: auto !important; padding: 0 !important; border: 0 !important; }
#NpcBox .content { width: auto !important; height: auto !important; max-height: 210px; padding: 0 4px 0 0 !important; overflow-y: auto; cursor: pointer; }
#NpcBox .content .fw-name-line { display: none; }
#NpcBox .btns { position: static !important; display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; min-height: 0; }
#NpcBox ui-button.btn { height: 34px !important; min-width: 0; padding: 0 22px; font-size: 14px; line-height: 32px; }
#NpcBox ui-button.next::after { content: 'Next page' !important; }
.fw-face-art { position: absolute; left: -18px; bottom: -2px; width: 210px; height: 270px; image-rendering: pixelated; pointer-events: none; display: none; }
#NpcBox.fw-face .fw-face-art { display: block; }
.fw-tab { position: absolute; left: 190px; top: -21px; padding: 6px 18px; background: var(--fw-wb-1b1d24, #1b1d24); border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px;
    font: 700 17px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-ffffff, #fff); box-shadow: 0 4px 12px var(--fw-ws-00000059, rgba(0,0,0,.35)); }
#NpcBox:not(.fw-face) .fw-tab { left: 16px; }
.fw-tab:empty { display: none; }
.fw-hint { position: absolute; right: 18px; top: 10px; font: 12px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-7d8390, #7d8390); }
`;
const MENU_CSS = `:host(.fw-dock) { transform: none !important; }`;

export function createDialog(api, comp, names) {
    let box = null, menu = null, observer = null, menuObserver = null;
    const sheets = [];
    let name = '', drawn = '', table = null, retry = 0, tries = 0;
    const sprites = () => (table ||= Promise.all(['npcidentity.lub', 'jobname.lub'].map(f => fetch(TABLES + f).then(r => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0))).catch(() => new ArrayBuffer(0)))).then(([a, b]) => spriteTableFrom(a, b)));
    // The NPC you talk to: the game keeps the clicked entity as its focus until mouse-up, so read it just before.
    // Monster classes count only when an NPC here really wears one: the focus may be the monster you are fighting.
    let clicked = null, talkCls, talkName = '', open = false, last = null;   // last: { name, cls } of the last face drawn
    const clearFace = () => { const a = $('.fw-face-art'); a?.getContext('2d').clearRect(0, 0, a.width, a.height); $('#NpcBox')?.classList.remove('fw-face'); };
    // a new conversation: forget the last NPC's face, name and class
    const reset = () => { talkCls = undefined; talkName = name = ''; drawn = ''; tries = 0; clearTimeout(retry); clearFace(); if ($('.fw-tab')) $('.fw-tab').textContent = ''; };
    const isNpc = c => (c > 45 && c < 1000) || (c >= 10001 && c < 19999) || (c > 22300 && c < 22313);
    const onUp = () => {
        if (open) return;   // clicks inside a conversation are not a new NPC
        try { const c = api.snapshot?.()?.target?.class; clicked = Number.isInteger(c) && (isNpc(c) || names?.has(c)) ? { cls: c, at: Date.now() } : null; } catch {}
    };
    window.addEventListener('mouseup', onUp, true);

    const adopt = (c, css) => { const s = new CSSStyleSheet(); s.replaceSync(css); c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, s]; sheets.push([c, s]); };
    const shown = c => c && c.host.style.display !== 'none' && c.host.isConnected;
    const $ = s => box?.root.querySelector(s);

    async function portrait(npcName) {
        // whom you clicked while the first name of the talk speaks (another NPC may join in on a later page), else who
        // here has this name, else the same one as a moment ago (a script that opens its next page as a new conversation)
        const npc = talkCls != null && npcName === talkName ? { cls: talkCls } : (names?.find(npcName) || (last && npcName && last.name === npcName ? last : null));
        const art = $('.fw-face-art');
        if (!npc?.cls || !art) {
            $('#NpcBox')?.classList.remove('fw-face'); drawn = '';
            // the NPC list may still be on its way (asked 1.5 s after entering a map): look again shortly
            if (!npc && tries < 4) { clearTimeout(retry); retry = setTimeout(() => { tries++; update(); }, 1500); }
            return;
        }
        const key = `${npc.cls}`;
        if (drawn === key) return;
        drawn = key;
        clearFace(); // never show the last NPC while this one loads
        // one canvas pixel per screen pixel, so the whole-number upscale stays sharp at any Windows scaling
        const dpr = window.devicePixelRatio || 1;
        art.width = Math.round(210 * dpr); art.height = Math.round(270 * dpr);
        const of = await sprites();
        let ok = false, broken = !of(46);
        if (broken) table = null;   // the tables did not arrive: ask again next time, not never
        // an NPC whose own picture this game data lacks: the plain NPC the game itself shows in its place
        const files = NO_FACE.has(npc.cls) ? [] : [of(npc.cls), isNpc(npc.cls) ? of(46) : null].filter(f => f && !/\.gr2$/i.test(f));
        for (const file of files) {
            if (ok || broken) break;
            for (const dir of ['npc', MONSTER]) {
                try {
                    const base = `/data/sprite/${enc(dir)}/${enc(file.replace(/[A-Z]/g, c => c.toLowerCase()))}`;
                    const [a, b] = await Promise.all([fetch(`${base}.spr`), fetch(`${base}.act`)]);
                    if (!a.ok || !b.ok) continue;
                    const spr = parseSpr(await a.arrayBuffer()), layers = firstMotion(await b.arrayBuffer());
                    if (drawn !== key) return;   // another NPC came meanwhile
                    ok = drawHead(art, spr, layers);
                    if (ok) break;
                } catch { broken = true; }
            }
        }
        if (drawn !== key) return;
        $('#NpcBox')?.classList.toggle('fw-face', ok);
        if (ok) last = { name: npcName, cls: npc.cls };
        else if (broken && tries++ < 3) { drawn = ''; clearTimeout(retry); retry = setTimeout(update, 800); }   // a file did not arrive: once more
    }

    function update() {
        if (!box) return;
        if (!shown(box)) { if (open) reset(); open = false; return; }
        if (!open) { open = true; reset(); talkCls = clicked && !clicked.used && Date.now() - clicked.at < 20000 ? clicked.cls : null; if (clicked) clicked.used = true; }
        for (const line of box.root.querySelectorAll('.content > div')) {
            const n = nameLine(line.textContent);
            if (n && !line.classList.contains('fw-name-line')) { line.classList.add('fw-name-line'); if (n !== name) tries = 0; name = n; talkName ||= n; }
        }
        const tab = $('.fw-tab');
        if (tab && tab.textContent !== name) tab.textContent = name;
        if (name || talkCls != null) portrait(name);
        dock();
    }
    // The response list, just above the dialog box at its right edge.
    function dock() {
        if (!menu) return;
        const on = shown(menu) && shown(box);
        menu.host.classList.toggle('fw-dock', on);
        if (!on) return;
        const b = box.host.getBoundingClientRect(), m = menu.host.getBoundingClientRect();
        menu.host.style.left = `${Math.round(b.right - m.width)}px`;
        menu.host.style.top = `${Math.round(b.top - m.height - 26)}px`;
    }

    function attachBox(c) {
        if (c?.name !== 'NpcBox') return;
        // the game appends the box again for every line of text, each time as a new object: only the root stays the same
        if (c.root === box?.root) return update();
        observer?.disconnect();
        box = c;
        open = false;
        adopt(c, CSS);
        const root = c.root.querySelector('#NpcBox');
        if (root && !root.querySelector('.fw-tab')) {
            root.insertAdjacentHTML('afterbegin', '<canvas class="fw-face-art" width="210" height="270"></canvas><div class="fw-tab"></div><div class="fw-hint">Click, Space or Enter for the next page</div>');
            root.querySelector('.content')?.addEventListener('click', e => { if (!e.target.closest('a, .item-link, .navi-link')) next(); });
        }
        let busy = false;
        observer = new MutationObserver(() => { if (busy) return; busy = true; queueMicrotask(() => { busy = false; update(); }); });
        observer.observe(c.root.querySelector('.content') || c.root, { childList: true, subtree: true });
        observer.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        update();
    }
    function attachMenu(c) {
        if (c?.name !== 'NpcMenu') return;
        if (c.root === menu?.root) return dock();
        menuObserver?.disconnect();
        menu = c;
        adopt(c, MENU_CSS);
        menuObserver = new MutationObserver(() => dock());
        menuObserver.observe(c.root, { childList: true, subtree: true });
        dock();
    }
    const next = () => {
        const b = $('.next');
        if (b && getComputedStyle(b).display !== 'none') b.click();
    };
    const onKey = e => {
        if (e.code !== 'Space' || !shown(box)) return;
        const t = e.composedPath()[0];
        if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName || '')) return;
        const b = $('.next');
        if (b && getComputedStyle(b).display !== 'none') { e.preventDefault(); e.stopPropagation(); b.click(); }
    };
    window.addEventListener('keydown', onKey, true);
    const offAppend = api.on('ui:append', c => { attachBox(c); attachMenu(c); });
    const offRemove = api.on('ui:remove', c => { if (c?.name === 'NpcBox' && box && c.root === box.root) { reset(); open = false; } });
    for (const c of api.components.current()) { attachBox(c); attachMenu(c); }
    return () => {
        offAppend(); offRemove(); clearTimeout(retry); observer?.disconnect(); menuObserver?.disconnect(); window.removeEventListener('keydown', onKey, true); window.removeEventListener('mouseup', onUp, true);
        for (const [c, s] of sheets) c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(x => x !== s);
        box?.root.querySelectorAll('.fw-face-art, .fw-tab, .fw-hint').forEach(e => e.remove());
        box?.root.querySelector('#NpcBox')?.classList.remove('fw-face');
        box?.root.querySelectorAll('.fw-name-line').forEach(e => e.classList.remove('fw-name-line'));
        menu?.host.classList.remove('fw-dock');
    };
}
