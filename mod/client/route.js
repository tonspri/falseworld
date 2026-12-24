// Falseworld v0.2.0: the animated route on the ground (v0.15.0: a smooth curve fixed to the ground, RO Classic Plus look).
//
// The client's navigation finds its path in a worker (PathFindingWorker.js) and posts back
// { type: 'pathResult', path: [{ x, y, isWarp? }, ...] } for the map you are on (to the target, or to the portal
// toward it). We listen to that worker's answers too, and draw the path ourselves through api.graphics.hook:
// cream chevrons with a glow every 0.55 cells that move forward at 1.4 cells a second, laid on the ground,
// fading in ahead of the player and out at the end. The client's own route pictures are made see-through
// (data/texture/ui/navigation_interface3/navi_grid*.tga), its gold target ring stays.

export const SPACING = 0.55;  // cells between chevrons (RO Classic Plus)
export const SPEED = 1.4;     // cells per second
export const AHEAD = 36;      // cells of route drawn ahead of the player
export const STEP = 0.1;      // the curve is sampled every 0.1 cell

// v0.15.0: the path is a curve, not a staircase. The worker's cells are thinned to the corners a straight walk can't
// skip (walk(x, y) says whether a cell can be walked; without it every cell is kept), the corners are rounded,
// and the curve is sampled evenly. A warp inside the map (isWarp) starts a new run.
export function runs(path, walk) {
    const out = [];
    let run = [];
    for (const p of path || []) {
        if (p.isWarp && run.length) { out.push(run); run = []; }
        run.push([p.x + 0.5, p.y + 0.5]);
    }
    if (run.length) out.push(run);
    return out.map(r => sample(round(chop(pull(r, walk))), STEP)).filter(r => r.length > 1);
}
// Extra points every `max` cells (3) along long straight stretches, counted back from each corner, so a bend's shape
// only depends on the points next to it (and stays the same while you walk toward it).
export function chop(p, max = 3) {
    const out = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
        const [ax, az] = p[i], [bx, bz] = p[i + 1], l = Math.hypot(bx - ax, bz - az), mid = [];
        for (let d = max; d < l - max * 0.5; d += max) mid.push([bx + (ax - bx) * d / l, bz + (az - bz) * d / l]);
        out.push(...mid.reverse(), p[i + 1]);
    }
    return out;
}

// Can you walk straight from a to b? Checked every quarter cell, and a little to each side, so the curve keeps
// clear of corners.
export function clear(a, b, walk) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4);
    for (let i = 1; i < n; i++) {
        const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
        for (const [ox, oy] of [[0, 0], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3]])
            if (!walk(Math.floor(x + ox), Math.floor(y + oy))) return false;
    }
    return true;
}
// The fewest points that still keep the walk on walkable cells ("string pulling"), looking at most 24 cells ahead.
// Worked from the goal backwards, so paths to the same goal share their points (and their chevrons) to the end.
export function pull(path, walk) {
    if (!walk || path.length < 3) return path;
    const r = path.slice().reverse(), out = [r[0]];
    for (let i = 0; i < r.length - 1;) {
        let j = i + 1;
        for (let k = Math.min(r.length - 1, i + 24); k > i + 1; k--) if (clear(r[i], r[k], walk)) { j = k; break; }
        out.push(r[j]);
        i = j;
    }
    return out.reverse();
}
// Rounded corners: Chaikin's corner cutting, 4 times. Each corner becomes an arc about a cell or two wide (like
// theirs); the ends stay where they are.
export function round(p, times = 4) {
    let r = p;
    for (let n = 0; n < times && r.length > 2; n++) {
        const out = [r[0]];
        for (let i = 0; i < r.length - 1; i++) {
            const [ax, az] = r[i], [bx, bz] = r[i + 1];
            if (i > 0) out.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25]);
            if (i < r.length - 2) out.push([ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
        }
        out.push(r.at(-1));
        r = out;
    }
    return r;
}
// Even steps along a polyline.
export function sample(r, step) {
    if (r.length < 2) return r;
    const out = [r[0]];
    let carry = 0;
    for (let i = 0; i < r.length - 1; i++) {
        const [x0, z0] = r[i], [x1, z1] = r[i + 1], l = Math.hypot(x1 - x0, z1 - z0);
        let d = step - carry;
        for (; d <= l; d += step) out.push([x0 + (x1 - x0) * d / l, z0 + (z1 - z0) * d / l]);
        carry = l - (d - step);
    }
    if (Math.hypot(out.at(-1)[0] - r.at(-1)[0], out.at(-1)[1] - r.at(-1)[1]) > step / 4) out.push(r.at(-1));
    return out;
}

// Where the player stands along the run: the arc length of the nearest point.
export function along(run, px, pz) {
    let best = Infinity, at = 0, s = 0;
    for (let i = 0; i < run.length - 1 && i < 800; i++) {
        const [x0, z0] = run[i], [x1, z1] = run[i + 1];
        const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / l2));
        const d = Math.hypot(x0 + dx * t - px, z0 + dz * t - pz);
        const l = Math.sqrt(l2);
        if (d < best) { best = d; at = s + l * t; }
        s += l;
    }
    return at;
}

// The chevrons to draw: [x, z, dirX, dirZ, alpha] for one run at time t (ms), from arc length `from`.
// Their places are counted back from the run's END, so when the client sends a new path to the same goal
// (about once a step) every chevron stays where it was on the ground. look: { spacing, speed } multipliers.
export function chevrons(run, from, t, look = {}) {
    const gap = SPACING * (look.spacing || 1), speed = SPEED * (look.speed ?? 1);
    const seg = [];
    let total = 0;
    for (let i = 0; i < run.length - 1; i++) {
        const l = Math.hypot(run[i + 1][0] - run[i][0], run[i + 1][1] - run[i][1]);
        seg.push(l);
        total += l;
    }
    const start = from + 0.45, end = Math.min(total - 0.3, from + AHEAD);
    const out = [];
    if (end <= start) return out;
    const phase = ((t / 1000) * speed) % gap;   // grows with time: the chevrons move toward the goal
    let i = 0, s0 = 0;
    // s = total - k * gap + phase, for the k that land between start and end, in order
    for (let s = total - Math.floor((total - start + phase) / gap) * gap + phase; s <= end; s += gap) {
        if (s < start) continue;
        while (i < seg.length - 1 && s0 + seg[i] < s) { s0 += seg[i]; i++; }
        const f = seg[i] ? (s - s0) / seg[i] : 0;
        const [x0, z0] = run[i], [x1, z1] = run[i + 1];
        // the direction over about half a cell, so a chevron turns with the curve
        const a = run[Math.max(0, i - 2)], b = run[Math.min(run.length - 1, i + 3)];
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        const fadeIn = Math.min(1, (s - start) / (gap * 2)), fadeOut = Math.min(1, (end - s) / (gap * 3), (total - s) / (gap * 3));
        out.push([x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, dx / l, dz / l, Math.max(0, Math.min(fadeIn, fadeOut))]);
    }
    return out;
}

const VS = `#version 300 es
precision highp float;
in vec3 aPos; in vec4 aColor;
uniform mat4 uModelViewMat; uniform mat4 uProjectionMat;
out vec4 vColor;
void main() { vColor = aColor; gl_Position = uProjectionMat * uModelViewMat * vec4(aPos, 1.0); }`;
const FS = `#version 300 es
precision highp float;
in vec4 vColor; out vec4 fragColor;
void main() { if (vColor.a < 0.01) discard; fragColor = vColor; }`;

// RO Classic Plus: chunky cream-yellow chevrons with a soft glow, no dark outline.
export const CORE = [0.965, 0.886, 0.478];   // #f6e27a
export const GLOW = [1.0, 0.85, 0.35];

// Triangles (x, y, z, r, g, b, a per vertex) for the chevrons: the glow first (drawn added), then the cores.
// height(x, z) is the ground's y (up is negative). look: { size, opacity, color: [r, g, b] }.
export function geometry(list, height, look = {}) {
    const glow = [], core = [], k = look.size || 1, op = look.opacity ?? 1, c = look.color || CORE;
    const band = (out, x0, z0, x1, z1, w, col, al) => {
        const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, px = -dz / l * w, pz = dx / l * w;
        // a little past both ends, so the two arms meet in a point
        const ex = dx / l * w * 0.6, ez = dz / l * w * 0.6;
        const ax = x0 - ex, az = z0 - ez, bx = x1 + ex, bz = z1 + ez;
        const ya = height(ax, az) - 0.15, yb = height(bx, bz) - 0.15;   // lifted, so bends in the ground don't cover it
        const v = [[ax + px, ya, az + pz], [bx + px, yb, bz + pz], [bx - px, yb, bz - pz], [ax - px, ya, az - pz]];
        for (const i of [0, 1, 2, 0, 2, 3]) out.push(...v[i], col[0], col[1], col[2], al);
    };
    for (const [x, z, ux, uz, a] of list) {
        if (a <= 0) continue;
        const nx = -uz, nz = ux;
        // wide and flat like theirs: about 115 degrees at the tip, 1.2 cells across
        const tip = [x + ux * 0.15 * k, z + uz * 0.15 * k];
        const arms = [1, -1].map(side => [x - ux * 0.23 * k + nx * 0.6 * k * side, z - uz * 0.23 * k + nz * 0.6 * k * side]);
        for (const [bx, bz] of arms) band(glow, bx, bz, tip[0], tip[1], 0.2 * k, GLOW, 0.22 * a * op);
        for (const [bx, bz] of arms) band(core, bx, bz, tip[0], tip[1], 0.09 * k, c, a * op);
    }
    return { glow: new Float32Array(glow), core: new Float32Array(core) };
}

// path: the latest worker answer; active(): whether the client still shows a route (checked by the caller).
export function createRoute(api, { active, look = () => ({}) }) {
    let path = null, built = null, alt = null, program = null, buffer = null, glState = null;
    const height = (x, z) => (alt && typeof alt.cellHeight === 'function') ? -alt.cellHeight(x - 0.5, z - 0.5) : 0;
    const walk = () => (alt && typeof alt.cellType === 'function' && alt.TYPE ? (x, y) => !!(alt.cellType(x, y) & alt.TYPE.WALKABLE) : null);

    // Listen to the client's pathfinding worker. It is made when the navigation window opens, after us.
    const Native = window.Worker;
    let Spy = null;
    if (typeof Native === 'function') {
        Spy = class extends Native {
            constructor(url, opts) {
                super(url, opts);
                if (/PathFindingWorker/i.test(String(url))) this.addEventListener('message', e => {
                    const d = e.data;
                    if (d && d.type === 'pathResult' && Array.isArray(d.path)) { if (!keep(d.path)) built = null; path = d.path; }
                });
            }
        };
        window.Worker = Spy;
    }

    // A new answer to the same goal while the player still stands on the curve keeps the curve we have: equal
    // paths the worker picks differently, or the last straight piece swinging round with the player's cell,
    // would otherwise move every chevron a little each step.
    let me = null;
    function keep(next) {
        const end = next.at(-1), old = built?.at(-1)?.at(-1);
        if (!built || !end || !old || !me || Math.hypot(end.x + 0.5 - old[0], end.y + 0.5 - old[1]) > 0.01 || built.length !== next.filter(p => p.isWarp).length + 1) return false;
        const r = built[0], at = along(r, me[0], me[1]);
        let i = 0, s = 0;
        for (; i < r.length - 1 && s < at; i++) s += Math.hypot(r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]);
        return Math.hypot(r[i][0] - me[0], r[i][1] - me[1]) < 1;
    }
    function render(stage, ctx) {
        if (stage !== 'models' || !path || !path.length || !ctx.player || !active()) return;
        const { gl, modelView: mv, projection } = ctx;
        if (typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return;
        built ||= runs(path, walk());
        const px = ctx.player[0] + 0.5, pz = ctx.player[1] + 0.5;
        me = [px, pz];
        const t = performance.now(), L = look();
        const list = [];
        for (const run of built) {
            const from = run === built[0] ? along(run, px, pz) : -0.45;
            list.push(...chevrons(run, from, t, L));
            if (list.length > 90) break;
        }
        if (!list.length) return;
        const data = geometry(list, height, L);
        if (!program) program = ctx.createProgram(VS, FS);
        if (!program) return;
        if (!buffer) buffer = gl.createBuffer();
        const at = program.attribute || {};
        if (at.aPos === undefined) return;
        {   // read every frame: the stages before ours may change it
            glState = { offset: gl.isEnabled(gl.POLYGON_OFFSET_FILL), depth: gl.isEnabled(gl.DEPTH_TEST), blend: gl.isEnabled(gl.BLEND), cull: gl.isEnabled(gl.CULL_FACE), depthMask: gl.getParameter(gl.DEPTH_WRITEMASK),
                src: gl.getParameter(gl.BLEND_SRC_RGB), dst: gl.getParameter(gl.BLEND_DST_RGB), srcA: gl.getParameter(gl.BLEND_SRC_ALPHA), dstA: gl.getParameter(gl.BLEND_DST_ALPHA) };
        }
        gl.useProgram(program);
        gl.uniformMatrix4fv(program.uniform.uModelViewMat, false, mv);
        gl.uniformMatrix4fv(program.uniform.uProjectionMat, false, projection);
        gl.enable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -4);
        for (const [part, dst] of [[data.glow, gl.ONE], [data.core, gl.ONE_MINUS_SRC_ALPHA]]) {
            if (!part.length) continue;
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, part, gl.DYNAMIC_DRAW);
            for (const a of [at.aPos, at.aColor]) { gl.enableVertexAttribArray(a); gl.vertexAttribDivisor(a, 0); }
            gl.vertexAttribPointer(at.aPos, 3, gl.FLOAT, false, 28, 0);
            gl.vertexAttribPointer(at.aColor, 4, gl.FLOAT, false, 28, 12);
            gl.blendFunc(gl.SRC_ALPHA, dst);
            gl.drawArrays(gl.TRIANGLES, 0, part.length / 7);
        }
        if (!glState.depth) gl.disable(gl.DEPTH_TEST);
        if (!glState.offset) gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.depthMask(glState.depthMask);
        if (glState.cull) gl.enable(gl.CULL_FACE);
        if (!glState.blend) gl.disable(gl.BLEND);
        gl.blendFuncSeparate(glState.src, glState.dst, glState.srcA, glState.dstA);
        for (const a of [at.aPos, at.aColor]) gl.disableVertexAttribArray(a);
    }
    function free(gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        buffer = program = null;
        glState = null;
        alt = null;
        path = built = null;   // a new map: the client sends a new path for it
    }

    let unhook = null;
    if (typeof api.graphics?.hook === 'function')
        unhook = api.graphics.hook({ name: 'Falseworld route', init(gl, map) { alt = map ? map.altitude : null; }, render, free });

    return {
        get path() { return path; },
        clear() { path = built = null; },
        dispose() {
            if (typeof unhook === 'function') unhook();
            if (Spy && window.Worker === Spy) window.Worker = Native;
        },
    };
}
