// Falseworld v0.4.0: the player frame's portrait, drawn from the game's own head sprite and hair palette.
// The files are fetched same-origin from the game's asset server (nothing of the game's is shipped): their paths
// are Korean folder names, which the server wants as CP949 bytes, each byte percent-encoded as its Latin-1 character.

// CP949 bytes, written as Latin-1 characters.
const KO = {
    human: 'ÀÎ°£Á·',   // 인간족
    doram: 'µµ¶÷Á·',   // 도람족
    head: '¸Ó¸®Åë',    // 머리통
    hair: '¸Ó¸®',                // 머리
    male: '³²',                            // 남
    female: '¿©',                          // 여
};
const enc = p => p.split('/').map(s => [...s].map(ch => encodeURIComponent(ch)).join('')).join('/');

// Where the head sprite and its hair colour palette are, for sex (1 male, 0 female), hair style and colour.
export function headPaths({ sex, hair, color, doram }) {
    const s = sex === 1 ? KO.male : KO.female;
    const race = doram ? KO.doram : KO.human;
    const head = `/data/sprite/${enc(`${race}/${KO.head}/${s}/${hair}_${s}`)}`;
    const pal = color > 0 && !doram ? `/data/palette/${enc(`${KO.hair}/${KO.hair}${hair}_${s}_${color}`)}.pal` : null;
    return { spr: `${head}.spr`, act: `${head}.act`, pal };
}

export function parseSpr(buf, palOver) {
    const v = new DataView(buf);
    if (v.getUint8(0) !== 0x53 || v.getUint8(1) !== 0x50) throw new Error('not an SPR');
    const ver = v.getUint8(3) * 10 + v.getUint8(2);
    let o = 4;
    const nIdx = v.getUint16(o, true); o += 2;
    const nRgba = ver >= 20 ? v.getUint16(o, true) : 0; if (ver >= 20) o += 2;
    const pal = palOver && palOver.length >= 1024 ? palOver : new Uint8Array(buf, buf.byteLength - 1024, 1024);
    const frames = [];
    for (let i = 0; i < nIdx; i++) {
        const w = v.getUint16(o, true), h = v.getUint16(o + 2, true); o += 4;
        const px = new Uint8ClampedArray(w * h * 4);
        const put = (p, c) => { px[p * 4] = pal[c * 4]; px[p * 4 + 1] = pal[c * 4 + 1]; px[p * 4 + 2] = pal[c * 4 + 2]; px[p * 4 + 3] = 255; };
        if (ver >= 21) {   // run-length: a 0 is followed by how many transparent pixels
            const size = v.getUint16(o, true); o += 2;
            let p = 0;
            for (let end = o + size; o < end;) {
                const c = v.getUint8(o++);
                if (c === 0) { p += v.getUint8(o++) || 1; continue; }
                put(p++, c);
            }
        } else for (let p = 0; p < w * h; p++) { const c = v.getUint8(o++); if (c) put(p, c); }
        frames.push({ w, h, px });
    }
    for (let i = 0; i < nRgba; i++) {   // stored ABGR, bottom row first
        const w = v.getInt16(o, true), h = v.getInt16(o + 2, true); o += 4;
        const px = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const s = o + ((h - 1 - y) * w + x) * 4, d = (y * w + x) * 4;
            px[d] = v.getUint8(s + 3); px[d + 1] = v.getUint8(s + 2); px[d + 2] = v.getUint8(s + 1); px[d + 3] = v.getUint8(s);
        }
        o += w * h * 4;
        frames.push({ w, h, px });
    }
    return { ver, nIdx, frames };
}

// The first motion of the first action (standing, facing you): its layers, with everything the game applies to them.
export function firstMotion(buf) {
    const v = new DataView(buf);
    if (v.getUint8(0) !== 0x41 || v.getUint8(1) !== 0x43) throw new Error('not an ACT');
    const ver = v.getUint8(3) * 10 + v.getUint8(2);
    let o = 4 + 2 + 10;
    const nMo = v.getUint32(o, true); o += 4;
    if (!nMo) return [];
    o += 32;
    const nL = v.getUint32(o, true); o += 4;
    const layers = [];
    for (let l = 0; l < nL; l++) {
        const L = { x: v.getInt32(o, true), y: v.getInt32(o + 4, true), spr: v.getInt32(o + 8, true), mirror: v.getUint32(o + 12, true) !== 0, type: 0, color: [255, 255, 255, 255], sx: 1, sy: 1, angle: 0 };
        o += 16;
        if (ver >= 20) {
            L.color = [0, 1, 2, 3].map(i => v.getUint8(o + i));
            L.sx = L.sy = v.getFloat32(o + 4, true); o += 8;
            if (ver >= 24) { L.sy = v.getFloat32(o, true); o += 4; }
            L.angle = v.getInt32(o, true); L.type = v.getUint32(o + 4, true); o += 8;
            if (ver >= 25) o += 8;
        }
        layers.push(L);
    }
    return layers;
}

// v0.13.0: the layers put together the way the game does (scale, turn, mirror, tint, see-through), pixel by pixel so
// nothing is blended soft. -> { w, h, px } (RGBA), or null when there is nothing to see.
export function compose(spr, layers) {
    const parts = [];
    for (const L of layers) {
        const fr = L.spr < 0 ? null : spr.frames[L.spr + (L.type === 1 ? spr.nIdx : 0)];
        const sx = Math.abs(L.sx ?? 1), sy = Math.abs(L.sy ?? 1), color = L.color || [255, 255, 255, 255];
        if (!fr || !fr.w || !fr.h || !sx || !sy || !color[3]) continue;
        const rad = (L.angle || 0) * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
        const bw = (Math.abs(cos) * fr.w * sx + Math.abs(sin) * fr.h * sy) / 2, bh = (Math.abs(sin) * fr.w * sx + Math.abs(cos) * fr.h * sy) / 2;
        const flip = (L.mirror ? -1 : 1) * ((L.sx ?? 1) < 0 ? -1 : 1);
        const cx = L.x + flip * (fr.w % 2) / 2, cy = L.y + (fr.h % 2) / 2;   // odd sizes sit on whole pixels
        parts.push({ fr, sx, sy, color, cos, sin, flip, cx, cy, x0: Math.floor(cx - bw), x1: Math.ceil(cx + bw), y0: Math.floor(cy - bh), y1: Math.ceil(cy + bh) });
    }
    if (!parts.length) return null;
    const X = Math.max(-1024, Math.min(...parts.map(p => p.x0))), Y = Math.max(-1024, Math.min(...parts.map(p => p.y0)));
    const w = Math.min(1024, Math.max(...parts.map(p => p.x1))) - X, h = Math.min(1024, Math.max(...parts.map(p => p.y1))) - Y;
    if (w <= 0 || h <= 0) return null;
    const px = new Uint8ClampedArray(w * h * 4);
    for (const p of parts) for (let y = Math.max(p.y0, Y); y < Math.min(p.y1, Y + h); y++) for (let x = Math.max(p.x0, X); x < Math.min(p.x1, X + w); x++) {
        const dx = x + 0.5 - p.cx, dy = y + 0.5 - p.cy;
        const u = Math.floor(p.flip * (p.cos * dx + p.sin * dy) / p.sx + p.fr.w / 2 + 1e-6), v = Math.floor((p.cos * dy - p.sin * dx) / p.sy + p.fr.h / 2 + 1e-6);
        if (u < 0 || v < 0 || u >= p.fr.w || v >= p.fr.h) continue;
        const s = (v * p.fr.w + u) * 4, d = ((y - Y) * w + x - X) * 4;
        const a = p.fr.px[s + 3] / 255 * p.color[3] / 255;
        if (!a) continue;
        const under = px[d + 3] / 255 * (1 - a), all = a + under;
        for (let i = 0; i < 3; i++) px[d + i] = (p.fr.px[s + i] * p.color[i] / 255 * a + px[d + i] * under) / all;
        px[d + 3] = all * 255;
    }
    // crop to what can be seen (a faint glow does not count, unless it is all there is)
    for (const least of [40, 1]) {
        let x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] >= least) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        if (x1 < 0) continue;
        const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = new Uint8ClampedArray(cw * ch * 4);
        for (let y = 0; y < ch; y++) out.set(px.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x1 + 1) * 4), y * cw * 4);
        return { w: cw, h: ch, px: out };
    }
    return null;
}

// Draw the sprite into a canvas: scaled up by a whole number so it stays sharp, centred, and scaled down when it is
// larger than the canvas. fit: every head the same size (any factor), for grids where sizes must match.
export function drawHead(canvas, spr, layers, fit = false) {
    const art = compose(spr, layers);
    if (!art) return false;
    const work = document.createElement('canvas');
    work.width = art.w; work.height = art.h;
    work.getContext('2d').putImageData(new ImageData(art.px, art.w, art.h), 0, 0);
    const f = Math.min(canvas.width * 0.86 / art.w, canvas.height * 0.86 / art.h), k = fit || f < 1 ? f : Math.floor(f);
    const out = canvas.getContext('2d');
    out.clearRect(0, 0, canvas.width, canvas.height);
    out.imageSmoothingEnabled = f < 1;
    out.drawImage(work, Math.round((canvas.width - art.w * k) / 2), Math.round((canvas.height - art.h * k) / 2 + canvas.height * 0.04), Math.round(art.w * k), Math.round(art.h * k));
    return true;
}

// Fetch and draw. look: { sex, hair, color, doram }. Resolves true when drawn.
export async function portrait(canvas, look, fit = false) {
    const p = headPaths(look);
    try {
        const [a, b, c] = await Promise.all([fetch(p.spr), fetch(p.act), p.pal ? fetch(p.pal).catch(() => null) : null]);
        if (!a.ok || !b.ok) return false;
        const pal = c && c.ok ? new Uint8Array(await c.arrayBuffer()) : null;
        return drawHead(canvas, parseSpr(await a.arrayBuffer(), pal), firstMotion(await b.arrayBuffer()), fit);
    } catch { return false; }
}
