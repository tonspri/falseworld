// Falseworld v0.14.0: the Skill tree as in the approved draft 3: full names, "4 / 10", and a tooltip with a level table
// where the game's own text has numbers per level. Clicks, double clicks, dragging to the hotbar, planning points,
// Apply and Reset, and a right click for the game's own description are the game's.

import { adopt, BOX, esc, follow, FONT, PARTS, scrollCss, shown, titleCss } from './kit.js';
import { NO_CURSOR } from './cursor.js';
import { readBasic } from './hud.js';

const ID = '#SkillListV2';
const CSS = `
${titleCss('SkillListV2')}
${ID} .border { margin: 0 !important; border: 0 !important; background: none !important; }
${ID} .panel { background: none !important; }
${ID} .titlebar .view_skill_info { display: none; } ${ID} .titlebar .right { font-size: 0; }
${ID} .titlebar .right > b { margin: 0 4px 0 0; font-size: 12px; color: var(--fw-wt-ffffff, #fff); } ${ID} .titlebar .fw-sw { margin-right: 10px; }
${ID} .titlebar .mini::before { content: '\\2261' !important; }
${ID} .contentbig, ${ID} .content { box-sizing: border-box; background: none !important; border: 0 !important; padding: 0 !important; }
${ID} .contentbig { width: 620px !important; height: 424px !important; } ${ID} .content { width: 300px !important; height: 424px !important; }
${ID} canvas.sitting { display: none !important; }
${ID} .tabs, ${ID} .tabs-mini { position: relative; display: flex; height: 34px; padding: 0 11px; box-sizing: border-box; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); }
${ID} .tabs::before, ${ID} .tabs::after, ${ID} .tabs-mini::before, ${ID} .tabs-mini::after { display: none !important; }
${ID} .tab-label, ${ID} .tab-label-mini { writing-mode: horizontal-tb !important; text-orientation: mixed !important; left: 0 !important; width: auto !important; margin: 0 2px 0 0 !important;
    padding: 8px 12px 6px !important; background: none !important; border: 0 !important; border-bottom: 2px solid transparent !important; border-radius: 0 !important; color: var(--fw-wt-9aa0aa, #9aa0aa) !important; font: 600 12px/1.4 ${FONT} !important; cursor: pointer; }
${ID} .tab-switch:checked + .tab-label, ${ID} .tab-switch-mini:checked + .tab-label-mini { color: var(--fw-wt-ffffff, #fff) !important; border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; }
${ID} .tab-content, ${ID} .tab-content-mini { box-sizing: border-box; top: 34px !important; left: 0 !important; bottom: auto !important; width: 100% !important; height: 390px !important; padding: 12px 8px 0 !important; background: none !important; border: 0 !important; }
${ID} .tab-content { overflow-x: hidden !important; } ${ID} .tab-switch:not(:checked) + label + .tab-content, ${ID} .tab-switch-mini:not(:checked) + label + .tab-content-mini { visibility: hidden; }
${ID} .skillRow { padding: 0 !important; }
${ID} .skillCol { position: relative; width: 84px !important; height: 118px !important; margin: 0 !important; border: 0 !important; white-space: normal !important; background: none !important; }
${ID} .skillCol:empty::before { content: ''; position: absolute; left: 18px; top: 0; width: 46px; height: 46px; border: 1px dashed var(--fw-wl-434852, #434852); border-radius: 3px; background: var(--fw-wb-1b2025, #1b2025); }
${ID} .skillCol .skill { display: flex; flex-direction: column; align-items: center; top: 0 !important; width: 84px; background: none !important; }
${ID} .skillCol .icon { order: 0; width: 48px; height: 48px; margin: 0 0 4px; padding: 0; cursor: pointer; } ${ID} .skillCol .icon img { display: block; width: 48px !important; height: 48px !important; border-radius: 3px; image-rendering: pixelated; }
${ID} .skillCol .name { order: 1; left: 0 !important; width: 82px !important; height: 24px; overflow: hidden; color: var(--fw-wt-ffffff, #fff); font-size: 0 !important; }
${ID} .skillCol .name::after { content: attr(data-fw-name); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font: 12px/12px ${FONT}; } ${ID} .skillCol .name br { display: none; }
${ID} .skillCol .levelupcontainer { position: absolute; left: 54px; top: -4px; z-index: 2; } ${ID} .skillCol .selectable { order: 2; left: 0 !important; width: 84px !important; height: 18px; background: none !important; line-height: 16px; }
${ID} .skillCol .level { display: inline-flex !important; align-items: center; gap: 4px; color: var(--fw-wt-8fd18f, #8fd18f); font-size: 0 !important; } ${ID} .skillCol .level .current, ${ID} .skillCol .level .max { display: none; }
${ID} .skillCol .level::before { content: attr(data-fw-lv); order: 1; font: 600 13px/16px ${FONT}; }
${ID} .skillCol .level .currentDown { order: 0; } ${ID} .skillCol .level .currentUp { order: 2; } ${ID} .skillCol .level button { filter: invert(.85) hue-rotate(180deg); } ${ID} .skillCol .disabled .level button { display: none; }
${ID} .skillCol .disabled .icon { opacity: .45 !important; } ${ID} .skillCol .disabled .name { opacity: 1 !important; color: var(--fw-wt-7d828c, #7d828c); } ${ID} .skillCol .disabled .level { color: var(--fw-wt-7d828c, #7d828c); }
${ID} .skillCol .skill:hover .icon img { outline: 2px solid var(--fw-wl-7fc2f0, #7fc2f0); } ${ID} .skillCol .selected .icon img { outline: 2px solid var(--fw-wl-dfbb50, #dfbb50); } ${ID} .skillCol .upgradable .icon img, ${ID} .skillCol.upgradable .icon img { box-shadow: 0 0 0 2px var(--fw-ws-5f86c8, #5f86c8); }
${ID} .needleSkill .icon img { outline: 2px solid var(--fw-wl-e0606c, #e0606c) !important; } ${ID} .needleSkill { background: none !important; } ${ID} .counterSkill { left: 46px !important; top: 30px !important; font: 700 14px ${FONT}; }
${ID} .content table { padding: 0; } ${ID} .content .name { color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px/14px ${FONT}; } ${ID} .content .disabled .name { color: var(--fw-wt-7d828c, #7d828c); } ${ID} .content .level { color: var(--fw-wt-8fd18f, #8fd18f); }
${ID} .content .consume { color: var(--fw-wt-9aa0aa, #9aa0aa); } ${ID} .content .selected .selectable { background: var(--fw-wb-39321f, #39321f) !important; } ${ID} .content tr:hover { background: var(--fw-wb-2b3036, #2b3036); }
${ID} .footer { display: flex !important; align-items: center; gap: 8px; width: auto !important; height: 47px !important; padding: 0 30px 0 11px; box-sizing: border-box; background: none !important; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47); }
${ID} .footer > ui-image, ${ID} .footer .extend { display: none !important; }
${ID} .footer .text { display: flex; align-items: center; gap: 8px; flex: 1; margin: 0; padding: 0; font-size: 0; } ${ID} .footer .text::before { content: 'Skill points'; color: var(--fw-wt-8b909a, #8b909a); font: 12px ${FONT}; } ${ID} .footer .skpoints_count { color: var(--fw-wt-ffffff, #fff); font: 700 17px ${FONT}; }
${ID} .footer .btn { position: static !important; width: auto !important; height: 28px !important; padding: 0 12px; box-sizing: border-box; background: var(--fw-wb-2b3036, #2b3036) !important; border: 1px solid var(--fw-wl-434852, #434852) !important; border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 600 12px/26px ${FONT}; cursor: pointer; }
${ID}:has(.contentbig:not([style*="none"])) .footer .btn { display: block !important; }
${ID} .footer .btn::before { content: 'Reset'; } ${ID} .footer .btn.reset { order: 2; } ${ID} .footer .btn.apply { order: 3; background: var(--fw-wb-e1bb4e, #e1bb4e) !important; border-color: var(--fw-wl-e1bb4e, #e1bb4e) !important; color: var(--fw-wt-1d2025, #1d2025); } ${ID} .footer .btn.apply::before { content: 'Apply'; }
${scrollCss(`${ID} .tab-content, ${ID} .tab-content-mini`)}
${PARTS}`;

const TIP = `
:host { position: fixed; z-index: 2147482000; pointer-events: none; } * { box-sizing: border-box; }
.w { width: max-content; min-width: 300px; max-width: 600px; overflow: hidden; ${BOX} font-size: 14px; }
header { display: flex; align-items: center; gap: 12px; padding: 9px 12px; border-bottom: 1px solid var(--fw-wl-3a3f47, #3a3f47); } header img { width: 46px; height: 46px; image-rendering: pixelated; } h3 { flex: 1; margin: 0; font-size: 17px; } header span { color: var(--fw-wt-8b909a, #8b909a); font-size: 12px; }
.b { padding: 10px 14px 14px; } p { margin: 0 0 6px; } p i { display: inline-block; min-width: 84px; margin-right: 6px; color: var(--fw-wt-8b909a, #8b909a); font-style: normal; } small { color: var(--fw-wt-8b909a, #8b909a); }
table { width: 100%; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47); color: var(--fw-wt-9aa0aa, #9aa0aa); font-size: 12px; text-align: center; } th, td { padding: 2px 4px; } td:first-child { color: var(--fw-wt-e6e8ec, #e6e8ec); font-weight: 600; text-align: left; } .on { color: var(--fw-wt-f0c85e, #f0c85e); }
ul { margin: 10px 0 0; padding: 8px 0 0; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47); list-style: none; color: var(--fw-wt-9aa0aa, #9aa0aa); font-size: 12px; } li { margin: 2px 0; }
`;

// The game's skill text -> { title, max, facts: [[label, value]], about, levels: [text per level] }
export function parseSkill(text) {
    const out = { title: '', max: 0, facts: [], about: '', levels: [] };
    const about = [];
    for (const raw of String(text || '').split('\n')) {
        const line = raw.replace(/\^[0-9a-fA-F]{6}/g, '').replace(/\s+/g, ' ').trim();
        if (!line) continue;
        const lv = /^\[?\s*(?:Lv|Level)\.?\s*(\d+)\s*\]?\s*:?\s*(.+)$/i.exec(line), kv = /^([A-Z][A-Za-z /]{2,22}?)\s*:\s*(.+)$/.exec(line);
        if (!out.title) out.title = line;
        else if (lv && Number(lv[1]) > 0 && Number(lv[1]) < 100) out.levels[Number(lv[1]) - 1] = lv[2];
        else if (/^Max(imum)? Level/i.test(line)) out.max = parseInt(line.replace(/\D+/g, ''), 10) || 0;
        else if (/Requirement:/i.test(line)) out.facts.push(['Needs', line.replace(/^.*Requirement:\s*/i, '')]);
        else if (kv && /^Description$/i.test(kv[1])) about.push(kv[2]);
        else if (kv) out.facts.push([/^Skill Form$/i.test(kv[1]) ? 'Type' : kv[1], kv[2]]);
        else about.push(line);
    }
    out.about = about.join(' ');
    out.max ||= out.levels.length;
    return out;
}

// "130% damage" for 10 levels -> one row: ["Damage", ["130%", ...]]. Null when the lines don't all read the same way.
export function levelTable(levels) {
    if (levels.length < 2 || Object.keys(levels).length !== levels.length) return null;
    const value = /[+-]?\d[\d.,]*(?: ?(?:%|x ?\d+|sec(?:ond)?s?\b|cells?\b|s\b))?/i;
    const split = levels.map(l => l.split(/\s*[,/|]\s+/));
    if (split.some(p => p.length !== split[0].length)) return null;
    const rows = split[0].map((_, i) => {
        const cut = split.map(p => { const m = value.exec(p[i]); return m && [m[0], `${p[i].slice(0, m.index)} ${p[i].slice(m.index + m[0].length)}`.replace(/[:.]/g, ' ').replace(/\s+/g, ' ').trim()]; });
        if (cut.some(c => !c || c[1] !== cut[0][1])) return null;
        const name = cut[0][1] || 'Value';
        return [name[0].toUpperCase() + name.slice(1), cut.map(c => c[0])];
    });
    return rows.every(r => r && r[0].length < 34) ? rows : null;
}

export const createSkills = (api, comp) => follow(api, n => n === 'SkillListV2', c => {
    const undo = adopt(c.root, CSS), $ = s => c.root.querySelector(s), info = new Map();
    const reading = () => { const w = comp('SkillDescription'); return w?.host.isConnected ? w : null; };
    // Ask the game for a skill's text: a right click opens its description window, a second one closes it, both at once.
    function ask(id) {
        if (info.has(id)) return info.get(id);
        const at = $(`.contentbig .skill.id${id} .icon`);
        if (!at || reading()) return null;   // the player is reading one: leave it
        const click = () => at.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
        click();
        const box = reading()?.root.querySelector('.content');
        let text = '';
        if (box) { const t = box.cloneNode(true); t.querySelectorAll('br').forEach(b => b.replaceWith('\n')); text = t.textContent; click(); }
        const got = parseSkill(text);
        info.set(id, got);
        return got;
    }
    const learnedOf = node => node.classList.contains('disabled') ? 0 : parseInt((node.querySelector('.max') || node.querySelector('.current'))?.textContent, 10) || 0;
    const todo = [];
    let timer = 0;
    function paint(node) {
        const id = node.dataset.index, name = node.querySelector('.name'), level = node.querySelector('.level');
        if (!name || !level) return;
        const full = info.get(id)?.title || $(`.content tr.skill.id${id} .name`)?.firstChild?.textContent?.trim() || name.textContent.replace(/\.\.\.\s*$/, '').trim();
        if (name.dataset.fwName !== full) name.dataset.fwName = full;
        const have = learnedOf(node), now = parseInt(node.querySelector('.current')?.textContent, 10) || 0, max = info.get(id)?.max;
        const text = `${now && now < have ? `${now} of ` : ''}${have}${max ? ` / ${max}` : ''}`;
        if (level.dataset.fwLv !== text) level.dataset.fwLv = text;
    }
    // the last tab with skills carries your job's name
    function names() {
        const basic = comp('BasicInfoV5', 'BasicInfoV4'), job = basic && readBasic(basic.root).job;
        let last = 0;
        for (let i = 1; i <= 4; i++) if ($(`#positionSkills${i} .skill`)) last = i;
        for (const l of c.root.querySelectorAll('.tab-label')) {
            l.dataset.fwWas ??= l.textContent;
            const t = job && l.htmlFor === `tab-${last}` ? job : l.dataset.fwWas;
            if (l.textContent !== t) l.textContent = t;
        }
    }
    function read() {   // a few at a time, only while the window is open
        if (!shown(c.host)) return;
        for (const id of todo.splice(0, 6)) { if (!ask(id)) continue; const n = $(`.contentbig .skill.id${id}`); if (n) paint(n); }
        if (todo.length) timer = setTimeout(read, 30);
    }
    let queued = false;
    function all() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            for (const n of c.root.querySelectorAll('.skillCol .skill')) { paint(n); if (!info.has(n.dataset.index) && !todo.includes(n.dataset.index)) todo.push(n.dataset.index); }
            names();
            clearTimeout(timer);
            timer = setTimeout(read, 50);
        });
    }
    const watch = new MutationObserver(all);
    for (const p of c.root.querySelectorAll('[id^=positionSkills]')) watch.observe(p, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
    watch.observe(c.host, { attributes: true, attributeFilter: ['style'] });

    // --- our tooltip
    const host = document.createElement('div'), shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${TIP}${NO_CURSOR}</style><div class="w"></div>`;
    host.style.display = 'none';
    document.body.append(host);
    let on = api.preferences.get('skill-tips', true), at = null, more = false;
    const game = $('.view_skill_info');
    const oursOnly = () => { if (game?.checked) game.click(); };   // the game's own hover window would cover ours
    oursOnly();
    const label = document.createElement('b'), sw = document.createElement('button');
    label.textContent = 'Hover tips';
    sw.className = 'fw-sw'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-label', 'Hover tips'); sw.setAttribute('aria-checked', String(on));
    $('.titlebar .right').prepend(label, sw);
    sw.addEventListener('mousedown', e => e.stopPropagation());
    sw.addEventListener('click', () => { on = !on; sw.setAttribute('aria-checked', String(on)); api.preferences.set('skill-tips', on); });
    const hide = () => { at = null; host.style.display = 'none'; };
    function show() {
        oursOnly();
        const d = at && ask(at.dataset.index);
        if (!d?.title) { host.style.display = 'none'; return; }
        const have = learnedOf(at), table = levelTable(d.levels), first = /^.*?[.!?](?=\s|$)/.exec(d.about)?.[0] || d.about;
        const short = !more && (d.about.length > first.length || (!table && d.levels.length > 0)), cls = i => (i + 1 === have ? ' class="on"' : '');
        shadow.querySelector('.w').innerHTML = `<header><img src="${esc(at.querySelector('img')?.src)}" alt=""><h3>${esc(d.title)}</h3><span>${d.max ? `Max level ${d.max}` : ''}</span></header><div class="b">
            ${d.facts.map(([k, v]) => `<p><i>${esc(k)}</i>${esc(v)}</p>`).join('')}<p>${esc(short ? first : d.about)}</p>${short ? '<small>Hold Shift to read more</small>' : ''}
            ${table ? `<table><tr><th></th>${d.levels.map((_, i) => `<th${cls(i)}>${i + 1}</th>`).join('')}</tr>${table.map(([n, v]) => `<tr><td>${esc(n)}</td>${v.map((x, i) => `<td${cls(i)}>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`
            : !short && d.levels.length ? `<ul>${d.levels.map((l, i) => `<li${cls(i)}>Level ${i + 1}: ${esc(l)}</li>`).join('')}</ul>` : ''}</div>`;
        host.style.display = '';
        const r = at.getBoundingClientRect(), b = shadow.querySelector('.w').getBoundingClientRect();
        host.style.left = `${Math.round(r.right + 10 + b.width < window.innerWidth ? r.right + 10 : Math.max(4, r.left - 10 - b.width))}px`;
        host.style.top = `${Math.round(Math.max(4, Math.min(window.innerHeight - b.height - 4, r.top)))}px`;
    }
    const over = e => { const s = on && e.target.closest?.('.skillCol .skill'); if (!s) hide(); else if (s !== at) { at = s; show(); } };
    const key = e => { if (e.key === 'Shift' && more !== (e.type === 'keydown')) { more = !more; if (at) show(); } };
    const win = $(ID);
    win.addEventListener('mouseover', over); win.addEventListener('mouseleave', hide); win.addEventListener('mousedown', hide, true);
    window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true);
    all();
    return () => {
        clearTimeout(timer); watch.disconnect(); host.remove(); label.remove(); sw.remove();
        win.removeEventListener('mouseover', over); win.removeEventListener('mouseleave', hide); win.removeEventListener('mousedown', hide, true);
        window.removeEventListener('keydown', key, true); window.removeEventListener('keyup', key, true);
        for (const l of c.root.querySelectorAll('.tab-label')) if (l.dataset.fwWas) l.textContent = l.dataset.fwWas;
        undo();
    };
});
