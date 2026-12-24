// Falseworld v0.19.0: the game's achievements inside our Quests window. The game keeps the list and pays the rewards:
// we read its own Achievement window while it is out of sight, and press its own claim button.
import { follow } from './kit.js';

const press = el => el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
const field = (s, k) => s.match(new RegExp(`\\b${k}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`))?.[1]?.replace(/\\(.)/g, '$1') || '';
// System/achievement_list.lub -> Map("title|summary" -> { details, goals, item, title, buff })
export function parseAchievements(text) {
    const out = new Map(), at = [...String(text).matchAll(/^\t\[(\d+)\]\s*=\s*\{/gm)];
    at.forEach((m, i) => {
        const s = text.slice(m.index, at[i + 1]?.index ?? text.length), r = s.match(/\breward\s*=\s*\{([^}]*)\}/)?.[1] || '', n = k => Number(r.match(new RegExp(`\\b${k}\\s*=\\s*(\\d+)`))?.[1]) || 0;
        const goals = [...(s.match(/\bresource\s*=\s*\{([\s\S]*?)\n?\t?\t?\},?\s*\n\s*reward/)?.[1] || '').matchAll(/text\s*=\s*"((?:[^"\\]|\\.)*)"/g)].map(g => g[1].replace(/\\(.)/g, '$1'));
        out.set(`${field(s, 'title')}|${field(s, 'summary')}`, { details: field(s, 'details'), goals, item: n('item'), name: n('title'), buff: n('buff') });
    });
    return out;
}

export function createAchievements(api, comp, opened) {
    let info = null, mine = false;
    const x = { list: [], groups: [], rank: '', points: '', next: '' };
    // the game's window, there but invisible, while fn reads it
    function out(fn) {
        let c = comp('Achievement');
        mine = true;
        if (!c) { press(comp('BasicInfoV5', 'BasicInfoV4')?.root.querySelector('.buttons #achievment')); c = comp('Achievement'); }
        if (!c) { mine = false; return null; }
        c.host.style.visibility = 'hidden'; c.host.style.display = '';
        try { return fn(c.root); } finally { c.host.style.display = 'none'; c.host.style.visibility = ''; mine = false; }
    }
    const tab = (r, i) => press(r.querySelectorAll('.js-sidebar .major-tab')[i]), text = (e, s) => e.querySelector(s)?.textContent.trim() || '';
    x.load = async () => {
        info ||= await fetch('/System/achievement_list.lub').then(r => (r.ok ? r.text() : '')).then(parseAchievements).catch(() => new Map());
        return out(r => {
            x.groups = [...r.querySelectorAll('.js-sidebar .major-tab')].map(t => t.textContent.trim()).slice(1);
            x.list = x.groups.flatMap((g, i) => {
                tab(r, i + 1);
                return [...r.querySelectorAll('.js-list .ach-item')].map(e => {
                    const title = text(e, '.title'), desc = text(e, '.desc'), date = text(e, '.date-completed');
                    return { tab: i + 1, title, desc, points: text(e, '.reward-pts'), date, claim: /not_receive/.test(e.querySelector('.date-completed')?.dataset.background || ''), ...info.get(`${title}|${desc}`) };
                });
            });
            tab(r, 0);
            x.rank = text(r, '.js-rank'); x.points = text(r, '.js-points'); x.next = text(r, '.js-rank-progress-text');
            return x.list;
        });
    };
    x.claim = a => out(r => {
        tab(r, a.tab);
        const e = [...r.querySelectorAll('.js-list .ach-item')].find(i => text(i, '.title') === a.title && text(i, '.desc') === a.desc);
        press(e);
        const b = r.querySelector('.js-d-claim'), ok = !!e && b?.style.display !== 'none';
        if (ok) press(b);
        tab(r, 0);
        return ok;
    });
    // opened by the player (the menu, its key): ours instead
    x.dispose = follow(api, n => n === 'Achievement', c => {
        const o = new MutationObserver(() => { if (!mine && c.host.style.display !== 'none' && c.host.style.visibility !== 'hidden') { c.host.style.display = 'none'; opened(); } });
        o.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        return () => o.disconnect();
    });
    return x;
}
