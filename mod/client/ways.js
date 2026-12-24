// Falseworld v0.16.0: who and what is where, and how the maps hang together, from the navigation tables the app builds
// from the server's own NPCs, spawns and warps. For the Navigation window, and Find quests (nearest first).
import { parseMobs } from './worldmap.js';

const DIR = '/data/luafiles514/lua%20files/navigation/';
const ROW = (...cells) => new RegExp(`\\{\\s*${cells.join('\\s*,\\s*')}\\s*[,}]`, 'g'), S = '"([^"]*)"', N = '(-?\\d+)', _ = '-?\\d+';

// { "map", n, 101, sprite, "Name", "", x, y } -> [{ name, map, x, y }]
export const parseNpcs = text => [...String(text).matchAll(ROW(S, _, _, _, S, '"[^"]*"', N, N))].map(m => ({ map: m[1], name: m[2].replace(/#.*$/, '').trim(), x: Number(m[3]), y: Number(m[4]) })).filter(n => n.name);
// { "from", id, 200, 99999, "name", "", x, y, "to", tx, ty } -> Map(from -> [{ x, y, to, tx, ty }])
export function parseLinks(text) {
    const out = new Map();
    for (const m of String(text).matchAll(ROW(S, _, _, _, '"[^"]*"', '"[^"]*"', N, N, S, N, N))) {
        if (!out.has(m[1])) out.set(m[1], []);
        out.get(m[1]).push({ x: Number(m[2]), y: Number(m[3]), to: m[4], tx: Number(m[5]), ty: Number(m[6]) });
    }
    return out;
}

// Fewest maps first, as the game's own route: Map(map -> { hops, from, link }) from the map you stand on.
export function spread(links, start) {
    const seen = new Map([[start, { hops: 0 }]]);
    let edge = [start];
    while (edge.length) {
        const next = [];
        for (const map of edge) for (const link of links.get(map) || []) if (!seen.has(link.to)) { seen.set(link.to, { hops: seen.get(map).hops + 1, from: map, link }); next.push(link.to); }
        edge = next;
    }
    return seen;
}
// [{ map, link }]: every map on the way, start to end; link is the warp to take there. Null when there is no way.
export function wayTo(seen, end) {
    if (!seen.has(end)) return null;
    const out = [{ map: end, link: null }];
    for (let at = seen.get(end); at.from; at = seen.get(at.from)) out.unshift({ map: at.from, link: at.link });
    return out;
}

export function createWays(api) {
    let data = null, here = '', seen = null, off = null;
    const get = name => fetch(DIR + name).then(r => (r.ok ? r.text() : '')).catch(() => '');
    const load = () => (data ||= Promise.all([get('navi_npc_krpri.lub'), get('navi_mob_krpri.lub'), get('navi_link_server.lub')])
        .then(([n, m, l]) => { const links = parseLinks(l); seen = null; return { npcs: parseNpcs(n), mobs: parseMobs(m), links, maps: new Set([...links.keys(), ...[...links.values()].flat().map(x => x.to)]) }; }));
    off = api.on('map:enter', e => { here = String(e?.name || '').replace(/\.(gat|rsw)$/i, '').toLowerCase(); seen = null; });
    const reach = async () => { const d = await load(); return (seen ||= spread(d.links, here)); };
    return { load, reach, here: () => here, me: () => api.snapshot?.()?.player?.position || null, dispose() { off?.(); } };
}
