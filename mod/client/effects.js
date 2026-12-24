// Falseworld v0.14.0: plays the game's effect files (.str with .tga/.bmp pictures) in a canvas, for the Costumes
// window's auras. Read from the game's own data, the same files the client draws around the character.

const BASE = 'data/texture/effect/';
const url = p => '/' + p.split('/').map(s => encodeURIComponent(s)).join('/');

export function parseStr(buf) {
    const v = new DataView(buf), b = new Uint8Array(buf);
    if (String.fromCharCode(...b.slice(0, 4)) !== 'STRM') throw new Error('not an effect file');
    const fps = v.getUint32(8, true), frames = v.getUint32(12, true), count = v.getUint32(16, true), layers = [];
    let o = 36;
    for (let l = 0; l < count; l++) {
        const textures = [], keys = [];
        let n = v.getUint32(o, true); o += 4;
        for (; n--; o += 128) { const s = b.subarray(o, o + 128), e = s.indexOf(0); textures.push(String.fromCharCode(...s.subarray(0, e < 0 ? 128 : e))); }
        n = v.getUint32(o, true); o += 4;
        for (; n--; o += 124) {
            const f = i => v.getFloat32(o + i * 4, true), many = (i, c) => Array.from({ length: c }, (_, k) => f(i + k));
            keys.push({ frame: v.getInt32(o, true), delta: v.getUint32(o + 4, true) === 1, pos: many(2, 2), xy: many(12, 8), pic: f(20), mode: v.getUint32(o + 84, true), delay: f(22), angle: f(23) / 1024 * 2 * Math.PI, color: many(24, 4), add: v.getUint32(o + 116, true) !== 6 });
        }
        layers.push({ textures, keys });
    }
    return { fps, frames, layers };
}

// A layer at one frame, as the client works it out: the last full key plus the last change times the frames since.
export function stateAt({ keys, textures }, frame) {
    let at = -1, by = -1, last = 0, lastFull = 0;
    keys.forEach((k, i) => { if (k.frame <= frame) { if (k.delta) by = i; else at = i; } last = Math.max(last, k.frame); if (!k.delta) lastFull = Math.max(lastFull, k.frame); });
    if (at < 0 || (by < 0 && last < frame)) return null;
    const k = keys[at], d = keys[by], t = frame - k.frame;
    if (by !== at + 1 || d.frame !== k.frame) return d && lastFull <= k.frame ? null : k;
    const sum = p => k[p].map((x, i) => x + d[p][i] * t), n = textures.length;
    const pic = d.mode === 1 ? k.pic + d.pic * t : d.mode === 2 ? Math.min(k.pic + d.delay * t, n - 1) : d.mode === 3 ? (k.pic + d.delay * t) % n : d.mode === 4 ? (k.pic - d.delay * t) % n : 0;
    return { pos: sum('pos'), xy: sum('xy'), color: sum('color'), angle: k.angle + d.angle * t, pic, add: k.add };
}

function tga(buf) {
    const v = new DataView(buf), b = new Uint8Array(buf), kind = b[2], w = v.getUint16(12, true), h = v.getUint16(14, true), size = b[16] >> 3;
    if ((kind !== 2 && kind !== 10) || size < 3) throw new Error('unknown picture');
    const px = new Uint8ClampedArray(w * h * 4), top = b[17] & 0x20;
    let o = 18 + b[0], left = 0, run = false, at = 0;
    for (let i = 0; i < w * h; i++) {
        if (kind === 10) { if (!left) { run = b[o] > 127; left = (b[o++] & 127) + 1; at = o; } else if (!run) at = o; } else at = o;
        const d = ((top ? i / w | 0 : h - 1 - (i / w | 0)) * w + i % w) * 4;
        px[d] = b[at + 2]; px[d + 1] = b[at + 1]; px[d + 2] = b[at]; px[d + 3] = size === 4 ? b[at + 3] : 255;
        left--; if (kind !== 10 || !run || !left) o = at + size;
    }
    return { w, h, px };
}
async function picture(path) {
    const res = await fetch(url(path));
    if (!res.ok) throw new Error(`${path} ${res.status}`);
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    let img;
    if (/\.tga$/i.test(path)) { const t = tga(await res.arrayBuffer()); c.width = t.w; c.height = t.h; img = new ImageData(t.px, t.w, t.h); }
    else { const p = await createImageBitmap(await res.blob()); c.width = p.width; c.height = p.height; g.drawImage(p, 0, 0); img = g.getImageData(0, 0, c.width, c.height); }
    // magenta and pure black are see-through in the game
    for (let i = 0; i < img.data.length; i += 4) { const [r, n, b] = img.data.subarray(i, i + 3); if ((r > 245 && n < 12 && b > 245) || (!r && !n && !b)) img.data[i + 3] = 0; }
    g.putImageData(img, 0, 0);
    return c;
}
const loaded = new Map(), pictures = new Map();
export function loadEffect(file) {
    if (!loaded.has(file)) loaded.set(file, (async () => {
        const res = await fetch(url(BASE + file));
        if (!res.ok) throw new Error(`${file} ${res.status}`);
        const fx = parseStr(await res.arrayBuffer()), dir = BASE + file.slice(0, file.lastIndexOf('/') + 1);
        await Promise.all(fx.layers.flatMap(l => l.textures.map(async (t, i) => {
            const path = dir + t.replace(/\\/g, '/');
            if (!pictures.has(path)) pictures.set(path, picture(path).catch(() => null));
            l.textures[i] = await pictures.get(path);
        })));
        return fx;
    })().catch(e => { loaded.delete(file); throw e; }));
    return loaded.get(file);
}

let tinted = null;
function tint(pic, [r, g, b]) {
    if (Math.min(r, g, b) > 250) return pic;
    tinted ||= document.createElement('canvas');
    tinted.width = pic.width; tinted.height = pic.height;
    const c = tinted.getContext('2d');
    c.drawImage(pic, 0, 0);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${[r, g, b].map(x => Math.max(0, Math.min(255, x | 0)))})`; c.fillRect(0, 0, pic.width, pic.height);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(pic, 0, 0);
    c.globalCompositeOperation = 'source-over';
    return tinted;
}
// Draw at `seconds`, with the character's feet at (x, y), `zoom` canvas pixels to a sprite pixel. high: the hat effect's height.
export function drawEffect(g, fx, seconds, x, y, zoom, high, wide = 0) {
    const frame = fx.frames ? (seconds * fx.fps) % fx.frames : 0;
    for (const l of fx.layers) {
        const s = l.keys.length && stateAt(l, frame), pic = s && l.textures[Math.max(0, s.pic | 0)];
        if (!pic || s.color[3] <= 1) continue;
        const cos = Math.cos(s.angle), sin = Math.sin(s.angle), P = [0, 1, 3].map(i => [s.xy[i] * cos - s.xy[4 + i] * sin, s.xy[i] * sin + s.xy[4 + i] * cos]);
        g.save();
        g.globalAlpha *= Math.min(1, s.color[3] / 255);
        if (s.add) g.globalCompositeOperation = 'lighter';
        g.translate(x + (s.pos[0] - 320 + wide * 7) * zoom, y + (s.pos[1] - 320 - high * 7) * zoom);
        g.transform((P[1][0] - P[0][0]) * zoom / pic.width, (P[1][1] - P[0][1]) * zoom / pic.width, (P[2][0] - P[0][0]) * zoom / pic.height, (P[2][1] - P[0][1]) * zoom / pic.height, P[0][0] * zoom, P[0][1] * zoom);
        g.drawImage(tint(pic, s.color), 0, 0);
        g.restore();
    }
}
