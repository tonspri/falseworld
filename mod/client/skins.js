// Falseworld v0.4.0: every other game window in RO Classic Plus's charcoal and gold.
//
// Frame: each window whose top is the client's standard title bar (a 17 px .titlebar with a .left title and .right
// mini/close buttons) gets a charcoal title bar with a gold title, small drawn buttons, a rounded hairline frame and
// a slim scrollbar. Only colours and shapes change, never sizes, so nothing inside a window moves; the window's own
// body (the game's pictures) stays as it is. Windows whose ".titlebar" wraps the whole window, and the ones
// Falseworld draws itself, are left out.
//
// Chat box: charcoal glass with the game's own message colours (made for a dark log), tabs with a gold underline,
// and a dark rounded input. Every tab, filter, command, shortcut and the game's own resize stay.

export const SKIP = new Set(['Quest', 'QuestV1', 'QuestHelper', 'QuestHelperV1', 'CheckAttendance', 'PartyHelper', 'NpcStore', 'Navigation',
    'MiniMap', 'MiniMapV2', 'ChatBox', 'BasicInfoV4', 'BasicInfoV5', 'InventoryV3', 'Storage', 'EquipmentV4', 'SkillListV2', 'PartyFriends', 'PartyFriendsV0', 'PartyFriendsV1', 'ChatRoomCreate', 'ShortCut', 'QuestWindow', 'CashShopIcon']);

export const frameCss = id => `
#${id} { border-radius: 6px !important; box-shadow: 0 0 0 1px var(--fw-ws-4a4f5cf2, rgba(74,79,92,.95)), 0 8px 22px var(--fw-ws-00000073, rgba(0,0,0,.45)) !important; }
#${id} > .titlebar { background: linear-gradient(var(--fw-wb-383c47, #383c47), var(--fw-wb-2a2d35, #2a2d35)) !important; border-radius: 6px 6px 0 0 !important; box-shadow: inset 0 -1px 0 var(--fw-ws-4a4f5cf2, rgba(74,79,92,.95)); }
#${id} > .titlebar > ui-image { display: none !important; }
#${id} > .titlebar .text, #${id} > .titlebar ui-text, #${id} > .titlebar .left > span, #${id} > .titlebar .title {
  color: var(--fw-wt-e8b84b, #e8b84b) !important; text-shadow: 0 1px 1px var(--fw-wx-000000d9, rgba(0,0,0,.85)) !important; font-family: var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif !important; font-weight: 600 !important; width: auto !important; }
#${id} > .titlebar .left .base { visibility: hidden; }
#${id} > .titlebar .right .base { position: relative; border-radius: 3px; background: var(--fw-wb-ffffff1a, rgba(255,255,255,.1)) !important; cursor: pointer; }
#${id} > .titlebar .right .base:hover { background: var(--fw-wb-e8b84b59, rgba(232,184,75,.35)) !important; }
#${id} > .titlebar .close::before, #${id} > .titlebar .mini::before { position: absolute; inset: 0; color: var(--fw-wt-d5d8e0, #d5d8e0); font: 700 10px/11px var(--fw-font, "Segoe UI"), sans-serif; text-align: center; }
#${id} > .titlebar .close::before { content: "\\00d7"; }
#${id} > .titlebar .mini::before { content: "\\2013"; }
#${id} .ro-custom-scrollbar .btn-up, #${id} .ro-custom-scrollbar .btn-down { background: none !important; }
#${id} .ro-custom-scrollbar .track { background: var(--fw-wb-0000001f, rgba(0,0,0,.12)) !important; border-radius: 4px; }
#${id} .ro-custom-scrollbar .thumb { background: var(--fw-wb-6d7282, #6d7282) !important; border: 0 !important; border-radius: 4px; }
`;

export const CHAT_CSS = `
#chatbox { font-family: var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif; border-radius: 6px; overflow: hidden;
  background: var(--fw-hb-23262fcc, rgba(35,38,47,.8)) !important; box-shadow: 0 0 0 1px var(--fw-hs-4a4f5ce6, rgba(74,79,92,.9)), 0 8px 22px var(--fw-hs-00000066, rgba(0,0,0,.4)); }
#chatbox .header .tab div { background: var(--fw-hb-32353ef2, rgba(50,53,62,.95)) !important; background-clip: padding-box !important; border-color: transparent !important;
  border-radius: 4px 4px 0 0; box-shadow: none; text-shadow: none; }
#chatbox .header .tab div:hover { background: var(--fw-hb-3e424d, rgba(62,66,77,1)) !important; background-clip: padding-box !important; }
#chatbox .header .tab div.on { background: var(--fw-hb-3a3e48, rgba(58,62,72,1)) !important; background-clip: padding-box !important; box-shadow: inset 0 -2px 0 var(--fw-hs-e8b84b, #e8b84b); }
#chatbox .header input { color: var(--fw-ht-a7acb8, #a7acb8); text-shadow: none; cursor: pointer; }
#chatbox .header .tab div.on input { color: var(--fw-ht-e8b84b, #e8b84b); }
#chatbox .header .options { border-bottom: 0; }
#chatbox .body { background: none !important; border: 0 !important; }
#chatbox .contentwrapper { border-top: 1px solid var(--fw-hl-4a4f5cb3, rgba(74,79,92,.7)); }
#chatbox .content { padding: 3px 10px !important; box-sizing: border-box; line-height: 1.4 !important; }
#chatbox .chat-function button { border-radius: 4px; }
#chatbox .chat-function button:hover { filter: brightness(1.3); }
#chatbox .input { background: var(--fw-hb-15181ff2, rgba(21,24,31,.95)) !important; background-image: none !important; border-radius: 4px; box-shadow: inset 0 0 0 1px var(--fw-hs-4a4f5ce6, rgba(74,79,92,.9)); }
#chatbox .input:focus-within { box-shadow: inset 0 0 0 1px var(--fw-hs-e8b84bcc, rgba(232,184,75,.8)); }
#chatbox .input .username, #chatbox .input .message { color: var(--fw-ht-e6e8ee, #e6e8ee); text-shadow: none; }
`;

// The window element inside a component's shadow root (the client wraps it in div.ui-component-root).
const rootOf = c => {
    const box = c.root?.querySelector?.('.ui-component-root') || c.root;
    return [...(box?.children || [])].find(n => n.id && n.tagName !== 'STYLE') || null;
};
// A standard title bar: a direct child, short, with a .left title (not a wrapper around the whole window).
export function standardTitlebar(win) {
    const tb = win?.querySelector(':scope > .titlebar');
    return !!tb && !!tb.querySelector(':scope > .left') && tb.querySelectorAll('*').length <= 12;
}

export function createSkins(api, comp, { frames = true, chat = true } = {}) {
    const done = new Map();   // component root -> adopted sheet
    function skin(c) {
        if (!c?.root || done.has(c.root)) return;
        const win = rootOf(c);
        if (!win || !/^[\w-]+$/.test(win.id)) return;
        let css = null;
        if (win.id === 'chatbox') css = chat ? CHAT_CSS : null;
        else if (frames && !SKIP.has(c.name) && standardTitlebar(win)) css = frameCss(win.id);
        if (!css) return;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        done.set(c.root, sheet);
    }
    const offAppend = api.on('ui:append', skin);
    for (const c of api.components.current()) skin(c);
    return () => {
        offAppend();
        for (const [root, sheet] of done) root.adoptedStyleSheets = root.adoptedStyleSheets.filter(s => s !== sheet);
        done.clear();
    };
}
