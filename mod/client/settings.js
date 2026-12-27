// Falseworld v0.16.0: the Settings window, as in RO Classic Plus: every setting in one place, pages on the left,
// switches, tick sliders and keys on the right. It replaces Graphics, Sound and Hotkeys in the Escape menu.
//
// Every row does something real. The game's own settings are changed through its own windows (Sound, Graphics and
// Hotkeys, opened out of sight while this one is open) or its own slash commands, so the game keeps and applies them
// as always; their state is read from where the game keeps it. Ours live in own.js.
import { esc, ownInput, ownWindow } from './kit.js';
import { captureKey } from './own.js';
import { keyName } from './helpers.js';
import { LOOKS, lookPreview } from './looks.js';
import { PRESET_NAMES, presetOf, setColour, setPreset } from './graymap.js';
import { channelKey, channelKeys, typeLine } from './chat.js';
import { SKY_NAMES } from './skies.js';
import { NAME_STYLES } from './names.js';
import { TALK } from './gate.js';

const CSS = `
.w { width: min(920px, 96vw); height: min(720px, 94vh); } .main { flex: 1; min-height: 0; display: flex; }
.main > nav { width: 236px; flex: none; display: flex; flex-direction: column; background: var(--fw-wb-161b1f, #161b1f); border-right: 1px solid var(--fw-wl-14171b, #14171b); } .sr { margin: 10px; width: auto; height: 28px; }
.pages { flex: 1; overflow: auto; padding-bottom: 12px; border-top: 1px solid var(--fw-wl-262b31, #262b31); scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; } .pages h4 { margin: 13px 0 3px 16px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 400; font-size: 12px; }
.pages button { display: block; width: 100%; height: 29px; padding: 0 0 0 22px; border: 0; border-left: 2px solid transparent; background: none; color: var(--fw-wt-a7acb8, #a7acb8); font: 600 13px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; cursor: pointer; } .pages button:hover { color: var(--fw-wt-ffffff, #fff); } .pages button.on { color: var(--fw-wt-ffffff, #fff); background: var(--fw-wb-20262b, #20262b); border-left-color: var(--fw-wl-dfbb50, #dfbb50); }
.game { padding: 8px 10px; border-top: 1px solid var(--fw-wl-262b31, #262b31); display: grid; gap: 5px; } .game[hidden] { display: none; } .game .fw-b { width: 100%; text-align: left; }
.page { flex: 1; min-width: 0; overflow: auto; padding: 12px; scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; }
.hd { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px; min-height: 86px; } .hd .tx { flex: 1; } .hd .tx small { font-size: 12px; color: var(--fw-wt-8b909a, #8b909a); } .hd h2 { margin: 0; font-size: 22px; line-height: 1.2; color: var(--fw-wt-ffffff, #fff); } .hd .num { color: var(--fw-wt-a7acb8, #a7acb8); font-weight: 600; } .hd .num b { font-size: 24px; color: var(--fw-wt-ffffff, #fff); margin-right: 6px; line-height: 1.3; } .hd p { margin: 2px 0 0; color: var(--fw-wt-a7acb8, #a7acb8); }
.ring { position: relative; width: 84px; height: 84px; flex: none; } .ring i { position: absolute; left: 41px; top: 36px; width: 2px; height: 9px; background: var(--fw-wb-434852, #434852); transform: rotate(calc(var(--n) * 9deg)) translateY(-36px); } .ring i.on { background: var(--fw-wb-dfbb50, #dfbb50); } .fresh .ring i { animation: tick .35s backwards; animation-delay: calc(var(--n) * 9ms); }
.ring span { position: absolute; inset: 14px; border-radius: 50%; background: var(--fw-wb-14181c, #14181c); display: grid; place-items: center; } .ring img { width: 32px; height: 32px; image-rendering: pixelated; object-fit: contain; }
@keyframes tick { from { opacity: 0; } } @keyframes rise { from { opacity: 0; transform: translateY(6px); } } @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
.card { margin-bottom: 9px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; overflow: hidden; } .fresh .card { animation: rise .22s backwards; } .fresh .card:nth-child(3) { animation-delay: .05s; } .fresh .card:nth-child(4) { animation-delay: .1s; } .card > h3 { margin: 0; padding: 9px 9px 6px; font-size: 13px; color: var(--fw-wt-ffffff, #fff); } .card > p { margin: -3px 9px 7px; color: var(--fw-wt-7a808b, #7a808b); }
.row { display: flex; align-items: center; gap: 12px; min-height: 43px; padding: 6px 9px; box-sizing: border-box; border-left: 2px solid transparent; border-bottom: 1px solid var(--fw-wl-262b31, #262b31); } .row:last-child { border-bottom: 0; } .row.on { border-left-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-1f2421, #1f2421); } .row.no { opacity: .5; } .row .n { flex: 1; min-width: 0; } .row b { display: block; color: var(--fw-wt-ffffff, #fff); } .row small { display: block; max-width: 430px; color: var(--fw-wt-7a808b, #7a808b); line-height: 1.35; } .row em { color: var(--fw-wt-7a808b, #7a808b); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; } .row.on em { color: var(--fw-wt-f0c85e, #f0c85e); }
.row.in { padding-left: 26px; } .row .fold { width: 16px; padding: 0; border: 0; background: none; color: var(--fw-wt-a7acb8, #a7acb8); cursor: pointer; }
.row.sl { flex-wrap: wrap; row-gap: 2px; } .step { display: flex; height: 24px; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; overflow: hidden; } .step button { width: 24px; border: 0; background: var(--fw-wb-2b3036, #2b3036); color: var(--fw-wt-c9ccd3, #c9ccd3); cursor: pointer; } .step button:hover { background: var(--fw-wb-3a3f47, #3a3f47); } .step output { min-width: 74px; text-align: center; color: var(--fw-wt-ffffff, #fff); font-weight: 700; line-height: 22px; }
.ticks { position: relative; flex: 0 0 calc(100% - 12px); margin: 0 6px; height: 28px; cursor: pointer; touch-action: none; outline: 0; } .ticks i { position: absolute; top: 9px; width: 2px; height: 8px; margin-left: -1px; background: var(--fw-wb-434852, #434852); } .ticks i.big { top: 6px; height: 14px; } .ticks i.on { background: var(--fw-wb-dfbb50, #dfbb50); } .ticks u { position: absolute; top: 2px; width: 10px; height: 22px; margin-left: -5px; box-sizing: border-box; border: 2px solid var(--fw-wl-dfbb50, #dfbb50); border-radius: 4px; background: var(--fw-wb-39321f, #39321f); } .ticks:focus-visible u { box-shadow: 0 0 0 2px var(--fw-ws-ffffff66, #fff6); } .ticks s { position: absolute; top: 20px; margin-left: -4px; color: var(--fw-wt-7a808b, #7a808b); font-size: 8px; text-decoration: none; }
.seg { display: flex; gap: 2px; padding: 2px; background: var(--fw-wb-1b2025, #1b2025); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; } .seg button { height: 23px; padding: 0 10px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--fw-wt-a7acb8, #a7acb8); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; } .seg button.on { color: var(--fw-wt-ffffff, #fff); background: var(--fw-wb-2b3036, #2b3036); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50); }
select { height: 26px; padding: 0 6px; background: var(--fw-wb-1b2025, #1b2025); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-ffffff, #fff); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; } input[type=color] { width: 44px; height: 24px; padding: 2px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; cursor: pointer; }
.key { min-width: 108px; height: 24px; padding: 0 8px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; color: var(--fw-wt-ffffff, #fff); font: 600 11.5px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; } .key:hover { border-color: var(--fw-wl-8b909a, #8b909a); } .key.cap { border-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-39321f, #39321f); color: var(--fw-wt-f0c85e, #f0c85e); }
.fw-sw { border-radius: 3px; width: 34px; } .fw-sw::after { border-radius: 2px; background: var(--fw-wb-b6bac2, #b6bac2); } .fw-sw[aria-checked=true] { background: var(--fw-wb-6b5622, #6b5622); } .fw-sw[aria-checked=true]::after { left: 17px; background: var(--fw-wb-f0c85e, #f0c85e); }
.card .tabs { padding: 0 9px; } .keys { padding: 6px 9px 9px; } .keys h5 { margin: 9px 0 4px; font-size: 12px; color: var(--fw-wt-ffffff, #fff); border-bottom: 1px solid var(--fw-wl-262b31, #262b31); padding-bottom: 3px; } .kg { display: grid; grid-template-columns: 1fr auto 1fr auto; gap: 4px 12px; align-items: center; color: var(--fw-wt-c9ccd3, #c9ccd3); } .kg.one { grid-template-columns: 1fr auto; } .keys .ft { margin-top: 10px; }
.cmds { padding: 8px 9px; } .cmd { display: flex; align-items: center; gap: 10px; min-height: 32px; border-bottom: 1px solid var(--fw-wl-262b31, #262b31); } .cmd code { width: 130px; flex: none; color: var(--fw-wt-f0c85e, #f0c85e); font: 600 12px Consolas, monospace; } .cmd span { flex: 1; color: var(--fw-wt-a7acb8, #a7acb8); } .cmd .fw-b { height: 23px; padding: 0 8px; white-space: nowrap; }
.say { position: absolute; left: 248px; right: 12px; bottom: 10px; padding: 8px 12px; background: var(--fw-wb-39321f, #39321f); border: 1px solid var(--fw-wl-c9a749, #c9a749); border-radius: 4px; color: var(--fw-wt-f0c85e, #f0c85e); } .say[hidden] { display: none; }`;
const HTML = `<header><h3>Settings</h3><span class="fw-g"></span><button class="x" aria-label="Close">×</button></header><div class="main"><nav><label class="fw-sr sr">⌕<input placeholder="Search settings" aria-label="Search settings"></label><div class="pages"></div><div class="game" hidden></div></nav><div class="page"></div></div><div class="say" role="status" hidden></div>`;

// The game's Escape menu without the entries this window replaces, and with ours right under Resume.
const ESC = `#Escape button:is(.graphics, .sound, .hotkey) { display: none !important; } #Escape button.cancel { order: -2 !important; } #Escape button.hooked[title="Settings"] { order: -1 !important; }`;

// [command, what it does, the page that has it as a setting, needs more typed]; only what a normal player may use
const COMMANDS = {
    Display: [['/effect', 'Skill and item effects on or off', 'world'], ['/mineffect', 'Smaller skill effects', 'world'], ['/aura', 'Simple or full level 99 auras', 'world'], ['/aura2', 'Level 99 auras on or off', 'world'], ['/fog', 'Fog on the maps', 'quality'], ['/lightmap', 'Light and shadow painted on the ground', 'quality'], ['/smoothlight', 'How soft that light is', 'quality'], ['/miss', 'Show Miss', 'combat-text'], ['/showname', 'The other name style', 'names'], ['/window', 'Windows snap to each other', 'layout']],
    Audio: [['/bgm', 'Music on or off', 'audio'], ['/sound', 'Sound effects on or off', 'audio']],
    Controls: [['/noctrl', 'Keep attacking without Ctrl', 'combat'], ['/noshift', 'Support skills without Shift', 'combat'], ['/snap', 'Snap to monsters', 'move'], ['/itemsnap', 'Snap to items', 'move'], ['/camera', 'Smooth camera', 'move'], ['/q1', 'Right click uses the skill on F9', 'combat'], ['/q2', 'The wheel uses the skills on F7 and F8', 'combat']],
    Companion: [['/hoai', 'Your own homunculus script or the standard one'], ['/merai', 'Your own mercenary script or the standard one']],
    Actions: [['/sit', 'Sit down'], ['/stand', 'Stand up'], ['/where', 'The map and cell you stand on'], ['/who', 'How many players are online'], ['/memo', 'Remember this place for Warp Portal'], ['/doridori', 'Shake your head'], ['/bangbang', 'Turn clockwise'], ['/bingbing', 'Turn the other way'], ['/hi', 'Greet every friend online'], ['/call', 'Accept or refuse Urgent Call'], ['/li', 'Friend and guild login notices', 'party'], ['/inall', 'Accept whispers from everyone'], ['/exall', 'Refuse whispers from everyone'], ['/organize name', 'Make a party', null, 1], ['/invite name', 'Invite a player to your party', null, 1], ['/leave', 'Leave your party', null, 1], ['/navi map x/y', 'Show the way to a cell', null, 1]],
};
const KEY_GROUPS = [['Character', ['BasicInfo', 'Equipment', 'Inventory', 'SkillList', 'PushCart', 'PetInfo', 'HomunInfo', 'HomunState', 'MercInfo', 'MercState']], ['Social', ['Party', 'Friends', 'Guild', 'ChatRoom', 'Emotions']], ['Adventure', ['Quest', 'WorldMap']], ['Actions', ['Sit', 'Bank', 'ShortCuts', 'ChatSize', 'SkillBarSize']]];
const KEY_NAMES = { BasicInfo: 'Player panel', Equipment: 'Equipment', Inventory: 'Inventory', SkillList: 'Skills', PushCart: 'Cart', PetInfo: 'Pet', HomunInfo: 'Homunculus', HomunState: 'Homunculus state', MercInfo: 'Mercenary', MercState: 'Mercenary state', Party: 'Party', Friends: 'Friends', Guild: 'Guild', ChatRoom: 'Chat room', Emotions: 'Emotes', Quest: 'Quests', WorldMap: 'World map', Sit: 'Sit or stand', Bank: 'Bank', ShortCuts: 'Macro list', ChatSize: 'Chat size', SkillBarSize: 'Hotbar rows' };

// What the game keeps: preference key and field; otherwise: its own starting value, until it has saved one.
const kept = (key, field, otherwise) => { try { return JSON.parse(localStorage.getItem(key))?.[field] ?? otherwise; } catch { return otherwise; } };
// the value a slider may take nearest to v
export const snap = (v, { min, max, step }) => Number(Math.max(min, Math.min(max, min + Math.round((v - min) / step) * step)).toFixed(3));
const press = el => el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

// x: { names, others (auras), tracker(): { prefs, look() } | null, layout(), barSize: { get, set, def }, latency(): Promise<ms>, pings, latencyPill }
export function createSettings(api, comp, own, x) {
    const win = ownWindow(api, { pref: 'settings-at', css: CSS, html: HTML, keep: () => !!cap, onOpen: () => { draw(true); menu(); }, onClose: letGo });
    const { $, root } = win;
    let page = 'combat', query = '', cap = null, capId = '', keyTab = 'Skill bar', cmdTab = 'Display', rows = [], ms = null, sayTimer = 0;
    const open = new Set();   // opened groups
    const say = t => { $('.say').textContent = t; $('.say').hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').hidden = true; }, 5000); };

    // ---- The game's own windows, out of sight: their controls answer as if you had opened them ----
    const ENTRY = { SoundOption: 'sound', GraphicsOption: 'graphics', ShortCutOption: 'hotkey' }, held = new Set();
    function panel(name) {
        let c = comp(name);
        if (!c?.host.isConnected) {
            press(comp('Escape')?.root.querySelector(`button.${ENTRY[name]}`));
            c = comp(name);
            if (!c?.host.isConnected) return null;
        }
        held.add(name);
        c.host.style.visibility = 'hidden'; c.host.style.pointerEvents = 'none';
        return c;
    }
    function letGo() {
        cap?.();
        for (const name of held) {
            const c = comp(name);
            if (!c) continue;
            c.host.style.visibility = c.host.style.pointerEvents = '';
            if (c.host.isConnected) press(comp('Escape')?.root.querySelector(`button.${ENTRY[name]}`));   // the same entry closes it
        }
        held.clear();
    }
    const ctl = (name, cls) => panel(name)?.root.querySelector(`input.${cls}, select.${cls}`);
    const ask = (name, cls) => ({
        get: () => { const c = ctl(name, cls); return c ? (c.type === 'checkbox' ? c.checked : c.type === 'range' ? Number(c.value) : c.value) : undefined; },
        set: v => { const c = ctl(name, cls); if (!c) return say('The game did not open its own settings. Try again on a map.'); if (c.type === 'checkbox') c.checked = v; else c.value = v; for (const ev of ['input', 'change']) c.dispatchEvent(new Event(ev, { bubbles: true })); },
    });
    function command(line) { const ok = typeLine(comp, line); if (!ok) say('The chat box must be on screen for this one.'); return ok; }
    const cmd = (line, get) => ({ get, set: v => { if (get() !== v && command(line) && get() !== v) say(`The game did not take ${line}. Try again on a map.`); } });
    const aura = { get: () => kept('Map', 'aura', 1), set(v) { const now = aura.get(); if (now === v) return; if (v === 0 || now === 0) { if (now === 2) command('/aura'); command('/aura2'); if (v === 2) command('/aura'); } else command('/aura'); } };
    const light = { get: () => kept('Map', 'smoothlight', 1), set: v => ask('GraphicsOption', 'smoothlight').set(String(v)) };
    const mine = (key, o = {}) => ({ get: () => own.get(key), set: v => own.set(key, v), def: own.defaults[key], ...o });

    // ---- Rows: sw switch, sl slider, sg choice, se list, key, co colour, bt button ----
    const sw = (name, desc, a, o) => ({ t: 'sw', name, desc, ...a, ...o }), sl = (name, desc, range, a, o) => ({ t: 'sl', name, desc, min: range[0], max: range[1], step: range[2], fmt: v => `${v}%`, ...a, ...o });
    const sg = (name, desc, opts, a, o) => ({ t: 'sg', name, desc, opts, ...a, ...o }), bt = (name, desc, label, run) => ({ t: 'bt', name, desc, label, run });
    const G = (cls, def) => ({ ...ask('GraphicsOption', cls), def }), S = (cls, def) => ({ ...ask('SoundOption', cls), def }), J = (cls, def) => ({ ...ask('ShortCutOption', cls), def });
    const times = v => `${Number(v).toFixed(2)}x`, plain = v => String(v);
    const post = (name, desc, cls, inner) => [sw(name, desc, G(cls, false), { group: cls }), ...inner.map(r => ({ ...r, in: cls }))];
    const T = () => x.tracker?.(), noTracker = () => (T() ? '' : 'The quest tracker is off in the mod manager.');
    const track = (k, def) => ({ get: () => T()?.prefs[k], set: v => { const t = T(); if (t) { t.prefs[k] = v; t.look(); } }, def, off: noTracker });
    const noGray = () => (x.gray ? '' : 'The game has no 3D view a mod can draw in here.');
    const noPing = () => (x.pings ? '' : 'Pings are off in the mod manager.');

    const PAGES = [
        ['Gameplay', [
            ['combat', 'Combat and targeting', 'How skills, attacks and targets are picked.', 1201, [
                ['Casting and attacking', '', [
                    sw('Keep attacking without holding Ctrl', 'One click attacks until the monster is dead. Same as /noctrl.', cmd('/noctrl', () => kept('Controls', 'noctrl', true)), { def: true }),
                    sw('Support skills on monsters without Shift', 'Heal and other support skills reach monsters without holding Shift. Same as /noshift.', cmd('/noshift', () => kept('Controls', 'noshift', false)), { def: false }),
                    sw('Right click uses F9', 'Right click uses the skill on F9. Same as /q1.', cmd('/q1', () => kept('QuickSpell', 'rightClick', false)), { def: false }),
                    sw('Mouse wheel uses F7 and F8', 'Wheel up and down use the skills on F7 and F8 instead of zooming. Same as /q2.', cmd('/q2', () => kept('QuickSpell', 'wheel', false)), { def: false })]],
                ['Hotbar', '', [sw('Countdown on cooling skills', 'The seconds left, on the skill itself.', mine('cooldowns'))]]]],
            ['items', 'Items and stock', 'Warnings before you run out.', 501, [['Low stock warnings', 'A note above the hotbar. It counts what you carry every 20 seconds.', [sw('Warn me', 'Arrows and other ammunition you wear, and healing items once you carry some.', mine('stockOn')), sl('Ammunition', 'Warn below this many.', [10, 500, 10], mine('stockAmmo'), { fmt: String }), sl('Healing items', 'All of them together.', [1, 100, 1], mine('stockHeal'), { fmt: String })]]]],
            ['move', 'Movement and camera', 'Walking, clicking and the camera.', 2405, [
                ['Walking', '', [sw('Close the chat line after sending', 'So your keys play the game again right after you chat. Press Enter to type again.', mine('chatClose'))]],
                ['Clicking', '', [sw('Snap to monsters', 'The cursor moves onto a monster near where you point. Same as /snap.', cmd('/snap', () => kept('Controls', 'snap', false)), { def: false }), sw('Snap to items', 'The cursor moves onto loot near where you point. Same as /itemsnap.', cmd('/itemsnap', () => kept('Controls', 'itemsnap', false)), { def: false })]],
                ['Camera', '', [sw('Smooth camera', 'The camera eases into turns and zooms. Same as /camera.', cmd('/camera', () => kept('Camera', 'smooth', true)), { def: true })]]]],
            ['party', 'Party and companions', 'Pings and who comes online.', 2601, [
                ['Pings', 'Mark a spot on the ground. Hold the button, or drag, for the ping wheel.', [sw('Pings', 'The light pillar, the dot on the minimap and the line in party chat.', mine('pingOn'), { off: noPing }), { t: 'key', name: 'Ping', desc: 'Click, then press a key or the middle mouse button.', id: 'ping', get: () => own.get('pingKey'), set: v => own.set('pingKey', v), def: own.defaults.pingKey, off: noPing }]],
                ['Friends and guild', '', [sw('Login notices', 'A chat line when a friend or guild member comes or goes. Same as /li.', cmd('/li', () => kept('UI', 'li', true)), { def: true })]]]]]],
        ['Interface', [
            ['look', 'Look', 'How every window and button looks.', 2243, [['Look', 'Changes every window at once. Your items, hotbar and layout stay as they are.', [{ t: 'look', name: 'Look', desc: 'theme skin colours starlight white guild journal valhalla classic' }]],
                ['Character screens', '', [sg('Sky behind your characters', 'Where you pick or make a character. Auto follows your look: charcoal for Current, moonlit for Starlight and Valhalla, light for the others.', SKY_NAMES, mine('charSky'))]]]],
            ['layout', 'Layout and size', 'Where things sit and how big they are.', 7146, [
                ['Layout', '', [bt('Edit layout', 'Move or resize any piece of the screen, hide it, or pick a ready layout.', 'Open', () => { win.close(); x.layout(); }), sw('Windows snap to each other', 'A window you drag sticks to the edge of the next one. Same as /window.', cmd('/window', () => kept('UI', 'windowmagnet', true)), { def: true })]],
                ['Skill bar', '', [sl('Skill bar size', 'Every other piece can be resized in Edit layout: drag the corner of its box.', [60, 200, 5], x.barSize)]],
                ['Compact windows', 'For small screens, or to keep more of the game in view.', [sw('Compact Status', 'A smaller Status window, without the radar.', mine('compactStatus')), sw('Compact Equipment', 'A smaller Equipment window: pictures without the names.', mine('compactEquipment')), sw('Compact Inventory', 'A smaller Inventory.', mine('compactInventory'))]],
                ['Minimap', '', [sl('Minimap size', 'All the way left follows your screen.', [75, 400, 25], { get: () => own.get('minimap') || 75, set: v => own.set('minimap', v <= 75 ? 0 : v), def: own.defaults.minimap || 75 }, { fmt: v => (v <= 75 ? 'Auto' : `${v}%`) })]]]],
            ['tracker', 'Quest tracker', 'The list of quests on the right.', 1083, [
                ['Quest tracker', '', [sw('Show the tracker', 'Your quests, their counts and the way there.', { ...track('off', true), get: () => (T() ? !T().prefs.off : undefined), set: v => { const t = T(); if (t) { t.prefs.off = !v; t.look(); } } }), sw('Text outline', 'A dark edge around the letters, for bright maps.', track('outline', true)), sl('Background', '', [0, 100, 5], track('opacity', 80)), sl('Text size', '', [10, 20, 1], track('font', 12), { fmt: v => `${v} px` }), sl('Width', '', [200, 420, 10], track('width', 260), { fmt: v => `${v} px` }), sw('Adventure Hub in the tracker', 'On top of your quests: instances and dailies ready, and the time to the reset. Click its name to open the hub.', mine('hubPanel'))]]]],
            ['chat', 'Chat', 'How the chat box looks.', 2279, [
                ['Chat box', '', [sl('Text size', '', [80, 160, 5], mine('chatSize')), sl('Background', '', [0, 100, 5], mine('chatBack')), sw('Timestamps', 'The time beside every chat line.', mine('chatTimes'))]],
                ['Tabs and channels', 'What each chat tab shows, its colours and the channel keys.', [bt('Chat tab settings', 'Opens for the chat tab you have open.', 'Open', () => { const b = comp('ChatBox')?.root.querySelector('.battleopt'); if (!b) return say('The chat box is not there yet.'); win.close(); press(b); })]]]]]],
        ['Names and bars', [
            ['names', 'Names', 'The names over characters.', 7151, [
                ['Names', '', [sg('NPC names', 'Over every NPC near you: a small label with an icon, only the name, or nothing.', NAME_STYLES, { get: () => x.names.style(), set: v => x.names.setStyle(v), def: 'boxes' }, { off: () => (x.names.allowed ? '' : 'Off in the mod manager.') }), sw('Official name style', 'Switches between the game’s two name styles. Same as /showname.', cmd('/showname', () => kept('Map', 'showname', true)), { def: true })]]]],
            ['combat-text', 'Combat text', 'The words and numbers of a fight.', 1750, [['Combat text', '', [sw('Show Miss', 'The word Miss when a hit does not land. Same as /miss.', cmd('/miss', () => kept('Map', 'miss', true)), { def: true })]]]],
            ['nav', 'Navigation', 'The route drawn on the ground.', 12710, [
                ['Route on the ground', '', [sw('Show route on the ground', 'Chevrons that flow the way you should walk.', mine('routeOn')), { t: 'co', name: 'Colour', desc: '', ...mine('routeColor') }, sl('Opacity', '', [10, 100, 5], mine('routeOpacity')), sl('Animation speed', '', [0, 300, 10], mine('routeSpeed'), { fmt: v => times(v / 100) }), sl('Arrow size', '', [50, 200, 5], mine('routeSize'), { fmt: v => times(v / 100) }), sl('Arrow spacing', '', [50, 300, 10], mine('routeSpacing'), { fmt: v => times(v / 100) })]],
                ['Route on the World Map', '', [{ t: 'co', name: 'Colour', desc: '', ...mine('mapColor') }, sl('Line thickness', '', [1, 8, 1], mine('mapLine'), { fmt: v => `${v} px` })]]]]]],
        ['Graphics', [
            ['display', 'Display', 'Resolution and frame rate.', 1550, [['Screen', '', [
                { t: 'se', name: 'Resolution', desc: '', list: () => ctl('GraphicsOption', 'screensize'), ...G('screensize') }, sl('Detail quality', 'How many pixels the 3D view has. Lower is faster.', [25, 100, 5], G('details', 100)),
                sg('FPS limit', '', [['-1', 'Display'], ['30', '30'], ['60', '60'], ['90', '90'], ['120', '120']], G('fpslimit', '-1')), sw('FPS counter', 'Frames per second in the corner.', G('fps', false)), sw('Game cursor', 'The game’s hand and sword. Off shows your system’s cursor.', G('cursor-option', true))]]]],
            ['quality', 'Quality', 'Light, fog and how far you see.', 12080, [
                ['Light and air', '', [sg('Smooth lighting', 'How the light painted on the ground blends.', [[0, 'Off'], [1, 'Smooth'], [2, 'Smooth and gamma']], light, { def: 1 }), sw('Lightmaps', 'The light and shadow painted on maps. Same as /lightmap.', cmd('/lightmap', () => kept('Map', 'lightmap', true)), { def: true }), sw('Fog', 'Haze in the distance on maps that have it. Same as /fog.', cmd('/fog', () => kept('Map', 'fog', true)), { def: true })]],
                ['Walls and roofs', '', [sg('See through what hides you', 'Walls and trees in front of your character fade.', [['off', 'Off'], ['dither', 'Dotted'], ['alpha', 'Smooth']], G('occluderFade', 'off')), sl('How much still shows', '', [0, 0.8, 0.05], G('occluderFadeOpacity', 0.25), { fmt: v => `${Math.round(v * 100)}%` }), sl('Size of the opening', '', [1.5, 12.5, 0.5], G('occluderFadeRadius', 5), { fmt: v => `${v} cells` })]],
                ['Speed', '', [sw('Performance mode', 'Draws only what is near you.', G('performanceMode', false)), sl('Drawing distance', 'Used while Performance mode is on.', [4, 20, 1], G('view-area', 14), { fmt: v => `${v} cells` }), sw('Pixel perfect sprites', 'Sharp characters. Turning it off needs a reload.', G('pixel-perfect', false))]]]],
            ['world', 'World effects', 'Skill effects, auras and footprints.', 715, [['Effects', '', [
                sw('Skill and item effects', 'Same as /effect.', cmd('/effect', () => kept('Map', 'effect', true)), { def: true }), sw('Smaller skill effects', 'Simpler pictures for busy fights. Same as /mineffect.', cmd('/mineffect', () => kept('Map', 'mineffect', false)), { def: false }),
                sg('Level 99 auras', 'Same as /aura and /aura2.', [[0, 'Off'], [2, 'Simple'], [1, 'Full']], aura, { def: 1 }), sw('Other players’ costume auras', 'The auras from the Costumes window, on others.', { get: () => x.others.on(), set: v => x.others.set(v), def: true }), sw('Only my footprints', 'On maps where you leave footprints.', G('footprintmine', false))]]]],
            ['gray', 'Gray map', 'Every tile in one flat colour, so you see at once where you can walk.', 7049, [
                ['Gray map', '', [sw('Gray map', 'Flat tiles in place of the ground. No changed game files needed.', mine('grayOn'), { off: noGray }), sw('Cell grid', 'A thin line around every cell.', mine('grayGrid'), { off: noGray }), sw('Hide scenery', 'No trees or buildings while Gray map is on. Characters and monsters stay.', mine('grayHide'), { off: noGray })]],
                ['Tile colours', 'Pick a set. Changing a colour makes it your own set, Custom.', [
                    { t: 'se', name: 'Preset', desc: '', list: () => ({ options: PRESET_NAMES.map(([value, textContent]) => ({ value, textContent })) }), get: () => presetOf(own), set: v => setPreset(own, v), def: 'tactical', off: noGray },
                    ...[['grayWalk', 'Walkable tiles'], ['grayBlock', 'Blocked tiles', 'Walls, water and cliffs.'], ['grayLine', 'Grid lines']].map(([k, name, desc = '']) => ({ t: 'co', name, desc, ...mine(k), set: v => setColour(own, k, v), def: undefined, off: noGray }))]]]],
            ['post', 'Post-processing', 'Filters over the finished picture.', 1019, [['Filters', 'Each one costs some speed.', [
                ...post('Bloom', 'Bright things glow.', 'bloom', [sl('Strength', '', [0.1, 3, 0.05], G('bloom-intensity', 0.5), { fmt: times })]), ...post('Blur', 'The far edges go soft.', 'blur', [sl('Strength', '', [2, 10, 0.1], G('blur-intensity', 3), { fmt: plain }), sl('Clear area', '', [3, 20, 1], G('blur-area', 14), { fmt: v => `${v} cells` })]),
                ...post('Sharpening', 'Crisper edges (CAS).', 'casEnabled', [sl('Contrast', '', [0, 1, 0.05], G('casContrast', 0), { fmt: plain }), sl('Sharpness', '', [0, 1, 0.05], G('casSharpening', 1), { fmt: plain })]), ...post('Smooth edges', 'No stair steps on slanted lines (FXAA).', 'fxaaEnabled', [sl('Softness', '', [0, 1, 0.05], G('fxaaSubpix', 0.25), { fmt: plain }), sl('Edge threshold', '', [0.063, 0.333, 0.03], G('fxaaEdgeThreshold', 0.125), { fmt: plain })]),
                ...post('Cartoon', 'Flat colours with ink lines.', 'cartoonEnabled', [sl('Strength', '', [0.1, 9.9, 0.1], G('cartoonPower', 1.5), { fmt: plain }), sl('Line width', '', [1.5, 5.9, 0.1], G('cartoonEdgeSlope', 1.5), { fmt: plain })]), ...post('Vibrance', 'Richer or paler colours.', 'vibranceEnabled', [sl('Amount', '', [-0.9, 0.9, 0.1], G('vibrance', 0.15), { fmt: plain })])]]]]]],
        ['Audio', [['audio', 'Music and sound', 'What you hear.', 984, [['Volume', '', [sw('Music', 'Same as /bgm.', S('bgm_state', true)), sl('Music volume', '', [0, 100, 1], S('bgm', 50)), sw('Sound effects', 'Same as /sound.', S('sound_state', true)), sl('Sound effects volume', '', [0, 100, 1], S('sound', 50))]]]]]],
        ['Controls', [['keys', 'Keyboard', 'Every key, and what it does.', 2609, [['Hotkeys', 'Click a key, then press the new one. Esc clears it. It is saved as soon as you press it.', [{ t: 'keys', name: 'Hotkeys', desc: 'keyboard keys skill bar interface macros chat channels' }]]]]]],
        ['Controller', [
            ['pad', 'Setup and sticks', 'Gamepads: what the sticks do.', 2607, [
                ['Sticks', '', [sw('Swap the sticks', 'Walk with the right stick, point with the left.', J('joyReverseStick', false)), sl('Dead zone', 'Stick movement smaller than this is ignored.', [0, 1, 0.1], J('joyDeadline'), { fmt: plain }), sl('Pointer speed', '', [1, 100, 1], J('joySense'), { fmt: plain }), sl('Camera turn speed', 'Degrees a second.', [30, 360, 10], J('joyCameraSpeed'), { fmt: v => `${v}°` })]],
                ['Screen', '', [sw('Move through windows with the D-pad', '', J('joyUIFocus')), sw('Hide the gamepad help when you move the mouse', '', J('joyAutoHide')), sw('No pointer from the gamepad', '', J('joyDisableVirtualMouse'))]]]],
            ['padfight', 'Fighting', 'Targets and aiming with a gamepad.', 1705, [
                ['Targets', '', [{ t: 'se', name: 'Which monster comes first', desc: '', list: () => ctl('ShortCutOption', 'attackTargetMode'), ...J('attackTargetMode') }, { t: 'se', name: 'What the pad targets', desc: '', list: () => ctl('ShortCutOption', 'joyCycleMode'), ...J('joyCycleMode') }, { t: 'se', name: 'Quick cast', desc: '', list: () => ctl('ShortCutOption', 'joyQuick'), ...J('joyQuick') }]],
                ['Aiming', '', [sw('Aim with the right stick', '', J('joyAimEnabled')), sw('Range ring', '', J('joyAimRing')), sw('Aim line', '', J('joyAimLine')), sw('Hide the pointer while aiming', '', J('joyAimHideCursor'))]]]]]],
        ['Network', [['net', 'Connection', 'How long the server takes to answer.', 1072, [['Connection', '', [sw('Ping at the top', 'The small pill at the top centre.', mine('latency'), { off: () => (x.latencyPill ? '' : 'Off in the mod manager.') }), bt('Measure again', 'Asks the server and times the answer.', 'Measure', measure)]]]]]],
        ['Commands', [['cmds', 'Chat commands', 'What you can type in chat.', 1097, [['Server commands', '', [bt('GM command window', 'Every @command as a button, in a panel you can drag.', 'Open', () => { win.close(); if (!x.commands.isOpen()) x.commands.toggle(); })]], ['Commands', '', [{ t: 'cmds', name: 'Chat commands', desc: Object.values(COMMANDS).flat().map(c => c.slice(0, 2).join(' ')).join(' ') }]]]]]],
    ];
    const all = PAGES.flatMap(([group, pages]) => pages.map(([id, title, note, icon, cards]) => ({ id, title, note, icon, group, cards })));
    const HEAD = {
        net: () => (ms == null ? ['…', 'measuring'] : [ms, 'ms to the server']),
        audio: () => { const v = S('bgm').get(); return v === undefined ? null : [`${v}%`, `music volume${S('bgm_state').get() ? '' : ', muted'}`]; },
        display: () => { const f = G('fpslimit').get(); return f === undefined ? null : f === '-1' ? ['Display', 'sets the frame rate'] : [f, 'FPS limit']; },
        nav: () => (own.get('routeOn') ? [`${own.get('routeOpacity')}%`, 'ground arrow opacity'] : ['Off', 'route on the ground']),
        gray: () => (own.get('grayOn') ? ['On', PRESET_NAMES.find(([k]) => k === presetOf(own))[1]] : ['Off', 'gray map']),
        look: () => [LOOKS[own.get('look')]?.name || 'Current', 'in use'],
        cmds: () => [Object.values(COMMANDS).flat().length, 'commands'],
    };
    async function measure() {
        ms = null;
        if (page === 'net') draw();
        try { ms = await x.latency(); } catch (e) { say(e?.message === TALK ? TALK : 'The server did not answer.'); }
        if (page === 'net' && win.isOpen()) draw();
    }

    // ---- Drawing ----
    const ticks = r => {
        const n = Math.min(Math.round((r.max - r.min) / r.step), 60), v = r.get(), at = u => Math.max(0, Math.min(100, (u - r.min) / (r.max - r.min) * 100)), every = Math.max(1, Math.round(n / 8));
        return `${Array.from({ length: n + 1 }, (_, i) => `<i class="${i % every ? '' : 'big '}${i / n * 100 <= at(v) + 0.01 ? 'on' : ''}" style="left:${i / n * 100}%"></i>`).join('')}${r.def !== undefined ? `<s style="left:${at(r.def)}%">▲</s>` : ''}<u style="left:${at(v)}%"></u>`;
    };
    function rowHtml(r) {
        const i = rows.push(r) - 1;
        if (r.t === 'keys') return `<div data-r="${i}">${keysHtml()}</div>`;
        if (r.t === 'look') return `<div data-r="${i}" class="looks">${Object.entries(LOOKS).map(([k, l]) => `<button data-look="${k}" class="${own.get('look') === k ? 'on' : ''}" aria-pressed="${own.get('look') === k}">${lookPreview(k)}<strong>${l.name}</strong><small>${l.note}</small></button>`).join('')}</div>`;
        if (r.t === 'cmds') return `<div data-r="${i}">${cmdsHtml()}</div>`;
        const v = r.t === 'bt' ? null : r.get(), dead = r.off?.() || (v === undefined ? 'The game does not offer this right now.' : ''), dis = dead ? ' disabled' : '';
        const right = {
            sw: () => `<em>${v ? 'On' : 'Off'}</em><button class="fw-sw" role="switch" aria-checked="${!!v}" aria-label="${esc(r.name)}"${dis}></button>`,
            sl: () => `<span class="step"><button data-d="-1" aria-label="Less"${dis}>−</button><output>${dead ? '' : esc(r.fmt(v))}</output><button data-d="1" aria-label="More"${dis}>+</button></span>${dead ? '' : `<div class="ticks" role="slider" tabindex="0" aria-label="${esc(r.name)}" aria-valuemin="${r.min}" aria-valuemax="${r.max}" aria-valuenow="${v}">${ticks(r)}</div>`}`,
            sg: () => `<span class="seg">${r.opts.map(([o, l], k) => `<button data-o="${k}" class="${String(o) === String(v) ? 'on' : ''}"${dis}>${esc(l)}</button>`).join('')}</span>`,
            se: () => `<select aria-label="${esc(r.name)}"${dis}>${[...(r.list()?.options || [])].map(o => `<option value="${esc(o.value)}"${o.value === v ? ' selected' : ''}>${esc(o.textContent)}</option>`).join('')}</select>`,
            co: () => `<input type="color" value="${esc(v)}" aria-label="${esc(r.name)}">`,
            key: () => `<button class="key${capId === r.id ? ' cap' : ''}"${dis}>${capId === r.id ? 'Press a key…' : esc(v)}</button>`,
            bt: () => `<button class="fw-b run">${esc(r.label)}</button>`,
        }[r.t]();
        const fold = r.group ? `<button class="fold" aria-label="Show ${esc(r.name)} settings" aria-expanded="${open.has(r.group)}">${open.has(r.group) ? '▾' : '▸'}</button>` : '';
        return `<div class="row ${r.t}${r.t === 'sw' && v ? ' on' : ''}${dead ? ' no' : ''}${r.in ? ' in' : ''}" data-r="${i}">${fold}<div class="n"><b>${esc(r.name)}</b>${dead || r.desc ? `<small>${esc(dead || r.desc)}</small>` : ''}</div>${right}</div>`;
    }
    const keyBtn = (id, text) => `<button class="key${capId === id ? ' cap' : ''}" data-key="${esc(id)}">${capId === id ? 'Press a key…' : esc(text || 'N/A')}</button>`;
    const tabs = (list, on, attr) => `<nav class="tabs">${list.map(t => `<button data-${attr}="${t}" class="${t === on ? 'on' : ''}">${t}</button>`).join('')}</nav>`;
    function keysHtml() {
        const r = panel('ShortCutOption')?.root, cell = id => r?.querySelector(`td[data-button="${id}"]`);
        const grid = list => `<div class="kg">${list.map(([id, n]) => `<span>${esc(n)}</span>${keyBtn(id, cell(id)?.textContent.trim())}`).join('')}</div>`;
        const pairs = (a, b, n, la, lb) => Array.from({ length: n }, (_, i) => [[`${a}${i + 1}`, `${la} ${i + 1}`], [`${b}${i + 1}`, `${lb} ${i + 1}`]]).flat().filter(([id]) => cell(id));
        const body = keyTab === 'Chat channels' ? `<div class="kg one">${channelKeys(own).map(([id, n, k]) => `<span>${n}</span>${keyBtn(`ch:${id}`, `ALT + ${k}`)}`).join('')}</div>`
            : keyTab === 'Our windows' ? `<p class="fw-dim">Click a key, then press the new one. Esc clears it.</p><div class="kg one">${x.windows.map(([id, n]) => `<span>${esc(n)}</span>${keyBtn(`win:${id}`, own.get('windowKeys')[id])}`).join('')}</div>`
            : !r ? '<p class="fw-dim">The game did not open its hotkey list. Try again on a map.</p>'
                : keyTab === 'Skill bar' ? `<h5>Hotbar 1 and 2</h5>${grid(pairs('F1_', 'F2_', 9, 'Bar 1 slot', 'Bar 2 slot'))}<h5>Hotbar 3 and 4</h5>${grid(pairs('F3_', 'F4_', 9, 'Bar 3 slot', 'Bar 4 slot'))}`
                    : keyTab === 'Macros' ? grid(pairs('Macro', 'Flag', 10, 'Macro', 'Flag')) : KEY_GROUPS.map(([g, ids]) => `<h5>${g}</h5>${grid(ids.filter(cell).map(id => [id, KEY_NAMES[id]]))}`).join('');
        return `${tabs(['Skill bar', 'Interface', 'Our windows', 'Macros', 'Chat channels'], keyTab, 'kt')}<div class="keys">${body}<div class="ft"><button class="fw-b" data-kreset="1">${keyTab === 'Our windows' ? 'Clear these keys' : keyTab === 'Chat channels' ? 'Reset channel keys' : 'Reset all hotkeys'}</button></div></div>`;
    }
    const cmdsHtml = () => `${tabs(Object.keys(COMMANDS), cmdTab, 'ct')}<div class="cmds">${COMMANDS[cmdTab].map(([c, d, to, more], i) => `<div class="cmd"><code>${esc(c)}</code><span>${esc(d)}</span>${to ? `<button class="fw-b" data-go="${to}">Go to setting</button>` : ''}${more ? `<button class="fw-b" data-type="${i}">Type it</button>` : `<button class="fw-b" data-run="${i}">Use</button>`}</div>`).join('')}</div>`;

    const card = (title, note, list) => `<section class="card"><h3>${esc(title)}</h3>${note ? `<p>${esc(note)}</p>` : ''}${list.map(rowHtml).join('')}</section>`;
    const listOf = p => p.cards.flatMap(c => c[2]);
    function draw(fresh = false) {
        if (!win.isOpen()) return;
        const q = query.trim().toLowerCase(), el = $('.page'), top = el.scrollTop, hit = r => `${r.name} ${r.desc || ''}`.toLowerCase().includes(q), named = p => p.title.toLowerCase().includes(q);
        rows = [];
        const found = all.filter(p => !q || named(p) || listOf(p).some(hit));
        $('.pages').innerHTML = PAGES.map(([g]) => { const list = found.filter(p => p.group === g); return list.length ? `<h4>${g}</h4>${list.map(p => `<button data-p="${p.id}" class="${!q && p.id === page ? 'on' : ''}">${p.title}</button>`).join('')}` : ''; }).join('');
        el.classList.toggle('fresh', fresh);
        if (q) {
            el.innerHTML = found.map(p => card(p.title, '', named(p) ? listOf(p) : listOf(p).filter(hit))).join('') || `<p class="fw-dim">Nothing called “${esc(query)}”.</p>`;
            return;
        }
        const p = all.find(a => a.id === page), list = listOf(p), cards = p.cards.map(([t, n, l]) => card(t, n, l.filter(r => !r.in || open.has(r.in)))).join('');
        const sws = list.filter(r => r.t === 'sw' && !r.off?.()), on = sws.filter(r => r.get()).length, head = HEAD[page]?.() || (sws.length ? [on, `of ${sws.length} on`] : null);
        const share = page === 'nav' ? own.get('routeOn') * own.get('routeOpacity') / 100 : page === 'audio' ? (S('bgm').get() || 0) / 100 : sws.length ? on / sws.length : 1;
        el.innerHTML = `<div class="hd"><div class="ring">${Array.from({ length: 40 }, (_, i) => `<i style="--n:${i}" class="${i < Math.round(share * 40) ? 'on' : ''}"></i>`).join('')}<span></span></div><div class="tx"><small>${p.group}</small><h2>${esc(p.title)}</h2>${head ? `<div class="num"><b>${esc(head[0])}</b>${esc(head[1])}</div>` : ''}<p>${esc(p.note)}</p></div>${list.some(r => r.def !== undefined) ? '<button class="fw-b reset">Reset this page</button>' : ''}</div>${cards}`;
        el.scrollTop = fresh ? 0 : top;
        Promise.resolve(api.items?.icon?.(p.icon)).then(u => { const s = $('.ring span'); if (u && s && page === p.id) s.innerHTML = `<img src="${esc(u)}" alt="">`; }).catch(() => {});
    }
    const go = id => { cap?.(); page = id; query = ''; $('.sr input').value = ''; draw(true); if (id === 'net') measure(); };
    const rowOf = el => rows[Number(el.closest('[data-r]')?.dataset.r)];
    const put = (r, v) => { r.set(v); draw(); };
    const reset = () => { for (const r of listOf(all.find(p => p.id === page))) if (r.def !== undefined && !r.off?.() && String(r.get()) !== String(r.def)) r.set(r.def); draw(); };
    function typeIt(line) {
        win.close();
        const r = comp('ChatBox')?.root, m = r?.querySelector('.input-chatbox');
        if (!m) return;
        if (getComputedStyle(r.querySelector('.input')).display === 'none') r.querySelector('.battlemode .bmtoggle')?.click();
        m.textContent = `${line.split(' ')[0]} `;
        m.focus();
        getSelection().collapse(m, 1);
    }
    const catchPing = r => { cap?.(); capId = r.id; cap = captureKey(k => (k.type === 'pointerdown' ? 'Middle Click' : /^(Control|Shift|Alt|Meta|Enter)$/.test(k.key) ? null : k.key.length === 1 ? k.key.toUpperCase() : k.key), v => { cap = null; capId = ''; if (v) r.set(v); draw(); }); draw(); };

    ownInput($('.sr input')).addEventListener('input', e => { query = e.target.value; draw(); });
    root.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        const d = b.dataset, r = rowOf(b);
        if (d.p || d.go) go(d.p || d.go);
        else if (b.classList.contains('reset')) reset();
        else if (d.look) { own.set('look', d.look); draw(); }
        else if (d.kt) { cap?.(); keyTab = d.kt; draw(); }
        else if (d.ct) { cmdTab = d.ct; draw(); }
        else if (d.run) command(COMMANDS[cmdTab][d.run][0]);
        else if (d.type) typeIt(COMMANDS[cmdTab][d.type][0]);
        else if (d.kreset) resetKeys();
        else if (d.key) (d.key.startsWith('ch:') ? pickChannel : d.key.startsWith('win:') ? pickWindow : pickHotkey)(d.key);
        else if (d.esc) escapeButton(d.esc);
        else if (!r) return;
        else if (b.classList.contains('fold')) { if (!open.delete(r.group)) open.add(r.group); draw(); }
        else if (b.classList.contains('fw-sw')) { if (r.group && !r.get()) open.add(r.group); put(r, !r.get()); }
        else if (d.d) put(r, snap(r.get() + d.d * r.step, r));
        else if (d.o) put(r, r.opts[d.o][0]);
        else if (b.classList.contains('run')) r.run();
        else if (b.classList.contains('key')) catchPing(r);
    });
    root.addEventListener('change', e => { if (e.target.matches('select')) put(rowOf(e.target), e.target.value); else if (e.target.type === 'color') draw(); });
    root.addEventListener('input', e => { if (e.target.type === 'color') rowOf(e.target).set(e.target.value); });
    // the tick sliders: press or drag anywhere on them, or the arrow keys
    const live = (el, r) => { const v = r.get(); el.innerHTML = ticks(r); el.setAttribute('aria-valuenow', v); el.parentNode.querySelector('output').textContent = r.fmt(v); };
    root.addEventListener('pointerdown', e => {
        const el = e.target.closest('.ticks');
        if (!el || e.button) return;
        const r = rowOf(el), to = m => { const b = el.getBoundingClientRect(), v = snap(r.min + (m.clientX - b.left) / b.width * (r.max - r.min), r); if (v !== r.get()) { r.set(v); live(el, r); } };
        const up = () => { removeEventListener('pointermove', to, true); removeEventListener('pointerup', up, true); draw(); };
        e.preventDefault(); el.focus(); to(e);
        addEventListener('pointermove', to, true); addEventListener('pointerup', up, true);
    });
    root.addEventListener('keydown', e => {
        const el = e.target.closest?.('.ticks'), d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
        if (!el || !d) return;
        e.preventDefault(); e.stopPropagation();
        const r = rowOf(el); r.set(snap(r.get() + d * r.step, r)); live(el, r);
    });

    // ---- Keys ----
    function pickChannel(id) { cap?.(); capId = id; cap = channelKey(own, id.slice(3), () => { cap = null; capId = ''; draw(); }); draw(); }
    function pickWindow(id) { cap?.(); capId = id; const put = v => own.set('windowKeys', { ...Object.fromEntries(Object.entries(own.get('windowKeys')).filter(([k, b]) => k !== id.slice(4) && b !== v)), ...(v ? { [id.slice(4)]: v } : {}) }); cap = captureKey(keyName, v => { cap = null; capId = ''; put(v); draw(); }); draw(); }
    // the game's own list takes the key: press its cell, let the next key through to it, then its OK saves
    function pickHotkey(id) {
        cap?.();
        const r = panel('ShortCutOption')?.root, cell = r?.querySelector(`td[data-button="${id}"]`);
        if (!cell) return;
        const end = () => { window.removeEventListener('keydown', key, true); window.removeEventListener('pointerdown', off, true); cap = null; capId = ''; };
        const key = e => {
            if (/^(Control|Shift|Alt|Meta)$/.test(e.key)) return;
            const m = comp('Escape'), was = m?.host.style.display;   // Esc clears a key, and the game opens its menu for it too
            setTimeout(() => { if (m) m.host.style.display = was; end(); press(r.querySelector('.button.ok')); draw(); });
        };
        const off = () => { end(); press(r.querySelector('.button.cancel')); draw(); };   // a click elsewhere: the game forgets it was waiting
        capId = id; cap = off;
        root.activeElement?.blur();
        press(cell);
        draw();
        window.addEventListener('keydown', key, true); window.addEventListener('pointerdown', off, true);
    }
    function resetKeys() {
        if (keyTab === 'Chat channels') own.set('chatKeys', {}); else if (keyTab === 'Our windows') own.set('windowKeys', {});
        else { const r = panel('ShortCutOption')?.root; press(r?.querySelector('.button.reset')); press(r?.querySelector('.button.ok')); }
        draw();
    }

    // ---- The Escape menu ----
    // own 'escape': 'menu' keeps the game's small menu, with Settings in it; 'window' opens this window straight away,
    // with the menu's other entries at its bottom left. The menu you get when you die always stays the game's.
    const dead = c => c.root.querySelector('button.graphics')?.style.display === 'none';   // the menu you get when you die hides this one
    function menu() {
        const g = $('.game'), c = comp('Escape');
        g.hidden = own.get('escape') !== 'window' || !c;
        if (!g.hidden) g.innerHTML = [...c.root.querySelectorAll('button.hooked[title]')].filter(b => b.title && b.title !== 'Settings').map(b => `<button class="fw-b" data-esc="${esc(b.title)}">${esc(b.title)}</button>`).join('') + '<button class="fw-b" data-esc=".charselect">Character select</button><button class="fw-b" data-esc=".exit">Exit game</button>';
    }
    function escapeButton(id) { const r = comp('Escape')?.root, b = id[0] === '.' ? r?.querySelector(`button${id}`) : [...(r?.querySelectorAll('button.hooked') || [])].find(h => h.title === id); win.close(); press(b); }
    const escs = new Map();
    const addEsc = c => {
        if (c?.name !== 'Escape' || escs.has(c.root)) return;
        const sheet = new CSSStyleSheet(); sheet.replaceSync(ESC);
        c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];
        let was = c.host.style.display;
        const o = new MutationObserver(() => {
            if (was === 'none' && c.host.style.display !== 'none' && own.get('escape') === 'window' && !dead(c)) { c.host.style.display = 'none'; win.open(); }
            was = c.host.style.display;
        });
        o.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        escs.set(c.root, () => { o.disconnect(); c.root.adoptedStyleSheets = c.root.adoptedStyleSheets.filter(s => s !== sheet); });
    };
    const offs = [api.on('ui:append', addEsc), api.on('exit', () => win.close())];
    for (const c of api.components.current()) addEsc(c);
    const show = id => {
        const m = comp('Escape');
        if (m && !dead(m)) m.host.style.display = 'none';
        if (id) { page = id; query = ''; $('.sr input').value = ''; }
        if (win.isOpen()) draw(true); else win.open();
    };
    let offMenu = null;
    try { offMenu = api.ui?.menuButton?.({ background: 'esc_fw_layout_a.bmp', title: 'Settings', onClick: () => show() }); } catch {}
    return { open: show, close: win.close, isOpen: win.isOpen, pages: all,
        dispose() { offs.forEach(f => f?.()); for (const undo of escs.values()) undo(); offMenu?.(); win.close(); win.dispose(); } };
}
