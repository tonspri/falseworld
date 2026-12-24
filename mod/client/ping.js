// Falseworld v0.15.0: pings as in RO Classic Plus. Middle click (or the key set in the mod's settings) on the ground
// marks that spot: a light pillar with a pin on it and a ring at its foot for about 3 s, a dot on the minimap, and
// "<you> : Look here" in chat. Hold the button or move the mouse while it is down for the ping wheel (Look here,
// Danger, Go here, On my way). More than 3 pings in 4 s: "Too many pings. Wait a moment before pinging again."
// Shown on your own screen only: the server has no way to send a ping to your party.
import { NO_CURSOR } from './cursor.js';

export const KINDS = [
    { id: 'look', label: 'Look here', color: [80, 220, 255] },
    { id: 'danger', label: 'Danger', color: [255, 90, 80] },
    { id: 'go', label: 'Go here', color: [120, 230, 120] },
    { id: 'way', label: 'On my way', color: [255, 210, 90] },
];
const LIFE = 3200;   // ms
export const LIMIT = { count: 3, within: 4000 };

// ---- 4x4 matrices, column-major as WebGL keeps them ----
export function mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = s;
    }
    return o;
}
export function invert(m) {
    const [a00, a01, a02, a03, a10, a11, a12, a13, a20, a21, a22, a23, a30, a31, a32, a33] = m;
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11;
    const b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12, b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30;
    const b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    const det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;
    if (!det) return null;
    const d = 1 / det;
    return new Float32Array([
        (a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d,
        (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d,
        (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d,
        (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]);
}
const apply = (m, [x, y, z]) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; };

// The ground point under the screen point (nx, ny in -1..1): walk the ray from the near plane until it goes below
// the ground. ground(x, z) is the ground's y (up is negative). Null when it never meets the ground.
export function pick(pmv, nx, ny, ground) {
    const inv = invert(pmv);
    if (!inv) return null;
    const a = apply(inv, [nx, ny, -1]), b = apply(inv, [nx, ny, 1]);
    let prev = null;
    for (let i = 0; i <= 600; i++) {
        const t = i / 600, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const below = p[1] >= ground(p[0], p[2]);
        if (below) {
            if (!prev) return [p[0], p[2]];
            // then halve the step between the last point above and the first below, 20 times
            let lo = prev, hi = p;
            for (let k = 0; k < 20; k++) {
                const m = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
                if (m[1] >= ground(m[0], m[2])) hi = m; else lo = m;
            }
            return [hi[0], hi[2]];
        }
        prev = p;
    }
    return null;
}
// Which wheel slice a drag points to: 0 Look here (up), 1 Danger (right), 2 Go here (down), 3 On my way (left);
// -1 in the middle (cancel).
export function slice(dx, dy) {
    if (Math.hypot(dx, dy) < 18) return -1;
    const a = Math.atan2(dx, -dy);   // 0 up, clockwise
    return ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4;
}
// Pings are limited: true when one more is allowed at time now (times: the last pings).
export function allowed(times, now) {
    while (times.length && now - times[0] > LIMIT.within) times.shift();
    return times.length < LIMIT.count;
}

const CSS = `:host { all: initial; } ${NO_CURSOR}
canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 40; }
.wheel { position: fixed; z-index: 9990; width: 190px; height: 190px; margin: -95px 0 0 -95px; pointer-events: none; }
.wheel i { position: absolute; left: 50%; top: 50%; width: 92px; margin: -14px 0 0 -46px; padding: 6px 0; text-align: center; border-radius: 14px; background: rgba(22,27,31,.88); border: 1px solid #3a3f47; color: #e6e8ec; font: 600 12px "Segoe UI", sans-serif; font-style: normal; transition: transform .08s; }
.wheel i.on { border-color: currentColor; transform: scale(1.12); }
.wheel b { position: absolute; left: 50%; top: 50%; width: 30px; height: 30px; margin: -15px; border-radius: 50%; border: 2px solid rgba(255,255,255,.5); background: rgba(22,27,31,.7); }`;

export function createPing(api, comp, { key = () => 'Middle Click', on = () => true } = {}) {
    let gl = null, pmv = null, alt = null, view = null;
    const pings = [], times = [];
    const ground = (x, z) => (alt && typeof alt.cellHeight === 'function' ? -alt.cellHeight(x - 0.5, z - 0.5) : 0);

    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style><canvas></canvas><div class="wheel" hidden><b></b>${KINDS.map((k, i) => `<i style="color:rgb(${k.color});transform:translate(${[0, 62, 0, -62][i]}px,${[-62, 0, 62, 0][i]}px)">${k.label}</i>`).join('')}</div>`;
    document.body.append(host);
    const cv = root.querySelector('canvas'), g = cv.getContext('2d'), wheel = root.querySelector('.wheel');
    const dot = document.createElement('div');
    dot.style.cssText = 'position:fixed;z-index:9000;width:8px;height:8px;margin:-4px;border-radius:50%;background:#ff3b3b;box-shadow:0 0 0 2px #fff,0 0 6px #ff3b3b;pointer-events:none;display:none';
    document.body.append(dot);

    // the minimap: watch where the game draws the map picture into it, to place our dot the same way
    let mini = null, miniCv = null;
    function watchMini() {
        const c = comp('MiniMapV2'), canvas = c?.root.querySelector('canvas');
        if (!canvas || canvas === miniCv) return;
        miniCv = canvas;
        const ctx = canvas.getContext('2d'), draw = ctx.drawImage;
        ctx.drawImage = function (...a) {
            if (a.length === 9 && a[7] === 128) mini = { sx: a[1], sy: a[2], sw: a[3], sh: a[4] };
            else if (a.length === 5 && a[3] === 128 && a[4] === 128) mini = { full: true };
            return draw.apply(this, a);
        };
    }
    function miniAt(x, z) {   // cell -> the minimap canvas's pixel (0..128), as the game's own projection
        if (!mini || !alt?.width) return null;
        const W = alt.width(), H = alt.height(), M = Math.max(W, H), ol = 128 / M, tl = (M - W) / 2 * ol, el = (H - M) / 2 * ol;
        const ix = tl + x * ol, iy = el + 128 - z * ol;
        if (mini.full) return [ix, iy];
        return [(ix * 4 - mini.sx) * 128 / mini.sw, (iy * 4 - mini.sy) * 128 / mini.sh];
    }

    function screen([x, y, z]) {
        if (!pmv || !view) return null;
        const p = apply(pmv, [x, y, z]);
        if (p[3] <= 0) return null;
        return [view.left + (p[0] + 1) / 2 * view.width, view.top + (1 - p[1]) / 2 * view.height];
    }
    function say(text, color) {
        const chat = comp('ChatBox'), box = chat?.root.querySelector('.contentwrapper .content:not([style*="none"])') || chat?.root.querySelector('.contentwrapper .content');
        if (!box) return;
        const line = document.createElement('div');
        line.textContent = text;
        line.style.color = color;
        box.append(line);
        box.scrollTop = box.scrollHeight;
    }
    function ping(x, z, kind = KINDS[0]) {
        const now = performance.now();
        if (!allowed(times, now)) return say('Too many pings. Wait a moment before pinging again.', '#ff6b6b');
        times.push(now);
        pings.push({ x, z, kind, t: now });
        const me = api.snapshot()?.player?.name || 'You';
        say(`${me} : ${kind.label}`, `rgb(${kind.color})`);
        if (!frame) frame = requestAnimationFrame(paint);
    }
    let frame = 0;
    function paint() {
        frame = 0;
        const W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1;
        if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, W, H);
        const now = performance.now();
        for (let i = pings.length - 1; i >= 0; i--) if (now - pings[i].t > LIFE) pings.splice(i, 1);
        dot.style.display = 'none';
        for (const p of pings) {
            const age = (now - p.t) / LIFE, fade = Math.min(1, (1 - age) * 4), grow = Math.min(1, age * 8), [r, gg, b] = p.kind.color;
            const y = ground(p.x, p.z), foot = screen([p.x, y, p.z]), top = screen([p.x, y - 9, p.z]);
            if (!foot || !top) continue;
            g.globalCompositeOperation = 'lighter';
            // the ring at its foot
            const ring = [];
            for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2, s = screen([p.x + Math.cos(a) * 0.9 * grow, y, p.z + Math.sin(a) * 0.9 * grow]); if (s) ring.push(s); }
            g.lineWidth = 3; g.strokeStyle = `rgba(${r},${gg},${b},${0.8 * fade})`;
            g.beginPath(); ring.forEach(([sx, sy], k) => (k ? g.lineTo(sx, sy) : g.moveTo(sx, sy))); g.stroke();
            const glow = g.createRadialGradient(foot[0], foot[1], 0, foot[0], foot[1], 34);
            glow.addColorStop(0, `rgba(${r},${gg},${b},${0.75 * fade})`); glow.addColorStop(1, `rgba(${r},${gg},${b},0)`);
            g.fillStyle = glow; g.beginPath(); g.ellipse(foot[0], foot[1], 34, 20, 0, 0, Math.PI * 2); g.fill();
            // the pillar
            const h = (foot[1] - top[1]) * grow, w = 7;
            const beam = g.createLinearGradient(0, foot[1], 0, foot[1] - h);
            beam.addColorStop(0, `rgba(${r},${gg},${b},${0.9 * fade})`); beam.addColorStop(1, `rgba(${r},${gg},${b},0)`);
            g.fillStyle = beam; g.fillRect(foot[0] - w / 2, foot[1] - h, w, h);
            g.fillStyle = `rgba(255,255,255,${0.7 * fade})`; g.fillRect(foot[0] - 1, foot[1] - h * 0.8, 2, h * 0.8);
            // the pin, floating on the pillar
            g.globalCompositeOperation = 'source-over';
            const py = foot[1] - h * 0.62 + Math.sin(now / 300) * 3;
            g.fillStyle = `rgba(255,255,255,${fade})`; g.beginPath(); g.arc(foot[0], py, 9, 0, Math.PI * 2); g.fill();
            g.fillStyle = `rgba(214,40,40,${fade})`; g.beginPath(); g.arc(foot[0], py, 6.5, 0, Math.PI * 2); g.fill();
            g.fillStyle = `rgba(255,255,255,${fade})`; g.beginPath(); g.arc(foot[0], py, 2.6, 0, Math.PI * 2); g.fill();
            // the minimap dot (the newest ping)
            const m = miniAt(p.x - 0.5, p.z - 0.5), rect = miniCv?.getBoundingClientRect();
            if (m && rect?.width && m[0] >= 0 && m[0] <= 128 && m[1] >= 0 && m[1] <= 128) {
                dot.style.display = '';
                dot.style.left = `${rect.left + m[0] / 128 * rect.width}px`; dot.style.top = `${rect.top + m[1] / 128 * rect.height}px`;
                dot.style.background = `rgb(${p.kind.color})`;
            }
        }
        if (pings.length) frame = requestAnimationFrame(paint);
    }

    // ---- input: the game's canvas only, so clicks on windows never ping ----
    const isKey = e => on() && key() !== 'Middle Click' && e.key && e.key.toLowerCase() === key().toLowerCase();
    let down = null, mouse = [0, 0];
    const at = (cx, cy) => {
        if (!pmv || !view) return null;
        const hit = pick(pmv, (cx - view.left) / view.width * 2 - 1, 1 - (cy - view.top) / view.height * 2, ground);
        return hit && Number.isFinite(hit[0]) ? hit : null;
    };
    const onGame = e => gl && e.target === gl.canvas;
    function press(e) {
        if (e.button !== 1 || !on() || key() !== 'Middle Click' || !onGame(e)) return;
        e.preventDefault();
        watchMini();
        down = { x: e.clientX, y: e.clientY, t: performance.now(), hit: at(e.clientX, e.clientY), wheel: false };
    }
    function move(e) {
        mouse = [e.clientX, e.clientY];
        if (!down) return;
        const dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!down.wheel && (Math.hypot(dx, dy) > 12 || performance.now() - down.t > 300)) { down.wheel = true; wheel.hidden = false; wheel.style.left = `${down.x}px`; wheel.style.top = `${down.y}px`; }
        if (down.wheel) { const s = slice(dx, dy); wheel.querySelectorAll('i').forEach((el, i) => el.classList.toggle('on', i === s)); }
    }
    function release(e) {
        if (!down || e.button !== 1) return;
        const d = down; down = null; wheel.hidden = true;
        if (!d.hit) return;
        if (!d.wheel) return ping(d.hit[0], d.hit[1]);
        const s = slice(e.clientX - d.x, e.clientY - d.y);
        if (s >= 0) ping(d.hit[0], d.hit[1], KINDS[s]);
    }
    const timer = setInterval(() => { if (down && !down.wheel) move({ clientX: mouse[0], clientY: mouse[1] }); }, 100);   // holding still opens the wheel too
    function keydown(e) {
        const at0 = e.composedPath()[0];   // the field itself: windows sit in shadow roots, where e.target is only the host
        if (!isKey(e) || e.repeat || /input|textarea/i.test(at0?.tagName) || at0?.isContentEditable) return;
        watchMini();
        const hit = at(mouse[0], mouse[1]);
        if (hit) ping(hit[0], hit[1]);
    }
    const noMenu = e => { if (e.button === 1 && onGame(e)) e.preventDefault(); };   // no auto-scroll on middle click
    addEventListener('pointerdown', press, true);
    addEventListener('mousedown', noMenu, true);
    addEventListener('pointermove', move, true);
    addEventListener('pointerup', release, true);
    addEventListener('keydown', keydown, true);

    let unhook = null;
    if (typeof api.graphics?.hook === 'function') unhook = api.graphics.hook({
        name: 'Falseworld ping',
        init(context, map) { alt = map ? map.altitude : null; },
        render(stage, ctx) {
            if (stage !== 'models') return;
            gl = ctx.gl;
            pmv = mul(ctx.projection, ctx.modelView);
            view = gl.canvas.getBoundingClientRect();
            if (pings.length && !frame) frame = requestAnimationFrame(paint);
        },
        free() { alt = null; pings.length = 0; },
    });
    return {
        ping,
        dispose() {
            cancelAnimationFrame(frame); clearInterval(timer); if (typeof unhook === 'function') unhook();
            removeEventListener('pointerdown', press, true); removeEventListener('mousedown', noMenu, true); removeEventListener('pointermove', move, true);
            removeEventListener('pointerup', release, true); removeEventListener('keydown', keydown, true);
            host.remove(); dot.remove();
        },
    };
}
