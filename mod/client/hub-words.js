// What Skia says beside the Adventure Hub: something about the hub from time to time, and how to open a locked place.
import { esc } from './kit.js';
import { span } from './hub.js';

const any = l => l[Math.floor(Math.random() * l.length)];
const ALWAYS = [
    'Most instances need a party with you as its leader. A party of one is fine.',
    'Orc’s Memory, Sealed Shrine, Endless Tower and Nidhoggur’s Nest want two players in the party.',
    'A golden frame means you can go in right now.',
    'Click a locked instance and I’ll tell you how to open it.',
    'The small arrow leads you there on foot. “Go there” takes you straight to the door.',
    'Most things start over at 04:00, server time.',
    'Short on time? Dailies are sorted by area, so you can do one town in one go.',
    'Weekend Dungeon opens on Saturday and Sunday, Friday Dungeon on Friday.',
    'A place that says it is resting? You were there already. I count the hours for you.',
    'Pack some potions before you go in. I’d hate to come and fetch you.',
];
// one line to say now, never one of the last few. list: the hub's instances, s: its summary, level: yours
export function tip(list, s, level, last = []) {
    const of = k => list.filter(e => e.s === k), ready = of('R'), soon = of('W').filter(e => e.left > 0).sort((a, b) => a.left - b.left)[0], near = of('L').filter(e => e.row.lv - level <= 10).sort((a, b) => a.row.lv - b.row.lv)[0], story = of('S'), live = [];
    if (ready.length) live.push(['ready', `${ready.length === 1 ? 'One instance is' : `${ready.length} instances are`} ready for you. How about ${any(ready).row.name}?`]);
    if (soon) live.push(['soon', `${soon.row.name} is open to you again in ${span(soon.left)}.`]);
    if (near) live.push(['near', `Almost there! ${near.row.name} opens at base level ${near.row.lv}.`]);
    if (story.length) live.push(['story', `${any(story).row.name} is still locked. Click it and I’ll show you where to begin.`]);
    if (s?.dailies) live.push(['dailies', `${s.dailies} ${s.dailies === 1 ? 'daily is' : 'dailies are'} waiting for you as well.`]);
    if (s) live.push(['reset', `The new day starts in ${span(s.reset)}. Anything left to do?`]);
    const all = [...ALWAYS.map((t, i) => [i, t]), ...live, ...live].filter(([k]) => !last.includes(k));   // what is true right now comes up more often
    return any(all);
}

// Which step of an unlock story comes next: the first that isn't over, unless a later one is. how: 0 not begun, 1 begun, 2 over
export const nextStep = how => how.lastIndexOf(2) + 1;

// How a locked place opens: { html, route: {map, x, y, npc} or null, quest: id or null }
// e: the place; how: the server's answer or null; step: k => a story's start; tracked: ids => the quests of those in your log
export function directions(e, { how, step, tracked, place, level }) {
    const r = e.row, out = [], at = p => `<b>${esc(p.npc)}</b> in ${esc(place(p.map))} (${p.x}, ${p.y})`;
    if (e.s === 'H') return { html: `<b>${esc(r.name)}</b> is only for base levels ${r.lv} to ${r.max}. You are ${level}, so I can’t let you in there any more.`, route: null, quest: null };
    if (e.s === 'D') return { html: `<b>${esc(r.name)}</b> is closed today. ${esc(r.open)}.`, route: null, quest: null };
    if (level < r.lv) out.push(`<b>${esc(r.name)}</b> opens at base level ${r.lv}. You are ${level}.`);
    const k = r.steps && how ? nextStep(how) : -1, s = k >= 0 && k < r.steps.length ? step(r.steps[k]) : null;
    let route = null, quest = null;
    if (s) {
        const found = how[k] === 1 ? tracked(s.ids) : [], first = level < r.lv ? 'It also has a story:' : `To open <b>${esc(r.name)}</b>,`;
        if (how[k] === 1) {
            out.push(`${first} ${level < r.lv ? 'you are' : 'you are already'} in the middle of <b>${esc(s.name)}</b>.`);
            if (found.length) { quest = found[0].id; out.push(`Go on with “${esc(found[0].title)}”. It is in your tracker.`); }
            else { route = s; out.push(s.going ? esc(s.going) : `If you lost the thread, ask ${at(s)}.`); }
        } else {
            out.push(`${first} ${level < r.lv ? '' : 'begin with '}<b>${esc(s.name)}</b>. Talk to ${at(s)}${level < s.lv ? `. You need base level ${s.lv} for that` : ''}.`);
            if (s.more) out.push(esc(s.more));
            if (level >= s.lv) route = s;
        }
        const then = r.steps.slice(k + 1).map(x => esc(step(x).name));
        if (then.length) out.push(`<i>After that: ${then.join(', ')}.</i>`);
    } else if (e.s === 'S') { out.push(`<b>${esc(r.name)}</b>: ${esc(r.why)}.`); route = r; }
    else if (r.tip) out.push(`${esc(r.tip)}.`);
    return { html: out.map(t => `<span>${t}</span>`).join(''), route, quest };
}
