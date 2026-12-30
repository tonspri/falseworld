// Falseworld v0.6.0: the Status window in RO Classic Plus's layout: a stat table with a points preview (plan your
// points, then Save), a stat radar, the offence/defence numbers, and a plain-words tooltip on every row.
//
// The numbers come from the client's own Status window (WinStats / WinStatsV1 / WinStatsV2), which stays loaded but is
// made see-through while ours is open. Save presses its own "+" buttons (they listen for mousedown), one point at a
// time, so the server does every check as usual. When the client embeds that window under Equipment, we leave it alone.

import { NO_CURSOR } from './cursor.js';
import { COMPACT_STATUS } from './compact.js';
import { GRIP } from './sizes.js';
const STATS = ['str', 'agi', 'vit', 'int', 'dex', 'luk'];
const RADAR = ['str', 'agi', 'vit', 'int', 'dex', 'luk']; // clockwise from the top, as in their window

const TIPS = {
    str: ['STR', 'Strength. More melee attack and more weight you can carry.'],
    agi: ['AGI', 'Agility. Faster attacks and more Flee.'],
    vit: ['VIT', 'Vitality. More HP, better healing items, more soft defence and resistance to stun and poison.'],
    int: ['INT', 'Intelligence. More magic attack, SP and magic defence; shorter variable cast time.'],
    dex: ['DEX', 'Dexterity. More Hit, ranged attack, shorter cast time and a little attack speed.'],
    luk: ['LUK', 'Luck. More critical chance, perfect dodge and a little of everything else.'],
    atak: ['Attack', 'Your physical attack: the part from your stats, plus the part from weapon and gear.'],
    matak: ['Magic Attack', 'The range your spells hit with, before skill and target modifiers.'],
    hit: ['Hit', 'Accuracy. Checked against the target\'s Flee each time you swing; more Hit means fewer misses.'],
    critical: ['Critical', 'Chance for a critical hit, which ignores Flee and defence. Mostly from LUK.'],
    aspd: ['Attack Speed', 'How quickly you swing. Higher is faster; 190 is the usual cap.'],
    def: ['Defence', 'Cuts physical damage taken: from your armour, plus the part from VIT.'],
    mdef: ['Magic Defence', 'Cuts magic damage taken: from your gear, plus the part from INT and VIT.'],
    flee: ['Flee', 'Evasion. Checked against an attacker\'s Hit; being hit by several monsters at once lowers it.'],
    points: ['Points', 'Status points left to spend. Each level gives more; higher stats cost more per point.'],
};

// The cost of raising a stat from v to v+1 (rAthena's table: 2 + every 10 points below 100, then 16 + 4 per 5 above).
export const statCost = v => (v < 100 ? Math.floor((v - 1) / 10) + 2 : Math.floor((v - 100) / 5) * 4 + 16);

// Points spent to raise from v by n.
export const planCost = (v, n) => { let c = 0; for (let i = 0; i < n; i++) c += statCost(v + i); return c; };

// Radar corners (cx, cy, radius r) for values scaled to max.
export function radarPoints(values, max, cx, cy, r) {
    return RADAR.map((k, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 3, f = Math.min(1, (values[k] || 0) / max);
        return [+(cx + Math.cos(a) * r * f).toFixed(1), +(cy + Math.sin(a) * r * f).toFixed(1)];
    });
}

// What planned points add (the formulas both pre-renewal and renewal share): Hit +1 per DEX, Flee +1 per AGI,
// Critical +0.3 per LUK. Other numbers depend on weapon, class and era, so they update after Save.
export function planEffect(totals, plan) {
    const luk = totals.luk || 0;
    return { hit: plan.dex || 0, flee: plan.agi || 0, critical: Math.floor((luk + (plan.luk || 0)) * 0.3) - Math.floor(luk * 0.3) };
}

const num = s => { const n = parseInt(String(s ?? '').replace(/[^\d-]/g, ''), 10); return Number.isFinite(n) ? n : 0; };

const CSS = `
:host { position: fixed; z-index: 120; left: 50%; top: 90px; transform: translateX(-50%); }
.st { position: relative; width: 640px; display: flex; flex-direction: column; background: var(--fw-wb-23262f, #23262f); border: 1px solid var(--fw-wl-3c404b, #3c404b);
    border-radius: 6px; box-shadow: 0 10px 34px var(--fw-ws-00000080, rgba(0,0,0,.5)); font: 12px/1.35 var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-e6e6e6, #e6e6e6);
    font-variant-numeric: tabular-nums; user-select: none; }
header { display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 6px 0 12px; border-bottom: 1px solid var(--fw-wl-3c404b, #3c404b); cursor: move; }
header b { font-weight: 600; font-size: 13px; }
.pts { padding: 2px 8px; border-radius: 4px; background: var(--fw-wb-15181f, #15181f); border: 1px solid var(--fw-wl-3c404b, #3c404b); color: var(--fw-wt-9aa0ab, #9aa0ab); font-size: 11px; }
.pts strong { color: var(--fw-wt-ffffff, #fff); margin-left: 4px; }
header .grow { flex: 1; }
.x { width: 26px; height: 24px; border-radius: 4px; color: var(--fw-wt-9aa0ab, #9aa0ab); font-size: 14px; }
.x:hover { background: var(--fw-wb-ffffff14, rgba(255,255,255,.08)); color: var(--fw-wt-ffffff, #fff); }
button { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; padding: 0; }
.cols { display: flex; gap: 10px; padding: 10px; }
.left { width: 300px; display: flex; flex-direction: column; }
.right { flex: 1; display: flex; flex-direction: column; gap: 8px; }
table { border-collapse: collapse; width: 100%; }
th { font-size: 10px; font-weight: 400; color: var(--fw-wt-7d8390, #7d8390); text-align: center; padding-bottom: 4px; }
td { padding: 3px 2px; text-align: center; }
tr.stat:hover td { background: var(--fw-wb-ffffff08, rgba(255,255,255,.03)); }
td.name { text-align: left; font-weight: 700; width: 34px; padding-left: 6px; }
.well { display: flex; align-items: center; justify-content: center; gap: 4px; height: 22px; min-width: 40px; border-radius: 3px;
    background: var(--fw-wb-15181f, #15181f); border: 1px solid var(--fw-wl-2d3039, #2d3039); font-weight: 700; }
.well.base { min-width: 82px; justify-content: space-between; padding: 0 8px; }
.well .bonus { color: var(--fw-wt-6fa0ff, #6fa0ff); font-size: 10px; font-weight: 400; }
.well .plan { color: var(--fw-wt-e8b84b, #e8b84b); font-size: 10px; font-weight: 600; }
tr.planned .well { border-color: var(--fw-wl-e8b84bb3, rgba(232,184,75,.7)); color: var(--fw-wt-e8b84b, #e8b84b); }
.cost { color: var(--fw-wt-7d8390, #7d8390); width: 26px; }
.step { width: 20px; height: 20px; border-radius: 3px; color: var(--fw-wt-c9ccd3, #c9ccd3); font-size: 14px; line-height: 20px; }
.step:hover:not(:disabled) { background: var(--fw-wb-ffffff14, rgba(255,255,255,.08)); color: var(--fw-wt-ffffff, #fff); }
.step:disabled { color: var(--fw-wt-8a8f9c, #8a8f9c); opacity: .4; cursor: default; }
svg { display: block; margin: 8px auto 0; }
.foot { display: flex; align-items: center; gap: 6px; margin-top: auto; padding-top: 8px; font-size: 11px; color: var(--fw-wt-7d8390, #7d8390); }
.foot .note { flex: 1; }
.foot .note.on { color: var(--fw-wt-e8b84b, #e8b84b); }
.foot .note.on::before { content: '● '; }
.btn { height: 24px; padding: 0 12px; border-radius: 4px; background: var(--fw-wb-32353e, #32353e); border: 1px solid var(--fw-wl-3c404b, #3c404b); color: var(--fw-wt-c9ccd3, #c9ccd3); font-size: 11px; }
.btn:hover:not(:disabled) { color: var(--fw-wt-ffffff, #fff); }
.btn.gold { background: var(--fw-wb-e8b84b, #e8b84b); border-color: var(--fw-wl-e8b84b, #e8b84b); color: var(--fw-wt-23262f, #23262f); font-weight: 600; }
.btn:disabled { opacity: .45; cursor: default; }
.card { background: var(--fw-wb-32353e8c, rgba(50,53,62,.55)); border: 1px solid var(--fw-wl-2f323b, #2f323b); border-radius: 5px; padding: 6px 10px 8px; }
.card h4 { margin: 0 0 4px; font-size: 11px; font-weight: 600; color: var(--fw-wt-9aa0ab, #9aa0ab); }
.row { display: flex; align-items: baseline; height: 21px; padding: 0 4px; margin: 0 -4px; border-radius: 3px; color: var(--fw-wt-c9ccd3, #c9ccd3); }
.row:hover { background: var(--fw-wb-ffffff0d, rgba(255,255,255,.05)); }
.row span { flex: 1; }
.row em { font-style: normal; font-weight: 700; color: var(--fw-wt-ffffff, #fff); }
.row i { font-style: normal; color: var(--fw-wt-6fa0ff, #6fa0ff); font-size: 10px; margin: 0 4px; }
.row b.next { margin-right: 6px; color: var(--fw-wt-e8b84b, #e8b84b); font-size: 11px; }
.guild { font-size: 11px; color: var(--fw-wt-7d8390, #7d8390); }
.tip { position: fixed; z-index: 130; max-width: 300px; padding: 9px 12px; background: var(--fw-wb-15181f, #15181f); border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 5px;
    box-shadow: 0 6px 20px var(--fw-ws-00000080, rgba(0,0,0,.5)); pointer-events: none; }
.tip b { display: block; margin-bottom: 3px; font-size: 13px; }
.tip p { margin: 0; color: var(--fw-wt-b5bac4, #b5bac4); }
`;

export function createStatus(api, comp) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${GRIP}${NO_CURSOR}${COMPACT_STATUS}</style><div class="st">
        <header><b>Status</b><span class="pts" data-tip="points">Points<strong class="points">0</strong></span><span class="grow"></span><button class="x" title="Close">✕</button></header>
        <div class="cols"><div class="left">
            <table><thead><tr><th>Stat</th><th>Base + Bonus</th><th></th><th>Total</th><th>Cost</th><th></th><th></th></tr></thead><tbody>
            ${STATS.map(k => `<tr class="stat" data-k="${k}" data-tip="${k}"><td class="name">${k.toUpperCase()}</td>
                <td><div class="well base"><span class="v"></span><span><span class="plan"></span> <span class="bonus"></span></span></div></td><td>=</td>
                <td><div class="well total"></div></td><td class="cost"></td>
                <td><button class="step minus" title="Take back a planned point">−</button></td><td><button class="step plus" title="Plan a point">+</button></td></tr>`).join('')}
            </tbody></table>
            <svg class="radar" width="250" height="210" viewBox="0 0 250 210"></svg>
            <div class="foot"><span class="note">No unsaved changes</span><button class="btn reset" disabled>Reset</button><button class="btn gold save" disabled>Save</button></div>
        </div><div class="right">
            <div class="card"><h4>Offence</h4>
                <div class="row" data-tip="atak"><span>Attack</span><em class="atak"></em></div>
                <div class="row" data-tip="matak"><span>Magic Attack</span><em class="matak"></em></div>
                <div class="row" data-tip="hit"><span>Hit</span><em class="hit"></em></div>
                <div class="row" data-tip="critical"><span>Critical</span><em class="critical"></em></div>
                <div class="row" data-tip="aspd"><span>Attack Speed</span><em class="aspd"></em></div></div>
            <div class="card"><h4>Defence</h4>
                <div class="row" data-tip="def"><span>Defence</span><em class="def"></em></div>
                <div class="row" data-tip="mdef"><span>Magic Defence</span><em class="mdef"></em></div>
                <div class="row" data-tip="flee"><span>Flee</span><em class="flee"></em></div></div>
            <div class="guild"></div>
        </div></div><div class="fw-size" title="Drag to resize. Double-click for the normal size."></div></div><div class="tip" hidden><b></b><p></p></div>`;
    host.style.display = 'none';
    document.body.append(host);
    const $ = s => root.querySelector(s);
    const plan = Object.fromEntries(STATS.map(k => [k, 0]));
    let src = null, observer = null, goal = null;   // goal: while saving, the value each stat is on its way to

    const read = () => {
        const r = src.root, t = s => r.querySelector(s)?.textContent.trim() ?? '';
        const v = {};
        for (const k of STATS) v[k] = { base: num(t(`.stats .${k}`)), bonus: num(t(`.bonus .${k}`)), bonusText: t(`.bonus .${k}`), cost: num(t(`.requirements .${k}`)) };
        return { v, points: num(t('.statuspoint')), atak: t('.atak'), atak2: t('.atak2'), matak: t('.matak'), matak2: t('.matak2'),
            hit: t('.hit'), critical: t('.critical'), aspd: t('.aspd'), def: t('.def'), def2: t('.def2'), mdef: t('.mdef'), mdef2: t('.mdef2'),
            flee: t('.flee'), flee2: t('.flee2'), guild: t('.guildname') };
    };
    const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const pair = (a, b) => (b && !/^[+~]?\s*0$/.test(b) ? `${esc(a)}<i>${esc(b)}</i>` : esc(a));

    function paint() {
        if (!src) return;
        const d = read(), saving = !!goal;
        // the points still to press follow from what the server has answered, so no point ever counts twice
        if (goal) for (const k of STATS) plan[k] = Math.max(0, goal[k] - d.v[k].base);
        let left = d.points;
        for (const k of STATS) left -= planCost(d.v[k].base, plan[k]);
        $('.points').textContent = left;
        const totals = {}, now = {};
        for (const k of STATS) {
            const s = d.v[k], tr = $(`tr[data-k="${k}"]`), base = s.base + plan[k];
            totals[k] = base + s.bonus; now[k] = s.base + s.bonus;
            tr.querySelector('.v').textContent = base;
            tr.querySelector('.plan').textContent = plan[k] ? `+${plan[k]}` : '';
            tr.querySelector('.bonus').textContent = s.bonusText;
            tr.querySelector('.total').textContent = totals[k];
            const next = plan[k] ? statCost(base) : s.cost || statCost(base);
            tr.querySelector('.cost').textContent = next;
            tr.classList.toggle('planned', plan[k] > 0);
            tr.querySelector('.plus').disabled = saving || next > left;
            tr.querySelector('.minus').disabled = saving || !plan[k];
        }
        const any = STATS.some(k => plan[k]);
        $('.note').textContent = saving ? 'Saving…' : any ? 'Preview of unsaved points' : 'No unsaved changes';
        $('.note').classList.toggle('on', any);
        $('.save').disabled = $('.reset').disabled = saving || !any;
        $('.atak').innerHTML = pair(d.atak, d.atak2); $('.matak').innerHTML = pair(d.matak, d.matak2);
        $('.hit').textContent = d.hit; $('.critical').textContent = d.critical; $('.aspd').textContent = d.aspd;
        $('.def').innerHTML = pair(d.def, d.def2); $('.mdef').innerHTML = pair(d.mdef, d.mdef2); $('.flee').innerHTML = pair(d.flee, d.flee2);
        $('.guild').textContent = d.guild ? `Guild: ${d.guild}` : '';
        const fx = planEffect(Object.fromEntries(STATS.map(k => [k, d.v[k].base + d.v[k].bonus])), plan);
        for (const k of ['hit', 'flee', 'critical']) {
            const row = $(`.${k}`).closest('.row');
            row.querySelector('b.next')?.remove();
            if (fx[k]) row.querySelector('em').insertAdjacentHTML('beforebegin', `<b class="next">→ ${num(d[k]) + fx[k]}</b>`);
        }
        radar(now, totals, any);
    }

    function radar(now, planned, any) {
        const max = Math.max(10, ...Object.values(planned)) * 1.12, cx = 125, cy = 108, r = 80;
        const poly = (v, f = 1) => radarPoints(v, max / f, cx, cy, r).map(p => p.join(',')).join(' ');
        const ring = f => RADAR.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return `${(cx + Math.cos(a) * r * f).toFixed(1)},${(cy + Math.sin(a) * r * f).toFixed(1)}`; }).join(' ');
        const labels = RADAR.map((k, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<text x="${(cx + Math.cos(a) * (r + 15)).toFixed(1)}" y="${(cy + Math.sin(a) * (r + 15) + 4).toFixed(1)}">${k.toUpperCase()}</text>`; }).join('');
        $('.radar').innerHTML = `<g fill="none" stroke="#3c404b">${[1, .75, .5, .25].map(f => `<polygon points="${ring(f)}"/>`).join('')}
            ${RADAR.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * r).toFixed(1)}" y2="${(cy + Math.sin(a) * r).toFixed(1)}"/>`; }).join('')}</g>
            ${any ? `<polygon class="planned" points="${poly(planned)}" fill="rgba(232,184,75,.12)" stroke="#e8b84b" stroke-dasharray="4 3"/>` : ''}
            <polygon class="now" points="${poly(now)}" fill="rgba(232,184,75,.25)" stroke="#e8b84b" stroke-width="2"/>
            <g fill="#9aa0ab" font-size="11" text-anchor="middle">${labels}</g>`;
    }

    // Open ours while the client's own Status is open on its own (not embedded under Equipment).
    const embedded = c => [...c.root.querySelectorAll('style')].some(s => s.textContent.includes('.titlebar { display: none !important; }'));
    function sync() {
        if (!src) return;
        const open = src.host.style.display !== 'none' && !embedded(src);
        src.host.classList.toggle('fw-hide', open);
        if (open && host.style.display === 'none') { host.style.display = ''; paint(); }
        else if (!open && host.style.display !== 'none') { host.style.display = 'none'; if (!goal) reset(); }   // a save goes on behind a closed window
        else if (open) paint();
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(':host(.fw-hide) { opacity: 0 !important; pointer-events: none !important; }');
    function attach(c) {
        if (!c || !/^WinStats/.test(c.name) || src === c) return;
        observer?.disconnect();
        src = c;
        if (!c.root.adoptedStyleSheets.includes(sheet)) c.root.adoptedStyleSheets = [...c.root.adoptedStyleSheets, sheet];   // every append is a new c, the same root
        let busy = false;
        observer = new MutationObserver(() => { if (busy) return; busy = true; queueMicrotask(() => { busy = false; sync(); }); });
        observer.observe(c.root, { subtree: true, childList: true, characterData: true });
        observer.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        sync();
    }
    function reset() { for (const k of STATS) plan[k] = 0; paint(); }

    root.addEventListener('click', async e => {
        const tr = e.target.closest('tr[data-k]'), k = tr?.dataset.k;
        if (e.target.closest('.plus') && k) { plan[k]++; paint(); }
        else if (e.target.closest('.minus') && k) { plan[k] = Math.max(0, plan[k] - 1); paint(); }
        else if (e.target.closest('.reset')) reset();
        else if (e.target.closest('.x')) { if (src) src.host.style.display = 'none'; sync(); host.style.display = 'none'; if (!goal) reset(); }
        else if (e.target.closest('.save') && src && !goal) save();
    });
    // One point per answer from the server. A map load or a relog takes the game's window away: the save ends there.
    async function save() {
        const d = read(), mine = goal = Object.fromEntries(STATS.map(k => [k, d.v[k].base + plan[k]]));
        paint();
        for (const s of STATS) while (goal === mine && plan[s] > 0) {
            const left = plan[s];
            src.root.querySelector(`.up .${s}`)?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            for (let t = 0; t < 60 && goal === mine && plan[s] === left; t++) { await new Promise(r => setTimeout(r, 50)); if (goal === mine) paint(); }
            if (plan[s] === left) break;   // refused, or no answer in 3 seconds
        }
        if (goal === mine) { goal = null; reset(); }
    }
    // tooltips
    root.addEventListener('mouseover', e => {
        const t = e.target.closest('[data-tip]'), tip = $('.tip');
        if (!t || !TIPS[t.dataset.tip]) { tip.hidden = true; return; }
        const [title, text] = TIPS[t.dataset.tip];
        tip.querySelector('b').textContent = title; tip.querySelector('p').textContent = text;
        tip.hidden = false;
        const r = t.getBoundingClientRect(), w = tip.offsetWidth;
        tip.style.left = `${Math.min(window.innerWidth - w - 8, r.left + 20)}px`;
        tip.style.top = `${r.bottom + 6}px`;
    });
    root.addEventListener('mouseleave', () => { $('.tip').hidden = true; }, true);
    $('.st').addEventListener('mouseleave', () => { $('.tip').hidden = true; });
    // drag by the header, saved
    const pos = api.preferences.get('status-pos', null);
    const place = p => { if (p) { host.style.transform = 'none'; host.style.left = `${p[0]}px`; host.style.top = `${p[1]}px`; } };
    place(pos);
    $('header').addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = m => place([Math.round(m.clientX - dx), Math.round(Math.max(0, m.clientY - dy))]);
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
            const b = host.getBoundingClientRect(); try { api.preferences.set('status-pos', [Math.round(b.left), Math.round(b.top)]); } catch {} };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    // drag the corner: the window grows as a whole, saved; double click for the normal size
    let size = Number(api.preferences.get('status-size', 1)) || 1;
    const grow = z => { size = Math.round(100 * Math.max(0.7, Math.min(2, z))) / 100; $('.st').style.zoom = size; };
    const keep = () => { try { api.preferences.set('status-size', size); } catch {} };
    grow(size);
    $('.fw-size').addEventListener('pointerdown', e => {
        if (e.button) return;
        e.preventDefault();
        const r = $('.st').getBoundingClientRect(), from = size, x = e.clientX, y = e.clientY;
        place([Math.round(r.left), Math.round(r.top)]);   // it opens centred: hold the top left corner still
        const move = m => grow(from * Math.max((r.width + m.clientX - x) / r.width, (r.height + m.clientY - y) / r.height));
        const up = () => { for (const [ev, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]]) window.removeEventListener(ev, f); keep(); };
        for (const [ev, f] of [['pointermove', move], ['pointerup', up], ['pointercancel', up]]) window.addEventListener(ev, f);
    });
    $('.fw-size').addEventListener('dblclick', () => { grow(1); keep(); });
    for (const ev of ['mousedown', 'pointerdown', 'wheel', 'contextmenu']) host.addEventListener(ev, e => e.stopPropagation());

    const offAppend = api.on('ui:append', attach);
    const offRemove = api.on('ui:remove', c => { if (src && c.root === src.root) { observer?.disconnect(); src = goal = null; for (const k of STATS) plan[k] = 0; host.style.display = 'none'; } });
    attach(comp('WinStatsV2', 'WinStatsV1', 'WinStats'));
    return () => {
        offAppend(); offRemove(); observer?.disconnect();
        if (src) { src.host.classList.remove('fw-hide'); src.root.adoptedStyleSheets = src.root.adoptedStyleSheets.filter(s => s !== sheet); }
        host.remove();
    };
}
