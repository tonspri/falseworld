// Every request to the server goes through here. While you talk to an NPC the server takes no @commands: it says them
// aloud as your own chat (rAthena is_atcommand, atcommand_disable_npc). So during a talk what you clicked is refused with
// a reason, and everything else waits until the talk is over.
export const TALK = 'Finish talking to the NPC first.';
const ACTION = /^(go|warp|drop|claim|how|wear|off)\b/, GAP = 1500;   // GAP: after an answer the box is gone for a moment until the next page

export const resting = e => /^resting/.test(e?.message);   // not asked at all: try again later, it is not a failure

export function createGate(api, now = Date.now) {
    let seen = -Infinity, fails = 0, rest = 0, over = false;
    const waiting = new Map(), stops = new Set();
    const open = () => api.components.current().some(c => /^Npc(Box|Menu)$/.test(c?.name || '') && c.host?.isConnected && c.host.style.display !== 'none');
    const talking = () => { if (open()) { seen = now(); return true; } return now() - seen < GAP; };
    const quiet = () => new Promise((yes, no) => {
        const stop = () => { clearInterval(t); stops.delete(stop); no(new Error('stopped')); };
        const t = setInterval(() => { if (!talking()) { clearInterval(t); stops.delete(stop); yes(); } }, 250);
        stops.add(stop);
    });
    // auto: asked by a timer, not by you. After no answer (a talk we can't see, a map without commands) these rest: 30 s, 1, 2, 4, then 5 minutes
    async function send(name, text, { auto, ...o } = {}) {
        if (auto && now() < rest) throw new Error('resting after no answer');
        try { const r = await api.server.request(name, text, o); fails = rest = 0; return r; }
        catch (e) { if (auto && /no answer/.test(e?.message)) rest = now() + Math.min(300, 30 * 2 ** fails++) * 1000; throw e; }
    }
    async function request(name, text = '', o) {
        if (over) throw new Error('stopped');
        if (!talking()) return send(name, text, o);
        if (text === 'ping') throw new Error(TALK);   // a wait would count as ping
        if (ACTION.test(text)) { if (open()) return `err|${TALK}`; await quiet(); return send(name, text, o); }
        const key = `${name} ${text}`;   // a timer that asks again during the talk joins the one that waits
        if (!waiting.has(key)) waiting.set(key, quiet().finally(() => waiting.delete(key)).then(() => send(name, text, o)));
        return waiting.get(key);
    }
    const offs = [
        api.on('ui:remove', c => { if (/^Npc(Box|Menu)$/.test(c?.name || '')) seen = now(); }),
        api.on('map:enter', () => { fails = rest = 0; }),
    ];
    const server = Object.create(api.server || {}, { request: { value: request }, command: { value: line => (talking() ? false : api.server.command(line)) } });
    return { api: Object.create(api, { server: { value: server }, talking: { value: talking } }), dispose() { over = true; for (const f of offs) f?.(); for (const f of [...stops]) f(); } };
}
