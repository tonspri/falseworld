// Falseworld v0.19.0: which quests this character can take, and which can be handed in from the Quests window.
// questdata.json and the server side (npc/falseworld-quests.txt) come from work/build-falseworld-quests.cjs, which reads
// them out of the server's own NPC scripts. The server decides both answers; nothing here is a guess.
const CLASS = /job change|change job|class change/i, WAIT = /^\s*\[?(standby|waiting|cool ?down)/i;   // WAIT: the log's note that a quest rests until tomorrow, not a quest
export const isWait = title => WAIT.test(title || '');
export const isClassQuest = (flag, title) => !!(flag & 1) || CLASS.test(title || '');

// The steps of a quest line around one quest, first to last: back while there is one step before, on along the next ones.
export function lineOf(next, id, max = 14) {
    const prev = new Map();
    for (const [a, list] of Object.entries(next)) for (const b of list) prev.set(b, [...(prev.get(b) || []), Number(a)]);
    const out = [id], seen = new Set(out);
    for (let at = id; out.length < max;) { const p = (prev.get(at) || []).filter(x => !seen.has(x)); if (p.length !== 1) break; at = p[0]; seen.add(at); out.unshift(at); }
    for (let at = id; out.length < max;) { const n = (next[at] || []).filter(x => !seen.has(x)); if (!n.length) break; at = Math.min(...n); seen.add(at); out.push(at); }
    return out;
}
// ready claims -> what the player picks from: the same reward by two roads is one choice
export function choices(claims, ready) {
    const by = new Map(), pay = c => JSON.stringify([c.b, c.j, c.z, c.i]);
    for (const i of ready) { const c = claims[i], k = pay(c) + (c.p || ''); if (!by.has(k)) by.set(k, { ...c, id: i }); }
    const all = [...by.values()], named = new Set(all.filter(c => c.p).map(pay));
    return all.filter(c => c.p || !named.has(pay(c))).sort((a, b) => b.q.length - a.q.length);   // the one that hands in the most first
}

export function createRewards(api) {
    let data = null, asked = 0, busy = null, mine = [];
    const state = new Map(), ready = new Map(), heard = new Set();
    const x = { state, ready, title: () => '', error: '', data: () => x.d, d: null };
    const tell = () => { for (const f of heard) f(); };
    const ask = async (text, auto) => {
        const r = String(await api.server.request('falseworldquests', text, { timeout: 8000, auto }) ?? '');
        if (!r.startsWith('ok')) throw new Error(r.replace(/^err\|/, '') || 'The server did not answer.');
        return r.slice(3);
    };
    x.load = () => (data ||= fetch(new URL('./questdata.json', import.meta.url)).then(r => r.json()).then(d => {
        d.start = new Map(d.starts.map(([id, npc, lv, flag, after]) => [id, { id, npc: d.npcs[npc], lv, flag, after: after || [] }]));
        d.claimsOf = new Map(); d.claims.forEach((c, i) => c.q.forEach(q => d.claimsOf.set(q, [...(d.claimsOf.get(q) || []), i])));
        return (x.d = d);
    }));
    // every quest's state for this character, at most every 15 s
    x.refresh = (force = false) => {
        if (busy) return busy;
        if (!force && Date.now() - asked < 15000) return Promise.resolve();
        return (busy = (async () => {
            const d = await x.load();
            try {
                let s = '';
                for (let i = 0; i < 4; i++) s += await ask(`state ${i}`);
                d.starts.forEach(([id], i) => state.set(id, s[i] || '0'));
                x.error = ''; asked = Date.now();
            } catch { x.error = 'The server did not say which quests are open to you. Is the mod applied (Apply & restart)?'; }
            busy = null; tell();
        })());
    };
    // which of these quests (in your log) can be handed in right now
    x.check = async (ids = mine, auto = false) => {
        mine = ids;
        const d = await x.load(), list = [...new Set(ids.flatMap(q => d.claimsOf.get(q) || []))], ok = new Set();
        try {
            for (let i = 0; i < list.length; i += 40) for (const n of (await ask(`ready ${list.slice(i, i + 40).join(',')}`, auto)).split(',')) if (n) ok.add(Number(n));
        } catch { return; }
        const was = JSON.stringify([...ready.keys()]);
        ready.clear();
        for (const q of ids) { const l = choices(d.claims, (d.claimsOf.get(q) || []).filter(i => ok.has(i))); if (l.length) ready.set(q, l); }
        if (JSON.stringify([...ready.keys()]) !== was) tell();
    };
    x.claim = async id => { await ask(`claim ${id}`); asked = 0; };
    x.on = f => { heard.add(f); return () => heard.delete(f); };
    // quests you can take now: 1 yes, 2 once your level is high enough
    x.open = (want = '1') => (x.d ? x.d.starts.filter(([id]) => state.get(id) === want).map(([id]) => x.d.start.get(id)).filter(q => x.title(q.id) && !WAIT.test(x.title(q.id)) && !/@|^-$/.test(q.npc[1]) && !isClassQuest(q.flag, x.title(q.id))) : []);
    x.ownClass = () => (x.d ? x.d.starts.filter(([id, , , flag]) => isClassQuest(flag, x.title(id)) && x.title(id) && '1'.includes(state.get(id))).map(([id]) => x.d.start.get(id)) : []);
    return x;
}
