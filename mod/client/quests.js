// Falseworld v0.19.0: the Quests window, laid out like Settings: pages on the left, cards on the right. It opens instead
// of the game's quest log and Achievements window, from the tracker ("Tracking", or a quest's name) and from a map on
// the World Map.
// - Active, Hidden: your log, read by the tracker (index.js), with the game's own text, counts and rewards.
// - Take now, and a map's or town's quests: what the server says this character can take (rewards.js). Job change and
//   other class quests are left out; your own class's have their own page.
// - Rewards: finished hunts and brought items, handed in from here, and the achievements with a reward waiting.
// - A quest's page: its quest line step by step, what it asks, where to hand it in, what it pays.
import { esc, ownInput, ownWindow } from './kit.js';
import { isClassQuest, isWait, lineOf } from './rewards.js';
import { cleanMap } from './travel.js';

// Map name -> town or area for Questlines.
const TOWNS = [
    [/^(prontera|prt_(?!monk)|prt_castle|prt_church|prt_in)/, 'Prontera'], [/^izlude/, 'Izlude'], [/^(geffen|gef_)/, 'Geffen'],
    [/^(payon|pay_)/, 'Payon'], [/^alberta/, 'Alberta'], [/^(morocc|moc_|in_moc)/, 'Morroc'], [/^(aldeba|alde_)/, 'Al De Baran'],
    [/^(yuno|juperos)/, 'Juno'], [/^(einbroch|einbech|ein_)/, 'Einbroch'], [/^(lighthalzen|lhz_)/, 'Lighthalzen'], [/^(hugel|hu_)/, 'Hugel'],
    [/^(rachel|ra_)/, 'Rachel'], [/^(veins|ve_)/, 'Veins'], [/^(moscovia|mosk_)/, 'Moscovia'], [/^(brasilis|bra_)/, 'Brasilis'],
    [/^(comodo|cmd_)/, 'Comodo'], [/^(amatsu|ama_)/, 'Amatsu'], [/^(ayothaya|ayo_)/, 'Ayothaya'], [/^(louyang|lou_)/, 'Louyang'],
    [/^(gonryun|gon_)/, 'Gonryun'], [/^umbala/, 'Umbala'], [/^(niflheim|nif)/, 'Niflheim'], [/^(manuk|man_)/, 'Manuk'],
    [/^(splendide|spl_)/, 'Splendide'], [/^mid_camp/, 'Midgard Camp'], [/^thor_/, 'Thor Volcano'], [/^odin_/, 'Odin Temple'],
    [/^(abbey|monk_|prt_monk)/, 'St. Capitolina Abbey'], [/^tha_/, 'Thanatos Tower'], [/^tur_/, 'Turtle Island'], [/^nyd_/, 'Nidhoggur'],
    [/^airplane/, 'Airship'], [/^(job_|que_job)/, 'Class quests'],
];
export const townOf = map => (TOWNS.find(([re]) => re.test(map || '')) || [null, 'Other places'])[1];
const townNames = new Set(TOWNS.map(t => t[1]));

const CSS = `
:host { z-index: 9000; } .w { width: min(920px, 96vw); height: min(720px, 94vh); } .main { flex: 1; min-height: 0; display: flex; }
.main > nav { width: 236px; flex: none; display: flex; flex-direction: column; background: var(--fw-wb-161b1f, #161b1f); border-right: 1px solid var(--fw-wl-14171b, #14171b); } .sr { margin: 10px; width: auto; height: 28px; }
.pages { flex: 1; overflow: auto; padding-bottom: 12px; border-top: 1px solid var(--fw-wl-262b31, #262b31); scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; } .pages h4 { margin: 13px 0 3px 16px; color: var(--fw-wt-8b909a, #8b909a); font-weight: 400; font-size: 12px; }
.pages button { display: flex; align-items: center; width: 100%; height: 29px; padding: 0 12px 0 22px; border: 0; border-left: 2px solid transparent; background: none; color: var(--fw-wt-a7acb8, #a7acb8); font: 600 13px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; cursor: pointer; } .pages button:hover { color: var(--fw-wt-ffffff, #fff); } .pages button.on { color: var(--fw-wt-ffffff, #fff); background: var(--fw-wb-20262b, #20262b); border-left-color: var(--fw-wl-dfbb50, #dfbb50); }
.pages span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pages em { padding: 0 7px; border-radius: 9px; background: var(--fw-wb-2b3036, #2b3036); color: var(--fw-wt-a7acb8, #a7acb8); font: 600 11px/17px var(--fw-font, "Segoe UI"), sans-serif; } .pages em.gold { background: var(--fw-wb-e1bb4e, #e1bb4e); color: var(--fw-wt-1d2025, #1d2025); }
.sw { display: flex; align-items: center; gap: 7px; color: var(--fw-wt-a7acb8, #a7acb8); } .fw-sw { border-radius: 3px; width: 34px; } .fw-sw::after { border-radius: 2px; background: var(--fw-wb-b6bac2, #b6bac2); } .fw-sw[aria-checked=true] { background: var(--fw-wb-6b5622, #6b5622); } .fw-sw[aria-checked=true]::after { left: 17px; background: var(--fw-wb-f0c85e, #f0c85e); }
.right { flex: 1; min-width: 0; display: flex; flex-direction: column; } .page { flex: 1; min-height: 0; overflow: auto; padding: 12px; scrollbar-width: thin; scrollbar-color: var(--fw-wa-8a6d2c, #8a6d2c) transparent; }
.under { display: flex; align-items: center; gap: 12px; margin: 12px 12px 0; min-height: 52px; flex: none; padding: 6px 10px; border: 1px solid var(--fw-wl-454a54, #454a54); border-radius: 4px; background: linear-gradient(90deg, var(--fw-wb-3a3016, #3a3016), var(--fw-wb-14171b, #14171b) 34%); } .under div { flex: 1; min-width: 0; } .under small { display: block; color: var(--fw-wt-dfbb50, #dfbb50); font-weight: 600; } .under b { display: block; font-size: 14px; color: var(--fw-wt-ffffff, #fff); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hd { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px; min-height: 86px; } .hd .tx { flex: 1; min-width: 0; } .hd .tx small { font-size: 12px; color: var(--fw-wt-8b909a, #8b909a); } .hd h2 { margin: 0; font-size: 22px; line-height: 1.2; color: var(--fw-wt-ffffff, #fff); } .hd .num { color: var(--fw-wt-a7acb8, #a7acb8); font-weight: 600; } .hd .num b { font-size: 24px; color: var(--fw-wt-ffffff, #fff); margin-right: 6px; line-height: 1.3; } .hd p { margin: 2px 0 0; color: var(--fw-wt-a7acb8, #a7acb8); }
.ring { position: relative; width: 84px; height: 84px; flex: none; } .ring i { position: absolute; left: 41px; top: 36px; width: 2px; height: 9px; background: var(--fw-wb-434852, #434852); transform: rotate(calc(var(--n) * 9deg)) translateY(-36px); } .ring i.on { background: var(--fw-wb-dfbb50, #dfbb50); } .fresh .ring i { animation: tick .35s backwards; animation-delay: calc(var(--n) * 9ms); }
.ring span { position: absolute; inset: 14px; border-radius: 50%; background: var(--fw-wb-14181c, #14181c) center / cover; display: grid; place-items: center; color: var(--fw-wt-f0c85e, #f0c85e); font: 700 24px var(--fw-font, "Segoe UI"), sans-serif; }
@keyframes tick { from { opacity: 0; } } @keyframes rise { from { opacity: 0; transform: translateY(6px); } } @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
.card { margin-bottom: 9px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; overflow: hidden; } .fresh .card { animation: rise .22s backwards; } .fresh .card:nth-child(3) { animation-delay: .05s; } .fresh .card:nth-child(4) { animation-delay: .1s; } .card > h3 { margin: 0; padding: 9px 9px 6px; font-size: 13px; color: var(--fw-wt-ffffff, #fff); } .card > p { margin: 0 9px 9px; color: var(--fw-wt-b6bac2, #b6bac2); white-space: pre-line; } .card > p.why { margin-top: -3px; color: var(--fw-wt-8b909a, #8b909a); }
.row { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 46px; padding: 6px 9px; border: 0; border-left: 2px solid transparent; border-bottom: 1px solid var(--fw-wl-262b31, #262b31); background: none; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; } .row:last-child { border-bottom: 0; } .row[data-q] { cursor: pointer; } .row[data-q]:hover { background: var(--fw-wb-1d2328, #1d2328); } .row.on { border-left-color: var(--fw-wl-dfbb50, #dfbb50); background: var(--fw-wb-1f2421, #1f2421); }
.row .n { flex: 1; min-width: 0; } .row b { display: block; color: var(--fw-wt-ffffff, #fff); font-weight: 600; } .row small { display: block; color: var(--fw-wt-8b909a, #8b909a); line-height: 1.35; } .row em { font-style: normal; color: var(--fw-wt-a7acb8, #a7acb8); font-variant-numeric: tabular-nums; } .row .fw-b { height: 25px; }
.mk { display: grid; place-items: center; width: 25px; height: 25px; flex: none; border: 1px solid var(--fw-wl-c9a749, #c9a749); border-radius: 50%; background: var(--fw-wb-332b16, #332b16); color: var(--fw-wt-f0c85e, #f0c85e); font: 700 13px var(--fw-font, "Segoe UI"), sans-serif; } .mk.got { border-color: var(--fw-wl-434852, #434852); background: var(--fw-wb-20242b, #20242b); color: var(--fw-wt-a7acb8, #a7acb8); } .mk.ok { border-color: var(--fw-wl-5d8f5d, #5d8f5d); background: var(--fw-wb-1d2c1d, #1d2c1d); color: var(--fw-wt-8fd18f, #8fd18f); }
.qtag { padding: 1px 8px; border-radius: 9px; background: var(--fw-wb-2b3036, #2b3036); color: var(--fw-wt-c9ccd3, #c9ccd3); font: 600 11px/17px var(--fw-font, "Segoe UI"), sans-serif; white-space: nowrap; } .qtag.gold { background: var(--fw-wb-3b321a, #3b321a); color: var(--fw-wt-f0c85e, #f0c85e); } .qtag.ok { background: var(--fw-wb-1d2c1d, #1d2c1d); color: var(--fw-wt-8fd18f, #8fd18f); } .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 7px; }
.way { display: grid; place-items: center; width: 27px; height: 27px; flex: none; padding: 0; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; background: var(--fw-wb-2b3036, #2b3036); cursor: pointer; } .way svg { width: 13px; fill: var(--fw-wt-c9ccd3, #c9ccd3); } .way:hover { border-color: var(--fw-wl-c9a749, #c9a749); } .way:hover svg { fill: var(--fw-wt-f0c85e, #f0c85e); } .way.live { background: var(--fw-wb-e1bb4e, #e1bb4e); border-color: var(--fw-wl-e1bb4e, #e1bb4e); } .way.live svg { fill: var(--fw-wt-1d2025, #1d2025); }
.bar { flex: 0 0 120px; height: 4px; border-radius: 2px; background: var(--fw-wb-3c404b, #3c404b); overflow: hidden; } .bar i { display: block; height: 100%; background: var(--fw-wb-e8b84b, #e8b84b); } .row img { width: 24px; height: 24px; image-rendering: pixelated; object-fit: contain; }
.step { min-height: 34px; } .step .mk { width: 21px; height: 21px; font-size: 11px; } .foot { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px 12px; border-top: 1px solid var(--fw-wl-32373f, #32373f); } .foot:empty { display: none; } .foot .gold { flex: 1; height: 32px; } .foot .fw-b { height: 32px; padding: 0 10px; } .fw-b.red { border-color: var(--fw-wl-a34a45, #a34a45); color: var(--fw-wt-ff9b94, #ff9b94); }
.row input[type=radio] { accent-color: var(--fw-wa-dfbb50, #dfbb50); margin: 0 4px; } label.row { cursor: pointer; } .none { padding: 26px 12px; text-align: center; color: var(--fw-wt-8b909a, #8b909a); } .more { margin: 0 0 9px; width: 100%; }
.say { position: absolute; left: 248px; right: 12px; bottom: 56px; padding: 8px 12px; background: var(--fw-wb-39321f, #39321f); border: 1px solid var(--fw-wl-c9a749, #c9a749); border-radius: 4px; color: var(--fw-wt-f0c85e, #f0c85e); }`;
const HTML = `<header><h3>Quests</h3><span class="fw-dim n"></span><span class="fw-g"></span><span class="sw">Tracker <button class="fw-sw trk" role="switch" aria-label="Show the quest tracker"></button></span><button class="x" aria-label="Close" title="Close">×</button></header><div class="main"><nav><label class="fw-sr sr">⌕<input placeholder="Search quests" aria-label="Search quests"></label><div class="pages"></div></nav><div class="right"><div class="under" hidden><div><small>Under way</small><b></b></div><button class="fw-b go-under"></button></div><div class="page"></div><div class="foot"></div></div></div><div class="say" role="status" hidden></div>`;
const ARROW = '<svg viewBox="0 0 16 16"><path d="M14.2 1.8 1.6 7.2l5 1.9 1.9 5Z"/></svg>';
const plain = s => String(s ?? '').replace(/\^[0-9a-fA-F]{6}/g, '').replace(/<NAVI>([\s\S]*?)<INFO>[\s\S]*?<\/INFO><\/NAVI>/g, '$1').trim();
const num = n => Number(n).toLocaleString('en-US');

// t: the tracker's state and actions (index.js): quests, table(), loadTable(), route(info, name), wiki(title), prefs, save(),
// changed(), trackerShown(on?), mapName(map), ways, live(), drop(id), probe(); rewards, achievements, nav { way, warp }
export function createQuestWindow(api, t) {
    const R = t.rewards, A = t.achievements;
    const win = ownWindow(api, { pref: 'questwin-v2', css: CSS, html: HTML, onOpen: () => { render(true); refresh(); } }), { $, root } = win;
    let page = 'active', quest = null, place = null, town = null, query = '', limit = 30, lines = null, seen = new Map(), sure = false, pick = 0, achFilter = 'claim', busy = false, sayTimer = 0;
    const say = m => { $('.say').textContent = m; $('.say').hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').hidden = true; }, 6000); };

    async function refresh(force) {
        await Promise.all([t.loadTable(), R.load(), t.ways ? t.ways.reach().then(m => { seen = m; }).catch(() => {}) : 0,
            lines || fetch(new URL('./questlines.json', import.meta.url)).then(r => r.json()).catch(() => ({})).then(l => { lines = l; })]);
        render();
        await Promise.all([R.refresh(force), R.check([...t.quests.keys()]), A.load()]);
        render();
    }

    // ---- What is known about a quest ----
    const titleOf = id => R.title(id) || t.quests.get(id)?.title || `Quest ${id}`;
    const hidden = () => new Set(t.prefs.untracked);
    const active = () => [...t.quests.values()].sort((a, b) => a.order - b.order);
    const doneAt = id => (t.prefs.completed || []).find(c => c.id === id)?.at;
    const isDone = id => !t.quests.has(id) && (R.state.get(id) === '4' || !!doneAt(id));
    const start = id => R.d?.start.get(id);
    const claimsOf = id => (R.d?.claimsOf.get(id) || []).map(i => R.d.claims[i]);
    // where it sends you: in the log the game's own place, else the NPC that hands it out
    function placeOf(id) {
        const q = t.quests.get(id), g = t.table()?.get(id), s = start(id), l = lines?.[id], c = q && claimsOf(id)[0];
        const known = [c && R.d.npcs[c.n], s?.npc].find(n => n && n[1] === g?.map);
        if (g?.map && g.x) return { map: g.map, x: g.x, y: g.y, npc: known ? String(known[0]).replace(/#.*$/, '') : '' };
        if (q?.navis?.[0]) { const [map, x, y] = q.navis[0].info.split(','); return { map, x: Number(x), y: Number(y), npc: q.navis[0].name }; }
        const n = c ? R.d.npcs[c.n] : s ? s.npc : l;
        return n && n[1] && n[1] !== '-' ? { npc: String(n[0]).replace(/#.*$/, ''), map: n[1], x: n[2], y: n[3] } : null;
    }
    const hops = q => seen.get(q.npc[1])?.hops ?? 999;
    const sorted = list => list.slice().sort((a, b) => hops(a) - hops(b) || b.lv - a.lv || a.id - b.id);
    // the same title from the same NPC is one quest that comes in several shapes
    const once = list => { const had = new Set(); return list.filter(q => { const k = `${R.title(q.id)}|${q.npc[0]}`; return !had.has(k) && had.add(k); }); };
    const free = () => once(sorted(R.open()));
    const inPlace = (list, map) => list.filter(q => q.npc[1] === map);
    const far = n => (n === 0 ? 'On this map' : n < 999 ? `${n} map${n > 1 ? 's' : ''} away` : 'No way on foot');
    const claimable = () => [...R.ready].filter(([id]) => t.quests.has(id));
    const unpaid = () => A.list.filter(a => a.claim);

    // ---- Pieces ----
    const item = (id, n, none = '') => `<div class="row"><img data-item="${Number(id) || 0}" alt=""><div class="n"><b data-iname="${Number(id) || 0}">${Number(id) ? `Item ${id}` : esc(String(id).replace(/_/g, ' '))}</b></div><em>${n ? `x${num(n)}` : none}</em></div>`;
    const wayBtn = p => (p ? `<button class="way${t.live()?.info === `${p.map},${p.x},${p.y}` ? ' live' : ''}" data-way="${esc(`${p.map},${p.x},${p.y}`)}" data-name="${esc(p.npc || '')}" title="Show the way" aria-label="Show the way">${ARROW}</button>` : '');
    const from = p => (p ? `${p.npc ? `${esc(p.npc)}, ` : ''}${esc(t.mapName(p.map))}` : '');
    function rowOf(id) {
        const q = t.quests.get(id), s = start(id), p = placeOf(id), st = R.state.get(id);
        const n = q ? q.hunts.reduce((a, h) => a + Math.min(h.n, h.max), 0) : 0, max = q ? q.hunts.reduce((a, h) => a + h.max, 0) : 0;
        const right = R.ready.has(id) && q ? `<button class="fw-b gold" data-claim="${id}">Claim reward</button>` : q ? (max ? `<span class="bar"><i style="width:${Math.round(100 * n / max)}%"></i></span><em>${n} / ${max}</em>` : '<span class="qtag">In your log</span>')
            : isDone(id) ? '<span class="qtag ok">Done</span>' : st === '1' ? `${s?.lv ? `<span class="qtag gold">Level ${s.lv}+</span>` : ''}<span class="qtag">${far(s ? hops(s) : 999)}</span>` : st === '2' ? `<span class="qtag">From level ${s.lv}</span>` : s ? '<span class="qtag">Not yet</span>' : '';
        return `<div class="row${q ? ' on' : ''}" data-q="${id}" tabindex="0"><span class="mk${isDone(id) ? ' ok' : q || st === '1' ? '' : ' got'}">${isDone(id) ? '✓' : q ? '…' : '!'}</span><div class="n"><b>${esc(titleOf(id))}</b><small>${from(p)}</small></div>${right}${wayBtn(p)}</div>`;
    }
    const cut = ids => `${ids.slice(0, limit).map(rowOf).join('')}`, more = ids => (ids.length > limit ? `<button class="fw-b more">Show ${Math.min(30, ids.length - limit)} more of ${ids.length - limit}</button>` : '');
    const card = (title, body, why = '') => (body ? `<section class="card">${title ? `<h3>${esc(title)}</h3>` : ''}${why ? `<p class="why">${esc(why)}</p>` : ''}${body}</section>` : '');
    const listCard = (title, ids, why) => (ids.length ? card(title, cut(ids), why) + more(ids) : '');
    const none = m => `<p class="none">${esc(R.error || m)}</p>`;
    const head = (small, title, big, note, share, inner = '!', extra = '') => `<div class="hd"><div class="ring">${Array.from({ length: 40 }, (_, i) => `<i style="--n:${i}" class="${i < Math.round(share * 40) ? 'on' : ''}"></i>`).join('')}<span>${inner}</span></div><div class="tx"><small>${esc(small)}</small><h2>${esc(title)}</h2>${big ? `<div class="num"><b>${esc(big[0])}</b>${esc(big[1])}</div>` : ''}${note ? `<p>${esc(note)}</p>` : ''}${extra}</div></div>`;

    // ---- One quest ----
    function questHtml(id) {
        const q = t.quests.get(id), g = t.table()?.get(id), s = start(id), p = placeOf(id), ready = q ? R.ready.get(id) : null, all = claimsOf(id), st = R.state.get(id);
        const line = R.d ? lineOf(R.d.next, id).filter(i => i === id || t.quests.has(i) || (R.title(i) && !isWait(R.title(i)))) : [id], at = line.findIndex(i => t.quests.has(i)), here = line.indexOf(id);
        const passed = i => isDone(line[i]) || i < at;
        const hunts = q?.hunts || [], got = hunts.reduce((a, h) => a + Math.min(h.n, h.max), 0), max = hunts.reduce((a, h) => a + h.max, 0);
        const chips = [q ? '<span class="qtag gold">In your log</span>' : isDone(id) ? `<span class="qtag ok">Completed${doneAt(id) ? ` ${new Date(doneAt(id)).toLocaleDateString()}` : ''}</span>` : st === '1' ? '<span class="qtag gold">You can take it</span>' : st === '2' ? `<span class="qtag">From level ${s.lv}</span>` : s ? '<span class="qtag">Not open to you yet</span>' : '',
            s?.lv && st !== '2' ? `<span class="qtag">Level ${s.lv}+</span>` : '', p && lines ? `<span class="qtag">${esc(townOf(p.map) === 'Other places' ? t.mapName(p.map) : townOf(p.map))}</span>` : '', q?.deadline ? `<span class="qtag">${esc(q.deadline)}</span>` : '', `<span class="qtag">Quest ${id}</span>`].join('');
        const pays = ready?.[Math.min(pick, ready.length - 1)] || all[0], r = q?.rewards || { base: 0, job: 0, items: [] };
        const exp = (name, n) => (n ? `<div class="row"><div class="n"><b>${name}</b></div><em>${num(n)}</em></div>` : '');
        const money = z => (z > 0 ? `<div class="row"><div class="n"><b>Zeny</b></div><em>${num(z)}</em></div>` : '');
        const rewards = pays ? exp('Base EXP', pays.b) + exp('Job EXP', pays.j) + money(pays.z) + (pays.i || []).map(([i, n]) => item(i, n)).join('')
            : exp('Base EXP', r.base) + exp('Job EXP', r.job) + r.items.map(i => `<div class="row">${i.icon ? `<img src="${esc(i.icon)}" alt="">` : ''}<div class="n"><b>${esc(i.name)}</b></div><em>x${i.n}</em></div>`).join('');
        const gives = pays ? (pays.t || []).map(([i, n]) => item(i, n, 'all you have')).join('') + (pays.z < 0 ? `<div class="row"><div class="n"><b>Zeny</b></div><em>${num(-pays.z)}</em></div>` : '') : '';
        const after = (s?.after || []).filter(a => !isDone(a) && R.title(a));
        return head(q ? 'In your log' : 'Quest', titleOf(id), null, plain(g?.summary), ready ? 1 : max ? got / max : isDone(id) ? 1 : 0, isDone(id) ? '✓' : ready ? '★' : '!', `<div class="chips">${chips}</div>`)
            + (line.length > 1 ? card('Quest line', line.map((i, k) => `<div class="row step${k === here ? ' on' : ''}" data-q="${i}" tabindex="0"><span class="mk${passed(k) ? ' ok' : t.quests.has(i) ? '' : ' got'}">${passed(k) ? '✓' : k + 1}</span><div class="n"><b>${esc(titleOf(i))}</b></div>${t.quests.has(i) ? `<span class="qtag gold">${R.ready.has(i) ? 'Ready to claim' : 'You are here'}</span>` : k === at + 1 && at >= 0 ? '<span class="qtag">Next</span>' : ''}</div>`).join(''), `Step ${here + 1} of ${line.length}`) : '')
            + (after.length ? card('Do these first', after.map(rowOf).join('')) : '')
            + card('Description', plain(g?.description) || q?.text ? `<p>${esc(plain(g?.description) || q.text)}</p>` : '')
            + card('What it asks', hunts.map(h => `<div class="row"><div class="n"><b>${esc(h.name)}</b></div><span class="bar"><i style="width:${Math.min(100, Math.round(100 * h.n / Math.max(1, h.max)))}%"></i></span><em>${h.n} / ${h.max}</em></div>`).join('') + gives, gives ? 'Handing it in takes these out of your bag.' : '')
            + (p ? card('', `<div class="row"><span class="mk got">◎</span><div class="n"><b>${q ? 'Hand in to' : 'From'} ${esc(p.npc || 'the quest’s NPC')}</b><small>${esc(t.mapName(p.map))} (${p.x}, ${p.y})</small></div>${wayBtn(p)}</div>`) : '')
            + (ready?.length > 1 ? card('Choose one', ready.map((c, i) => `<label class="row${i === pick ? ' on' : ''}"><input type="radio" name="pick" value="${i}"${i === pick ? ' checked' : ''}><div class="n"><b>${esc(plain(c.p) || (c.q.length > 1 ? `Hand in ${c.q.length} quests together` : ready.some(o => o.q.length > 1) ? 'Hand in one quest' : `Reward ${i + 1}`))}</b><small>${[c.b && `${num(c.b)} Base EXP`, c.j && `${num(c.j)} Job EXP`, (c.i || []).length && `${c.i.length} item${c.i.length > 1 ? 's' : ''}`].filter(Boolean).join(' · ')}</small></div></label>`).join('')) : '')
            + card('Rewards', rewards, pays && (pays.b || pays.j) ? 'EXP before your server’s own quest rate.' : '')
            + (q && !all.length ? card('', '<p style="margin-top:9px">This one is handed in at its NPC: its script does more than pay a reward.</p>') : '');
    }
    function footHtml(id) {
        const q = t.quests.get(id), p = placeOf(id), hid = hidden().has(id), live = p && t.live()?.info === `${p.map},${p.x},${p.y}`;
        return `<button class="fw-b back">‹ Back</button>${q && R.ready.has(id) ? `<button class="fw-b gold" data-claim="${id}"${busy ? ' disabled' : ''}>Claim reward</button>` : ''}${p ? `<button class="fw-b${q && R.ready.has(id) ? '' : ' gold'}" data-${live ? 'stop="1"' : `way="${esc(`${p.map},${p.x},${p.y}`)}" data-name="${esc(titleOf(id))}"`}>${live ? 'Stop the route' : 'Show the way'}</button><button class="fw-b" data-jump="${esc(`${p.map} ${p.x} ${p.y}`)}">Warp to NPC</button>` : ''}`
            + (q ? `<button class="fw-b track" data-id="${id}">${hid ? 'Track' : 'Untrack'}</button><button class="fw-b${sure ? ' red' : ''} drop" data-id="${id}">${sure ? 'Click again to abandon' : 'Abandon'}</button>` : '') + `<button class="fw-b wiki" data-title="${esc(titleOf(id))}">iRO Wiki</button><button class="fw-b rock" data-title="${esc(titleOf(id))}">RockMMO</button>`;
    }

    // ---- Pages ----
    const achRow = a => `<div class="row${a.claim ? ' on' : ''}"><span class="mk${a.date ? ' ok' : ' got'}">${a.date ? '✓' : esc(a.points)}</span><div class="n"><b>${esc(a.title)}</b><small>${esc(a.details || a.desc)}${a.goals?.length > 1 ? `<br>${a.goals.map(esc).join(' · ')}` : ''}</small></div>${a.item ? `<img data-item="${a.item}" alt="" title="Reward">` : ''}${a.date ? `<em>${esc(a.date)}</em>` : ''}${a.claim ? `<button class="fw-b gold" data-ach="${A.list.indexOf(a)}">Claim reward</button>` : ''}</div>`;
    function townLists() {
        const by = new Map(), add = (id, map) => { const title = R.title(id); if (!title || isWait(title) || isClassQuest(start(id)?.flag || 0, title)) return; const area = townOf(map), k = area === 'Other places' ? t.mapName(map) : area; if (!by.has(k)) by.set(k, new Set()); by.get(k).add(id); };
        for (const [id, [, map]] of Object.entries(lines || {})) add(Number(id), map);
        for (const s of R.d?.start.values() || []) add(s.id, s.npc[1]);
        const rest = new Set();   // a map with only a few quests is no page of its own
        for (const [k, set] of [...by]) if (set.size < 6 && !townNames.has(k)) { set.forEach(id => rest.add(id)); by.delete(k); }
        if (rest.size) by.set('Other places', new Set([...(by.get('Other places') || []), ...rest]));
        return [...by].map(([name, set]) => ({ name, ids: [...set] })).filter(x => x.name !== 'Class quests').sort((a, b) => (a.name === 'Other places') - (b.name === 'Other places') || b.ids.length - a.ids.length);
    }
    const rank = id => (t.quests.has(id) ? 0 : R.state.get(id) === '1' ? 1 : R.state.get(id) === '2' ? 2 : isDone(id) ? 4 : 3);
    const PAGES = {
        active() {
            const l = active().filter(q => !hidden().has(q.id)).map(q => q.id), ready = claimable().length;
            return head('Your log', 'Active quests', [l.length, 'in progress'], ready ? `${ready} ready to claim.` : 'Click a quest to see its steps, what it asks and what it pays.', l.length ? ready / l.length : 0) + (listCard('', l) || none('No active quests.')) + (free().length ? listCard('You can take these now', free().slice(0, 5).map(q => q.id), 'Nearest first.') : '');
        },
        free() {
            const l = free(), soon = once(sorted(R.open('2'))).sort((a, b) => a.lv - b.lv).slice(0, 10).map(q => q.id);
            return head('For this character', 'Take now', [l.length, 'quests open to you'], 'Nearest first. Job change and class quests are left out.', l.length ? 1 : 0) + (listCard('', l.map(q => q.id)) || none(R.state.size ? 'Nothing is open to you right now.' : 'Asking the server…')) + listCard('Coming up', soon, 'Open once your level is high enough.');
        },
        claim() {
            const qs = claimable(), as = unpaid(), easy = qs.filter(([, c]) => c.length === 1 && !c[0].t && !(c[0].z < 0));
            return head('Ready', 'Rewards to claim', [qs.length + as.length, 'waiting'], 'Finished quests and achievements. Quests that need their NPC for more than the reward stay there.', qs.length + as.length ? 1 : 0, '★', easy.length + as.length > 1 ? '<div class="chips"><button class="fw-b gold all">Claim all</button></div>' : '')
                + listCard('Quests', qs.map(([id]) => id)) + card('Achievements', as.map(achRow).join('')) + (qs.length + as.length ? '' : none('Nothing to claim yet. Finish a hunt and it shows up here.'));
        },
        map() {
            const map = place?.id || t.ways?.here() || '', all = R.d ? once([...R.d.start.values()].filter(q => q.npc[1] === map && R.title(q.id) && !isClassQuest(q.flag, R.title(q.id)))).map(q => q.id) : [];
            const mine = active().filter(q => placeOf(q.id)?.map === map || q.navis.some(n => n.info.startsWith(`${map},`))).map(q => q.id), open = all.filter(i => R.state.get(i) === '1' && !t.quests.has(i)), rest = all.filter(i => !open.includes(i) && !mine.includes(i)).sort((a, b) => rank(a) - rank(b) || (start(a)?.lv || 0) - (start(b)?.lv || 0));
            const near = open.length || mine.length ? [] : free().slice(0, 5).map(q => q.id), n = seen.get(map)?.hops;
            return head(map, place?.name || t.mapName(map), [open.length, 'to take here'], n === 0 ? 'You are here.' : n ? `${n} map${n > 1 ? 's' : ''} away on foot.` : 'No way on foot from here.', all.length ? all.filter(isDone).length / all.length : 0, '', `<div class="chips"><button class="fw-b" data-mapway="${esc(map)}"${n ? '' : ' disabled'}>Show the way</button><button class="fw-b" data-mapwarp="${esc(map)}"${n === 0 ? ' disabled' : ''}>Warp there</button><button class="fw-b" data-nav="${esc(map)}">Monsters and exits</button></div>`)
                + listCard('In your log here', mine) + listCard('You can take these now', open) + listCard('Later or done', rest) + (all.length || mine.length ? '' : none('No quests start on this map.')) + listCard('Nearest quests you can take', near);
        },
        lines() {
            const l = townLists();
            if (town) { const x = l.find(y => y.name === town), ids = (x?.ids || []).sort((a, b) => rank(a) - rank(b) || (start(a)?.lv || 0) - (start(b)?.lv || 0) || a - b); return head('Quests by place', town, [ids.filter(isDone).length, `of ${ids.length} done`], `${ids.filter(i => R.state.get(i) === '1').length} you can take now.`, ids.length ? ids.filter(isDone).length / ids.length : 0, '!', '<div class="chips"><button class="fw-b towns">‹ All places</button></div>') + listCard('', ids); }
            return head('Every quest', 'Quests by place', [l.reduce((a, x) => a + x.ids.length, 0), 'quests'], 'Pick a place to see what starts there.', 1) + card('', l.map(x => { const d = x.ids.filter(isDone).length, o = x.ids.filter(i => R.state.get(i) === '1').length; return `<button class="row" data-town="${esc(x.name)}" style="cursor:pointer"><span class="mk${o ? '' : ' got'}">!</span><div class="n"><b>${esc(x.name)}</b><small>${o ? `${o} to take now` : 'Nothing to take right now'}</small></div><em>${d} of ${x.ids.length}</em></button>`; }).join(''));
        },
        class() { const l = R.ownClass().map(q => q.id); return head('Only yours', 'Your class', [l.length, 'open to you'], 'Job change and skill quests your own class can start now. Other classes’ never show.', l.length ? 1 : 0) + (listCard('', l) || none('Your class has no quest open right now.')); },
        done() { const l = [...new Set([...(t.prefs.completed || []).map(c => c.id).reverse(), ...(R.d ? R.d.starts.map(s => s[0]) : [])])].filter(i => isDone(i) && (R.title(i) || doneAt(i))); return head('Finished', 'Completed', [l.length, 'quests'], 'From the server’s record, and those that left your log while you played.', 1, '✓') + (listCard('', l) || none('No completed quests yet.')); },
        hidden() { const l = active().filter(q => hidden().has(q.id)).map(q => q.id); return head('Your log', 'Hidden', [l.length, 'quests'], 'Still in your log, not on the tracker.', 0) + (listCard('', l) || none('No hidden quests.')); },
        ach(i) {
            const l = A.list.filter(a => a.tab === i), d = l.filter(a => a.date), f = { claim: l.filter(a => a.claim), done: d, open: l.filter(a => !a.date), all: l }, on = achFilter === 'claim' && !f.claim.length ? 'all' : achFilter;
            const shown = f[on];
            return head(`Rank ${A.rank} · ${A.points} points · ${A.next} to the next rank`, A.groups[i - 1] || 'Achievements', [d.length, `of ${l.length} done`], '', l.length ? d.length / l.length : 0, '★', `<div class="chips">${[['all', 'All'], ['claim', 'To claim'], ['done', 'Done'], ['open', 'Not yet']].map(([k, n]) => `<button class="fw-b${on === k ? ' ring' : ''}" data-af="${k}">${n} (${f[k].length})</button>`).join('')}</div>`)
                + (shown.length ? card('', shown.slice(0, limit).map(achRow).join('')) + more(shown) : none('Nothing here.'));
        },
    };
    function find(q) {
        const ids = [...new Set([...t.quests.keys(), ...(R.d ? R.d.start.keys() : []), ...Object.keys(lines || {}).map(Number)])].filter(i => titleOf(i).toLowerCase().includes(q) && (t.quests.has(i) || !isClassQuest(start(i)?.flag || 0, R.title(i)))).sort((a, b) => rank(a) - rank(b));
        const as = A.list.filter(a => a.title.toLowerCase().includes(q)).slice(0, 20);
        return (listCard(`Quests (${ids.length})`, ids) + card('Achievements', as.map(achRow).join(''))) || none(`Nothing called “${query}”.`);
    }

    function render(fresh = false) {
        if (!win.isOpen()) return;
        const el = $('.page'), top = el.scrollTop, q = query.trim().toLowerCase(), live = t.live(), first = active().find(a => !hidden().has(a.id)), under = live || (first && placeOf(first.id) ? { name: titleOf(first.id), info: (p => `${p.map},${p.x},${p.y}`)(placeOf(first.id)) } : null);
        const entry = (id, name, n, gold) => `<button data-p="${id}" class="${!q && !quest && page === id ? 'on' : ''}"><span>${esc(name)}</span>${n ? `<em${gold ? ' class="gold"' : ''}>${n}</em>` : ''}</button>`;
        const here = place?.id || t.ways?.here() || '';
        const nav = `<h4>Quests</h4>${entry('active', 'Active', active().filter(a => !hidden().has(a.id)).length)}${entry('claim', 'Rewards to claim', claimable().length + unpaid().length, 1)}${entry('free', 'Take now', free().length)}${entry('map', place ? place.name || t.mapName(here) : 'This map', R.d ? inPlace(free(), here).length : 0)}${entry('lines', 'Quests by place')}${entry('class', 'Your class', R.ownClass().length)}<h4>Finished</h4>${entry('done', 'Completed')}${entry('hidden', 'Hidden', active().filter(a => hidden().has(a.id)).length)}`
            + (A.groups.length ? `<h4>Achievements</h4>${A.groups.map((g, i) => entry(`ach:${i + 1}`, g, A.list.filter(a => a.tab === i + 1 && a.claim).length, 1)).join('')}` : '');
        put($('.pages'), nav);
        $('header .n').textContent = `${t.quests.size} in progress`;
        $('.trk').setAttribute('aria-checked', String(t.trackerShown()));
        $('.under').hidden = !under || !!quest || !!q;
        if (under) { $('.under b').textContent = under.name; const b = $('.go-under'); b.textContent = live ? 'Stop' : 'Show the way'; b.dataset.info = under.info; b.dataset.name = under.name; }
        el.classList.toggle('fresh', fresh);
        const drew = put(el, q ? find(q) : quest ? questHtml(quest) : page.startsWith('ach:') ? PAGES.ach(Number(page.slice(4))) : PAGES[page]());
        put($('.foot'), !q && quest ? footHtml(quest) : '');
        el.scrollTop = fresh ? 0 : top;
        if (drew) dress(el);
    }
    // redrawn while you play: a part that did not change stays, so it never swallows a click
    const wrote = new Map(), put = (el, html) => { if (wrote.get(el) === html) return false; wrote.set(el, html); el.innerHTML = html; return true; };
    // names and pictures of items, and the map's own picture
    function dress(el) {
        for (const e of el.querySelectorAll('[data-iname]')) if (e.dataset.iname !== '0') Promise.resolve(api.items?.get?.(Number(e.dataset.iname))).then(i => { if (i?.name) e.textContent = i.name; }).catch(() => {});
        for (const e of el.querySelectorAll('[data-item]')) e.onerror = () => e.remove(), Promise.resolve(api.items?.icon?.(Number(e.dataset.item))).then(u => { if (u) e.src = u; else e.remove(); }).catch(() => e.remove());
        if (page === 'map' && !quest && !query) { const map = place?.id || t.ways?.here(), s = $('.ring span'); if (map && s) cleanMap(map, 'tile').then(u => { if (u) s.style.backgroundImage = `url("${u}")`; }).catch(() => {}); }
    }

    // ---- Claiming ----
    const wait = ms => new Promise(r => setTimeout(r, ms));
    async function claim(id, which = 0) {
        const c = R.ready.get(id)?.[which];
        if (!c) return false;
        await R.claim(c.id);   // throws with the server's reason
        t.paid(c.q);
        for (const q of [id, ...c.q]) R.ready.delete(q);   // one hand-in can end several quests
        return true;
    }
    async function settle() { await wait(700); t.probe(); await refresh(true); }
    async function run(fn) { if (busy) return; busy = true; render(); try { say(await fn()); } catch (e) { say(e.message); } await settle().catch(() => {}); busy = false; render(); }
    const claimQuest = id => run(async () => {
        const line = R.d ? lineOf(R.d.next, id).filter(i => i === id || !isWait(R.title(i))) : [id], next = line[line.indexOf(id) + 1], name = titleOf(id);
        await claim(id, pick); pick = 0;
        if (quest === id) quest = null;
        return `Claimed: ${name}.${next && R.title(next) ? ` Next in this quest line: ${R.title(next)}.` : ''}`;
    });
    const claimAch = a => run(async () => { if (!A.claim(a)) throw new Error('The game did not offer this reward. Try again on a map.'); return `Claimed: ${a.title}.`; });
    const claimAll = () => run(async () => {
        let n = 0, no = 0;
        for (const [id, c] of claimable()) if (c.length === 1 && !c[0].t && !(c[0].z < 0)) try { if (await claim(id)) n++; } catch { no++; }   // a refused one must not stop the rest
        for (const a of unpaid()) if (A.claim(a)) { n++; await wait(120); }
        return `Claimed ${n} rewards.${no ? ` The server refused ${no}: try ${no > 1 ? 'those at their NPCs' : 'that one at its NPC'}.` : ''}${claimable().length ? ' The rest ask you to choose, or take items: claim those one by one.' : ''}`;
    });

    // ---- Clicks ----
    const go = p => { page = p; quest = null; query = ''; $('.sr input').value = ''; limit = 30; sure = false; pick = 0; if (p !== 'lines') town = null; render(true); };
    async function jump(text) {
        const [map, x, y] = text.split(' ');
        let r = '';
        try { r = String(await api.server.request('falseworld', `go ${map} ${x | 0} ${y | 0}`, { timeout: 5000 }) ?? ''); } catch {}
        if (r.startsWith('ok')) win.close(); else say(r.replace(/^err\|/, '') || 'The warp did not answer. Is the mod applied on the server (Apply & restart)?');
    }
    root.addEventListener('click', e => {
        const b = e.target.closest('button'), d = b?.dataset;
        if (b?.disabled) return;
        if (!b) { const r = e.target.closest('.row[data-q]'); if (r) openQuest(Number(r.dataset.q)); return; }
        if (d.p) { if (d.p === 'map') place = null; go(d.p); }
        else if (d.claim) { const id = Number(d.claim); if ((R.ready.get(id)?.length > 1 || R.ready.get(id)?.[0].t) && quest !== id) openQuest(id); else claimQuest(id); }   // a choice, or items to hand over: show them first
        else if (d.ach) claimAch(A.list[d.ach]);
        else if (b.classList.contains('all')) claimAll();
        else if (d.way) { if (t.live()?.info === d.way) dispatchEvent(new CustomEvent('falseworld:stop')); else if (t.route(d.way, d.name || (quest ? titleOf(quest) : '')) === false) say('The game’s navigation could not start here. Try again on a town map.'); render(); }
        else if (d.stop) { dispatchEvent(new CustomEvent('falseworld:stop')); render(); }
        else if (b.classList.contains('go-under')) { if (t.live()) dispatchEvent(new CustomEvent('falseworld:stop')); else t.route(d.info, d.name); render(); }
        else if (d.jump) jump(d.jump);
        else if (d.mapway) t.nav?.way(d.mapway, place?.name || t.mapName(d.mapway)).then(n => { if (n) say(n); render(); });
        else if (d.mapwarp) t.nav?.warp(d.mapwarp).then(n => { if (/^Warped/.test(n)) win.close(); else say(n); });
        else if (d.nav) { win.close(); dispatchEvent(new CustomEvent('falseworld:map', { detail: { id: d.nav, name: place?.name || '' } })); }
        else if (d.town) { town = d.town; limit = 30; render(true); }
        else if (b.classList.contains('towns')) { town = null; render(true); }
        else if (d.af) { achFilter = d.af; limit = 30; render(); }
        else if (b.classList.contains('more')) { limit += 30; render(); }
        else if (b.classList.contains('back')) { quest = null; sure = false; render(true); }
        else if (b.classList.contains('track')) { const id = Number(d.id); t.prefs.untracked = hidden().has(id) ? t.prefs.untracked.filter(x => x !== id) : [...t.prefs.untracked, id]; t.save(); t.changed(); render(); }
        else if (b.classList.contains('drop')) { if (!sure) { sure = true; return render(); } sure = false; t.drop(Number(d.id)).then(m => { if (m) say(m); else { quest = null; say('Abandoned. The quest is out of your log.'); } render(); }); }
        else if (b.classList.contains('wiki')) t.wiki(d.title);
        else if (b.classList.contains('rock')) t.rock(d.title).then(m => { if (m) say(m); });
        else if (b.classList.contains('trk')) { t.trackerShown(!t.trackerShown()); render(); }
    });
    root.addEventListener('change', e => { if (e.target.name === 'pick') { pick = Number(e.target.value); render(); } });
    root.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('.row[data-q]')) { e.stopPropagation(); openQuest(Number(e.target.dataset.q)); } });
    ownInput($('.sr input')).addEventListener('input', e => { query = e.target.value; limit = 30; render(); });
    const off = R.on(() => render());

    function openQuest(id) { quest = id; sure = false; pick = 0; query = ''; $('.sr input').value = ''; if (win.isOpen()) render(true); else win.open(); }
    // open(): your quests; open({ quest }), open({ map, name }), open({ page })
    function open(o = {}) {
        if (o.quest) return openQuest(o.quest);
        if (o.map) place = { id: o.map, name: o.name || '' };
        page = o.map ? 'map' : o.page || page; quest = null; limit = 30; query = ''; $('.sr input').value = '';
        if (win.isOpen()) render(true); else win.open();
    }
    return { open, close: win.close, isOpen: win.isOpen, render: () => render(), dispose() { off(); win.dispose(); } };
}
