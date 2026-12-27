// Falseworld v0.21.0: compact windows (Settings, Layout and size). A switch each since v0.23.1. <html data-fw-compact>
// names the ones that are on; the styles below are always in their windows and only count while theirs is named. The
// attribute is written twice so they win over a look's own sizes (looks-css.js).
import { adopt, follow } from './kit.js';

const WINDOWS = ['Status', 'Equipment', 'Inventory'];
const when = w => `:host-context(html[data-fw-compact~=${w}][data-fw-compact~=${w}])`;
const under = (w, css, on = when(w)) => css.trim().split('\n').map(l => l.replace(/^/, `${on} `)).join('\n');

export const COMPACT_STATUS = under('Status', `
.st { width: 300px; }
header { height: 30px; }
.cols { flex-direction: column; gap: 8px; padding: 8px 10px 10px; }
.left { width: auto; }
.radar { display: none; }
td { padding: 1px 2px; }
.well { height: 20px; }
.foot { padding-top: 6px; }
.right { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; background: var(--fw-wb-32353e8c, rgba(50,53,62,.55)); border: 1px solid var(--fw-wl-2f323b, #2f323b); border-radius: 5px; padding: 5px 8px; }
.card { min-width: 0; }
.card.card { background: none !important; border: 0 !important; padding: 0; }
.card h4 { display: none; }
.row { height: 19px; padding: 0 2px; margin: 0 -2px; font-size: 11px; white-space: nowrap; }
.row span { overflow: hidden; text-overflow: ellipsis; }
.row i { margin: 0 0 0 4px; }
.guild { grid-column: 1 / -1; padding-top: 3px; }
.guild:empty { display: none; }`);

const E = '#EquipmentV4', T = `${E} table.content`;
const SLOTS = { head_top: 'Top', head_bottom: 'Low', weapon: 'Weap', garment: 'Cape', accessory1: 'Acc', head_mid: 'Mid', armor: 'Body', shield: 'Shield', shoes: 'Shoes', accessory2: 'Acc',
    costume_head_top: 'Top', costume_head_bottom: 'Low', shadow_weapon: 'Weap', shadow_garment: 'Cape', shadow_accessory1: 'Acc', costume_head_mid: 'Mid', shadow_armor: 'Body', shadow_shield: 'Shield', shadow_shoes: 'Shoes', shadow_accessory2: 'Acc' };
const EQUIPMENT = `
${when('Equipment')}:host([data-fw-n=EquipmentV4]) { width: 312px !important; }
${under('Equipment', `
${E} { width: 312px !important; box-sizing: border-box; }
${T}:is(#general, #costume):not(.hide) { grid-template-columns: 40px minmax(0, 1fr) 40px; grid-template-rows: repeat(5, 40px); gap: 5px 8px; }
${T} { margin: 8px 10px !important; }
${E} :is(td.col1, td.col3):is(td) { height: 40px !important; padding: 0 7px !important; }
${E} td .item.item { height: 38px; }
${E} td .item.item button { transform: none; margin: 0 !important; }
${E} td .item .itemName.itemName { display: none !important; }
${E} :is(td.col1, td.col3):is(td):empty::after { padding: 0; margin: 0 -7px; font-size: 10px; line-height: 38px; text-align: center; }
${Object.entries(SLOTS).map(([k, v]) => `${E} td.${k}:empty::after { content: '${v}'; }`).join('\n')}
${E} .ammo_container.ammo_container canvas { height: 146px; }
${E} #costume.content canvas.fw-look, ${E} #costume.content .ammo_container canvas { height: 220px; }
${E} .tab-manager { padding: 0 6px; gap: 0; }
${E} .tab-manager .tab a { padding: 7px 7px 5px !important; font-size: 11px !important; }
${E} .tab a[href="#general"]::after { content: 'Gear'; }
${E} .tab a[href="#costume"]::after { content: 'Looks'; }
${E} .tab a[href="#damageskin"]::after { content: 'Font'; }
${E} .tab-manager .fw-costumes { padding: 0 7px; height: 22px; font-size: 11px; }
${E} .fw-strip { margin: 0 10px 8px; padding: 4px 10px; grid-template-columns: 1fr 1fr auto; font-size: 11px; }
${E} .fw-strip b { font-size: 14px; }
${E} .attachment-controls { margin: 0 10px 4px; height: 24px; gap: 10px; font-size: 11px; }
${E} .footer { height: auto !important; padding: 8px 10px; flex-wrap: wrap; font-size: 11px; }
${E} .footer b { font-size: 11px; font-weight: 600; }
${E} .footer .fw-g { display: none; }
${E} .footer button:not([role=switch]) { flex: 1; margin: 0; }
${E} .fw-page { margin: 8px 10px; height: 240px; }
${E} #title .title-list, ${E} #damageskin .damageskin-selector { width: 100% !important; }
${E} #damageskin .damageskin-selector { flex-wrap: wrap; justify-content: center; }`)}`.replaceAll(`, ${E}`, `, ${when('Equipment')} ${E}`);

const I = '#InventoryV3';
const INVENTORY = `
${when('Inventory')}:host(:not([data-fw-size])) { --fw-w: 302px; --fw-h: 312px; }
${under('Inventory', `
${I} .titlebar.titlebar .fw-sr { width: 116px; flex: 0 1 116px; min-width: 0; }
${I} .tabs.tabs { padding: 0 6px; }
${I} .tabs.tabs button { padding: 7px 8px 5px !important; font-size: 11px; }
${I} .container { margin: 6px 8px 2px; }
${I} .content.content { grid-template-columns: repeat(auto-fill, 40px) !important; grid-auto-rows: 40px !important; background-size: 44px 44px !important; width: round(down, calc(100% - 4px), 44px) !important; min-height: round(down, calc(100% - 16px), 44px) !important; }
${I} .content.content .item { width: 40px !important; height: 40px !important; }
${I} .content.content .item :is(.icon, .switch1) { top: 7px !important; left: 7px !important; transform: none; }
${I} .content.content .item .amount { font-size: 11px; line-height: 14px; }
${I} .footer { padding: 6px 26px 6px 8px; gap: 5px; flex-wrap: wrap; }
${I} .footer .fw-sort { flex: 1 0 55%; text-align: left; }
${I} .footer .fw-g { display: none; }
${I} .footer .fw-chip { flex: 1 0 40%; box-sizing: border-box; height: 24px; white-space: nowrap; font-size: 11px; }`)}`;

export function createCompact(api, own) {
    // before v0.23.1 one switch did all three
    if (own.get('compact')) { for (const w of WINDOWS) own.set(`compact${w}`, true); own.set('compact', false); }
    const put = () => { const on = WINDOWS.filter(w => own.get(`compact${w}`)); if (on.length) document.documentElement.dataset.fwCompact = on.join(' '); else delete document.documentElement.dataset.fwCompact; window.dispatchEvent(new Event('resize')); };
    for (const w of WINDOWS) own.on(`compact${w}`, put);
    put();
    const off = follow(api, n => n === 'EquipmentV4' || n === 'InventoryV3', c => adopt(c.root, c.name === 'EquipmentV4' ? EQUIPMENT : INVENTORY));
    return () => { off(); document.documentElement.removeAttribute('data-fw-compact'); };
}
