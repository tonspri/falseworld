// Falseworld v0.12.0: the insides of the big game windows in RO Classic Plus's charcoal (skins.js does their frames):
// Inventory, Equipment (with its Costume tab: our "Costumes"), the gear swap window (our "Gear set"), Skill tree,
// Party & Friends and Make a Room (chat room). Only colours, borders and labels change, never a window's size or
// where its parts sit, so every click, drag, hotkey and tooltip stays the game's own.

import { SKIP, standardTitlebar } from './skins.js';

const BG = '#23262f', RAISED = '#2c2f38', WELL = '#15181f', CELL = '#1d2027', LINE = '#3c404b', TEXT = '#e6e8ee', DIM = '#a7acb8', GOLD = '#e8b84b';
const FONT = 'var(--fw-font, "Segoe UI"), "Noto Sans", Arial, sans-serif';
const flat = sel => `${sel} { background-color: ${BG} !important; background-image: none !important; }`;

const INVENTORY = id => `
#${id} { font-family: ${FONT}; color: ${TEXT}; }
${flat(`#${id} .panel, #${id} .middle, #${id} .footer`)}
#${id} .tabs { background: ${CELL} !important; }
#${id} .tabs button, #${id} .tab:last-child { background: ${RAISED} !important; background-image: none !important; border-color: ${LINE} !important; color: ${DIM}; font-family: ${FONT}; font-weight: 600; }
#${id} .tabs button:hover { color: ${TEXT}; }
#${id} .tabs .tab.selected { background: ${BG} !important; color: ${GOLD}; box-shadow: inset 2px 0 0 ${GOLD}; }
#${id} .container { background: ${WELL} !important; border-color: ${LINE} !important; box-shadow: none !important; }
/* every slot a dark well, filled or not: cells drawn under the grid */
#${id} .content { background-color: ${CELL} !important; background-image: linear-gradient(90deg, ${WELL} 2px, transparent 2px), linear-gradient(${WELL} 2px, transparent 2px) !important;
  background-size: 32px 32px !important; background-repeat: repeat !important; }
#${id} .content .item { border-radius: 3px; }
#${id} .content .item:hover { box-shadow: inset 0 0 0 1px var(--fw-ws-e8b84bbf, rgba(232,184,75,.75)); background: var(--fw-wb-e8b84b14, rgba(232,184,75,.08)); }
#${id} .content .item .amount { color: #fff; font: 700 10px ${FONT}; text-shadow: 0 1px 1px #000, 0 0 2px #000; }
#${id} .footer { border-top: 1px solid ${LINE}; color: ${DIM}; }
#${id} .footer span { color: ${DIM}; }
#${id} .lockoverlay { background: var(--fw-wb-000000, #000) !important; }
#${id} .overlay, #${id} span.name { background: var(--fw-wb-14161cf5, rgba(20,22,28,.96)) !important; border: 1px solid ${LINE}; border-radius: 4px; text-shadow: none !important; font-family: ${FONT}; color: ${TEXT}; }
`;

// What each slot is called, shown in the slot while it is empty.
const SLOTS = { head_top: 'Upper', head_mid: 'Middle', head_bottom: 'Lower', armor: 'Armor', weapon: 'Weapon', shield: 'Shield', garment: 'Garment',
    shoes: 'Shoes', accessory1: 'Accessory', accessory2: 'Accessory' };
const COSTUME = { costume_head_top: 'Upper', costume_head_mid: 'Middle', costume_head_bottom: 'Lower', shadow_armor: 'Shadow armor', shadow_weapon: 'Shadow weapon',
    shadow_shield: 'Shadow shield', shadow_garment: 'Garment', shadow_shoes: 'Shadow shoes', shadow_accessory1: 'Shadow acc.', shadow_accessory2: 'Shadow acc.' };
const slotLabels = (id, prefix = '') => Object.entries({ ...SLOTS, ...COSTUME }).map(([k, v]) =>
    `#${id} td.${prefix}${k}:empty::after { content: '${v}'; }`).join('\n');

const SLOT_CSS = id => `
#${id} td.col1, #${id} td.col3 { background: ${CELL} !important; background-image: none !important; box-shadow: inset 0 0 0 1px var(--fw-ws-2f333d, #2f333d); border-radius: 4px; }
#${id} td.col1:hover, #${id} td.col3:hover { box-shadow: inset 0 0 0 1px var(--fw-ws-e8b84b99, rgba(232,184,75,.6)); }
#${id} td.col1:empty::after, #${id} td.col3:empty::after { display: block; padding: 0 8px; color: var(--fw-wt-6b7080, #6b7080); font: 600 10px/24px ${FONT}; }
#${id} td.col3:empty::after { text-align: right; }
#${id} .itemName { color: ${TEXT}; font-family: ${FONT}; }
`;

const EQUIPMENT = id => `
#${id} { font-family: ${FONT}; color: ${TEXT}; }
${flat(`#${id} .panel, #${id} table.content, #${id} .footer, #${id} .tab-manager`)}
#${id} .panel { border-top-color: ${LINE} !important; }
#${id} .tab a { background: ${RAISED} !important; color: ${DIM} !important; border-color: ${LINE} !important; font-family: ${FONT}; }
#${id} .tab a:hover { color: ${TEXT} !important; }
#${id} .tab a.selected { background: ${BG} !important; color: ${GOLD} !important; border-bottom-color: ${BG} !important; font-weight: 600; box-shadow: inset 0 2px 0 ${GOLD}; }
${SLOT_CSS(id)}
${slotLabels(id)}
#${id} .footer { border-top: 1px solid ${LINE}; color: ${DIM}; }
#${id} .footer span, #${id} .footer label { color: ${DIM}; font-family: ${FONT}; }
#${id} .title-list { background: ${WELL} !important; border-color: ${LINE} !important; color: ${TEXT}; }
#${id} .overlay { background: var(--fw-wb-14161cf5, rgba(20,22,28,.96)) !important; border: 1px solid ${LINE}; border-radius: 4px; text-shadow: none !important; color: ${TEXT}; }
`;

const SWITCH = `
#SwitchEquip { background: ${BG} !important; background-image: none !important; border-radius: 6px; box-shadow: 0 0 0 1px var(--fw-ws-4a4f5cf2, rgba(74,79,92,.95)), 0 8px 22px var(--fw-ws-00000073, rgba(0,0,0,.45)); font-family: ${FONT}; color: ${TEXT}; }
${flat('#SwitchEquip .panel, #SwitchEquip .swapcontent, #SwitchEquip .footer')}
#SwitchEquip .footer { border-radius: 0 0 6px 6px; }
#SwitchEquip .titlebar { color: ${GOLD} !important; font: 600 12px/17px ${FONT}; text-shadow: 0 1px 1px #000; }
${SLOT_CSS('SwitchEquip')}
${slotLabels('SwitchEquip', 'swap_')}
#SwitchEquip .switchoverlay { background: var(--fw-wb-14161cf5, rgba(20,22,28,.96)) !important; border: 1px solid ${LINE}; border-radius: 4px; text-shadow: none !important; }
`;

export const WINDOW_CSS = {
    InventoryV1: INVENTORY('InventoryV1'), InventoryV2: INVENTORY('InventoryV2'),
    EquipmentV1: EQUIPMENT('EquipmentV1'), EquipmentV2: EQUIPMENT('EquipmentV2'), EquipmentV3: EQUIPMENT('EquipmentV3'),
    SwitchEquip: SWITCH,
};

// v0.13.0: every other white window of the game, in charcoal. They are too many, and too much of them is pictures, to
// redraw one by one, so the whole window is flipped dark (white to charcoal, black text to near white, colours keep
// their hue) and what must keep its real colours (item icons, sprites, pictures, our title bar) is flipped back.
// Left as they are: windows that are a picture themselves (world map, attendance, stylist, roulette, PIN, cash shop,
// grade enchant, refine, reform, Laphine) or a wrapper around one (book reader), and the Companion panel, which Companion Party Overhaul draws in.
export const DARK = new Set(['CartItems', 'Bank', 'SoundOption', 'GraphicsOption', 'ShortCutOption', 'Reputation', 'Enchant', 'Mail', 'ReadMail',
    'ChatRoom', 'PetInformations', 'PetEvolution', 'VendingShop', 'VendingReport', 'VendingModelMessage', 'MakeModelMessage', 'ChangeCart', 'CartDecoration',
    'Emoticons', 'ShortCuts', 'ConvertItems', 'ItemListWindowSelection', 'SkillList', 'InventoryV0', 'EquipmentV0',
    'InputBox', 'PackageSelection', 'Rodex', 'WriteRodex', 'ReadRodex', 'GuildCompanion', 'Guild', 'Clan', 'SkillDescription', 'Achievement',
    'ItemInfo', 'ItemCompare', 'ItemPreview', 'HomunInformations', 'MercenaryInformations', 'Trade', 'Vending', 'MemorialDungeon', 'WinPopup', 'WinError',
    'ItemSelection', 'MakeItemSelection', 'MakeArrowSelection', 'RefineWeaponSelection', 'Sense', 'StoreSearch', 'NpcStore', 'PartyHelper', 'Navigation', 'WinStats', 'WinStatsV1']);
const FLIP = 'invert(.88) hue-rotate(180deg)', BACK = 'invert(1) hue-rotate(180deg) contrast(1.3)';
const REAL = ':is(.map-display, img, canvas, .icon, .collection, .emblem, [class*="osmv"])';
export const DARK_CSS = `
[data-fw-dark] { filter: ${FLIP}; }
/* a window skins.js framed: its title bar is ours already; the ring's colour is given flipped, and no shadow (it would glow) */
[data-fw-dark=framed]:not(#_#_) { box-shadow: 0 0 0 1px var(--fw-ws-b4ada0, #b4ada0) !important; }
[data-fw-dark=framed] > .titlebar { filter: ${BACK}; }
[data-fw-dark] ${REAL}:not(${REAL} *) { filter: ${BACK}; }
`;

const rootOf = c => {
    const box = c.root?.querySelector?.('.ui-component-root') || c.root;
    return [...(box?.children || [])].find(n => n.id && n.tagName !== 'STYLE') || null;
};

export function createWindows(api) {
    const framed = (c, e) => e === rootOf(c) && !SKIP.has(c.name) && standardTitlebar(e);
    const done = new Map();
    function skin(c) {
        if (!c?.root || done.has(c.root)) return;
        const dark = DARK.has(c.name);
        const css = dark ? DARK_CSS : WINDOW_CSS[rootOf(c)?.id];
        if (!css) return;
        if (dark) for (const e of (c.root.querySelector('.ui-component-root') || c.root).children) if (e.tagName !== 'STYLE') e.dataset.fwDark = framed(c, e) ? 'framed' : '1';
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        done.set(c.root, sheet);
    }
    const offAppend = api.on('ui:append', skin);
    for (const c of api.components.current()) skin(c);
    return () => {
        offAppend();
        for (const [root, sheet] of done) { root.adoptedStyleSheets = root.adoptedStyleSheets.filter(s => s !== sheet); root.querySelectorAll('[data-fw-dark]').forEach(e => delete e.dataset.fwDark); }
        done.clear();
    };
}
