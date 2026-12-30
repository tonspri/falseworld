// Falseworld v0.9.0: the character select and character create screens, in RO Classic Plus's look: dark panels over a
// light scene (sky, grid floor, drifting specks: scene.js), real characters standing on it in two staggered rows.
// The app lets a mod replace these screens (api.screens.replace('charSelect' | 'charCreate', { show(view), update(view),
// hide() })): view.root is a full-screen layer for us, view holds the data (characters, slots, races, hair ranges) and
// the actions (select, play, create, delete, exit). Characters are drawn by the game itself through
// api.screens.stage(canvas): any job, hair, colour and gear, animated. Create shows the classes a Novice can become,
// standing on the stage in your chosen look; the character is still made as a Novice (or a Doram).

import { NO_CURSOR } from './cursor.js';
import { portrait } from './sprite.js';
import { startScene } from './scene.js';
import { skyFor } from './skies.js';

export const PAGE = 8; // characters on the stage at once
// The game says 15 slots plus 15 premium ones, but its server refuses to make a character past slot 15.
// shortcut: 15 is the app's own limit (rAthena MAX_CHARS), change it here if the app raises that
const SLOTS = 15;
export const slotCount = v => Math.max(Math.min(v.maxSlots, SLOTS), ...v.characters.map(c => c.slot + 1));

// Classes to look at on the create screen: [job id, name, text, advances, [skill id name, skill name, what it does] x3].
// row: 0 = back row (smaller, further away), 1 = front row; x = across the lineup.
export const CLASSES = [
    { job: 0, name: 'Novice', text: 'Everyone begins here. Learn the basics, reach job level 10, then choose where to go next.', next: 'Becomes any first class at job level 10',
        skills: [['nv_basic', 'Basic Skill', 'Sit, trade, open chat rooms and join parties.'], ['nv_firstaid', 'First Aid', 'Recover a little HP without a potion.'], ['nv_trickdead', 'Play Dead', 'Fall still so monsters lose interest.']] },
    { job: 23, row: 0, x: 0.08, name: 'Super Novice', text: 'A Novice who never moves on, and borrows skills from all six first classes instead.', next: 'Learns from every first class',
        skills: [['sm_bash', 'Bash', 'The Swordman’s heavy strike.'], ['mg_firebolt', 'Fire Bolt', 'A Mage’s bolts of fire.'], ['al_heal', 'Heal', 'Keeps you and your friends standing.']] },
    { job: 4046, row: 0, x: 0.25, name: 'Taekwon', text: 'Bare-handed fighters who chain kicks together and cover ground fast.', next: 'Advances to Star Gladiator or Soul Linker',
        skills: [['tk_run', 'Running', 'Sprint ahead and build up speed.'], ['tk_stormkick', 'Tornado Kick', 'Spin and hit everything around you.'], ['tk_highjump', 'Leap', 'Jump over gaps and walls.']] },
    { job: 6, row: 0, x: 0.42, name: 'Thief', text: 'Quick, slippery fighters who hit often and disappear when it suits them.', next: 'Advances to Assassin or Rogue',
        skills: [['tf_double', 'Double Attack', 'A chance to hit twice with daggers.'], ['tf_steal', 'Steal', 'Take an item from a monster.'], ['tf_hiding', 'Hiding', 'Go under the ground, out of sight.']] },
    { job: 5, row: 0, x: 0.58, name: 'Merchant', text: 'Traders who fight with a cart behind them and make every zeny count.', next: 'Advances to Blacksmith or Alchemist',
        skills: [['mc_mammonite', 'Mammonite', 'Pay zeny for a much harder hit.'], ['mc_discount', 'Discount', 'Pay less in NPC shops.'], ['mc_overcharge', 'Overcharge', 'Sell to NPC shops for more.']] },
    { job: 25, row: 0, x: 0.75, name: 'Ninja', text: 'Hard to pin down: thrown blades up close, elemental arts from afar.', next: 'Masters blades or ninjutsu',
        skills: [['nj_syuriken', 'Throw Shuriken', 'Hit from a safe distance.'], ['nj_kunai', 'Throw Kunai', 'A kunai that carries an element.'], ['nj_utsusemi', 'Cicada Skin Shed', 'Dodge a hit with a decoy.']] },
    { job: 24, row: 0, x: 0.92, name: 'Gunslinger', text: 'Marksmen with a gun for every fight, from pistols to heavy guns.', next: 'Masters pistols, rifles, shotguns and more',
        skills: [['gs_singleaction', 'Single Action', 'Steadier, faster gunfire.'], ['gs_rapidshower', 'Rapid Shower', 'Empty a pistol into one target.'], ['gs_desperado', 'Desperado', 'Shoot at everything around you.']] },
    { job: 3, row: 1, x: 0.1, name: 'Archer', text: 'Sharp-eyed fighters who hit from far away and keep moving.', next: 'Advances to Hunter, Bard or Dancer',
        skills: [['ac_double', 'Double Strafe', 'Two arrows in one shot.'], ['ac_shower', 'Arrow Shower', 'Arrows over an area.'], ['ac_vulture', 'Vulture’s Eye', 'Shoot from further away.']] },
    { job: 1, row: 1, x: 0.29, name: 'Swordman', text: 'Front-line fighters who trust their strength and stay standing.', next: 'Advances to Knight or Crusader',
        skills: [['sm_bash', 'Bash', 'A heavy strike that can stun.'], ['sm_magnum', 'Magnum Break', 'A burst of fire all around you.'], ['sm_provoke', 'Provoke', 'Anger a target and lower its defence.']] },
    { job: 2, row: 1, x: 0.71, name: 'Mage', text: 'Casters who strike from range with fire, water, wind and earth.', next: 'Advances to Wizard or Sage',
        skills: [['mg_firebolt', 'Fire Bolt', 'Bolts of fire at one target.'], ['mg_coldbolt', 'Cold Bolt', 'Ice for fire monsters.'], ['mg_soulstrike', 'Soul Strike', 'Ghost hits, hard on the undead.']] },
    { job: 4, row: 1, x: 0.9, name: 'Acolyte', text: 'Healers who keep the party going and turn holy light on the undead.', next: 'Advances to Priest or Monk',
        skills: [['al_heal', 'Heal', 'Restore HP, or hurt the undead.'], ['al_blessing', 'Blessing', 'More STR, DEX and INT for a friend.'], ['al_incagi', 'Increase AGI', 'Faster moves and attacks.']] },
];
export const SUMMONER = { job: 4218, name: 'Summoner', text: 'The cat folk of Lasagna. One class from start to end, growing through three spirit trees: Meow, Sea and Land.', next: 'Grows through its own skill trees',
    skills: [['su_pickypeck', 'Picky Peck', 'A bird strikes from afar.'], ['su_cn_meteor', 'Catnip Meteor', 'Catnip rains on an area.'], ['su_lunaticcarrotbeat', 'Lunatic Carrot Beat', 'Carrots all around you.']] };
const DORAM = 4218;

// The lineup's two rows on the select screen: slots alternate back and front.
export const ROWS = [{ y: 0.56, scale: 1.15 }, { y: 0.97, scale: 1.45 }];

// 유저인터페이스/item: CP949 bytes as Latin-1 characters, each encoded (the asset server's way)
const ITEM_DIR = `/data/texture/${[...'\xc0\xaf\xc0\xfa\xc0\xce\xc5\xcd\xc6\xe4\xc0\xcc\xbd\xba'].map(c => encodeURIComponent(c)).join('')}/item/`;
const icons = new Map();
// A skill's icon from the game files, magenta made see-through. Resolves a data URL, or '' when missing.
export function skillIcon(name) {
    if (!icons.has(name)) icons.set(name, fetch(ITEM_DIR + name + '.bmp').then(r => (r.ok ? r.blob() : null)).then(b => b && createImageBitmap(b)).then(img => {
        if (!img) return '';
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height);
        for (let i = 0; i < d.data.length; i += 4) if (d.data[i] > 245 && d.data[i + 1] < 10 && d.data[i + 2] > 245) d.data[i + 3] = 0;
        g.putImageData(d, 0, 0);
        return c.toDataURL();
    }).catch(() => ''));
    return icons.get(name);
}

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
.scr { position: fixed; inset: 0; overflow: hidden; font: 12px/1.45 "Segoe UI", system-ui, sans-serif; color: #e6e6e6; user-select: none; background: #dfe8f6; }
canvas.sky { position: absolute; inset: 0; width: 100%; height: 100%; }
.title { position: absolute; left: 50%; top: 16px; transform: translateX(-50%); text-align: center; color: #23262f; white-space: nowrap; }
.title h1 { margin: 0; font-size: 20px; font-weight: 700; }
.title p { margin: 2px 0 0; font-size: 12px; color: #4f5a70; }
.panel { position: absolute; background: rgba(35,38,47,.96); border: 1px solid #3c404b; border-radius: 6px; box-shadow: 0 10px 30px rgba(20,30,50,.35); }
.panel h6 { margin: 0 0 2px; font-size: 10px; font-weight: 600; letter-spacing: .5px; text-transform: uppercase; color: #8b92a0; }
.panel h2 { margin: 0 0 6px; font-size: 20px; font-weight: 700; color: #fff; }
.panel p { margin: 0 0 8px; color: #b9bfcb; }
.panel b.adv { display: block; margin-bottom: 10px; color: #fff; font-size: 12px; }
.left { left: 16px; top: 16px; width: 280px; padding: 14px 16px; }
.right { right: 16px; top: 16px; bottom: 16px; width: 300px; padding: 12px; display: flex; flex-direction: column; }
.skill { display: flex; gap: 10px; align-items: center; margin-top: 8px; }
.skill .ic { width: 34px; height: 34px; border-radius: 5px; flex: none; background: #15181f; border: 1px solid #3c404b; display: grid; place-items: center; }
.skill img { width: 28px; height: 28px; image-rendering: pixelated; }
.skill b { display: block; color: #fff; font-size: 12px; } .skill span { color: #8b92a0; font-size: 11px; }
canvas.stage { position: absolute; left: 0; top: 0; width: 100%; height: 100%; image-rendering: pixelated; pointer-events: none; }
.lineup { position: absolute; left: 310px; right: 330px; top: 92px; height: 36vh; }
.select .lineup { left: 300px; right: 40px; }
.slot { position: absolute; transform: translate(-50%, -100%); padding: 2px 8px 2px 4px; display: flex; align-items: center; gap: 5px; border-radius: 4px; z-index: 2;
    background: #fff; border: 1px solid #b9c6da; color: #23262f; font-size: 11px; font-weight: 600; white-space: nowrap; box-shadow: 0 2px 6px rgba(40,60,100,.12); }
.slot i { width: 14px; height: 14px; border-radius: 3px; background: #5fa55a; } .slot.empty i { background: #c4cbd6; } .slot.empty { color: #7a8394; font-weight: 400; }
.slot.on { border-color: #3a7be0; color: #3a7be0; box-shadow: 0 0 0 1px #3a7be0 inset; } .slot.del i { background: #c0453b; }
.hit { position: absolute; transform: translate(-50%, -100%); z-index: 1; border-radius: 40%; }
.ring { position: absolute; width: 70px; height: 24px; transform: translate(-50%, -50%); border: 2px solid #3a7be0; border-radius: 50%; pointer-events: none; background: rgba(58,123,224,.08); }
.hero { position: absolute; left: 50%; bottom: 140px; width: 300px; height: 36vh; transform: translateX(-50%); }
.hero .hit { left: 50%; top: 100%; width: 120px; height: 85%; }
.turn { position: absolute; bottom: 150px; width: 26px; height: 26px; border-radius: 4px; border: 0; background: #23262f; color: #fff; font-size: 13px; }
.turn.l { left: calc(50% - 110px); } .turn.r { left: calc(50% + 84px); }
.pager { position: absolute; top: calc(98px + 36vh); left: calc(50% + 130px); transform: translateX(-50%); display: flex; gap: 6px; align-items: center; color: #4f5a70; font-size: 11px; }
.pager button { width: 24px; height: 24px; border-radius: 4px; border: 1px solid #b9c6da; background: #fff; color: #23262f; }
.bottom { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); width: 440px; padding: 10px 12px; }
.bottom .row { display: flex; gap: 8px; align-items: center; }
.bottom .note { margin-top: 6px; text-align: center; color: #8b92a0; font-size: 11px; }
input.name { flex: 1; height: 32px; padding: 0 10px; border-radius: 4px; border: 1px solid #3c404b; background: #15181f; color: #fff; font: inherit; font-size: 13px; outline: none; }
input.name:focus { border-color: #3a7be0; }
.btn { height: 32px; padding: 0 16px; border-radius: 4px; border: 1px solid #3c404b; background: #32353e; color: #d9dce3; font: 600 12px "Segoe UI", system-ui, sans-serif; }
.btn:hover:not(:disabled) { color: #fff; border-color: #5a606d; }
.btn.blue { background: #3a7be0; border-color: #3a7be0; color: #fff; }
.btn.blue:hover:not(:disabled) { background: #4a8bf0; }
.btn.red { background: #5a2a2a; border-color: #7a3a36; color: #ffd9d5; }
.btn:disabled { opacity: .45; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 10px; margin-top: 10px; }
.stats div { display: flex; justify-content: space-between; padding: 3px 8px; border-radius: 3px; background: #15181f; font-variant-numeric: tabular-nums; }
.stats span { color: #8b92a0; } .stats b { color: #fff; }
.bars { margin-top: 10px; display: grid; gap: 4px; }
.bar { position: relative; height: 16px; border-radius: 3px; background: #15181f; overflow: hidden; font-size: 10px; text-align: center; line-height: 16px; color: #fff; font-weight: 600; }
.bar i { position: absolute; left: 0; top: 0; bottom: 0; } .bar.hp i { background: #b22f37; } .bar.sp i { background: #3a6fbb; } .bar span { position: relative; }
.meta { margin-top: 10px; display: grid; gap: 3px; color: #b9bfcb; } .meta b { color: #fff; font-weight: 600; }
.warn { margin-top: 10px; padding: 6px 8px; border-radius: 4px; background: #4a2626; color: #ffc9c2; font-size: 11px; }
.tabs { display: flex; gap: 4px; padding: 3px; border-radius: 5px; background: #15181f; }
.tabs button { flex: 1; height: 26px; border: 0; border-radius: 4px; background: none; color: #8b92a0; font: 600 12px "Segoe UI", system-ui, sans-serif; }
.tabs button.on { background: #32353e; color: #fff; }
.tabs button:disabled { opacity: .4; }
.sub { display: flex; gap: 14px; margin: 10px 4px 8px; border-bottom: 1px solid #2f323b; }
.sub button { padding: 0 0 6px; border: 0; border-bottom: 2px solid transparent; background: none; color: #8b92a0; font: 600 11px "Segoe UI", system-ui, sans-serif; }
.sub button.on { color: #fff; border-color: #e8b84b; }
.grid { flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; align-content: start; padding: 2px; scrollbar-width: thin; scrollbar-color: #4a4e59 transparent; }
.grid button { min-width: 0; aspect-ratio: 1; border-radius: 6px; border: 1px solid #2f323b; background: #1b1e25; padding: 0; position: relative; }
.grid button:hover { border-color: #5a606d; } .grid button.on { border-color: #e8b84b; box-shadow: 0 0 0 1px #e8b84b inset; }
.grid canvas { width: 100%; height: 100%; image-rendering: pixelated; }
.grid button em { position: absolute; right: 4px; bottom: 2px; font-style: normal; font-size: 9px; color: #6b7180; }
.races { position: absolute; left: 50%; top: 74px; transform: translateX(-50%); display: flex; gap: 10px; z-index: 3; }
.races button { padding: 4px 12px 4px 6px; display: flex; align-items: center; gap: 6px; border-radius: 4px; background: #fff; border: 1px solid #b9c6da; color: #23262f; font: 600 12px "Segoe UI", system-ui, sans-serif; }
.races button i { width: 14px; height: 14px; border-radius: 3px; background: #5fa55a; }
.races button.on { border-color: #3a7be0; color: #3a7be0; box-shadow: 0 0 0 1px #3a7be0 inset; }
.err { color: #ff9b91; font-size: 11px; min-height: 14px; margin-top: 4px; text-align: center; }
`;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const fmt = n => Number(n || 0).toLocaleString('en-US');

function makeStage(api, canvas, scale) {
    try { return api.screens?.stage ? api.screens.stage(canvas, { scale }) : null; } catch { return null; }
}
function fitCanvas(c) {
    const r = c.getBoundingClientRect();
    if (r.width && (c.width !== Math.round(r.width) || c.height !== Math.round(r.height))) { c.width = Math.round(r.width); c.height = Math.round(r.height); }
}
// Where a lineup figure stands, in the lineup box (percent across, px down), and how tall its click area is.
const spot = (x, row, boxH) => ({ left: x * 100, feet: ROWS[row].y * boxH, tall: 78 * ROWS[row].scale });

// The scene canvas lives outside render(): it keeps running while the panels are rebuilt.
function sceneHost(root, state, sky) {
    if (!state.sky) { state.sky = document.createElement('canvas'); state.sky.className = 'sky'; state.stop = startScene(state.sky, sky); }
    root.querySelector('.scr').prepend(state.sky);
}

// ---------------------------------------------------------------- character select
export function selectScreen(api, busy = () => false, back = v => v.exit(), sky = () => null) {
    let v = null, page = 0, dir = 0, stages = [], keyOff = null, wiring = null;
    const scene = {};
    const lookOf = c => ({ ...c.look, job: c.job, sex: c.sex });

    function render() {
        const root = v.root;
        for (const s of stages) s.dispose();
        stages = [];
        const total = slotCount(v);
        const pages = Math.max(1, Math.ceil(total / PAGE));
        page = Math.min(page, pages - 1);
        if (v.index >= 0 && Math.floor(v.index / PAGE) !== page && !wiring) page = Math.min(pages - 1, Math.floor(v.index / PAGE));
        const first = page * PAGE, slots = Array.from({ length: Math.min(PAGE, total - first) }, (_, i) => first + i);
        const bySlot = new Map(v.characters.map(c => [c.slot, c]));
        const sel = v.selected;
        const xs = slots.map((_, i) => (i + 0.5) / slots.length);
        const boxH = innerHeight * 0.36;
        root.innerHTML = `<style>${CSS}${sky()?.css || ''}${NO_CURSOR}</style><div class="scr select">
            <div class="title"><h1>Select character</h1><p>${v.characters.length} character${v.characters.length === 1 ? '' : 's'}, ${total} slots. Double-click a character or press Enter to play.</p></div>
            <div class="lineup"><canvas class="stage line back"></canvas><canvas class="stage line front"></canvas>
                ${slots.map((s, i) => { const c = bySlot.get(s), p = spot(xs[i], i % 2, boxH); return `<div class="slot${c ? '' : ' empty'}${s === v.index ? ' on' : ''}${c?.deletePending ? ' del' : ''}" data-slot="${s}" style="left:${p.left}%;top:${p.feet - p.tall - 8}px"><i></i>${c ? esc(c.name) : 'Empty slot'}</div>
                    <div class="hit" data-slot="${s}" style="left:${p.left}%;top:${p.feet}px;width:${Math.min(80, 100 / slots.length * 6)}px;height:${p.tall}px"></div>${s === v.index ? `<div class="ring" style="left:${p.left}%;top:${p.feet - 4}px"></div>` : ''}`; }).join('')}
            </div>
            ${pages > 1 ? `<div class="pager"><button class="prev">‹</button><span>${page + 1} / ${pages}</span><button class="next">›</button></div>` : ''}
            <div class="hero"><canvas class="stage big"></canvas></div>
            ${sel ? '<button class="turn l" title="Turn">◀</button><button class="turn r" title="Turn">▶</button>' : ''}
            <div class="panel left">${sel ? `<h6>${esc(sel.jobName || 'Character')}</h6><h2>${esc(sel.name)}</h2>
                <div class="meta"><div>Base Lv <b>${sel.level}</b> · Job Lv <b>${sel.jobLevel}</b></div><div>Last seen <b>${esc(sel.mapName || sel.map || '?')}</b></div><div>Zeny <b>${fmt(sel.zeny)}</b></div></div>
                <div class="bars"><div class="bar hp"><i style="width:${sel.maxHp ? Math.min(100, sel.hp / sel.maxHp * 100) : 0}%"></i><span>HP ${fmt(sel.hp)} / ${fmt(sel.maxHp)}</span></div>
                    <div class="bar sp"><i style="width:${sel.maxSp ? Math.min(100, sel.sp / sel.maxSp * 100) : 0}%"></i><span>SP ${fmt(sel.sp)} / ${fmt(sel.maxSp)}</span></div></div>
                <div class="stats">${['str', 'agi', 'vit', 'int', 'dex', 'luk'].map(k => `<div><span>${k.toUpperCase()}</span><b>${sel.stats[k]}</b></div>`).join('')}</div>
                ${sel.deletePending ? '<div class="warn">This character is waiting to be deleted.</div>' : ''}`
                : `<h6>Empty slot</h6><h2>Slot ${v.index + 1}</h2><p>Make a new character here.</p>`}</div>
            <div class="panel bottom"><div class="row">
                ${sel ? `<button class="btn blue play"${v.enabled ? '' : ' disabled'}>Play</button>` : `<button class="btn blue create">Create character</button>`}
                ${sel && !sel.deletePending ? '<button class="btn delete">Delete</button>' : ''}
                ${sel?.deletePending ? '<button class="btn canceldel">Keep character</button><button class="btn red confirmdel">Delete now</button>' : ''}
                <span style="flex:1"></span><button class="btn exit">Back</button></div>
                <div class="note">${sel ? 'Arrow keys pick a character, Enter plays.' : 'Arrow keys pick a slot.'}</div></div></div>`;
        sceneHost(root, scene, sky());
        const $ = s => root.querySelector(s);
        requestAnimationFrame(() => {
            if (!v || v.root !== root) return;
            const big = $('canvas.big');
            fitCanvas(big);
            ROWS.forEach((row, r) => {
                const cv = $(r ? 'canvas.front' : 'canvas.back');
                fitCanvas(cv);
                const st = makeStage(api, cv, row.scale);
                if (!st) return;
                stages.push(st);
                slots.forEach((s, i) => { const c = bySlot.get(s); if (c && i % 2 === r) st.add(lookOf(c), { x: xs[i], y: row.y, direction: 0 }); });
            });
            const bs = sel && makeStage(api, big, 2.6);
            if (bs) { stages.push(bs); bs.add(lookOf(sel), { x: 0.5, y: 0.9, direction: dir }); }
        });
    }

    function onClick(e) {
        const t = e.target;
        const slot = t.closest('[data-slot]');
        if (slot) { const s = Number(slot.dataset.slot); if (s !== v.index) { dir = 0; v.select(s); } return; }
        if (t.closest('.play')) return v.play();
        if (t.closest('.create')) return v.create();
        if (t.closest('.delete')) return v.requestDelete();
        if (t.closest('.canceldel')) return v.cancelDelete();
        if (t.closest('.confirmdel')) return v.confirmDelete();
        if (t.closest('.exit')) return busy() || back(v); // to the login screen
        if (t.closest('.prev')) { page = Math.max(0, page - 1); wiring = true; render(); wiring = null; return; }
        if (t.closest('.next')) { page += 1; wiring = true; render(); wiring = null; return; }
        if (t.closest('.turn')) { dir = (dir + (t.closest('.l') ? 1 : 7)) % 8; render(); }
    }
    function onDbl(e) { const slot = e.target.closest('[data-slot]'); if (slot && v.selected && Number(slot.dataset.slot) === v.index) v.play(); }
    function onKey(e) {
        if (!v || busy()) return; // the game's prompt takes the keys
        if (e.key === 'Enter') { if (v.selected) v.play(); else v.create(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = v.index + (e.key === 'ArrowRight' ? 1 : -1); if (n >= 0 && n < slotCount(v)) { dir = 0; v.select(n); } }
        else return;
        e.preventDefault(); e.stopPropagation();
    }
    return {
        name: 'Falseworld character select',
        show(view) {
            v = view; page = 0; dir = 0;
            if (v.root?.host) v.root.host.style.zIndex = '9700'; // over our own HUD (the app makes the layer at 40)
            v.root.addEventListener('click', onClick); v.root.addEventListener('dblclick', onDbl);
            window.addEventListener('keydown', onKey, true); keyOff = () => window.removeEventListener('keydown', onKey, true);
            render();
        },
        update(view) { const root = v?.root; v = view; if (root !== view.root) { view.root.addEventListener('click', onClick); view.root.addEventListener('dblclick', onDbl); } render(); },
        hide() { for (const s of stages) s.dispose(); stages = []; scene.stop?.(); scene.sky = null; keyOff?.(); keyOff = null; v = null; },
    };
}

// ---------------------------------------------------------------- character create
export function createScreen(api, busy = () => false, sky = () => null) {
    let v = null, st = null, stages = [], keyOff = null, heads = 0;
    const scene = {};

    function render(keepName) {
        const root = v.root;
        const name = keepName ?? root.querySelector('input.name')?.value ?? '';
        const scroll = root.querySelector('.grid')?.scrollTop || 0;
        for (const s of stages) s.dispose();
        stages = [];
        const race = v.races.find(r => r.job === st.job) || v.races[0] || { job: 0, hair: { min: 1, max: 1 }, hairColor: { min: 0, max: 0 } };
        const doram = race.job === DORAM;
        const info = doram ? SUMMONER : (CLASSES.find(c => c.job === st.view) || CLASSES[0]);
        const range = st.tab === 'hair' ? race.hair : race.hairColor;
        const items = range ? Array.from({ length: Math.max(0, range.max - range.min + 1) }, (_, i) => range.min + i) : [];
        const boxH = innerHeight * 0.36;
        const lineup = doram ? [] : CLASSES.filter(c => c.row !== undefined);
        root.innerHTML = `<style>${CSS}${sky()?.css || ''}${NO_CURSOR}</style><div class="scr create">
            <div class="title"><h1>Create character</h1><p>${doram ? 'A Doram starts as a Summoner.' : 'Every character starts as a Novice. Pick a class to see where yours can go.'}</p></div>
            ${v.races.length > 1 ? `<div class="races">${v.races.map(r => `<button data-job="${r.job}" class="${r.job === race.job ? 'on' : ''}"><i></i>${r.job === DORAM ? 'Doram' : 'Human'}</button>`).join('')}</div>` : ''}
            <div class="lineup"><canvas class="stage line back"></canvas><canvas class="stage line front"></canvas>
                ${lineup.map(c => { const p = spot(c.x, c.row, boxH); return `<div class="slot${c.job === st.view ? ' on' : ''}" data-view="${c.job}" style="left:${p.left}%;top:${p.feet - p.tall - 8}px"><i></i>${esc(c.name)}</div>
                    <div class="hit" data-view="${c.job}" style="left:${p.left}%;top:${p.feet}px;width:70px;height:${p.tall}px"></div>${c.job === st.view ? `<div class="ring" style="left:${p.left}%;top:${p.feet - 4}px"></div>` : ''}`; }).join('')}
            </div>
            <div class="panel left"><h6>Class path</h6><h2>${esc(info.name)}</h2><p>${esc(info.text)}</p><b class="adv">${esc(info.next)}</b>
                <h6>Signature skills</h6>${info.skills.map(([id, n, d]) => `<div class="skill"><span class="ic"><img data-icon="${id}" alt=""></span><div><b>${esc(n)}</b><span>${esc(d)}</span></div></div>`).join('')}</div>
            <div class="hero"><canvas class="stage big"></canvas>${doram ? '' : `<div class="hit" data-view="0" title="Novice"></div>`}</div>
            <button class="turn l" title="Turn">◀</button><button class="turn r" title="Turn">▶</button>
            <div class="panel right"><h6>Appearance</h6>
                <div class="tabs"><button data-sex="1" class="${st.sex === 1 ? 'on' : ''}"${v.chooseSex ? '' : ' disabled'}>Male</button><button data-sex="0" class="${st.sex === 0 ? 'on' : ''}"${v.chooseSex ? '' : ' disabled'}>Female</button></div>
                <div class="sub"><button data-tab="hair" class="${st.tab === 'hair' ? 'on' : ''}">Hairstyle</button><button data-tab="color" class="${st.tab === 'color' ? 'on' : ''}">Hair colour</button></div>
                <div class="grid">${items.map(n => `<button data-pick="${n}" class="${(st.tab === 'hair' ? st.hair : st.hairColor) === n ? 'on' : ''}"><canvas width="128" height="128"></canvas><em>${n}</em></button>`).join('')}</div></div>
            <div class="panel bottom"><h6>Name</h6><div class="row"><input class="name" maxlength="23" placeholder="Character name" spellcheck="false">
                <button class="btn cancel">Cancel</button><button class="btn blue make">Create</button></div><div class="err"></div></div></div>`;
        sceneHost(root, scene, sky());
        const input = root.querySelector('input.name');
        input.value = name;
        root.querySelector('.grid').scrollTop = scroll;
        for (const img of root.querySelectorAll('img[data-icon]')) skillIcon(img.dataset.icon).then(src => { if (src) img.src = src; else img.remove(); });
        // heads in the grid, from the game's own sprites (hairstyles with the chosen colour, or colours on the chosen style), all one size
        const mine = ++heads;
        root.querySelectorAll('.grid button').forEach((b, i) => {
            const n = items[i], look = st.tab === 'hair' ? { sex: st.sex, hair: n, color: st.hairColor, doram } : { sex: st.sex, hair: st.hair, color: n, doram };
            setTimeout(() => { if (mine === heads) portrait(b.querySelector('canvas'), look, true); }, i * 15);
        });
        requestAnimationFrame(() => {
            if (!v || v.root !== root) return;
            const look = { sex: st.sex, head: st.hair, headpalette: st.hairColor };
            ROWS.forEach((row, r) => {
                const cv = root.querySelector(r ? 'canvas.front' : 'canvas.back');
                fitCanvas(cv);
                const s = lineup.length && makeStage(api, cv, row.scale);
                if (!s) return;
                stages.push(s);
                for (const c of lineup) if (c.row === r) s.add({ ...look, job: c.job }, { x: c.x, y: row.y, direction: 0 });
            });
            const big = root.querySelector('canvas.big');
            fitCanvas(big);
            const bs = makeStage(api, big, 2.6);
            if (bs) { stages.push(bs); bs.add({ ...look, job: race.job }, { x: 0.5, y: 0.9, direction: st.dir }); }
        });
    }
    function make() {
        const root = v.root, name = root.querySelector('input.name').value.trim(), err = root.querySelector('.err');
        if (name.length < 4) { err.textContent = 'Names need at least 4 characters.'; return; }
        if (/[^\x20-\x7e]/.test(name)) { err.textContent = 'Use plain letters, numbers and spaces.'; return; }
        try { v.create({ name, job: st.job, sex: st.sex, hair: st.hair, hairColor: st.hairColor }); err.textContent = ''; }
        catch (e) { err.textContent = e.message; }
    }
    function onClick(e) {
        const t = e.target;
        const view = t.closest('[data-view]');
        if (view) { st.view = Number(view.dataset.view); return render(); }
        const job = t.closest('[data-job]');
        if (job) { const r = v.races.find(x => x.job === Number(job.dataset.job)); st.job = r.job; st.hair = r.hair.min; st.hairColor = r.hairColor.min; return render(); }
        const sex = t.closest('[data-sex]');
        if (sex && !sex.disabled) { st.sex = Number(sex.dataset.sex); return render(); }
        const tab = t.closest('[data-tab]');
        if (tab) { st.tab = tab.dataset.tab; return render(); }
        const pick = t.closest('[data-pick]');
        if (pick) { st[st.tab === 'hair' ? 'hair' : 'hairColor'] = Number(pick.dataset.pick); return render(); }
        if (t.closest('.turn')) { st.dir = (st.dir + (t.closest('.l') ? 1 : 7)) % 8; return render(); }
        if (t.closest('.make')) return make();
        if (t.closest('.cancel')) return busy() || v.exit();
    }
    function onKey(e) {
        if (!v || busy()) return;
        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); make(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); v.exit(); }
        else if (e.composedPath()[0]?.tagName === 'INPUT') e.stopPropagation(); // typing a name must not move the game
    }
    return {
        name: 'Falseworld character create',
        show(view) {
            v = view;
            if (v.root?.host) v.root.host.style.zIndex = '9700'; // over our own HUD (the app makes the layer at 40)
            const r = v.races[0] || { job: 0, hair: { min: 1, max: 1 }, hairColor: { min: 0, max: 0 } };
            st = { job: r.job, view: 0, sex: v.sex === 0 ? 0 : 1, hair: r.hair.min, hairColor: r.hairColor.min, tab: 'hair', dir: 0 };
            v.root.addEventListener('click', onClick);
            window.addEventListener('keydown', onKey, true); keyOff = () => window.removeEventListener('keydown', onKey, true);
            render('');
            setTimeout(() => v?.root.querySelector('input.name')?.focus(), 50);
        },
        update(view) { const root = v?.root; v = view; if (root !== view.root) view.root.addEventListener('click', onClick); render(); },
        hide() { for (const s of stages) s.dispose(); stages = []; scene.stop?.(); scene.sky = null; keyOff?.(); keyOff = null; heads++; v = null; },
    };
}

export function createCharScreens(api, own) {
    const sky = () => skyFor(own.get('charSky'), own.get('look'));
    if (typeof api.screens?.replace !== 'function' || (api.screens.supported && !api.screens.supported())) return () => {};
    // The game's pop-ups (Back's "quit?" prompt, name errors) must show above our screen layer (9700).
    const popups = new Set();
    const busy = () => [...popups].some(h => h.isConnected);
    // Back: the game asks "quit?" (message 17) and its OK goes to the login screen, not out of the game.
    // We press that OK ourselves, so Back just goes to the login screen.
    let autoOk = 0;
    const front = new CSSStyleSheet(); front.replaceSync(':host { z-index: 9800 !important; }');
    const pressOk = c => { const ok = c?.root?.querySelector('.btns > button'); if (ok) ok.click(); return !!ok; };
    const back = v => {
        autoOk = Date.now();
        v.exit();
        if (!autoOk) return; // the append handler already caught the prompt
        const p = api.components.current().find(c => c.name === 'WinPrompt' && c.host?.isConnected);
        if (p) { p.host.style.visibility = 'hidden'; if (pressOk(p)) autoOk = 0; }
    };
    const offs = [
        api.on('ui:append', c => {
            if (!/^Win(Prompt|MSG|Error)$/.test(c.name) || !c.root) return;
            popups.add(c.host);
            if (c.name === 'WinPrompt' && Date.now() - autoOk < 1500) { autoOk = 0; c.host.style.visibility = 'hidden'; queueMicrotask(() => pressOk(c)); return; }
            // a :host !important rule from inside beats the inline z-index the game sets on focus
            if (!c.root.adoptedStyleSheets.includes(front)) c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, front];
        }),
        api.on('ui:remove', c => popups.delete(c.host)),
    ];
    try { offs.push(api.screens.replace('charSelect', selectScreen(api, busy, back, sky))); } catch (e) { console.error('[falseworld] character select', e); }
    try { offs.push(api.screens.replace('charCreate', createScreen(api, busy, sky))); } catch (e) { console.error('[falseworld] character create', e); }
    return () => { for (const off of offs) if (typeof off === 'function') off(); };
}
