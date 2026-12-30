// Falseworld v0.7.0: the smaller pieces from the RO Classic Plus videos:
// - NPC dialog (NpcBox) and its response list (NpcMenu) on charcoal, with text buttons instead of the old bitmaps;
// - the Escape menu as a list of text buttons (Resume game in gold). Other mods add their own buttons through the app
//   (api.ui.menuButton -> <button class="hooked" title=...>): those show their title as text, so any mod's entry,
//   also ones not written yet, reads right. A button we can't name (no title, unknown class) keeps its own picture;
// - the minimap's tool buttons as small round buttons, and the map's name under it;
// - a ping pill at the top centre (round trip of our server command, every 10 s), and a clock (off until you turn it on
//   in Edit layout);
// - chat settings (message filters as gold switches) and the emote list on charcoal.

import { NO_CURSOR } from './cursor.js';
import { presence } from './leave.js';
import { follow } from './kit.js';
const NPC_CSS = `
#NpcBox { background: var(--fw-wb-23262ff5, rgba(35,38,47,.96)) !important; border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px !important; color: var(--fw-wt-e6e6e6, #e6e6e6);
    box-shadow: 0 8px 28px var(--fw-ws-00000080, rgba(0,0,0,.5)); font-family: var(--fw-font, "Segoe UI"), system-ui, sans-serif; font-size: 12px; }
#NpcBox .border { border: 0 !important; }
#NpcBox .content { background: transparent !important; color: var(--fw-wt-e6e6e6, #e6e6e6); scrollbar-width: thin; scrollbar-color: var(--fw-wa-4a4e59, #4a4e59) transparent; }
#NpcMenu { background: var(--fw-wb-23262ff5, rgba(35,38,47,.96)) !important; border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px !important; color: var(--fw-wt-e6e6e6, #e6e6e6);
    box-shadow: 0 8px 28px var(--fw-ws-00000080, rgba(0,0,0,.5)); font-family: var(--fw-font, "Segoe UI"), system-ui, sans-serif; font-size: 12px; }
#NpcMenu .container { border: 0 !important; }
#NpcMenu .title { color: var(--fw-wt-9aa0ab, #9aa0ab); font-size: 11px; font-weight: 600; }
#NpcMenu .middle { scrollbar-width: thin; scrollbar-color: var(--fw-wa-4a4e59, #4a4e59) transparent; }
#NpcMenu .content { background: transparent !important; }
#NpcMenu .content div { border-radius: 3px; cursor: pointer; }
#NpcMenu .content div:hover { background: var(--fw-wb-ffffff0f, rgba(255,255,255,.06)); }
#NpcMenu .content div.selected { background: var(--fw-wb-e8b84b2e, rgba(232,184,75,.18)) !important; color: var(--fw-wt-e8b84b, #e8b84b); }
.item-link { color: var(--fw-wt-7fb2ff, #7fb2ff) !important; }
.navi-link { color: var(--fw-wt-ff8a80, #ff8a80) !important; }
/* NPC text colours were picked for a white box: the common dark ones are lifted to read on charcoal */
[style*="0000ff" i], [style*="rgb(0, 0, 255)"] { color: var(--fw-wt-7fb2ff, #7fb2ff) !important; }
[style*="000000" i]:not(div), [style*="rgb(0, 0, 0)"]:not(div) { color: var(--fw-wt-e6e6e6, #e6e6e6) !important; }
[style*="ff0000" i], [style*="rgb(255, 0, 0)"] { color: var(--fw-wt-ff7b72, #ff7b72) !important; }
[style*="008000" i], [style*="00aa00" i], [style*="rgb(0, 128, 0)"] { color: var(--fw-wt-8fd18f, #8fd18f) !important; }
ui-button.btn { background-image: none !important; display: inline-flex; align-items: center; justify-content: center;
    height: 22px !important; width: auto !important; min-width: 46px; padding: 0 8px; box-sizing: border-box; border-radius: 4px;
    background: var(--fw-wb-32353e, #32353e) !important; border: 1px solid var(--fw-wl-3c404b, #3c404b); color: var(--fw-wt-e6e6e6, #e6e6e6); font: 600 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; cursor: pointer;
    line-height: 20px; text-align: center; white-space: nowrap; } /* the game shows buttons with an inline display:block, so centre by line-height */
ui-button.btn:hover { border-color: var(--fw-wl-e8b84bb3, rgba(232,184,75,.7)); color: var(--fw-wt-e8b84b, #e8b84b); }
ui-button.next, ui-button.ok { background: var(--fw-wb-e8b84b, #e8b84b) !important; border-color: var(--fw-wl-e8b84b, #e8b84b); color: var(--fw-wt-23262f, #23262f); }
ui-button.next:hover, ui-button.ok:hover { color: var(--fw-wt-23262f, #23262f); filter: brightness(1.08); }
ui-button.next::after { content: 'Next'; } ui-button.close::after { content: 'Close'; }
ui-button.ok::after { content: 'OK'; } ui-button.cancel::after { content: 'Cancel'; }
#NpcMenu .ok { right: 70px !important; }
`;

const ESC_LABELS = { resurection: 'Revive', savepoint: 'Return to save point', charselect: 'Character select', graphics: 'Graphics',
    sound: 'Sound', hotkey: 'Hotkeys', exit: 'Exit game', cancel: 'Resume game' };
const ESC_CSS = `
#Escape { background: var(--fw-wb-23262ff7, rgba(35,38,47,.97)) !important; background-image: none !important; border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px !important;
    box-shadow: 0 10px 34px var(--fw-ws-0000008c, rgba(0,0,0,.55)); font-family: var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-e6e6e6, #e6e6e6); }
#Escape .top { height: 34px; border-bottom: 1px solid var(--fw-wl-3c404b, #3c404b); }
#Escape .top .node { display: none; }
#Escape .top .title { top: 8px !important; left: 12px !important; text-shadow: none !important; font-size: 13px; font-weight: 600; color: var(--fw-wt-e6e6e6, #e6e6e6); }
#Escape .container { padding: 10px 12px 12px !important; width: auto !important; display: flex; flex-direction: column; }
#Escape .container button:is(.resurection, .savepoint, .charselect, .graphics, .sound, .hotkey, .exit, .cancel), #Escape .container button.hooked[title]:not([title='']) { order: 1; width: 100% !important; height: 30px !important; margin-top: 4px !important; background: var(--fw-wb-32353e, #32353e) !important;
    background-image: none !important; border: 1px solid var(--fw-wl-3c404b, #3c404b) !important; border-radius: 4px; color: var(--fw-wt-e6e6e6, #e6e6e6);
    font: 600 12px var(--fw-font, "Segoe UI"), system-ui, sans-serif; text-align: left; padding: 0 12px; cursor: pointer; }
#Escape .container button.hooked[title]:not([title=''])::after { content: attr(title); }
#Escape .container button:not(.hooked, .resurection, .savepoint, .charselect, .graphics, .sound, .hotkey, .exit, .cancel),
#Escape .container button.hooked:is(:not([title]), [title='']) { order: 1; display: block; margin: 4px auto 0 !important; background-color: transparent !important; }
#Escape .container button:hover { border-color: var(--fw-wl-e8b84bb3, rgba(232,184,75,.7)) !important; color: var(--fw-wt-e8b84b, #e8b84b); }
#Escape .container button.cancel { order: 0; margin: 0 0 6px !important; background: var(--fw-wb-e8b84b, #e8b84b) !important; border-color: var(--fw-wl-e8b84b, #e8b84b) !important; color: var(--fw-wt-23262f, #23262f); text-align: center; }
#Escape .container button.exit:hover { color: var(--fw-wt-ff7b72, #ff7b72); border-color: var(--fw-wl-ff7b72b3, rgba(255,123,114,.7)) !important; }
${Object.entries(ESC_LABELS).map(([k, v]) => `#Escape .container button.${k}::after { content: '${v}'; }`).join('\n')}
`;

const GLYPH = { plus: '+', minus: '−', object: '◍', mini: '▾', viewon: '◐' };
const px = n => `calc(${n}px / var(--fw-zoom, 1))`;   // the map window is zoomed: sizes here are in screen pixels
const MINI_CSS = `
#MiniMapV2 { position: relative; }
#MiniMapV2 canvas { border-radius: 3px; box-shadow: 0 0 0 1px var(--fw-ws-14171b, #14171b), 0 4px 14px var(--fw-ws-00000073, rgba(0,0,0,.45)); }
#MiniMapV2 .info_container { display: block; }
#MiniMapV2 .info_container ui-button { position: absolute; right: calc(100% + ${px(6)}); width: ${px(21)} !important; height: ${px(21)} !important; box-sizing: border-box; border-radius: ${px(5)};
    background: var(--fw-wb-23262f, #23262f) !important; border: ${px(1)} solid #4a4f58; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 700 ${px(11)}/${px(19)} "Segoe UI", system-ui, sans-serif; text-align: center; cursor: pointer; }
#MiniMapV2 .info_container ui-button:hover { color: var(--fw-wt-f0c85e, #f0c85e); border-color: var(--fw-wl-c9a749, #c9a749); }
${Object.entries(GLYPH).map(([k, v], i) => `#MiniMapV2 .info_container .${k} { top: ${px(i * 24)}; } #MiniMapV2 .info_container .${k}::after { content: '${v}'; }`).join('\n')}
#MiniMapV2 .info_container .coordinates { position: static; text-align: center; font: 600 ${px(11)}/1.2 "Segoe UI", system-ui, sans-serif; color: #c9ccd3; text-shadow: 0 0 3px #000, 0 0 3px #000; }
.fw-mapname { margin-top: ${px(4)}; max-width: 128px; text-align: center; color: #fff; font: 700 ${px(14)}/1.25 "Segoe UI", system-ui, sans-serif; text-shadow: 0 0 3px #000, 0 0 3px #000, 0 0 3px #000; }
`;

const CHATSET_CSS = `
#ChatBoxSettings .panel, #ChatBoxSettings .listoption { background: var(--fw-wb-23262ff7, rgba(35,38,47,.97)) !important; background-image: none !important; border-color: var(--fw-wl-2f323b, #2f323b) !important; }
#ChatBoxSettings .panel { padding-left: 0 !important; }
#ChatBoxSettings .listoption { scrollbar-width: thin; scrollbar-color: var(--fw-wa-4a4e59, #4a4e59) transparent; padding: 4px 10px !important; }
#ChatBoxSettings .listoption button { position: relative; height: 26px !important; line-height: 26px !important; padding-left: 4px !important; background-image: none !important;
    color: var(--fw-wt-c9ccd3, #c9ccd3); font: 12px var(--fw-font, "Segoe UI"), system-ui, sans-serif; border: 0; border-bottom: 1px solid var(--fw-wl-2a2d35, #2a2d35); cursor: pointer; }
#ChatBoxSettings .listoption button:hover { color: var(--fw-wt-ffffff, #fff); }
#ChatBoxSettings .listoption button::after { content: ''; position: absolute; right: 2px; top: 6px; width: 26px; height: 14px; border-radius: 7px; background: var(--fw-wb-3c404b, #3c404b); }
#ChatBoxSettings .listoption button::before { content: ''; position: absolute; right: 16px; top: 8px; width: 10px; height: 10px; border-radius: 50%; background: var(--fw-wb-9aa0ab, #9aa0ab); z-index: 1; transition: right .12s; }
#ChatBoxSettings .listoption button.on::after { background: var(--fw-wb-8a6d2c, #8a6d2c); }
#ChatBoxSettings .listoption button.on::before { right: 4px; background: var(--fw-wb-e8b84b, #e8b84b); }
#ChatBoxSettings .footer-opt { background: var(--fw-wb-23262f, #23262f); color: var(--fw-wt-c9ccd3, #c9ccd3); padding: 6px 10px; font: 12px var(--fw-font, "Segoe UI"), system-ui, sans-serif; }
#ChatBoxSettings .footer-opt input { accent-color: var(--fw-wa-e8b84b, #e8b84b); }
#ChatBoxSettings .titlebar .text { color: var(--fw-wt-e8b84b, #e8b84b) !important; }
`;
const EMOTE_CSS = `
#Emoticons .content, #Emoticons .navigation { background: var(--fw-wb-23262ff7, rgba(35,38,47,.97)) !important; background-image: none !important; }
#Emoticons .navigation button { color: var(--fw-wt-e8b84b, #e8b84b) !important; }
#Emoticons .content canvas:hover { background: var(--fw-wb-e8b84b2e, rgba(232,184,75,.18)); border-radius: 4px; }
`;
const CLOCK_CSS = `
:host { position: fixed; z-index: 50; top: 8px; left: calc(50% + 70px); pointer-events: none; }
.fw-clock { padding: 3px 10px; border-radius: 999px; background: var(--fw-wb-23262fd9, rgba(35,38,47,.85)); border: 1px solid var(--fw-wl-3c404b, #3c404b); font: 600 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-e6e6e6, #e6e6e6); font-variant-numeric: tabular-nums; }
`;

const PING_CSS = `
:host { position: fixed; z-index: 50; top: 8px; left: 50%; transform: translateX(-50%); pointer-events: none; }
.ping { padding: 3px 10px; border-radius: 999px; background: var(--fw-wb-23262fd9, rgba(35,38,47,.85)); border: 1px solid var(--fw-wl-3c404b, #3c404b);
    font: 600 11px var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-9aa0ab, #9aa0ab); font-variant-numeric: tabular-nums; }
.ping b { margin-left: 4px; color: var(--fw-wt-8fd18f, #8fd18f); }
.ping.mid b { color: var(--fw-wt-e8b84b, #e8b84b); }
.ping.bad b { color: var(--fw-wt-ff7b72, #ff7b72); }
`;

// "prontera.rsw#Prontera, Capital of Rune Midgard#" lines -> Map(name -> title); the first entry for a name wins.
export function parseMapNames(text) {
    const out = new Map();
    for (const line of String(text).split(/\r?\n/)) {
        const m = /^([^#/\s][^#]*?)\.rsw#([^#]+)#/i.exec(line.trim());
        if (m && !out.has(m[1].toLowerCase())) out.set(m[1].toLowerCase(), m[2].trim());
    }
    return out;
}

// The game's map name table, read once (shared with the Traveller Passport).
let mapNames = null;
export const loadMapNames = () => (mapNames ||= fetch('/data/mapnametable.txt').then(r => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0)))
    .then(b => parseMapNames(new TextDecoder('euc-kr').decode(b))).catch(() => new Map()));

// The client sends our requests as chat ("<you> : @falseworld 12 ping"). If the server has no such command at that moment
// (it is restarting, or the mod isn't applied yet) it answers by saying the line out loud: take it out before it is drawn.
export const isOwnRequest = text => /(^|\s:\s)@falseworld(npcs)? \d+ /.test(String(text || '').trim());
function cleanChat(c) {
    const o = new MutationObserver(records => {
        for (const r of records) for (const n of r.addedNodes)
            if (n.nodeType === 1 && n.textContent.length < 300 && isOwnRequest(n.textContent)) n.remove();
    });
    o.observe(c.root, { childList: true, subtree: true });
    return () => o.disconnect();
}

export function createExtras(api, comp, opts) {
    const offs = [];
    const adopted = [];
    const adopt = (c, css) => {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        adopted.push([c, sheet]);
    };
    const skin = { NpcBox: opts.npc && NPC_CSS, NpcMenu: opts.npc && NPC_CSS, Escape: opts.escape && ESC_CSS, MiniMapV2: opts.minimap && MINI_CSS,
        ChatBoxSettings: opts.npc && CHATSET_CSS, Emoticons: opts.npc && EMOTE_CSS };
    const done = new Set();   // shadow roots: the game hands out a new object on every append of the same window
    let map = '';
    const label = async c => {
        if (!opts.minimap || c?.name !== 'MiniMapV2' || !map) return;
        const title = (await loadMapNames()).get(map) || map;
        let el = c.root.querySelector('.fw-mapname');
        if (!el) { el = document.createElement('div'); el.className = 'fw-mapname'; c.root.querySelector('#MiniMapV2 .info_container')?.before(el); }
        el.textContent = title;
    };
    const apply = c => {
        if (!c?.root || !skin[c.name]) return;
        if (!done.has(c.root)) { done.add(c.root); adopt(c, skin[c.name]); }
        label(c);
    };
    offs.push(api.on('ui:append', apply));
    offs.push(api.on('map:enter', e => { map = String(e?.name || '').replace(/\.(gat|rsw)$/i, '').toLowerCase(); label(comp('MiniMapV2')); }));
    for (const c of api.components.current()) apply(c);

    offs.push(follow(api, n => n === 'ChatBox', cleanChat));
    {
        const host = document.createElement('div');
        host.attachShadow({ mode: 'open' }).innerHTML = `<style>${CLOCK_CSS}${NO_CURSOR}</style><div class="fw-clock"></div>`;
        const tick = () => { host.shadowRoot.querySelector('.fw-clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
        tick();
        document.body.append(host);
        const t = setInterval(tick, 15000);
        offs.push(() => { clearInterval(t); host.remove(); });
    }
    if (opts.ping) {
        const host = document.createElement('div');
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${PING_CSS}${NO_CURSOR}</style><div class="ping">Ping<b>…</b></div>`;
        host.style.display = 'none';
        document.body.append(host);
        let inGame = false, busy = false, skip = 0, fails = 0;
        const tick = async () => {
            if (!inGame || busy || document.hidden || api.talking() || skip-- > 0) return;
            skip = 0; busy = true;
            const t0 = performance.now();
            try {
                await api.server.request('falseworld', 'ping', { timeout: 5000 });
                const ms = Math.round(performance.now() - t0);
                root.querySelector('b').textContent = `${ms}ms`;
                root.querySelector('.ping').className = `ping${ms >= 250 ? ' bad' : ms >= 120 ? ' mid' : ''}`;
                host.style.display = opts.own.get('latency') ? '' : 'none'; fails = 0;
            } catch { host.style.display = 'none'; skip = Math.min(30, 2 ** ++fails); } // no answer: ask again later and later (5 min at most)
            busy = false;
        };
        opts.own.on('latency', on => { host.style.display = on && inGame && !fails ? '' : 'none'; });
        const timer = setInterval(tick, 10000);
        offs.push(presence(api, () => { inGame = true; skip = fails = 0; setTimeout(tick, 2500); }, () => { inGame = false; host.style.display = 'none'; }));
        offs.push(() => { clearInterval(timer); host.remove(); });
    }

    return () => {
        for (const off of offs.reverse()) off();
        for (const [c, sheet] of adopted) c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(s => s !== sheet);
        for (const root of done) root.querySelector('.fw-mapname')?.remove();
    };
}
