// Falseworld v0.8.0: the quest tracker (with a quest info window), the animated route (route.js), the larger minimap, and the player frame,
// menu buttons and hotbar (hud.js).
//
// The client's own tracker (QuestWindow) shows four quests and cuts every line at 25 characters.
// This one shows every active quest in full, with a route button on each place a quest sends you.
//
// The plugin API only hands us the windows' DOM, so the data comes from the client's own windows:
// - the quest log ("Quest", appended and hidden on every map load) lists the active quests and their ids;
// - clicking a quest there fills the Quest Information window ("QuestHelper") with the full title,
//   the objective text with its <NAVI> links, and the kill counts; we do that, read it and hide it again
//   in the same task, so nothing is painted;
// - the client's quest table (System/OngoingQuestInfoList.lub, the same file the client reads) adds
//   the quest giver's map and cell (NpcNavi, NpcPosX, NpcPosY), which no window shows;
// - a route is the client's own navigation: a .navi-link clicked inside the Quest Information window
//   runs Navigation.setNaviInfo; route.js draws its path on the ground, animated;
// - the warp button asks our server command (npc/falseworld.txt) to warp you next to the quest's NPC.

import { NO_CURSOR } from './cursor.js';
import { presence } from './leave.js';
import { createRoute } from './route.js';
import { createPlayerFrame, createHotbar, createMovables } from './hud.js';
import { createSkins } from './skins.js';
import { createWebWindow } from './web.js';
import { createCompact } from './compact.js';
import { createItemWidth } from './iteminfo.js';
import { createStatus } from './status.js';
import { createExtras, loadMapNames } from './extras.js';
import { createHub } from './hub.js';
import { hubPanel, PANEL_CSS } from './hub-panel.js';
import { hubWindow } from './hub-window.js';
import { createTravel } from './travel.js';
import { createLayout } from './layout.js';
import { createNames } from './names.js';
import { createDialog } from './dialog.js';
import { createCharScreens } from './charscreens.js';
import { createQuestWindow } from './quests.js';
import { createWindows } from './windows.js';
import { createSizes } from './sizes.js';
import { createRun } from './run.js';
import { createBags } from './bag.js';
import { createEquipment } from './equipment.js';
import { createSkills } from './skills.js';
import { createParty } from './party.js';
import { createGearSets } from './gear.js';
import { createCostumes } from './costumes.js';
import { createPing } from './ping.js';
import { createChat, CHAT_DEFAULTS, typeLine } from './chat.js';
import { createCommands } from './commands.js';
import { createGrayMap, GRAY_DEFAULTS } from './graymap.js';
import { createNavigation, mapSize, onPicture } from './navigation.js';
import { createOwn } from './own.js';
import { createLooks } from './looks.js';
import { createSettings } from './settings.js';
import { createWays } from './ways.js';
import { createWorldMap } from './worldmap.js';
import { createAuction } from './auction.js';
import { createOtherAuras } from './auras.js';
import { createRewards } from './rewards.js';
import { createGate } from './gate.js';
import { createAchievements } from './achievements.js';
import { createCooldowns, createHideHud, createKeys, createStock } from './helpers.js';

const PREFS = 'tracker-v1';
// y null: just under the minimap
const DEFAULTS = { x: null, y: null, folded: false, opacity: 80, font: 12, width: 260, outline: true, untracked: [], completed: [], off: false };

// The minimap's display scale (draft 10C): 170 px at 1920x1080, following the window size (1x-4x).
export function minimapScale(setting, w, h) {
    const s = Number(setting) > 0 ? Number(setting) / 100 : 4 / 3 * Math.min(w / 1920, h / 1080);
    return Math.round(Math.max(1, Math.min(4, s)) * 100) / 100;
}

const STYLE = `
:host { position: fixed; z-index: 8980; top: 0; left: 0; font-family: var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif; user-select: none; }
* { box-sizing: border-box; }
.fw-tracker { --bg-rgb: var(--fw-hb3-23262f, 35, 38, 47); --raised-rgb: var(--fw-hb3-32353e, 50, 53, 62); --border-rgb: var(--fw-hl3-4a4f5c, 74, 79, 92); --text: var(--fw-ht-e6e8ee, #e6e8ee); --dim: var(--fw-ht-a7acb8, #a7acb8); --faint: var(--fw-ht-7f8493, #7f8493);
  --accent: var(--fw-ht-e8b84b, #e8b84b); --accent-rgb: var(--fw-hb3-e8b84b, 232, 184, 75); --good: var(--fw-ht-8fd18f, #8fd18f); --o: .8; --fs: 12px;
  --halo: 0 1px 0 rgba(0,0,0,calc((1 - var(--o)) * .9)), 0 2px 0 rgba(0,0,0,calc((1 - var(--o)) * .9));
  --shadow: 0 1px 1px var(--fw-hb-00000099, rgba(0,0,0,.6)), var(--halo);
  --title: color-mix(in srgb, var(--accent) 52%, var(--dim));
  position: absolute; padding: 6px 8px 8px; color: var(--text); font-size: var(--fs); line-height: 1.35;
  background: rgba(var(--bg-rgb), var(--o)); border: 1px solid rgba(var(--border-rgb), var(--o)); border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0,0,0,calc(.45 * var(--o))); }
.fw-tracker.no-outline { --shadow: none; }
.head { display: flex; align-items: center; gap: 6px; padding-bottom: 5px; margin-bottom: 6px; cursor: grab;
  border-bottom: 1px solid rgba(var(--border-rgb), calc(var(--o) * .7)); }
.head:active { cursor: grabbing; }
.name { font-size: 12px; font-weight: 600; text-shadow: var(--shadow); }
.count { flex: 1; min-width: 0; font-size: 11px; color: var(--faint); text-shadow: var(--shadow); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
.icon { display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 4px; color: var(--dim); }
.icon:hover { background: var(--fw-hb-ffffff14, rgba(255,255,255,.08)); color: var(--text); }
svg { width: 13px; height: 13px; fill: currentColor; }
.fold svg { transition: transform .15s ease; }
.folded .fold svg { transform: rotate(-90deg); }
.folded .body, .folded .settings { display: none; }
.folded .head { padding-bottom: 0; margin-bottom: 0; border-bottom: 0; }
.list { display: flex; flex-direction: column; gap: 7px; max-height: 60vh; overflow: auto; }
.going { display: flex; align-items: center; gap: 8px; padding: 2px 0 8px; margin-bottom: 7px; border-bottom: 1px solid var(--fw-hl-ffffff14, rgba(255,255,255,.08)); } .going[hidden] { display: none; }
.going > svg { flex: none; width: 15px; height: 15px; fill: var(--accent); }
.going span { flex: 1; min-width: 0; } .going b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.going small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dim); } .going small i { font-style: normal; color: var(--fw-ht-8fc7ff, #8fc7ff); }
.going button { flex: none; height: 24px; padding: 0 9px; background: var(--fw-hb-00000040, rgba(0,0,0,.25)); border: 1px solid var(--fw-hl-ffffff2e, rgba(255,255,255,.18)); border-radius: 4px; color: var(--text); font: inherit; cursor: pointer; } .going button:hover { border-color: var(--fw-hl-ffffff66, rgba(255,255,255,.4)); }
.quest-title:hover { text-decoration: underline; text-underline-offset: 3px; }
.list::-webkit-scrollbar { width: 6px; } .list::-webkit-scrollbar-thumb { background: rgba(var(--border-rgb), .9); border-radius: 3px; }
.quest-head { display: flex; align-items: center; gap: 4px; min-height: 20px; }
.quest-title { flex: 1; min-width: 0; color: var(--title); font-weight: 600; text-shadow: var(--shadow); overflow-wrap: anywhere; }
.quest.live .quest-title { color: var(--accent); font-weight: 700; }
.quest-title { cursor: pointer; }
.quest-title:hover { text-decoration: underline; text-decoration-color: rgba(var(--accent-rgb), .6); text-underline-offset: 2px; }
.info { position: absolute; top: 0; right: calc(100% + 8px); width: 330px; max-height: calc(70vh / var(--fw-piece, 1)); overflow: auto; padding: 10px 12px 12px; border-radius: 6px; color: var(--text);
  background: rgba(var(--bg-rgb), .97); border: 1px solid rgba(var(--border-rgb), 1); box-shadow: 0 8px 24px var(--fw-hs-00000080, rgba(0,0,0,.5)); font-size: 12px; line-height: 1.45; user-select: text; }
.info.right { right: auto; left: calc(100% + 8px); }
.info[hidden] { display: none; }
.info::-webkit-scrollbar { width: 6px; } .info::-webkit-scrollbar-thumb { background: rgba(var(--border-rgb), .9); border-radius: 3px; }
.info-head { display: flex; align-items: flex-start; gap: 6px; padding-bottom: 6px; margin-bottom: 8px; border-bottom: 1px solid rgba(var(--border-rgb), .8); }
.info-head h3 { flex: 1; margin: 0; font-size: 14px; color: var(--accent); }
.info-head small { display: block; font-size: 11px; font-weight: 400; color: var(--faint); }
.info h4 { margin: 10px 0 4px; font-size: 11px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; color: var(--faint); }
.info p { margin: 0 0 6px; color: var(--dim); white-space: pre-line; }
.info .goal { color: var(--text); font-weight: 600; }
.info .place { display: flex; align-items: center; gap: 6px; }
.info .place span { flex: 1; color: var(--text); }
.info .act { height: 24px; padding: 0 9px; border-radius: 4px; border: 1px solid rgba(var(--border-rgb), .9); background: rgba(var(--raised-rgb), .9); color: var(--text); font-size: 11px; display: inline-flex; align-items: center; gap: 5px; }
.info .act:hover { border-color: rgba(var(--accent-rgb), .7); color: var(--accent); }
.info .act svg { width: 11px; height: 11px; }
.info ul { margin: 0; padding: 0; list-style: none; }
.info li { display: flex; align-items: center; gap: 8px; min-height: 24px; color: var(--text); }
.info li img { width: 24px; height: 24px; image-rendering: pixelated; }
.info li em { margin-left: auto; font-style: normal; color: var(--dim); font-variant-numeric: tabular-nums; }
.info .links { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.info .copied { flex-basis: 100%; font-size: 11px; color: var(--good); }
.head .name { color: var(--text); text-align: left; } .head .name:hover { color: var(--accent); text-decoration: underline; text-underline-offset: 3px; }
.claim { display: block; width: 100%; height: 24px; margin: 3px 0; border-radius: 4px; background: var(--fw-hb-e1bb4e, #e1bb4e); color: var(--fw-ht-1d2025, #1d2025); font-weight: 600; } .claim:hover { background: var(--fw-hb-ecca66, #ecca66); }
.untrack { width: 22px; height: 18px; border-radius: 4px; color: var(--faint); display: flex; align-items: center; justify-content: center; }
.untrack:hover { background: var(--fw-hb-ffffff1a, rgba(255,255,255,.1)); color: var(--text); }
.untrack svg { width: 11px; height: 11px; }
.warp { width: 22px; height: 18px; border-radius: 4px; color: var(--dim); display: flex; align-items: center; justify-content: center; }
.warp svg { width: 12px; height: 12px; }
.warp:hover { background: rgba(var(--accent-rgb), .18); color: var(--accent); }
.warp.busy { opacity: .5; pointer-events: none; }
.npc { display: block; margin: 2px 0 1px 8px; font-size: calc(var(--fs) * .92); text-align: left; color: var(--fw-ht-8fc7ff, #8fc7ff); text-shadow: var(--shadow); }
.npc span { border-bottom: 1px dotted var(--fw-hl-8fc7ff, #8fc7ff); } .npc:hover { color: var(--fw-ht-ffffff, #fff); } .npc small { color: var(--dim); }
.npc.busy { opacity: .5; pointer-events: none; }
.ask { margin: 4px 0 0 8px; font-size: 11px; color: var(--text); text-shadow: var(--shadow); } .info .ask { margin: 8px 0 0; }
.ask button { height: 26px; margin: 6px 6px 0 0; padding: 0 10px; background: var(--fw-hb-2b3036, #2b3036); border: 1px solid var(--fw-hl-555a64, #555a64); border-radius: 4px; font-weight: 600; } .ask button:hover { border-color: var(--fw-hl-8b909a, #8b909a); }
.ask .red { background: var(--fw-hb-7a2b2f, #7a2b2f); border-color: var(--fw-hl-a33b40, #a33b40); color: #fff; } .ask .red:hover { background: var(--fw-hb-8d3237, #8d3237); }
.note { margin: 2px 0 0 8px; font-size: 11px; color: var(--fw-ht-e89a8a, #e89a8a); text-shadow: var(--shadow); }
.note.ok { color: var(--good); }
.line { display: flex; align-items: center; gap: 6px; min-height: 22px; padding-left: 8px; font-size: calc(var(--fs) * .92); color: var(--dim); text-shadow: var(--shadow); }
.line-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.line.go .line-text { color: var(--text); }
.line-count { flex: none; font-variant-numeric: tabular-nums; color: var(--text); }
.line.done { color: var(--faint); } .line.done .line-count { color: var(--good); }
.bar { height: 3px; margin: 0 0 2px 8px; border-radius: 4px; overflow: hidden; background: rgba(var(--border-rgb), .5); }
.bar span { display: block; height: 100%; background: var(--accent); border-radius: inherit; }
.bar.done span { background: var(--good); }
.route { flex: none; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; border-radius: 4px;
  border: 1px solid rgba(var(--border-rgb), .9); background: rgba(var(--raised-rgb), calc(.4 + var(--o) * .5)); color: var(--dim); }
.route svg { width: 12px; height: 12px; }
.route:hover { border-color: rgba(var(--border-rgb), 1); color: var(--text); background: rgba(var(--raised-rgb), 1); }
.route.live { border-color: rgba(var(--accent-rgb), .7); background: rgba(var(--accent-rgb), .18); color: var(--accent); }
.gap { flex: none; width: 22px; }
.empty { margin: 0; font-size: 11px; color: var(--faint); text-shadow: var(--shadow); }
.settings { display: none; margin-bottom: 8px; padding: 8px; border-radius: 4px; background: rgba(var(--raised-rgb), .95); border: 1px solid rgba(var(--border-rgb), .9); }
.show-settings .settings { display: block; }
.field { display: block; margin-bottom: 8px; font-size: 11px; color: var(--dim); }
.field b { float: right; font-weight: 600; color: var(--text); }
input[type=range] { width: 100%; accent-color: var(--accent); }
.toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; font-size: 11px; color: var(--dim); }
.toggle i { width: 28px; height: 16px; border-radius: 8px; background: rgba(var(--border-rgb), 1); position: relative; }
.toggle i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--fw-hb-cfd3dc, #cfd3dc); transition: left .15s; }
.toggle[aria-pressed=true] i { background: var(--accent); } .toggle[aria-pressed=true] i::after { left: 14px; background: var(--fw-hb-2a2412, #2a2412); }
.restore { margin-top: 8px; font-size: 11px; color: var(--accent); }
.restore:hover { text-decoration: underline; }
`;

// Hides the client's own tracker while ours is up, and the navigation window while a route of ours runs.
const HIDE_STOCK = ':host { display: none !important; }';
const QUIET_NAV = ':host(.fw-quiet) { opacity: 0 !important; pointer-events: none !important; }';

const ICON = {
    fold: '<svg viewBox="0 0 16 16"><path d="M3.5 5.8 8 10.3l4.5-4.5 1 1L8 12.3 2.5 6.8Z"/></svg>',
    gear: '<svg viewBox="0 0 16 16"><path d="M6.4 1.5h3.2l.35 1.55c.42.16.81.38 1.16.64l1.52-.52 1.6 2.77-1.22 1.02c.07.32.11.66.11 1.01s-.04.69-.11 1.01l1.22 1.02-1.6 2.77-1.52-.52a5.3 5.3 0 0 1-1.16.64L9.6 14.5H6.4l-.35-1.55a5.3 5.3 0 0 1-1.16-.64l-1.52.52-1.6-2.77 1.22-1.02A4.7 4.7 0 0 1 2.88 8c0-.35.04-.69.11-1.01L1.77 5.97l1.6-2.77 1.52.52c.35-.26.74-.48 1.16-.64L6.4 1.5ZM8 6.15A1.85 1.85 0 1 0 8 9.85 1.85 1.85 0 0 0 8 6.15Z"/></svg>',
    close: '<svg viewBox="0 0 16 16"><path d="M4.2 3.1 8 6.9l3.8-3.8 1.1 1.1L9.1 8l3.8 3.8-1.1 1.1L8 9.1l-3.8 3.8-1.1-1.1L6.9 8 3.1 4.2Z"/></svg>',
    route: '<svg viewBox="0 0 16 16"><path d="M14.2 1.8 1.6 7.2l5 1.9 1.9 5Z"/></svg>',
    warp: '<svg viewBox="0 0 16 16"><path d="M8 1a4.5 4.5 0 0 1 4.5 4.5c0 3.2-4.5 8.5-4.5 8.5S3.5 8.7 3.5 5.5A4.5 4.5 0 0 1 8 1Zm0 2.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM2 13.6h3.2l.9 1.4H2Zm8.8 0H14V15h-4.1Z"/></svg>',
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// The quest table's colour codes: "^0000FFFather Mareusis^000000" -> "Father Mareusis".
const plain = s => String(s ?? '').replace(/\^[0-9a-fA-F]{6}/g, '').trim();
const shown = host => !!host && getComputedStyle(host).display !== 'none';

// One quest's fields from the client's Lua quest table (text, not bytecode). Only the fields we use.
export function parseQuestTable(text) {
    const out = new Map();
    const starts = [...text.matchAll(/\[(\d+)\]\s*=\s*\{/g)];
    for (let i = 0; i < starts.length; i++) {
        const body = text.slice(starts[i].index, i + 1 < starts.length ? starts[i + 1].index : text.length);
        const str = key => body.match(new RegExp(`\\b${key}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`))?.[1]?.replace(/\\(.)/g, '$1');
        const num = key => Number(body.match(new RegExp(`\\b${key}\\s*=\\s*"?(\\d+)`))?.[1]);
        const block = body.match(/\bDescription\s*=\s*\{([\s\S]*?)\}/)?.[1] || '';
        const description = [...block.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => m[1].replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c))).join('\n');
        const entry = { title: str('Title'), summary: str('Summary'), description, map: str('NpcNavi'), x: num('NpcPosX'), y: num('NpcPosY') };
        if (entry.title !== undefined) out.set(Number(starts[i][1]), entry);
    }
    return out;
}

// "Poring ( 3 / 10 )" from the Quest Information window's monster list.
export function parseHunt(text) {
    const m = String(text).match(/^(.*?)\s*\(\s*(\d+)\s*\/\s*(\d+)\s*\)\s*$/);
    return m ? { name: m[1].trim(), n: Number(m[2]), max: Number(m[3]) } : null;
}

export default function falseworld(params = {}, api) {
    if (api?.version !== 1) throw new Error('Falseworld requires client API 1');
    const gate = createGate(api);
    api = gate.api;   // from here on nothing reaches the server while you talk to an NPC
    const comp = (...names) => api.components.current().find(c => names.includes(c.name)) || null;
    const offs = [gate.dispose];
    // The game's page is only "hidden" overflow: anything focused past an edge (shop signs reach there) scrolls the whole game
    // away and leaves black behind. "clip" never scrolls.
    const still = document.createElement('style');
    still.textContent = 'body { overflow: clip !important; }';
    document.head.append(still);
    offs.push(() => still.remove());
    const pct = (v, d) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : d);
    const hex = String(params.route_color || '').match(/^#?([0-9a-f]{6})$/i)?.[1] || 'f6e27a';
    // the settings you change in the game (Settings window); they start from the mod manager's values
    const own = createOwn(api, { ...CHAT_DEFAULTS, ...GRAY_DEFAULTS, hubPanel: true, look: 'now', charSky: 'auto', compactStatus: false, compactEquipment: false, compactInventory: false, escape: 'menu', gear: 'chat', routeOn: true, routeColor: `#${hex.toLowerCase()}`, routeOpacity: pct(params.route_opacity, 100), routeSpeed: pct(params.route_speed, 100),
        routeSize: pct(params.route_size, 100), routeSpacing: pct(params.route_spacing, 100), mapColor: '#4fc3ff', mapLine: 3, pingOn: true, pingKey: String(params.ping_key || 'Middle Click').trim() || 'Middle Click', minimap: pct(params.minimap_size, 0), latency: true, cooldowns: true, stockOn: true, stockAmmo: 100, stockHeal: 10, windowKeys: {} });

    // The route stays drawn while the client still shows one (its target text goes away on arrival or close).
    let routeOn = false;
    const routeCheck = setInterval(() => {
        const nav = comp('Navigation');
        const target = nav?.root.querySelector('.target-info');
        routeOn = !!nav && shown(nav.host) && !!target && getComputedStyle(target).display !== 'none';
    }, 300);
    let routeLook = {};
    const relook = () => { routeLook = { color: [1, 3, 5].map(i => parseInt(own.get('routeColor').slice(i, i + 2), 16) / 255), opacity: own.get('routeOpacity') / 100, speed: own.get('routeSpeed') / 100, size: own.get('routeSize') / 100, spacing: own.get('routeSpacing') / 100 }; };
    relook();
    for (const k of ['routeColor', 'routeOpacity', 'routeSpeed', 'routeSize', 'routeSpacing']) own.on(k, relook);
    const route = createRoute(api, { active: () => routeOn && own.get('routeOn'), look: () => routeLook });
    offs.push(() => { clearInterval(routeCheck); route.dispose(); });

    const gray = createGrayMap(api, own), commands = createCommands(api, comp);
    offs.push(() => { gray.dispose(); commands.dispose(); });

    offs.push(createRun(api));
    if (params.minimap !== false) offs.push(minimap(own, api, comp));
    // the NPC list feeds the name pills, the dialog's portrait and the Alt+V panel's pill switch
    const names = createNames(api, { pills: params.npc_names !== false });
    offs.push(() => names.dispose());
    const sets = createGearSets(api, comp, { hotbar: params.hotbar !== false });
    const ways = createWays(api);
    offs.push(() => ways.dispose());
    let settings = null, tracking = null;
    const basic = id => comp('BasicInfoV5', 'BasicInfoV4')?.root.querySelector(`.buttons #${id}`)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const looks = createLooks(api, comp, own, { press: basic, quests: () => tracking?.quests?.(), settings: () => settings.open() });
    offs.push(() => looks.dispose());
    if (params.chat !== false) offs.push(createChat(api, comp, own, { settings: page => settings.open(page) }));
    let nav = null;
    if (params.windows !== false) { nav = createNavigation(api, comp, { ways, mapNames: loadMapNames }); offs.push(() => nav.dispose()); }
    const rewards = createRewards(api);
    if (params.windows !== false) offs.push(createWorldMap(api, { rewards, ways, own }));
    if (params.map_pings !== false) { const p = createPing(api, comp, { key: () => own.get('pingKey'), on: () => own.get('pingOn') }); offs.push(() => p.dispose()); }
    const auction = createAuction(api, comp);
    offs.push(() => auction.dispose());
    const hub = createHub(api), hubWin = hubWindow(api, hub);
    offs.push(() => { hubWin.dispose(); hub.dispose(); });
    const others = createOtherAuras(api), costumes = createCostumes(api, comp, others);
    offs.push(() => { sets.dispose(); costumes.dispose(); others.dispose(); });
    if (params.windows !== false) {
        const status = () => basic('info');
        offs.push(createBags(api, comp), createEquipment(api, comp, { gear: sets.toggle, status, costumes: costumes.effects }), createSkills(api, comp), createParty(api, comp));
    }
    if (params.player_frame !== false) offs.push(createPlayerFrame(api, comp, names, { 'fw:page': looks.openPage, 'fw:gearset': sets.toggle, 'fw:costume': costumes.toggle, 'fw:auction': auction.toggle, 'fw:hub': hubWin.toggle, 'fw:commands': commands.toggle, option: () => settings.open() }));
    if (params.hotbar !== false) offs.push(createHotbar(api, comp));
    if (params.movable_buttons !== false) offs.push(createMovables(api, comp));
    if (params.windows !== false || params.chat !== false) offs.push(createSkins(api, comp, { frames: params.windows !== false, chat: params.chat !== false }));
    if (params.status_window !== false) offs.push(createStatus(api, comp));
    if (params.windows !== false) offs.push(createWindows(api));
    offs.push(createCompact(api, own), createItemWidth(api));
    if (params.resize !== false) offs.push(createSizes(api, { bags: params.windows !== false, own }));
    offs.push(createExtras(api, comp, { npc: params.windows !== false, escape: params.windows !== false, minimap: params.minimap !== false, ping: params.ping !== false, own }));
    if (params.tracker !== false) offs.push(tracker(params, api, comp, loadMapNames, ways, t => { tracking = t; }, { rewards, nav, hub: { hub, open: hubWin.toggle, own } }));
    if (params.travel !== false) offs.push(createTravel(api, comp, loadMapNames, { mapSize, onPicture }));
    if (params.npc_dialog !== false) offs.push(createDialog(api, comp, names));
    if (params.char_screens !== false) offs.push(createCharScreens(api, own));
    const layout = createLayout(api, comp); // last: it moves the pieces made above
    offs.push(() => layout.dispose());
    const latency = async () => { const t = performance.now(); await api.server.request('falseworld', 'ping', { timeout: 5000 }); return Math.round(performance.now() - t); };
    const hud = createHideHud();
    // the windows a key of your own can open (Settings, Keyboard, Our windows)
    const WINDOWS = [['quests', 'Quests', () => tracking?.quests?.()], ['rewards', 'Rewards to claim', () => tracking?.quests?.('claim')], ['navigation', 'Navigation', () => nav?.toggle()], ['gear', 'Gear sets', sets.toggle], ['costumes', 'Costumes', costumes.toggle], ['auction', 'Auction house', auction.toggle], ['hub', 'Adventure Hub', hubWin.toggle], ['commands', 'Commands', commands.toggle], ['settings', 'Settings', () => (settings.isOpen() ? settings.close() : settings.open())], ['hud', 'Hide the interface', hud.toggle]];
    offs.push(createKeys(own, WINDOWS), createCooldowns(api, own), createStock(api, own), hud.dispose);
    settings = createSettings(api, comp, own, { windows: WINDOWS, names, others, commands, gray: gray.supported(), tracker: () => tracking, layout: layout.open, barSize: { get: () => Math.round(layout.size('hotbar') * 100), set: v => layout.setSize('hotbar', v / 100), def: 100 }, latency, pings: params.map_pings !== false, latencyPill: params.ping !== false });
    offs.push(() => settings.dispose());
    return () => { for (const off of offs.reverse()) off(); };
}

// ---- The minimap, larger: the client draws it at 128 px; we zoom the window and give its canvas more pixels so
// the zoomed map stays sharp (the client's drawing is scaled by the canvas transform).
function minimap(own, api, comp) {
    const done = new Map();   // shadow root -> the latest object of its window
    function apply(c) {
        if (!c || !/^MiniMap/.test(c.name)) return;
        const canvas = c.root.querySelector('canvas');
        if (!canvas) return;
        const s = minimapScale(own.get('minimap'), window.innerWidth, window.innerHeight);
        const k = Math.min(4, Math.ceil(s));
        c.host.style.zoom = String(s);
        c.host.style.setProperty('--fw-zoom', String(s));
        if (canvas.width !== 128 * k) {
            canvas.width = canvas.height = 128 * k;
            canvas.style.width = canvas.style.height = '128px';
            canvas.getContext('2d').setTransform(k, 0, 0, k, 0, 0);
        }
        done.set(c.root, c);
    }
    const reset = c => {
        c.host.style.removeProperty('zoom'); c.host.style.removeProperty('--fw-zoom');
        const canvas = c.root.querySelector('canvas');
        if (canvas && canvas.width !== 128) { canvas.width = canvas.height = 128; canvas.style.removeProperty('width'); canvas.style.removeProperty('height'); }
    };
    const offAppend = api.on('ui:append', apply);
    const offRemove = api.on('ui:remove', c => done.delete(c.root));
    const resize = () => { for (const c of done.values()) apply(c); };
    window.addEventListener('resize', resize);
    own.on('minimap', resize);
    apply(comp('MiniMapV2', 'MiniMap'));
    return () => { offAppend(); offRemove(); window.removeEventListener('resize', resize); for (const c of done.values()) reset(c); };
}

function tracker(params, api, comp, mapNames, ways, ready, { rewards, nav, hub }) {
    const quietNav = params.quiet_navigation !== false;

    const prefs = { ...DEFAULTS, ...api.preferences.get(PREFS, {}) };
    const save = () => { try { api.preferences.set(PREFS, prefs); } catch {} };

    const quests = new Map();    // id -> { id, title, summary, hunts, navis, order }
    let table = null;            // id -> quest table entry, loaded once
    let live = null;             // the navi info ("map,x,y") whose route is on the ground
    let liveSince = 0;
    let liveName = '';           // where the route on the ground goes (v0.15.0: shown above the quests, with Stop)
    let probing = false;
    const gone = new Map();      // id -> when it first went missing from the log
    const sheets = new Map();    // component root -> (css -> adopted sheet), to take back on dispose
    let openInfo = null;         // the quest whose details window is open
    const web = createWebWindow(); // iRO Wiki, shown inside the game
    let givers = null;           // id -> [npc, map, x, y], the quest list the Quest window ships (NPC names)
    let asking = null;           // { id, sure, text }: the quest offered for removal, and whether it was clicked once
    const paid = new Set();      // handed in from the Quests window: gone for good, no need to wait
    const dropped = new Set();   // quests removed here: they are not "completed"
    let note = null;             // { id, text, ok, until }: the last warp's answer under its quest

    // ---- The tracker's own element ----
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = STYLE + PANEL_CSS + NO_CURSOR;
    const box = document.createElement('div');
    box.className = 'fw-tracker';
    box.innerHTML = `
        <header class="head" title="Drag to move">
            <button class="name" title="Open the Quests window">Tracking</button><span class="count"></span>
            <button class="icon fold" title="Fold the tracker">${ICON.fold}</button>
            <button class="icon gear" title="Tracker settings">${ICON.gear}</button>
        </header>
        <div class="settings">
            <label class="field">Background opacity <b class="v-opacity"></b><input class="s-opacity" type="range" min="0" max="100" step="1"></label>
            <label class="field">Font size <b class="v-font"></b><input class="s-font" type="range" min="10" max="20" step="1"></label>
            <label class="field">Width <b class="v-width"></b><input class="s-width" type="range" min="200" max="420" step="10"></label>
            <button class="toggle s-outline">Text outline <i></i></button>
            <button class="restore" hidden></button>
        </div>
        <div class="info" hidden></div><div class="body"><div class="hubbox" hidden></div><div class="going" hidden></div><div class="list"></div><p class="empty">No active quests. Quests you take show up here, with a route to where they send you.</p></div>`;
    shadow.append(style, box);
    host.style.display = 'none'; // shown once a map is entered, not over the login screens
    document.body.append(host);
    for (const ev of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']) box.addEventListener(ev, e => e.stopPropagation());
    const $ = sel => box.querySelector(sel);

    function applyLook() {
        box.style.setProperty('--o', prefs.opacity / 100);
        box.style.setProperty('--fs', `${prefs.font}px`);
        box.style.width = `${prefs.width}px`;
        box.classList.toggle('no-outline', !prefs.outline);
        box.classList.toggle('folded', prefs.folded);
        box.style.display = prefs.off ? 'none' : '';
        $('.v-opacity').textContent = `${prefs.opacity}%`;
        $('.v-font').textContent = `${prefs.font} px`;
        $('.v-width').textContent = `${prefs.width} px`;
        $('.s-opacity').value = prefs.opacity; $('.s-font').value = prefs.font; $('.s-width').value = prefs.width;
        $('.s-outline').setAttribute('aria-pressed', String(prefs.outline));
        const hidden = prefs.untracked.length;
        $('.restore').hidden = !hidden;
        $('.restore').textContent = `Track the ${hidden} hidden quest${hidden === 1 ? '' : 's'} again`;
        place();
    }
    function place() {
        const w = box.offsetWidth || prefs.width, h = box.offsetHeight || 40;
        const x = prefs.x ?? window.innerWidth - w - 16;
        const mini = comp('MiniMapV2', 'MiniMap');
        const buffs = comp('StatusIcons')?.root.querySelector('#StatusIcons')?.getBoundingClientRect();
        const under = mini && shown(mini.host) ? Math.round(Math.max(mini.host.getBoundingClientRect().bottom, buffs?.height ? buffs.bottom : 0) + 12) : 220;
        box.style.left = `${Math.max(0, Math.min(window.innerWidth - w, x))}px`;
        const top = Math.max(0, Math.min(window.innerHeight - Math.min(h, 60), prefs.y ?? under));
        box.style.top = `${top}px`;
        // end above the menu buttons at the bottom right, also with the settings or a route open above the list
        const above = $('.settings').offsetHeight + $('.going').offsetHeight + ($('.hubbox').offsetHeight ? $('.hubbox').offsetHeight + 7 : 0);
        $('.list').style.maxHeight = `max(120px, calc(${window.innerHeight - top - 150}px / var(--fw-piece, 1) - ${above}px))`;
    }
    const grows = new ResizeObserver(place); for (const s of ['.settings', '.going', '.hubbox']) grows.observe($(s));
    const offHub = hubPanel($('.hubbox'), hub);
    for (const [key, sel] of [['opacity', '.s-opacity'], ['font', '.s-font'], ['width', '.s-width']])
        $(sel).addEventListener('input', e => { prefs[key] = Number(e.target.value); save(); applyLook(); });
    $('.s-outline').addEventListener('click', () => { prefs.outline = !prefs.outline; save(); applyLook(); });
    $('.restore').addEventListener('click', () => { prefs.untracked = []; save(); applyLook(); render(); });
    $('.fold').addEventListener('click', () => { prefs.folded = !prefs.folded; save(); applyLook(); });
    $('.gear').addEventListener('click', () => box.classList.toggle('show-settings'));
    $('.head .name').addEventListener('click', () => { if (!qwin) return; if (qwin.isOpen()) qwin.close(); else { probe(); qwin.open({ page: 'active' }); } });

    let drag = null;
    $('.head').addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = box.getBoundingClientRect();
        drag = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top };
        $('.head').setPointerCapture(e.pointerId);
    });
    $('.head').addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        prefs.x = Math.round(e.clientX - drag.dx); prefs.y = Math.round(e.clientY - drag.dy); place();
    });
    $('.head').addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });
    window.addEventListener('resize', place);

    // ---- Data ----
    async function loadTable() {
        if (table) return table;
        table = new Map();
        const files = ['System/OngoingQuestInfoList.lub', ...(window.ROConfigLocal?.customQuestInfo || [])];
        const decoder = new TextDecoder('euc-kr');
        for (const file of files) {
            try {
                const res = await fetch('/' + file.split('/').map(encodeURIComponent).join('/'));
                if (res.ok) for (const [id, q] of parseQuestTable(decoder.decode(await res.arrayBuffer()))) table.set(id, q);
            } catch {}
        }
        render();
        return table;
    }

    // Fill the Quest Information window with each active quest, read it, hide it again.
    function probe() {
        const log = comp('Quest', 'QuestV1');
        if (!log || probing) return;
        let helper = comp('QuestHelper', 'QuestHelperV1');
        if (helper && shown(helper.host)) return; // the player is reading a quest: leave it alone
        probing = true;
        const seen = new Set();
        try {
            const items = [...log.root.querySelectorAll('#active-quest-list > li.quest-item')];
            items.forEach((li, order) => {
                const id = Number((li.querySelector('button[id^="qid"]')?.id || li.id || '').replace(/\D/g, ''));
                if (!id) return;
                li.dispatchEvent(new MouseEvent('click', { bubbles: false }));
                helper = comp('QuestHelper', 'QuestHelperV1');
                if (!helper) return;
                const r = helper.root;
                const text = sel => r.querySelector(sel);
                const desc = text('.quest-info-description-panel-text .quest-ui-text-span') || text('.objective');
                const hunts = [...r.querySelectorAll('.quest-info-monster-panel-text li')].map(li => parseHunt(li.textContent)).filter(Boolean);
                if (!hunts.length) for (const o of r.querySelectorAll('.monster-select option'))
                    hunts.push({ name: o.textContent.trim(), n: Number(o.getAttribute('current')), max: Number(o.getAttribute('max')) });
                const navis = [...(desc?.querySelectorAll('.navi-link') || [])]
                    .map(a => ({ info: a.dataset.naviInfo, name: plain(a.dataset.naviName || a.textContent) }))
                    .filter(n => n.info && n.info.split(',').length >= 3);
                const title = (text('.quest-info-title-panel-text') || text('.title'))?.textContent.trim();
                const items = [...r.querySelectorAll('.quest-info-reward-li-item-list li')].map(li => ({
                    name: li.querySelector('.quest-reward-item-name')?.textContent.trim() || '',
                    n: Number(li.querySelector('.quest-reward-item-info > span:last-child')?.textContent) || 1,
                    icon: (/url\("?([^")]+)"?\)/.exec(li.querySelector('.quest-icon')?.style.backgroundImage || '') || [])[1] || '',
                })).filter(i => i.name);
                const rewards = { base: Number(text('.quest-info-reward-li-base')?.textContent) || 0, job: Number(text('.quest-info-reward-li-job')?.textContent) || 0, items };
                const deadline = text('.quest-info-bottom-deadline-info-text')?.textContent.trim() || '';
                quests.set(id, { id, order, title, hunts, navis, rewards, deadline, text: desc?.textContent.trim() || '', summary: plain(text('.summary')?.textContent) });
                seen.add(id);
            });
        } finally {
            if (helper) helper.host.style.display = 'none';
            probing = false;
        }
        for (const id of [...quests.keys()]) if (!seen.has(id)) {
            const q = quests.get(id), sure = paid.has(id) || dropped.has(id);   // handed in or abandoned here: no need to wait
            if (!gone.has(id)) { gone.set(id, Date.now()); if (!sure) continue; }
            if (Date.now() - gone.get(id) < 4000 && !sure) continue;
            paid.delete(id);
            gone.delete(id); quests.delete(id);
            if (dropped.delete(id)) continue;
            const title = plain(table?.get(id)?.title) || q.title || '';
            prefs.completed = [...(prefs.completed || []).filter(c => c.id !== id), { id, title, at: Date.now() }].slice(-200);
            save();
        }
        for (const id of seen) gone.delete(id);
        ripe();
        qwin?.render();
        if (seen.size && !table) loadTable();
        render();
    }

    // Ask the server which quests can be handed in: when a count or the log changed, else now and then (brought items).
    let ripeFor = '', ripeAt = 0;
    function ripe() {
        const now = [...quests.values()].map(q => `${q.id}:${q.hunts.map(h => h.n)}`).join();
        if (!qwin || (now === ripeFor && Date.now() - ripeAt < 30000)) return;
        ripeFor = now; ripeAt = Date.now();
        rewards.check([...quests.keys()], true);
    }

    // ---- Routes: the client's own navigation, started from a link it already knows how to follow ----
    function route(info, name) {
        // The Quest Information window listens for .navi-link clicks on its shadow root.
        let helper = comp('QuestHelper', 'QuestHelperV1');
        if (!helper) { probe(); helper = comp('QuestHelper', 'QuestHelperV1'); }
        helper = helper || comp('NpcBox'); // the NPC dialog follows the same links (no quest yet: Questlines)
        if (helper) {
            const link = document.createElement('span');
            link.className = 'navi-link';
            link.dataset.naviInfo = info;
            link.dataset.naviName = name;
            link.style.display = 'none';
            helper.root.append(link);
            try { link.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true })); } finally { link.remove(); }
        }
        // neither window exists (no quest in your log, no NPC talked to yet): the game's own command starts the same route
        if (!shown(comp('Navigation')?.host)) { const [map, x, y] = String(info).split(','); typeLine(comp, `/navi ${map} ${x}/${y}`); }
        const nav = comp('Navigation');
        const on = !!nav && shown(nav.host);
        live = on ? info : null;
        liveName = plain(name || '') || String(info).split(',')[0];
        liveSince = performance.now();
        if (nav) {
            adopt(nav.root, QUIET_NAV);
            nav.host.classList.toggle('fw-quiet', on && quietNav);
        }
        render();
        return on;
    }
    // The client clears its route on arrival (completeNavigation) and when the window is closed.
    // The route row: where it goes, for which quest, the next step from the client's Navigation, and Stop.
    let told = null;
    function going() {
        if (told !== live) { told = live; dispatchEvent(new CustomEvent('falseworld:live', { detail: live ? { info: live, name: liveName } : null })); }
        const row = $('.going');
        row.hidden = !live;
        if (!live) return;
        const q = [...quests.values()].find(x => lines(x).some(l => l.info === live));
        const nav = comp('Navigation'), step = nav?.root.querySelector('.location-title')?.textContent.trim() || nav?.root.querySelector('.target-coordinates')?.textContent.trim() || '';
        const html = `${ICON.route}<span><b>${esc(liveName)}</b><small>${step ? `<i>Next</i> ${esc(step)}` : esc(q?.title || '')}</small></span><button class="stop" title="Stop the route">✕ Stop</button>`;
        if (row.dataset.html !== html) { row.dataset.html = html; row.innerHTML = html; }
    }
    function stop() {
        const nav = comp('Navigation');
        live = null;
        nav?.host.classList.remove('fw-quiet');
        nav?.root.querySelector('.close')?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
        if (nav && shown(nav.host)) nav.host.style.display = 'none';
        render();
    }
    $('.going').addEventListener('click', e => { if (e.target.closest('.stop')) stop(); });
    function watchRoute() {
        going();
        if (!live || performance.now() - liveSince < 2000) return;
        const nav = comp('Navigation');
        const target = nav?.root.querySelector('.target-info');
        if (!nav || !shown(nav.host) || (target && getComputedStyle(target).display === 'none')) {
            live = null;
            nav?.host.classList.remove('fw-quiet');
            render();
        }
    }

    // ---- Drawing ----
    function lines(q) {
        const out = [];
        const t = table?.get(q.id);
        const summary = plain(t?.summary) || q.summary;
        const giver = t?.map && t.x ? `${t.map},${t.x},${t.y}` : null;
        if (summary || giver) out.push({ text: summary || 'Talk to the quest giver', info: giver, name: summary || q.title });
        for (const h of q.hunts) out.push({ text: h.name, hunt: h });
        const known = new Set(out.map(l => l.info).filter(Boolean));
        for (const n of q.navis) {
            if (known.has(n.info) || out.length >= 6) continue;
            known.add(n.info);
            out.push({ text: n.name, info: n.info, name: n.name });
        }
        return out;
    }
    // Where the warp button sends you: the quest's NPC from the quest table, else its first place link.
    function warpTarget(q) {
        const t = table?.get(q.id);
        if (t?.map && t.x) return { map: t.map, x: t.x, y: t.y };
        const n = q.navis[0];
        if (!n) return null;
        const [map, x, y] = n.info.split(',');
        return Number(x) ? { map, x: Number(x), y: Number(y) } : null;
    }
    // the NPC in a quest's lines: its name opens the way (one click warps)
    function npcOf(q) {
        const w = warpTarget(q);
        if (!w) return null;
        const t = table?.get(q.id), g = givers?.[q.id], giver = !!(t?.map && t.x);
        const link = q.navis.find(n => n.info.startsWith(`${w.map},`));
        const name = giver ? link?.name || (g && g[1] === w.map ? plain(g[0]).replace(/#.*$/, '') : '') || 'Quest NPC' : link.name;
        return { ...w, name, giver, place: areas?.get(w.map.toLowerCase()) || w.map };
    }
    // check: ask the server to look for the NPC first, and offer to remove the quest when it is not there
    async function warp(q, button, check = false) {
        const w = warpTarget(q);
        if (!w || !/^[\w@-]+$/.test(w.map)) return;
        button.classList.add('busy');
        let text = '', ok = false;
        try {
            const reply = String(await api.server.request('falseworld', `warp ${q.id} ${w.map} ${w.x | 0} ${w.y | 0}${check ? ' 1' : ''}`, { timeout: 5000 }) ?? '');
            ok = reply.startsWith('ok');
            text = ok ? `Warped to ${w.map} (${w.x}, ${w.y})` : reply.replace(/^err\|/, '') || 'The warp did not answer.';
        } catch {
            text = 'The warp did not answer. Is the mod applied on the server (Apply & restart)?';
        }
        button.classList.remove('busy');
        if (text.startsWith('gone|')) { asking = { id: q.id, sure: false, text: 'This NPC isn’t on this server, so the quest can’t be finished.' }; note = null; render(); return; }
        note = { id: q.id, text, ok, until: Date.now() + 5000 };
        render();
        setTimeout(() => { if (note && Date.now() >= note.until) { note = null; render(); } }, 5100);
    }

    // Remove a quest from the server's quest log for good: asked twice.
    const askHtml = id => (asking?.id === id ? `<div class="ask">${esc(asking.text)}<br><button class="red drop">${asking.sure ? 'Click again to remove' : 'Remove quest'}</button><button class="keep">Keep</button></div>` : '');
    async function answer(e) {
        if (e.target.closest('.keep')) { asking = null; render(); return true; }
        if (!e.target.closest('.drop') || !asking) return false;
        if (!asking.sure) { asking.sure = true; render(); return true; }
        const { id } = asking;
        asking = null;
        let reply = '';
        try { reply = String(await api.server.request('falseworld', `drop ${id}`, { timeout: 5000 }) ?? ''); } catch {}
        if (reply.startsWith('ok')) { dropped.add(id); quests.delete(id); if (openInfo === id) openInfo = null; $('.info').hidden = openInfo === null; }
        else { note = { id, ok: false, text: reply.replace(/^err\|/, '') || 'The server did not answer. The quest is still there.', until: Date.now() + 5000 }; setTimeout(() => { if (note && Date.now() >= note.until) { note = null; render(); } }, 5100); }
        qwin?.render();
        render();
        return true;
    }

    // ---- The quest details window: the game's full text and rewards, the place with route and warp, and links ----
    // The quest table colours names with ^RRGGBB ... ^000000; the game's dark blue is lifted to read on charcoal.
    const colored = s => esc(s).replace(/\^([0-9a-fA-F]{6})([\s\S]*?)(?=\^[0-9a-fA-F]{6}|$)/g, (m, c, t) =>
        c.toLowerCase() === '000000' ? t : `<span style="color:#${/^0000/i.test(c) ? '7fb2ff' : c}">${t}</span>`);
    // A new window may be refused inside the game: then the link goes to the clipboard, and this says so.
    async function visit(url) {
        try { if (window.open(url, '_blank', 'noopener')) return ''; } catch {}
        try { await navigator.clipboard.writeText(url); return 'Link copied: paste it in your browser.'; } catch { return url; }
    }
    const ROCK = t => `https://www.google.com/search?q=${encodeURIComponent(`site:rockmmo.com "${t}"`)}`;
    function showInfo(id) {
        const q = quests.get(id), panel = $('.info');
        if (!q) { openInfo = null; panel.hidden = true; return; }
        const t = table?.get(id);
        const title = plain(t?.title) || q.title || `Quest ${id}`;
        const w = warpTarget(q);
        const place = t?.map && t.x ? `${t.map},${t.x},${t.y}` : q.navis[0]?.info || null;
        const r = q.rewards || { base: 0, job: 0, items: [] };
        const description = t?.description ? colored(t.description) : esc(q.text);
        panel.innerHTML = `<div class="info-head"><h3>${esc(title)}<small>Quest ${id}${q.deadline ? ` · ${esc(q.deadline)}` : ''}</small></h3>
                <button class="untrack info-close" title="Close">${ICON.close}</button></div>
            ${plain(t?.summary) ? `<p class="goal">${esc(plain(t.summary))}</p>` : ''}
            ${description ? `<p>${description}</p>` : ''}
            ${q.hunts.length ? `<h4>Hunt</h4><ul>${q.hunts.map(h => `<li>${esc(h.name)}<em>${h.n} / ${h.max}</em></li>`).join('')}</ul>` : ''}
            ${w ? `<h4>Where</h4><div class="place"><span>${esc(w.map)} (${w.x}, ${w.y})</span>
                ${place ? `<button class="act info-route" data-info="${esc(place)}" data-name="${esc(title)}">${ICON.route}Route</button>` : ''}
                <button class="act info-warp">${ICON.warp}Warp</button></div>` : ''}
            ${r.base || r.job || r.items.length ? `<h4>Rewards</h4><ul>
                ${r.base ? `<li>Base EXP<em>${r.base.toLocaleString('en-US')}</em></li>` : ''}${r.job ? `<li>Job EXP<em>${r.job.toLocaleString('en-US')}</em></li>` : ''}
                ${r.items.map(i => `<li>${i.icon ? `<img src="${esc(i.icon)}" alt="">` : ''}${esc(i.name)}<em>x${i.n}</em></li>`).join('')}</ul>` : ''}
            <h4>More about this quest</h4><div class="links">
                <button class="act info-wiki" data-title="${esc(title)}">iRO Wiki</button>
                <button class="act info-link" data-url="${esc(ROCK(title))}">RockMMO</button></div>
            ${askHtml(id) || '<div class="links"><button class="act info-drop">Remove this quest</button></div>'}`;
        panel.classList.toggle('right', box.getBoundingClientRect().left < 350);
        panel.hidden = false;
    }
    $('.info').addEventListener('click', async e => {
        const q = quests.get(openInfo);
        if (e.target.closest('.info-close')) { openInfo = null; $('.info').hidden = true; return; }
        const go = e.target.closest('.info-route');
        if (go) return route(go.dataset.info, go.dataset.name);
        const jump = e.target.closest('.info-warp');
        if (jump && q) return warp(q, jump);
        const wiki = e.target.closest('.info-wiki');
        if (wiki) return web.open(wiki.dataset.title);
        if (e.target.closest('.info-drop')) { asking = { id: openInfo, sure: false, text: 'Removing it takes the quest and its progress out of your log for good.' }; return render(); }
        if (e.target.closest('.ask')) return answer(e);
        const link = e.target.closest('.info-link');
        if (!link) return;
        const said = await visit(link.dataset.url);
        if (said) { link.parentElement.querySelector('.copied')?.remove(); link.parentElement.insertAdjacentHTML('beforeend', `<span class="copied">${esc(said)}</span>`); }
    });

    let listed = null;
    function render() {
        const list = $('.list');
        const hidden = new Set(prefs.untracked);
        const shownQuests = [...quests.values()].filter(q => !hidden.has(q.id)).sort((a, b) => a.order - b.order);
        $('.count').textContent = shownQuests.length ? `${shownQuests.length} quest${shownQuests.length === 1 ? '' : 's'}` : '';
        $('.empty').hidden = shownQuests.length > 0;
        const html = shownQuests.map(q => {
            const t = table?.get(q.id);
            const rows = lines(q);
            const isLive = rows.some(l => l.info && l.info === live);
            return `<div class="quest${isLive ? ' live' : ''}" data-id="${q.id}">
                <div class="quest-head"><span class="quest-title" title="${qwin ? 'Open in the Quests window' : 'Quest details'}">${esc(plain(t?.title) || q.title || `Quest ${q.id}`)}</span>
                    <button class="untrack" title="Stop tracking this quest">${ICON.close}</button></div>
                ${note && note.id === q.id ? `<p class="note${note.ok ? ' ok' : ''}">${esc(note.text)}</p>` : ''}
                ${openInfo === q.id ? '' : askHtml(q.id)}
                ${rewards.ready.has(q.id) ? '<button class="claim">Claim reward</button>' : ''}
                ${(n => n ? `<button class="npc" title="Click to warp to ${esc(n.name)}"><span>${esc(n.name)}</span><small> · ${esc(n.place)} ${n.x}, ${n.y}</small></button>` : '')(npcOf(q))}
                ${rows.map(l => {
                    const h = l.hunt, done = h && h.n >= h.max;
                    const btn = l.info
                        ? `<button class="route${l.info === live ? ' live' : ''}" data-info="${esc(l.info)}" data-name="${esc(l.name)}" title="Show the way">${ICON.route}</button>`
                        : '<span class="gap"></span>';
                    return `<div class="line${l.info ? ' go' : ''}${done ? ' done' : ''}"><span class="line-text">${esc(l.text)}</span>${h ? `<span class="line-count">${h.n}/${h.max}</span>` : ''}${btn}</div>`
                        + (h ? `<div class="bar${done ? ' done' : ''}"><span style="width:${Math.min(100, Math.round(100 * h.n / Math.max(1, h.max)))}%"></span></div>` : '');
                }).join('')}
            </div>`;
        }).join('');
        if (html !== listed) { listed = html; list.innerHTML = html; }   // an unchanged list stays, so a redraw never swallows a click
        if (openInfo !== null) showInfo(openInfo);
        going();
        applyLook();
    }
    $('.list').addEventListener('click', e => {
        const go = e.target.closest('.route');
        if (go) return route(go.dataset.info, go.dataset.name);
        const jump = e.target.closest('.npc');
        if (jump) { const q = quests.get(Number(jump.closest('.quest').dataset.id)); if (q) warp(q, jump, !!npcOf(q)?.giver); return; }
        if (e.target.closest('.ask')) { answer(e); return; }
        const head = e.target.closest('.quest-title');
        const pay = e.target.closest('.claim');
        if (pay || (head && qwin)) return qwin.open({ quest: Number((pay || head).closest('.quest').dataset.id) });
        if (head) { const id = Number(head.closest('.quest').dataset.id); openInfo = openInfo === id ? null : id; if (openInfo === null) $('.info').hidden = true; else showInfo(id); return; }
        const drop = e.target.closest('.untrack');
        if (drop) { prefs.untracked.push(Number(drop.closest('.quest').dataset.id)); save(); render(); }
    });

    // ---- The Quest window, opened instead of the game's quest log ----
    let areas = null;
    mapNames?.().then(m => { areas = m; render(); }).catch(() => {});
    fetch(new URL('./questlines.json', import.meta.url)).then(r => r.json()).then(l => { givers = l; render(); }).catch(() => {});
    const achievements = params.quest_window === false ? null : createAchievements(api, comp, () => { probe(); qwin.open({ page: 'ach:1' }); });
    const qwin = params.quest_window === false ? null : createQuestWindow(api, {
        quests, table: () => table, loadTable, route, wiki: title => web.open(title), prefs, save, changed: () => render(),
        trackerShown: on => { if (on !== undefined) { prefs.off = !on; save(); applyLook(); } return !prefs.off; },
        mapName: map => areas?.get(String(map).toLowerCase()) || map, ways, live: () => (live ? { info: live, name: liveName } : null), probe, nav, rewards, achievements, rock: title => visit(ROCK(title)), paid: ids => ids.forEach(id => paid.add(id)),
        async drop(id) {
            let r = '';
            try { r = String(await api.server.request('falseworld', `drop ${id}`, { timeout: 5000 }) ?? ''); } catch {}
            if (!r.startsWith('ok')) return r.replace(/^err\|/, '') || 'The server did not answer. The quest is still there.';
            dropped.add(id); quests.delete(id); render();
            return '';
        },
    });
    rewards.title = id => plain(table?.get(id)?.title);
    const offRipe = rewards.on(() => render());
    // a map clicked on the World Map: its quests (without this window the map's own page in Navigation opens)
    const onMap = e => { if (!qwin) return; e.preventDefault(); probe(); qwin.open({ map: e.detail.id, name: e.detail.name }); };
    addEventListener('falseworld:questmap', onMap);
    const LOG_OUT = ':host { opacity: 0 !important; pointer-events: none !important; }';
    function watchLog(c) {
        adopt(c.root, LOG_OUT);
        let was = shown(c.host);
        const o = new MutationObserver(() => {
            const now = shown(c.host);
            if (now && !was) { // the game opened its log (Alt+U, the menu): ours instead; the game's goes back out
                c.host.style.display = 'none';
                if (qwin.isOpen()) qwin.close(); else { probe(); qwin.open({ page: 'active' }); }
            }
            was = shown(c.host);
        });
        o.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        observers.set(c.host, o);
    }

    // ---- The client's windows ----
    function adopt(root, css) {
        if (!root) return;
        if (!sheets.has(root)) sheets.set(root, new Map());
        if (sheets.get(root).has(css)) return;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        sheets.get(root).set(css, sheet);
    }
    const observers = new Map();
    let pending = 0;
    const soon = () => { clearTimeout(pending); pending = setTimeout(probe, 250); };
    const offAppend = api.on('ui:append', c => {
        if (c.name === 'QuestWindow') adopt(c.root, HIDE_STOCK);
        if (c.name === 'Navigation') adopt(c.root, QUIET_NAV);
        if ((c.name === 'Quest' || c.name === 'QuestV1') && qwin && !observers.has(c.host)) watchLog(c);
        if ((c.name === 'Quest' || c.name === 'QuestV1') && !observers.has(c.root)) {
            const o = new MutationObserver(soon);
            o.observe(c.root, { childList: true, subtree: true });
            observers.set(c.root, o);
            soon();
        }
        if (c.name === 'ChatBox' && !observers.has(c.root)) {
            // "Mission [title], you killed [Poring]. (3/10)": a count moved.
            const o = new MutationObserver(records => {
                if (records.some(r => [...r.addedNodes].some(n => /Mission \[/.test(n.textContent || '')))) soon();
            });
            o.observe(c.root, { childList: true, subtree: true });
            observers.set(c.root, o);
        }
    });
    const offRemove = api.on('ui:remove', c => { for (const k of [c.root, c.host]) { observers.get(k)?.disconnect(); observers.delete(k); } });
    const offMap = presence(api, () => { host.style.display = ''; place(); setTimeout(probe, 800); }, () => { host.style.display = 'none'; });
    const timer = setInterval(() => { watchRoute(); if (!prefs.folded) probe(); }, 5000);
    const fast = setInterval(watchRoute, 1000);
    // other windows of ours ask for a route too (the Auction house's "Show the way")
    // (the one already running stays: a second click on its link would make the game close it)
    const asked = e => { if (e.detail?.info && !(live === e.detail.info && shown(comp('Navigation')?.host))) route(e.detail.info, e.detail.name || ''); };
    const follow = e => {
        const d = e.detail; probe(); d.found = [...quests.values()].filter(q => d.ids.includes(q.id)).map(q => ({ id: q.id, title: plain(table?.get(q.id)?.title) || q.title || `Quest ${q.id}` }));
        if (!d.show) return;
        prefs.untracked = prefs.untracked.filter(id => id !== d.show); prefs.off = prefs.folded = false; save(); applyLook(); render();
        const el = $(`.quest[data-id="${d.show}"]`); if (!el) return;
        el.scrollIntoView({ block: 'nearest' }); el.animate([{ background: 'rgba(240,181,74,.55)' }, { background: 'transparent' }], { duration: 2600, easing: 'ease-in' });
    };
    addEventListener('falseworld:follow', follow);
    addEventListener('falseworld:route', asked);
    addEventListener('falseworld:stop', stop);
    ready({ prefs, look() { save(); applyLook(); qwin?.render(); }, quests: qwin && (page => { if (qwin.isOpen()) return qwin.close(); probe(); qwin.open({ page: page || 'active' }); }) });

    applyLook();
    render();

    return () => {
        clearInterval(timer); clearInterval(fast); clearTimeout(pending); removeEventListener('falseworld:route', asked); removeEventListener('falseworld:follow', follow); offHub(); removeEventListener('falseworld:stop', stop);
        offAppend(); offRemove(); offMap();
        for (const o of observers.values()) o.disconnect();
        for (const [root, mine] of sheets) root.adoptedStyleSheets = root.adoptedStyleSheets.filter(s => ![...mine.values()].includes(s));
        comp('Navigation')?.host.classList.remove('fw-quiet');
        window.removeEventListener('resize', place);
        host.remove();
        web.dispose(); offRipe(); removeEventListener('falseworld:questmap', onMap);
        achievements?.dispose(); qwin?.dispose();
    };
}
