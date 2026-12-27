// Falseworld v0.5.0: the player frame (with your character's face, sprite.js), the menu buttons and the hotbar,
// in RO Classic Plus's look.

import { NO_CURSOR } from './cursor.js';
import { presence } from './leave.js';
import { dodge } from './sizes.js';
import { portrait } from './sprite.js';
import { resting } from './gate.js';
//
// Player frame: the client's Basic Info window (BasicInfoV4 below 4th class, BasicInfoV5 at 4th class) keeps
// receiving every update; it is hidden and our frame reads its fields (name, job, levels, HP/SP, exp %, weight,
// zeny). The menu it carried becomes round buttons at the bottom right that click its own buttons (the client
// listens for a click on each, keyed by id), so every window opens exactly as before.
//
// Hotbar: the client's ShortCut window keeps every slot, drag-drop, hotkey, cooldown and amount; a sheet lays
// its rows side by side at the bottom centre as dark tiles. The game stores how many rows show as the window's
// inline height (34 px a row) and its hotkey cycles it; we read that (data-rows) and our grip writes it back.

const HIDE = ':host { display: none !important; }';

// ---- Reading the Basic Info window ----
const num = s => Number(String(s ?? '').replace(/[^\d.-]/g, '')) || 0;
export function readBasic(root) {
    const text = sel => root.querySelector(sel)?.textContent.trim() ?? '';
    const pct = sel => {
        const el = root.querySelector(sel);
        if (!el || el.style.display === 'none') return null;
        const m = /([\d.]+)%/.exec(el.title || '') || /([\d.]+)%/.exec(el.querySelector('div')?.style.width || '');
        return m ? Math.min(100, Number(m[1])) : 0;
    };
    return {
        name: text('.large .name_value') || text('.name_value'),
        job: text('.job_value'),
        base: num(text('.blvl_value')),
        jobLevel: num(text('.jlvl_value')),
        hp: num(text('.hp_value')), hpMax: num(text('.hp_max_value')),
        sp: num(text('.sp_value')), spMax: num(text('.sp_max_value')),
        ap: root.querySelector('.ap_max_value') ? { n: num(text('.ap_value')), max: num(text('.ap_max_value')) } : null,
        bexp: pct('.bexp'), jexp: pct('.jexp'),
        weight: num(text('.weight_value')), weightMax: num(text('.weight_total')),
        zeny: text('.zeny_value') || '0',
    };
}

// id of the client's button -> [label, hotkey, icon]. Grouped on the bar by GROUPS below.
export const MENU = [
    ['fw:page', 'Character page', '', 'M1.5 3h6v10h-6Zm7 0h6v10h-6Z'],
    ['info', 'Status', 'Alt+A', 'M8 2.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6ZM2.8 14c.3-3 2.4-4.9 5.2-4.9s4.9 1.9 5.2 4.9Z'],
    ['equip', 'Equipment', 'Alt+Q', 'M8 1.5 13.5 3.6v4.1c0 3.3-2.3 5.7-5.5 6.8C4.8 13.4 2.5 11 2.5 7.7V3.6Z'],
    ['item', 'Items', 'Alt+E', 'M5.6 4.4V3.6a2.4 2.4 0 0 1 4.8 0v.8h2.3l.8 9.6H2.5l.8-9.6Zm1.3 0h2.2v-.8a1.1 1.1 0 0 0-2.2 0Z'],
    ['fw:costume', 'Costumes', '', 'M5.2 1.6 8 3.2l2.8-1.6 3.6 2.2-1.4 3.1-1.6-.6v7.6H4.6V6.3L3 6.9 1.6 3.8Z'],
    ['fw:gearset', 'Gear sets', '', 'M2 4.2h9.6v2H2Zm2.4 3.6H14v2H4.4ZM2 11.4h9.6v2H2ZM12.6 2.8l2 2.4-2 2.4Z'],
    ['skill', 'Skills', 'Alt+S', 'M8 1.4l1.9 4.1 4.5.5-3.4 3 1 4.4L8 11.1l-4 2.3 1-4.4-3.4-3 4.5-.5Z'],
    ['party', 'Party', 'Alt+Z', 'M5.6 3.2a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4Zm5.2.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM1.4 13c.2-2.5 1.9-4.1 4.2-4.1S9.6 10.5 9.8 13Zm9.4 0a5.4 5.4 0 0 0-1.6-3.7 3.6 3.6 0 0 1 5.4 3.7Z'],
    ['guild', 'Guild', 'Alt+G', 'M3.2 1.8h1.4v12.4H3.2Zm2 .4h7.6l-1.8 3 1.8 3H5.2Z'],
    ['quest', 'Quests', 'Alt+U', 'M4 1.8h6.6L13 4.2v10H4Zm1.6 4v1.2h5.8V5.8Zm0 2.6v1.2h5.8V8.4Zm0 2.6v1.2h3.8V11Z'],
    ['option', 'Settings', 'Esc', 'M6.4 1.5h3.2l.35 1.55c.42.16.81.38 1.16.64l1.52-.52 1.6 2.77-1.22 1.02c.07.32.11.66.11 1.01s-.04.69-.11 1.01l1.22 1.02-1.6 2.77-1.52-.52a5.3 5.3 0 0 1-1.16.64L9.6 14.5H6.4l-.35-1.55a5.3 5.3 0 0 1-1.16-.64l-1.52.52-1.6-2.77 1.22-1.02A4.7 4.7 0 0 1 2.88 8c0-.35.04-.69.11-1.01L1.77 5.97l1.6-2.77 1.52.52c.35-.26.74-.48 1.16-.64L6.4 1.5ZM8 6.15A1.85 1.85 0 1 0 8 9.85 1.85 1.85 0 0 0 8 6.15Z'],
    ['map', 'World map', '', 'M1.5 3.6 5.4 2l5.2 1.8 3.9-1.6v10.2l-3.9 1.6-5.2-1.8-3.9 1.6Zm4.4.1v8.4l4.2 1.4V5.1Z'],
    ['navigation', 'Navigation', '', 'M14.2 1.8 1.6 7.2l5 1.9 1.9 5Z'],
    ['fw:hub', 'Adventure Hub', '', 'M2.4 14V7.4a5.6 5.6 0 0 1 11.2 0V14h-3.2V7.6a2.4 2.4 0 0 0-4.8 0V14ZM7.2 9.4h1.6V14H7.2Z'],
    ['fw:commands', 'Commands', '', 'M1.8 2.6h12.4v10.8H1.8Zm1.4 1.4v8h9.6V4Zm1 1.7 1-1 2.8 2.8-2.8 2.8-1-1L6 7.5Zm3.8 3.9h3.6v1.3H8Z'],
    ['fw:auction', 'Auction house', '', 'M2.2 6h11.6l-1 7.8H3.2Zm2.6-1.4a3.2 3.2 0 0 1 6.4 0H9.8a1.8 1.8 0 0 0-3.6 0Z'],
    ['mail', 'Mail', '', 'M1.8 3.4h12.4v9.2H1.8Zm1.4 1.3v.3L8 8.4 12.8 5v-.3Zm9.6 1.9L8 10 3.2 6.6v4.7h9.6Z'],
    ['achievment', 'Achievements', '', 'M4.2 1.8h7.6v1.4h2v1.6a3 3 0 0 1-2.4 2.9A4 4 0 0 1 8.8 9.9v2h2.4v1.6H4.8v-1.6h2.4v-2A4 4 0 0 1 4.6 7.7 3 3 0 0 1 2.2 4.8V3.2h2Z'],
    ['bank', 'Bank', '', 'M8 1.5 14.5 5v1.2h-13V5Zm-5 6h1.6v4.6H3Zm4.2 0h1.6v4.6H7.2Zm4.2 0H13v4.6h-1.6ZM1.5 13h13v1.5h-13Z'],
    ['companion', 'Companion', '', 'M8 14s-5.8-3.4-5.8-7.6A3.2 3.2 0 0 1 8 4.3a3.2 3.2 0 0 1 5.8 2.1C13.8 10.6 8 14 8 14Z'],
    ['attendance', 'Attendance', '', 'M2.2 3.2h11.6v10.6H2.2Zm1.4 3v6.2h8.8V6.2ZM4.6 1.6h1.4v2.6H4.6Zm5.4 0h1.4v2.6H10Z'],
    ['repute', 'Reputation', '', 'M8 1.6l1.7 3.5 3.9.6-2.8 2.7.7 3.8L8 10.4l-3.5 1.8.7-3.8-2.8-2.7 3.9-.6Z'],
];
const HIDDEN_BY_CLIENT = new Set(['battle', 'replay', 'tipbox', 'shortcut', 'agency']); // the client has no action for these
// Our own rows: they drive the game's Equipment window (its Costume tab, its gear swap button).
const OWN = ['fw:page', 'fw:costume', 'fw:gearset', 'fw:auction', 'fw:hub', 'fw:commands'];
const MOD_ICON = 'M6 1.5h4v2.3a1.6 1.6 0 1 0 0 3.2v.5h3.5v4h-2.3a1.6 1.6 0 1 0-3.2 0v.5H4V8.5H1.7a1.6 1.6 0 1 1 0-3.2H4V1.5Z';
// The bar as in RO Classic Plus: icon groups that each open a list; Settings alone after a divider.
// Every button the Basic Info window has ends up somewhere (unknown ones in the last list).
const GROUPS = [
    ['Character', 'info', ['fw:page', 'info', 'equip', 'fw:gearset', 'fw:costume', 'item', 'skill']],
    ['Social', 'party', ['party', 'guild', 'mail', 'fw:auction']],
    ['Adventure', 'navigation', ['quest', 'fw:hub', 'map', 'navigation', 'fw:commands']],
    ['Collections', 'companion', ['companion', 'bank', 'attendance']],
    ['Records', 'achievment', ['achievment', 'repute']],
];
// mods: buttons other mods add: icons they put in the Basic Info bar ({ id, label, img }) and the Escape menu's
// hooked buttons (id "esc:<title>"). They get their own "Mods" list, so nothing a mod adds is out of reach.
export function menuGroups(ids, mods = []) {
    const have = new Set(ids.filter(id => !HIDDEN_BY_CLIENT.has(id)));
    if (have.has('equip')) for (const id of OWN) have.add(id);
    const byId = new Map(MENU.map(m => [m[0], m]));
    const out = GROUPS.map(([name, iconId, list]) => ({ name, icon: byId.get(iconId)[3], items: list.filter(id => have.has(id)).map(id => byId.get(id)) }));
    // a Basic Info button we don't know and no mod named: still reachable, under Mods
    const known = new Set([...MENU.map(m => m[0]), ...mods.map(m => m.id)]);
    const rest = [...have].filter(id => !known.has(id)).map(id => ({ id, label: id[0].toUpperCase() + id.slice(1) }));
    const extra = [...mods, ...rest];
    if (extra.length) out.push({ name: 'Mods', icon: MOD_ICON, items: extra.map(m => [m.id, m.label, '', MOD_ICON, m.img || '']) });
    const groups = out.filter(g => g.items.length);
    if (have.has('option')) groups.push({ name: 'Settings', icon: byId.get('option')[3], items: [byId.get('option')], solo: true });
    return groups;
}

const FRAME_CSS = `
.portrait canvas { position: absolute; inset: 0; width: 100%; height: 100%; border-radius: 50%; image-rendering: pixelated; }
.portrait.has-face .mono { display: none; }
:host { position: fixed; z-index: 8985; inset: 0; pointer-events: none; font-family: var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif; user-select: none; }
* { box-sizing: border-box; }
.fw { --bg: var(--fw-hb3-23262f, 35, 38, 47); --raised: var(--fw-hb3-32353e, 50, 53, 62); --line: var(--fw-hl3-4a4f5c, 74, 79, 92); --text: var(--fw-ht-e6e8ee, #e6e8ee); --dim: var(--fw-ht-a7acb8, #a7acb8); --faint: var(--fw-ht-7f8493, #7f8493); --accent: var(--fw-ht-e8b84b, #e8b84b); }
.corner { position: absolute; left: 12px; top: 12px; pointer-events: auto; }
.frame { display: flex; align-items: center; }
.portrait { position: relative; z-index: 1; flex: none; width: 66px; height: 66px; border-radius: 50%; margin-right: -14px;
  background: radial-gradient(circle at 35% 30%, var(--fw-hb-4a4f5d, #4a4f5d), var(--fw-hb-262a33, #262a33) 70%); border: 2px solid rgba(var(--line), 1); box-shadow: 0 3px 10px var(--fw-hs-00000073, rgba(0,0,0,.45));
  display: flex; align-items: center; justify-content: center; color: var(--fw-ht-d9c9a0, #d9c9a0); font-weight: 700; font-size: 26px; text-shadow: 0 2px 2px var(--fw-hx-00000099, rgba(0,0,0,.6)); }
.lv { position: absolute; left: -4px; bottom: -2px; min-width: 26px; height: 26px; padding: 0 5px; border-radius: 13px; background: var(--fw-hb-23262f, #23262f); border: 2px solid rgba(var(--line), 1);
  color: var(--text); font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; font-variant-numeric: tabular-nums; text-shadow: none; }
.plate { width: 252px; padding: 6px 10px 7px 22px; border-radius: 6px; background: rgba(var(--bg), .9); border: 1px solid rgba(var(--line), .9); box-shadow: 0 4px 16px var(--fw-hs-00000066, rgba(0,0,0,.4)); }
.top { display: flex; align-items: baseline; gap: 6px; height: 19px; padding: 0 6px; margin-bottom: 4px; border-radius: 4px; background: var(--fw-hb-0000002e, rgba(0,0,0,.18)); }
.name { flex: 1; min-width: 0; color: var(--text); font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.job { flex: none; color: var(--dim); font-size: 11px; white-space: nowrap; }
.bar { position: relative; height: 15px; margin-bottom: 3px; border-radius: 3px; overflow: hidden; background: var(--fw-hb-00000073, rgba(0,0,0,.45)); border: 1px solid var(--fw-hl-00000080, rgba(0,0,0,.5)); }
.bar.thin { height: 12px; }
.bar i { position: absolute; inset: 0 auto 0 0; border-radius: 2px; transition: width .25s ease; }
.hp i { background: linear-gradient(var(--fw-hb-cf4149, #cf4149), var(--fw-hb-a1262e, #a1262e)); } .sp i { background: linear-gradient(var(--fw-hb-4a82d1, #4a82d1), var(--fw-hb-2f5da3, #2f5da3)); } .ap i { background: linear-gradient(var(--fw-hb-c58ae0, #c58ae0), var(--fw-hb-8c55a8, #8c55a8)); }
.hp.low i { background: linear-gradient(var(--fw-hb-e8823a, #e8823a), var(--fw-hb-b9531c, #b9531c)); animation: low 1s ease-in-out infinite alternate; }
@keyframes low { to { filter: brightness(1.35); } }
.bar b { position: relative; display: block; text-align: center; color: #fff; font-size: 11px; line-height: 13px; font-weight: 600; font-variant-numeric: tabular-nums; text-shadow: 0 1px 1px rgba(0,0,0,.8); }
.bar.thin b { font-size: 10px; line-height: 10px; }
.foot { display: flex; align-items: baseline; gap: 8px; margin-top: 3px; padding: 0 2px; font-size: 11px; color: var(--dim); font-variant-numeric: tabular-nums; }
.foot .grow { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.foot .heavy { color: var(--fw-ht-e8a23a, #e8a23a); } .foot .over { color: var(--fw-ht-e86a5a, #e86a5a); }
.zeny { color: var(--accent); font-weight: 600; } .zeny small { color: var(--dim); font-weight: 400; }
.exp { width: 304px; margin-top: 6px; padding-left: 4px; }
.exp-row { width: 300px; display: flex; align-items: center; gap: 6px; height: 12px; margin-bottom: 3px; font-size: 10px; color: var(--text); text-shadow: 0 1px 1px rgba(0,0,0,.8); font-variant-numeric: tabular-nums; }
.exp-row span { width: 26px; color: var(--fw-ht-c9ccd6, #c9ccd6); font-weight: 600; }
.exp-row em { width: 40px; font-style: normal; text-align: right; }
.track { flex: 1; height: 6px; border-radius: 3px; overflow: hidden; background: rgba(var(--bg), .85); border: 1px solid var(--fw-hl-00000073, rgba(0,0,0,.45)); }
.track i { display: block; height: 100%; background: linear-gradient(var(--fw-hb-e0b84f, #e0b84f), var(--fw-hb-b8892c, #b8892c)); transition: width .25s ease; }
.track.job i { background: linear-gradient(var(--fw-hb-bfd28a, #bfd28a), var(--fw-hb-8ea05a, #8ea05a)); }
.menu { position: absolute; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 2px; padding: 4px 6px; border-radius: 8px; background: rgba(var(--bg), .92); border: 1px solid rgba(var(--line), .9); box-shadow: 0 4px 16px var(--fw-hs-00000066, rgba(0,0,0,.4)); pointer-events: auto; }
.menu > button { position: relative; width: 32px; height: 32px; padding: 0; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--fw-ht-c9ccd4, #c9ccd4); display: flex; align-items: center; justify-content: center; }
.menu > button:hover, .menu > button.open { background: var(--fw-hb-e8b84b24, rgba(232,184,75,.14)); border-color: var(--fw-hl-e8b84b8c, rgba(232,184,75,.55)); color: var(--accent); }
.menu > i { width: 1px; height: 20px; margin: 0 4px; background: rgba(var(--line), .9); }
.menu svg, .more svg { width: 16px; height: 16px; fill: currentColor; flex: none; }
.pop, .more { position: absolute; display: none; padding: 6px; border-radius: 6px; background: rgba(var(--bg), .98); border: 1px solid rgba(var(--line), .9); box-shadow: 0 8px 24px var(--fw-hs-00000080, rgba(0,0,0,.5)); pointer-events: auto; }
.pop { bottom: calc(100% + 8px); min-width: 232px; }
.pop.show { display: block; }
.more { right: 12px; bottom: 62px; gap: 4px 10px; grid-auto-flow: column; }
.more.show { display: grid; }
.more h4 { margin: 4px 10px 2px; font: 700 10px var(--fw-font, "Segoe UI"), sans-serif; letter-spacing: .08em; text-transform: uppercase; color: var(--faint); }
.row { display: flex; align-items: center; gap: 10px; width: 100%; height: 34px; padding: 0 10px; border: 0; border-radius: 4px; background: transparent; color: var(--text); font: 600 13px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; white-space: nowrap; }
.row:hover { background: rgba(var(--raised), 1); }
.row svg { width: 15px; height: 15px; color: var(--dim); }
.row img { width: 18px; height: 18px; object-fit: contain; image-rendering: pixelated; flex: none; }
.row.sw input { width: 15px; height: 15px; margin: 0 2px 0 0; accent-color: var(--accent); }
.row kbd { margin-left: auto; padding-left: 18px; font: 11px var(--fw-font, "Segoe UI"), sans-serif; color: var(--faint); }
/* ---- HUD styles (Edit layout presets): html[data-fw-hud] = classic | gw2 | wow | d4 ---- */
.dock { display: none; }
:host-context(html[data-fw-hud=gw2]) .dock, :host-context(html[data-fw-hud=d4]) .dock, :host-context(html[data-fw-hud=wow]) .dock { display: block; }
:host-context(html[data-fw-hud=gw2]) .corner, :host-context(html[data-fw-hud=d4]) .corner { display: none; }
:host-context(html[data-fw-hud=wow]) .corner .exp, :host-context(html[data-fw-hud=wow]) .dock .orb, :host-context(html[data-fw-hud=wow]) .dock .arc, :host-context(html[data-fw-hud=wow]) .dock .strip { display: none; }
:host-context(html[data-fw-hud=wow]) .hp i { background: linear-gradient(var(--fw-hb-3fb24a, #3fb24a), var(--fw-hb-22802c, #22802c)); }
:host-context(html[data-fw-hud=wow]) .portrait { width: 76px; height: 76px; border-color: var(--fw-hl-b08d3c, #b08d3c); }
:host-context(html[data-fw-hud=wow]) .plate { border-radius: 3px; border-color: var(--fw-hl-b08d3cb3, rgba(176,141,60,.7)); }
.orb { position: absolute; width: 96px; height: 96px; border-radius: 50%; overflow: hidden; pointer-events: auto; background: radial-gradient(circle at 50% 40%, var(--fw-hb-1c1f27, #1c1f27), var(--fw-hb-0d0f14, #0d0f14));
  box-shadow: 0 0 0 2px var(--fw-hs-000000d9, rgba(0,0,0,.85)), 0 0 0 3px rgba(var(--line), .9), 0 4px 14px var(--fw-hs-0000008c, rgba(0,0,0,.55)); }
.orb i { position: absolute; inset: auto 0 0 0; height: 0; transition: height .25s ease; }
.orb.hp i { background: linear-gradient(var(--fw-hb-d64a4f, #d64a4f), var(--fw-hb-7e1a20, #7e1a20)); } .orb.sp i { background: linear-gradient(var(--fw-hb-4f8be0, #4f8be0), var(--fw-hb-1d3f86, #1d3f86)); }
.orb::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 35% 25%, var(--fw-hb-ffffff47, rgba(255,255,255,.28)), transparent 45%); }
.orb b { position: absolute; inset: 0; z-index: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; font-size: 14px; font-weight: 700;
  text-shadow: 0 1px 2px #000, 0 0 3px #000; font-variant-numeric: tabular-nums; line-height: 1.1; }
.orb b small { font-size: 10px; font-weight: 600; color: var(--fw-ht-d8dbe3, #d8dbe3); }
.orb.sp { display: none; }
:host-context(html[data-fw-hud=d4]) .orb.sp { display: block; }
.arc { position: absolute; width: 124px; height: 42px; display: none; overflow: visible; }
:host-context(html[data-fw-hud=gw2]) .arc { display: block; }
.arc path { fill: none; stroke-width: 6; stroke-linecap: round; }
.arc .t { stroke: var(--fw-ht-0d0f14d9, rgba(13,15,20,.85)); } .arc .f { stroke: var(--fw-ht-4f8be0, #4f8be0); transition: stroke-dasharray .25s ease; }
.arc-label { position: absolute; display: none; color: #cfe0ff; font-size: 11px; font-weight: 700; text-shadow: 0 1px 2px #000; font-variant-numeric: tabular-nums; }
:host-context(html[data-fw-hud=gw2]) .arc-label { display: block; }
.dexp { position: absolute; display: flex; flex-direction: column; gap: 2px; }
.dexp .track { height: 5px; }
.strip { position: absolute; display: flex; justify-content: space-between; gap: 12px; color: #e6e8ee; font-size: 12px; font-weight: 700; white-space: nowrap;
  text-shadow: 0 1px 1px #000, 0 0 2px #000; font-variant-numeric: tabular-nums; }
.strip span { display: flex; gap: 10px; } .strip .zeny { color: var(--fw-ht-f0d28a, #f0d28a); }
.tip { position: absolute; display: none; padding: 4px 8px; border-radius: 4px; background: var(--fw-hb-14161cf5, rgba(20,22,28,.96)); border: 1px solid rgba(var(--line), .9); color: var(--text); font-size: 11px; white-space: nowrap; pointer-events: none; }
.tip kbd { margin-left: 6px; color: var(--accent); font: inherit; }
`;

const fmt = n => n.toLocaleString('en-US');

export function createPlayerFrame(api, comp, names = null, openers = {}) {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${FRAME_CSS}${NO_CURSOR}</style><div class="fw"><div class="corner">
        <div class="frame"><div class="portrait"><span class="mono"></span><canvas class="face" width="62" height="62"></canvas><span class="lv" title="Base level"></span></div>
            <div class="plate"><div class="top"><span class="name"></span><span class="job"></span></div>
                <div class="bar hp"><i></i><b></b></div><div class="bar thin sp"><i></i><b></b></div><div class="bar thin ap" hidden><i></i><b></b></div>
                <div class="foot"><span class="grow weight"></span><span class="zeny"></span></div></div></div>
        <div class="exp"><div class="exp-row"><span>Base</span><div class="track"><i></i></div><em class="bexp"></em></div>
            <div class="exp-row job-row"><span>Job</span><div class="track job"><i></i></div><em class="jexp"></em></div></div></div>
        <div class="dock"><div class="dexp"><div class="track"><i></i></div><div class="track job"><i></i></div></div>
            <div class="strip"><span class="lvl"></span><span class="purse"></span></div>
            <svg class="arc" viewBox="0 0 120 40"><path class="t" pathLength="100" d="M 8 38 A 56 56 0 0 1 112 38"/><path class="f" pathLength="100" d="M 8 38 A 56 56 0 0 1 112 38" stroke-dasharray="0 100"/></svg>
            <span class="arc-label"></span>
            <div class="orb hp" title="HP"><i></i><b></b></div><div class="orb sp" title="SP"><i></i><b></b></div></div>
        <div class="menu"></div><div class="more"></div><div class="tip"></div></div>`;
    host.style.display = 'none';
    document.body.append(host);
    const $ = s => shadow.querySelector(s);
    const fw = $('.fw');
    for (const ev of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']) fw.addEventListener(ev, e => { if (e.target !== fw) e.stopPropagation(); });

    let basic = null, observer = null, sheet = null, queued = false;
    const icon = d => `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`;

    let groups = [];
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const known = new Set(MENU.map(m => m[0]));
    // what other mods added: icons in the (hidden) Basic Info bar, and the Escape menu's mod buttons
    function mods() {
        const out = [];
        for (const b of basic?.root.querySelectorAll('.buttons [id]') || []) {
            if (known.has(b.id) || HIDDEN_BY_CLIENT.has(b.id)) continue;
            const label = (b.querySelector('.name')?.textContent || b.title || b.getAttribute('aria-label') || '').trim();
            if (!label) continue;
            const img = /url\("?([^")]+)"?\)/.exec(b.style.backgroundImage || '')?.[1] || '';
            out.push({ id: b.id, label, img });
        }
        const titles = new Set();
        for (const b of comp('Escape')?.root.querySelectorAll('button.hooked[title]') || []) {
            if (b.title && b.title !== 'Settings' && !titles.has(b.title)) { titles.add(b.title); out.push({ id: `esc:${b.title}`, label: b.title }); }
        }
        return out;
    }
    let sig = '';
    const ids = () => basic ? [...basic.root.querySelectorAll('.buttons [id]')].map(b => b.id) : [];
    const signature = () => JSON.stringify([ids(), mods().map(m => m.id + m.label + (m.img ? 1 : 0))]);
    const refresh = () => { if (signature() !== sig) buttons(); };
    function buttons() {
        sig = signature();
        groups = menuGroups(ids(), mods());
        const row = ([id, label, key, d, img]) => `<button class="row" data-id="${esc(id)}">${img ? `<img src="${esc(img)}" alt="">` : icon(d)}${esc(label)}${key ? `<kbd>${key}</kbd>` : ''}</button>`;
        $('.menu').innerHTML = groups.map((g, i) => (g.items.length === 1 && g.solo
            ? `<i></i><button data-id="${g.items[0][0]}" data-label="${g.items[0][1]}" data-key="${g.items[0][2]}">${icon(g.icon)}</button>`
            : `<button data-group="${i}" data-label="${g.name}">${icon(g.icon)}</button><div class="pop" data-pop="${i}">${g.items.map(row).join('')}</div>`)).join('');
        $('.more').innerHTML = groups.map(g => `<div><h4>${g.name}</h4>${g.items.map(row).join('')}</div>`).join('')
            + (names?.allowed ? `<div><h4>Falseworld</h4><label class="row sw"><input type="checkbox" class="pills"${names.pills() ? ' checked' : ''}>NPC names</label></div>` : '');
    }
    function press(id) {
        if (id.startsWith('esc:')) {
            const b = [...(comp('Escape')?.root.querySelectorAll('button.hooked') || [])].find(x => x.title === id.slice(4));
            return b?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
        if (openers[id]) return openers[id]();
        const target = [...(basic?.root.querySelectorAll('.buttons [id]') || [])].find(b => b.id === id);
        if (target) target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    let closeTimer = 0;
    function openPop(i) {
        clearTimeout(closeTimer);
        for (const p of shadow.querySelectorAll('.pop')) p.classList.toggle('show', p.dataset.pop === String(i));
        for (const b of shadow.querySelectorAll('.menu > [data-group]')) b.classList.toggle('open', b.dataset.group === String(i));
        const pop = shadow.querySelector(`.pop[data-pop="${i}"]`), btn = shadow.querySelector(`.menu > [data-group="${i}"]`);
        if (pop && btn) { // right edge near its button, kept on screen
            const m = $('.menu').getBoundingClientRect(), b = btn.getBoundingClientRect();
            pop.style.right = `${Math.max(m.right - window.innerWidth + 8, Math.round(m.right - b.right - 40))}px`;
        }
        if (i !== null) $('.tip').style.display = 'none';
    }
    const closeAll = () => { openPop(null); $('.more').classList.remove('show'); };
    fw.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.group) { openPop(b.classList.contains('open') ? null : b.dataset.group); return; }
        if (b.dataset.id) { press(b.dataset.id); closeAll(); }
    });
    fw.addEventListener('change', e => { if (e.target.classList.contains('pills')) names?.setPills(e.target.checked); });
    $('.menu').addEventListener('mouseenter', refresh);
    fw.addEventListener('mouseover', e => {
        const b = e.target.closest('.menu > button');
        const tip = $('.tip');
        if (e.target.closest('.menu')) clearTimeout(closeTimer);
        if (b?.dataset.group && shadow.querySelector('.pop.show')) { openPop(b.dataset.group); return; } // slide along the bar
        if (!b || shadow.querySelector('.pop.show')) { tip.style.display = 'none'; return; }
        tip.innerHTML = `${b.dataset.label}${b.dataset.key ? `<kbd>${b.dataset.key}</kbd>` : ''}`;
        tip.style.display = 'block';
        const r = b.getBoundingClientRect();
        tip.style.left = `${Math.min(window.innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)}px`;
        tip.style.top = `${r.top - tip.offsetHeight - 8}px`;
    });
    $('.menu').addEventListener('mouseleave', () => { $('.tip').style.display = 'none'; closeTimer = setTimeout(() => openPop(null), 400); });
    // Alt+V: the game's own key for the Basic Info window (hidden by us); here it opens every menu entry at once.
    const onKey = e => {
        if (e.repeat || host.style.display === 'none') return;
        if (e.altKey && e.code === 'KeyV') { e.preventDefault(); e.stopPropagation(); openPop(null); refresh(); $('.more').classList.toggle('show'); }
        else if (e.code === 'Escape' && (shadow.querySelector('.pop.show') || $('.more.show'))) { e.preventDefault(); e.stopPropagation(); closeAll(); }
    };
    window.addEventListener('keydown', onKey, true);
    const onDown = e => { if (!e.composedPath().includes(host)) closeAll(); };
    document.addEventListener('mousedown', onDown, true);

    function paint() {
        queued = false;
        if (!basic) return;
        refresh(); // a mod may have added its icon to the Basic Info bar
        const d = readBasic(basic.root);
        $('.name').textContent = d.name;
        $('.job').textContent = `${d.job}${d.jobLevel ? ` · Job ${d.jobLevel}` : ''}`;
        $('.mono').textContent = (d.name || '?').slice(0, 1).toUpperCase();
        $('.lv').textContent = d.base || '';
        const bar = (sel, n, max) => {
            const el = $(sel);
            el.querySelector('i').style.width = `${max ? Math.min(100, 100 * n / max) : 0}%`;
            el.querySelector('b').textContent = max ? `${fmt(n)} / ${fmt(max)}` : '';
        };
        bar('.hp', d.hp, d.hpMax);
        $('.hp').classList.toggle('low', d.hpMax > 0 && d.hp / d.hpMax < 0.25);
        bar('.sp', d.sp, d.spMax);
        $('.ap').hidden = !d.ap || !d.ap.max;
        if (d.ap) bar('.ap', d.ap.n, d.ap.max);
        const w = d.weightMax ? d.weight / d.weightMax : 0;
        $('.weight').textContent = d.weightMax ? `Weight ${fmt(d.weight)} / ${fmt(d.weightMax)}` : '';
        $('.weight').className = `grow weight${w >= 0.9 ? ' over' : w >= 0.5 ? ' heavy' : ''}`;
        $('.zeny').innerHTML = `${d.zeny}<small>z</small>`;
        const exp = (sel, v) => { $(`.${sel}`).textContent = v === null ? '' : `${v.toFixed(1)}%`; };
        $('.exp .track i').style.width = `${d.bexp ?? 0}%`;
        exp('bexp', d.bexp);
        $('.job-row').hidden = d.jexp === null;
        $('.track.job i').style.width = `${d.jexp ?? 0}%`;
        exp('jexp', d.jexp);
        // the docked HUD styles' orbs, arc, EXP and strip
        const pct = (n, max) => max ? Math.max(0, Math.min(100, 100 * n / max)) : 0;
        $('.orb.hp i').style.height = `${pct(d.hp, d.hpMax)}%`;
        $('.orb.hp b').innerHTML = `${fmt(d.hp)}<small>/ ${fmt(d.hpMax)}</small>`;
        $('.orb.sp i').style.height = `${pct(d.sp, d.spMax)}%`;
        $('.orb.sp b').innerHTML = `${fmt(d.sp)}<small>/ ${fmt(d.spMax)}</small>`;
        $('.arc .f').setAttribute('stroke-dasharray', `${pct(d.sp, d.spMax).toFixed(1)} 100`);
        $('.arc-label').textContent = `${fmt(d.sp)} SP`;
        $('.dexp .track i').style.width = `${d.bexp ?? 0}%`;
        $('.dexp .track.job i').style.width = `${d.jexp ?? 0}%`;
        $('.strip .lvl').innerHTML = `<b>Lv. ${d.base}</b><b>Job ${d.jobLevel}</b>`;
        $('.strip .purse').innerHTML = `${d.weightMax ? `<b>${fmt(d.weight)} / ${fmt(d.weightMax)}</b>` : ''}<b class="zeny">${d.zeny} z</b>`;
        dockPlace();
    }
    // Docked styles: lay the orbs into the gaps the hotbar opens for them, the EXP bars and strip under its bottom line.
    function dockPlace() {
        const style = document.documentElement.dataset.fwHud || 'classic';
        if (style === 'classic') return;
        const bar = comp('ShortCut')?.root.querySelector('#ShortCut');
        if (!bar) return;
        const rect = el => { const r = el?.getBoundingClientRect(); return r && r.width ? r : null; };
        const line = [...bar.querySelectorAll('.row, .fw-gap')].map(rect).filter(Boolean);
        if (!line.length) return;
        const bottom = Math.max(...line.map(r => r.bottom));
        const low = line.filter(r => r.bottom > bottom - 4);
        const L = Math.min(...low.map(r => r.left)), R = Math.max(...low.map(r => r.right));
        const put = (el, x, y, w) => { el.style.left = `${Math.round(x)}px`; el.style.top = `${Math.round(y)}px`; if (w) el.style.width = `${Math.round(w)}px`; };
        put($('.dexp'), L, bottom + 3, R - L);
        put($('.strip'), L + 4, bottom + 16, R - L - 8);
        // the gaps in the bar are 48 px high: a resized bar takes its globes along
        const orb = (sel, gap) => {
            const g = rect(bar.querySelector(gap)); if (!g) return null;
            const grown = (el, dx, dy) => { put(el, g.left + g.width / 2 - dx, g.bottom - dy); el.style.transformOrigin = `${dx}px ${dy}px`; el.style.transform = Math.abs(g.height - 48) > 1 ? `scale(${(g.height / 48).toFixed(3)})` : ''; };
            grown($(sel), 48, 92); return grown;
        };
        if (style === 'gw2') {
            const g = orb('.orb.hp', '.fw-gap.mid');
            if (g) { g($('.arc'), 62, 122); g($('.arc-label'), 24, 140); }
        } else if (style === 'd4') { orb('.orb.hp', '.fw-gap.l'); orb('.orb.sp', '.fw-gap.r'); }
    }
    const dockTimer = setInterval(() => { if (host.style.display !== 'none') dockPlace(); }, 300);
    const soon = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };

    function attach(c) {
        if (!c || !/^BasicInfoV[45]$/.test(c.name) || basic?.root === c.root) return;
        observer?.disconnect();
        basic = c;
        sheet = new CSSStyleSheet();
        sheet.replaceSync(HIDE);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        observer = new MutationObserver(soon);
        observer.observe(c.root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style', 'title'] });
        buttons();
        paint();
    }
    const offAppend = api.on('ui:append', attach);
    // The face: ask our server command for sex, hair style and colour, then draw the head from the game's files.
    // v0.4.0 asked once, right on map:enter, when the client can't send chat yet ("not in game"): it then gave up
    // and kept the letter. Now it retries a few times, a little later each time.
    let lookKey = '';
    let faceTimer = 0;
    async function face(tries = 6) {
        clearTimeout(faceTimer);
        let why = '';
        try {
            const r = String(await api.server.request('falseworld', 'look', { timeout: 4000, auto: true }) ?? '').split('|');
            if (r[0] === 'ok') {
                const look = { sex: Number(r[1]), hair: Number(r[2]) || 1, color: Number(r[3]) || 0, doram: r[4] === '1' };
                const key = JSON.stringify(look);
                if (key === lookKey) { $('.portrait').title = ''; return; }
                if (await portrait($('.face'), look)) { lookKey = key; $('.portrait').classList.add('has-face'); $('.portrait').title = ''; return; }
                why = 'head sprite not found';
            } else why = r.join('|');
        } catch (e) {
            if (resting(e)) { faceTimer = setTimeout(() => face(tries), 5000); return; }
            why = e?.message || String(e);
        }
        $('.portrait').title = `Face not loaded yet: ${why}`;
        if (tries > 1) faceTimer = setTimeout(() => face(tries - 1), 1500 * (7 - tries));
    }
    const offMap = presence(api, () => { host.style.display = ''; attach(comp('BasicInfoV5', 'BasicInfoV4')); soon(); clearTimeout(faceTimer); faceTimer = setTimeout(face, 1200); }, () => { host.style.display = 'none'; });
    attach(comp('BasicInfoV5', 'BasicInfoV4'));

    return () => {
        offAppend(); offMap(); clearInterval(dockTimer); clearTimeout(faceTimer); clearTimeout(closeTimer); window.removeEventListener('keydown', onKey, true); document.removeEventListener('mousedown', onDown, true);
        observer?.disconnect();
        if (basic && sheet) basic.root.adoptedStyleSheets = basic.root.adoptedStyleSheets.filter(s => s !== sheet);
        host.remove();
    };
}

// ---- The hotbar ----
const ROW = 34;   // the client's own px per row, saved and cycled by its hotkey
const HOTBAR_CSS = `
:host { width: auto !important; height: auto !important; overflow: visible !important; left: 50% !important; top: auto !important; bottom: 10px !important; translate: calc(-50% + var(--fw-dx, 0px)) var(--fw-dy, 0px); }
#ShortCut.fw-bar { position: relative; width: auto; height: auto; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; max-width: 900px; padding: 0 0 0 22px; background: none !important;
  font-family: var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif; }
#ShortCut.fw-bar[data-rows="0"] { display: none; }
#ShortCut.fw-bar[data-rows="1"] .row:nth-child(n+2 of .row), #ShortCut.fw-bar[data-rows="2"] .row:nth-child(n+3 of .row), #ShortCut.fw-bar[data-rows="3"] .row:nth-child(n+4 of .row) { display: none; }
#ShortCut.fw-bar .close, #ShortCut.fw-bar .resize { display: none; }
#ShortCut.fw-bar .fw-grip { position: absolute; left: 0; top: 0; bottom: 0; width: 18px; border: 0; padding: 0; border-radius: 5px; cursor: pointer;
  background: var(--fw-hb-23262fe6, rgba(35,38,47,.9)); box-shadow: 0 0 0 1px var(--fw-hs-4a4f5ce6, rgba(74,79,92,.9)) inset; color: var(--fw-ht-7f8493, #7f8493); font: 700 9px/1 var(--fw-font, "Segoe UI"), sans-serif; }
#ShortCut.fw-bar .fw-grip:hover { color: var(--fw-ht-e8b84b, #e8b84b); }
#ShortCut.fw-bar .row { display: flex; gap: 4px; height: auto; padding: 4px; border-radius: 6px; background: var(--fw-hb-23262fe6, rgba(35,38,47,.9)); box-shadow: 0 0 0 1px var(--fw-hs-4a4f5ce6, rgba(74,79,92,.9)) inset, 0 4px 14px var(--fw-hs-00000066, rgba(0,0,0,.4)); }
#ShortCut.fw-bar .row .index, #ShortCut.fw-bar .row .clear { display: none; }
#ShortCut.fw-bar .row .container { float: none; position: relative; margin: 0; width: 40px; height: 40px; border-radius: 4px; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(var(--fw-hb-1b1e26, #1b1e26), var(--fw-hb-262a33, #262a33)); box-shadow: 0 0 0 1px var(--fw-hs-4a4f5cf2, rgba(74,79,92,.95)) inset; }
#ShortCut.fw-bar .row .container:hover { background: linear-gradient(var(--fw-hb-22252e, #22252e), var(--fw-hb-2f333d, #2f333d)); box-shadow: 0 0 0 1px var(--fw-hs-e8b84bbf, rgba(232,184,75,.75)) inset; }
#ShortCut.fw-bar .row .container::after { content: attr(data-fw-key); position: absolute; top: 2px; right: 3px; pointer-events: none; color: #e6e8ee; font: 700 10px/1 var(--fw-font, "Segoe UI"), sans-serif; text-shadow: 0 1px 1px #000; }
#ShortCut.fw-bar .icon { transform: scale(1.25); }
#ShortCut.fw-bar .icon .img { image-rendering: pixelated; }
#ShortCut.fw-bar .icon .amount { top: auto; bottom: -3px; right: -4px; color: #fff; font: 700 9px var(--fw-font, "Segoe UI"), sans-serif; text-shadow: 0 1px 1px #000, 0 0 2px #000; }
#ShortCut.fw-bar .cooldown-overlay { border-radius: 3px; }
.fw-gap, .fw-break { display: none; flex: none; }
:host-context(html[data-fw-hud=gw2]), :host-context(html[data-fw-hud=d4]), :host-context(html[data-fw-hud=wow]) { bottom: 40px !important; }
:host-context(html[data-fw-hud=gw2]) #ShortCut.fw-bar, :host-context(html[data-fw-hud=d4]) #ShortCut.fw-bar, :host-context(html[data-fw-hud=wow]) #ShortCut.fw-bar { max-width: none; flex-wrap: wrap-reverse; align-items: flex-end; }
:host-context(html[data-fw-hud=gw2]) .fw-break, :host-context(html[data-fw-hud=d4]) .fw-break, :host-context(html[data-fw-hud=wow]) .fw-break { display: block; flex-basis: 100%; height: 0; order: 3; }
:host-context(html[data-fw-hud=gw2]) .row, :host-context(html[data-fw-hud=d4]) .row, :host-context(html[data-fw-hud=wow]) .row { order: 4; }
:host-context(html[data-fw-hud=gw2]) .row:nth-child(1 of .row), :host-context(html[data-fw-hud=d4]) .row:nth-child(1 of .row), :host-context(html[data-fw-hud=wow]) .row:nth-child(1 of .row) { order: 0; }
:host-context(html[data-fw-hud=gw2]) .row:nth-child(2 of .row), :host-context(html[data-fw-hud=wow]) .row:nth-child(2 of .row) { order: 2; }
:host-context(html[data-fw-hud=gw2]) .fw-gap.mid { display: block; order: 1; width: 104px; height: 48px; }
:host-context(html[data-fw-hud=d4]) .fw-gap.l { display: block; order: -1; width: 100px; height: 48px; }
:host-context(html[data-fw-hud=d4]) .fw-gap.r { display: block; order: 1; width: 100px; height: 48px; }
:host-context(html[data-fw-hud=gw2]) .row, :host-context(html[data-fw-hud=d4]) .row { border-radius: 2px; background: linear-gradient(var(--fw-hb-0d0f1400, rgba(13,15,20,.0)), var(--fw-hb-0d0f14d9, rgba(13,15,20,.85)) 30%); }
/* the game places it on the screen, but the bar is a moved piece: keep it just above the bar */
.shortcut-tooltip:not([popover]) { position: absolute; left: 50% !important; top: auto !important; bottom: calc(100% + 6px); translate: -50% 0; }
.shortcut-tooltip { background: var(--fw-hb-14161cf5, rgba(20,22,28,.96)); border: 1px solid var(--fw-hl-4a4f5ce6, rgba(74,79,92,.9)); color: var(--fw-ht-e6e8ee, #e6e8ee); text-shadow: none; border-radius: 4px; padding: 3px 8px; font: 600 11px var(--fw-font, "Segoe UI"), sans-serif; }
`;

// "[ F1 ] Heal" or just "F1" on an empty slot -> "F1"; "ALT + 1" -> "Alt+1"
export function hotkeyOf(tip, empty) {
    const m = /^\[ (.+?) \] /.exec(tip || '');
    const key = m ? m[1] : (empty ? tip || '' : '');
    return key.replace(/ \+ /g, '+').replace(/\b(ALT|CTRL|SHIFT)\b/g, s => s[0] + s.slice(1).toLowerCase());
}

export function createHotbar(api, comp) {
    let undo = null;
    function attach(c) {
        if (!c || c.name !== 'ShortCut') return;
        undo?.();
        const win = c.root.querySelector('#ShortCut');
        if (!win) return;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(HOTBAR_CSS);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        win.classList.add('fw-bar');
        const maxRows = () => win.querySelectorAll('.row').length || 4;
        const rowsNow = () => Math.max(0, Math.min(maxRows(), Math.round((parseFloat(c.host.style.height) || 0) / ROW)));
        const grip = document.createElement('button');
        grip.className = 'fw-grip';
        win.prepend(grip);
        // spaces the docked HUD styles open for the orbs, and a line break that sends rows 3+ above
        win.insertAdjacentHTML('beforeend', '<i class="fw-gap mid"></i><i class="fw-gap l"></i><i class="fw-gap r"></i><i class="fw-break"></i>');
        const paint = () => {
            const rows = String(rowsNow());
            if (win.dataset.rows !== rows) win.dataset.rows = rows;
            // only on a change: the watcher below sees our own writes inside the window
            if (grip.textContent !== rows) grip.textContent = rows;
            const title = `Rows shown: ${rows}. Click to show ${rowsNow() >= maxRows() ? 1 : rowsNow() + 1}.`;
            if (grip.title !== title) grip.title = title;
            for (const slot of win.querySelectorAll('.container')) {
                const key = hotkeyOf(slot.getAttribute('data-tooltip'), !slot.querySelector('.icon'));
                if ((slot.dataset.fwKey || '') !== key) { if (key) slot.dataset.fwKey = key; else delete slot.dataset.fwKey; }
            }
        };
        const stop = e => e.stopPropagation();
        const cycle = () => { c.host.style.height = `${(rowsNow() >= maxRows() ? 1 : rowsNow() + 1) * ROW}px`; };
        grip.addEventListener('mousedown', stop);
        grip.addEventListener('click', cycle);
        const watch = new MutationObserver(paint);
        watch.observe(win, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-tooltip'] });
        const hostWatch = new MutationObserver(paint);
        hostWatch.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        paint();
        // never on top of the chat: step aside (or above it) while they would meet; Edit layout shows the plain spot
        let at = [0, 0];
        const seen = el => { const r = el?.getBoundingClientRect(); return r && r.width && getComputedStyle(el).visibility !== 'hidden' ? r : null; };
        const keepClear = () => {
            const b = seen(win), chat = comp('ChatBox');
            if (!b) return;
            const docked = (document.documentElement.dataset.fwHud || 'classic') !== 'classic' ? 30 : 0; // EXP bars and strip under it
            const bar = { left: b.left - at[0], right: b.right - at[0], top: b.top - at[1], bottom: b.bottom - at[1] + docked };
            const menu = [...document.body.children].map(h => h.shadowRoot?.querySelector('.fw .menu')).find(Boolean)?.getBoundingClientRect();
            const end = menu?.width && menu.top < bar.bottom && menu.bottom > bar.top && menu.left > bar.left ? menu.left - 8 : window.innerWidth - 8;
            const next = document.documentElement.dataset.fwEdit ? [0, 0] : dodge(bar, seen(chat?.root.querySelector('#chatbox')), end);
            if (next[0] === at[0] && next[1] === at[1]) return;
            at = next;
            c.host.style.setProperty('--fw-dx', `${at[0]}px`); c.host.style.setProperty('--fw-dy', `${at[1]}px`);
        };
        const clearTimer = setInterval(keepClear, 300);
        undo = () => {
            clearInterval(clearTimer); c.host.style.removeProperty('--fw-dx'); c.host.style.removeProperty('--fw-dy');
            watch.disconnect(); hostWatch.disconnect();
            grip.remove();
            win.querySelectorAll('.fw-gap, .fw-break').forEach(e => e.remove());
            win.classList.remove('fw-bar');
            delete win.dataset.rows;
            for (const slot of win.querySelectorAll('.container')) delete slot.dataset.fwKey;
            c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(s => s !== sheet);
            undo = null;
        };
    }
    const offAppend = api.on('ui:append', attach);
    attach(comp('ShortCut'));
    return () => { offAppend(); undo?.(); };
}

// ---- The Cash Shop button (the client's CashShopIcon) and the In-game Database's DB button, movable ----
// Both sit 145 px from the right, where the larger minimap now is. Until you move them they stand just left of the
// minimap, one under the other; drag either one (a press that moves more than 4 px) and it stays where you drop it.
// A plain click still opens them.
const MOVED = 'moved-v1';
export function createMovables(api, comp) {
    const saved = { ...api.preferences.get(MOVED, {}) };
    const items = new Map();   // key -> { el, size: [w, h], off }
    const clamp = (v, max) => Math.max(0, Math.min(max, v));
    function put(key) {
        const it = items.get(key);
        if (!it) return;
        let pos = saved[key];
        if (!pos) {
            const mini = comp('MiniMapV2', 'MiniMap');
            const r = mini?.host.getBoundingClientRect();
            if (!r || !r.width) return;
            const x = Math.round(r.left - 84); // clear of the map's own buttons
            pos = key === 'cash' ? [x, Math.round(r.top)] : [x, Math.round(r.top + 51)];
        }
        const [w, h] = it.size;
        it.el.style.setProperty('right', 'auto', 'important');
        it.el.style.setProperty('left', `${clamp(pos[0], window.innerWidth - w)}px`, 'important');
        it.el.style.setProperty('top', `${clamp(pos[1], window.innerHeight - h)}px`, 'important');
    }
    function grab(key, el, size) {
        if (items.get(key)?.el === el) return put(key);
        items.get(key)?.off();
        let start = null, moved = false;
        // the moves are followed on the whole window, so a quick drag that leaves the button at once still counts
        const move = e => {
            if (!start || e.pointerId !== start.id) return;
            if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 4) return;
            moved = true;
            saved[key] = [Math.round(e.clientX - start.dx), Math.round(e.clientY - start.dy)];
            put(key);
        };
        const up = () => {
            if (start && moved) api.preferences.set(MOVED, saved);
            start = null;
            window.removeEventListener('pointermove', move, true);
            window.removeEventListener('pointerup', up, true);
        };
        const down = e => {
            if (e.button !== 0) return;
            const r = el.getBoundingClientRect();
            start = { x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
            moved = false;
            window.addEventListener('pointermove', move, true);
            window.addEventListener('pointerup', up, true);
        };
        const click = e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } };
        el.addEventListener('pointerdown', down, true);
        el.addEventListener('click', click, true);
        const was = el.style.cursor;
        el.style.cursor = 'grab';
        const off = () => {
            up();
            for (const [ev, f] of [['pointerdown', down], ['click', click]]) el.removeEventListener(ev, f, true);
            for (const p of ['left', 'top', 'right']) el.style.removeProperty(p);
            el.style.cursor = was;
        };
        items.set(key, { el, size, off });
        put(key);
    }
    function find() {
        const cash = comp('CashShopIcon');
        if (cash) grab('cash', cash.host, [43, 45]);
        for (const h of document.body.children) {
            const b = h.shadowRoot?.querySelector('button.launcher[title^="Database"]');
            if (b) { grab('db', b, [43, 22]); break; }
        }
    }
    const offAppend = api.on('ui:append', c => { if (c.name === 'CashShopIcon' || /^MiniMap/.test(c.name)) setTimeout(find, 0); });
    const offMap = api.on('map:enter', () => setTimeout(find, 300));
    const again = () => { for (const k of items.keys()) put(k); };
    window.addEventListener('resize', again);
    find();
    return () => { offAppend(); offMap(); window.removeEventListener('resize', again); for (const it of items.values()) it.off(); items.clear(); };
}
