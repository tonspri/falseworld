// Falseworld v0.14.0: the auras of the Costumes window's Effects tab: eight of our own (earned, drawn by
// work/make-falseworld-auras.cjs) and twenty of the game's. The server (npc/falseworld.txt) checks and applies them.

// id the server knows, name, parts: [the game's hat effect number, file, height, behind the character?, sideways]
const own = (id, name, goal, back, front) => ({ id, name, goal, parts: [[back[0], back[1], back[2], true, 0], [front[0], front[1], front[2], false, 0]] });
const game = (id, name, file, high, back, wide = 0) => ({ id, name, parts: [[id, file, high, !!back, wide]] });
export const AURAS = [
    own(1001, 'Sunlit Crown', ['Reach Base Level 99', 99], [121, 'efst_Waterfield/waterfield2.str', -10], [52, 'EFST_Return_TW_1st_Hat/tensi3.str', -7]),
    own(1002, 'Moonwell', ['Defeat 2,000 monsters at night (8 pm to 6 am)', 2000], [125, 'efst_2019RTC1ST_TW/kporingbg.str', -10], [165, 'C_2021RTC_Headset_1_TW/hd.str', 0]),
    own(1003, 'Frostbloom', ['Defeat 5,000 Water monsters', 5000], [126, 'efst_2019RTC2ST_TW/angelpo.str', -10], [166, 'C_2021RTC_Headset_2_TW/hd.str', 0]),
    own(1004, 'Emberheart', ['Defeat 5,000 Fire monsters', 5000], [127, 'efst_2019RTC3ST_TW/dringbg.str', -10], [167, 'C_2021RTC_Headset_3_TW/hd.str', 0]),
    own(1005, 'Clover Field', ['Defeat 5,000 Plant monsters', 5000], [139, 'C_2020RTC_Imp_TW/mc.str', -11], [40, 'efst_flowersmoke/flowersmoke.str', -8]),
    own(1006, 'Rune Ring', ['Reach Job Level 70', 70], [157, 'C_2021RTC_Headset_TW/hd.str', -8], [86, 'efst_Mstone/stoneofint2.str', -6]),
    own(1007, 'Stormcall', ['Defeat your first MVP', 1], [215, 'efst_cinnamon/san.str', -11], [130, 'BJ_HeadsetB/rhythmageruyo.str', -6]),
    own(1008, 'Rose Garden', ['Own 10 different costumes', 10], [124, 'efst_2019RTC_CeleAura_TW/poporingb.str', -10], [219, 'efst_black_thunder/ros2023_f.str', -11]),
    game(56, 'Violet Circle', 'efst_Magiccircle/mc.str', -11, 1), game(136, 'Golden Circle', '2020RTC_01/mcgold.str', -11, 1),
    game(175, 'Astral Compass', 'efst_C_Astra_Blessing/astra.str', -11, 1), game(150, 'Frost Flower', 'efst_Snow_Powder/ssnnnn2.str', -11, 1),
    game(161, 'Broken Ground', 'C_Released_Ground/ki.str', -11, 1), game(243, 'Burning Star', 'efst_C_ROS2024_Wing_1/2024win.str', -11, 1, -.5),
    game(232, 'Ancient Runes', 'efst_C_Ancient_Rune/sangorunic1.str', -11, 1), game(185, 'Dark Sigil', 'efst_C_Dark_Lord_Cloak/darklordcloak.str', -11, 1, -.5),
    game(122, 'Water Field', 'efst_Waterfield2/waterfield3.str', -10, 1), game(148, 'Rotating Gears', 'C_Rotating_Gears/gearwheel.str', -11, 1),
    game(97, 'Popping Poring', 'efst_C_Popping_Poring_Aura/C_Popping_Poring_Aura.str', -10, 1), game(12, 'Butterflies', 'efst_Flutter_Butterfly/Flutter_Butterfly.str', -8, 0),
    game(1, 'Cherry Petals', 'efst_blossom_fluttering/sakura.str', -4, 0, 1), game(79, 'Full Bloom', 'efst_Full_BloomCherry_Tree/Full_BloomCherry_Tree.str', -6, 0),
    game(129, 'Falling Maple', 'efst_maple_falls/maple_falls.str', -5, 0), game(81, 'Many Stars', 'efst_ManyStars/hikariga.str', 0, 0),
    game(4, 'Fairy Lights', 'efst_ljosalfar/ljosalfar.str', 0, 0), game(155, 'Pocket Watches', 'efst_time_accessory/time_accessory.str', -5.5, 0),
    game(164, 'Swirling Flame', 'C_Swirling_Flame/vortexf2.str', -10, 0), game(149, 'Gift of Snow', 'efst_gift_of_snow/gift_of_snow.str', -4, 0, -.5),
];
const FILES = new Set(AURAS.flatMap(a => a.parts.map(p => `data/texture/effect/${p[1]}`.toLowerCase())));
const PREF = 'other-auras';

// "ok|<worn>|<open: bit 0 = the first>|<progress of each, comma separated>" -> { worn, open: Set of ids, progress: Map }
export function parseState(reply) {
    const [ok, worn, open, progress] = String(reply ?? '').split('|');
    if (ok !== 'ok') return null;
    const mine = AURAS.filter(a => a.goal), n = String(progress || '').split(',').map(Number);
    return { worn: Number(worn) || 0, open: new Set(AURAS.filter(a => !a.goal || Number(open) >> (a.id - 1001) & 1).map(a => a.id)), progress: new Map(mine.map((a, i) => [a.id, Math.min(a.goal[1], n[i] || 0)])) };
}

// "Other players' auras": the client has no switch for hat effects and its plugin API no way to its characters, so the
// class that plays .str files is caught once, the first time the client ties one to a character (it stores it as
// `strEffect`), and from then on skips the auras above around anyone but you.
export function createOtherAuras(api) {
    let on = api.preferences.get(PREF, true), undo = null;
    const me = () => api.snapshot()?.player?.id;
    let mine = me(), next = 0;
    const id = () => { const now = performance.now(); if (now > next) { next = now + 1000; mine = me(); } return mine; };
    function patch(effect) {
        const proto = Object.getPrototypeOf(effect), render = proto?.render;
        if (undo || typeof render !== 'function') return;
        proto.render = function (...args) {
            const who = !on && this.ownerEntity;
            if (who && who.GID !== id() && FILES.has(String(this.filename).replace(/\\/g, '/').toLowerCase())) return undefined;
            return render.apply(this, args);
        };
        undo = () => { proto.render = render; };
    }
    const release = () => { if (Object.getOwnPropertyDescriptor(Object.prototype, 'strEffect')?.set === caught) delete Object.prototype.strEffect; };
    function caught(value) {
        Object.defineProperty(this, 'strEffect', { value, writable: true, enumerable: true, configurable: true });
        if (value && typeof value === 'object') { release(); patch(value); }
    }
    Object.defineProperty(Object.prototype, 'strEffect', { configurable: true, enumerable: false, get: () => undefined, set: caught });
    return { on: () => on, set(v) { on = v; api.preferences.set(PREF, v); }, dispose() { release(); undo?.(); } };
}
