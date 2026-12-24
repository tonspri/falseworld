// Falseworld v0.17.0: the gray map. Every cell of the map in one flat colour (where you can walk, where you can't),
// with thin lines between the cells, drawn over the game's own ground from the map's walk data. No GRF is needed.
// Hide scenery leaves out trees and buildings; characters, monsters and skill effects stay.
export const PRESETS = {   // walkable, blocked, grid lines
    tactical: ['#a3a5b5', '#263436', '#bcbecb'],
    classic: ['#9d9d9d', '#3a3a3a', '#b4b4b4'],
    contrast: ['#dfe3da', '#0b0b0b', '#8f938b'],
    warm: ['#b59c7d', '#46331f', '#cbb698'],
};
export const PRESET_NAMES = [['tactical', 'Tactical'], ['classic', 'Classic gray'], ['contrast', 'High contrast'], ['warm', 'Warm stone'], ['custom', 'Custom']];
export const GRAY_DEFAULTS = { grayOn: false, grayGrid: true, grayHide: true, grayWalk: PRESETS.tactical[0], grayBlock: PRESETS.tactical[1], grayLine: PRESETS.tactical[2], grayCustom: ['#a01818', '#2b1414', '#c04a4a'] };
const KEYS = ['grayWalk', 'grayBlock', 'grayLine'];
export const colours = own => KEYS.map(k => own.get(k));
export const presetOf = own => Object.keys(PRESETS).find(p => PRESETS[p].join() === colours(own).join()) || 'custom';
export const setPreset = (own, name) => (PRESETS[name] || own.get('grayCustom')).forEach((c, i) => own.set(KEYS[i], c));
// a colour picked by hand is the player's own set, kept for when they come back to Custom
export function setColour(own, key, v) { own.set(key, v); if (presetOf(own) === 'custom') own.set('grayCustom', colours(own)); }

// The map's cells for the shader: a w by 2h picture; its lower half has the four corner heights of each cell, its
// upper half whether you can walk there. walls: triangles (x, y, z) between neighbours at different heights.
export function cells(alt) {
    const w = alt.width(), h = alt.height(), data = new Float32Array(w * h * 8), walls = [];
    const at = (x, y, u, v) => -alt.cellHeight(x + u - 0.5, y + v - 0.5), E = 0.9999;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        data[i] = at(x, y, 0, 0); data[i + 1] = at(x, y, E, 0); data[i + 2] = at(x, y, 0, E); data[i + 3] = at(x, y, E, E);
        data[w * h * 4 + i] = alt.cellType(x, y) & alt.TYPE.WALKABLE ? 1 : 0;
    }
    const wall = (x0, z0, a0, b0, x1, z1, a1, b1) => { if (Math.abs(a0 - b0) > 0.02 || Math.abs(a1 - b1) > 0.02) walls.push(x0, a0, z0, x1, a1, z1, x1, b1, z1, x0, a0, z0, x1, b1, z1, x0, b0, z0); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (x + 1 < w) { const j = i + 4; wall(x + 1, y, data[i + 1], data[j], x + 1, y + 1, data[i + 3], data[j + 2]); }
        if (y + 1 < h) { const j = i + w * 4; wall(x, y + 1, data[i + 2], data[j], x + 1, y + 1, data[i + 3], data[j + 1]); }
    }
    return { w, h, data, walls: new Float32Array(walls) };
}

const VS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 aWall; uniform mat4 uModelViewMat, uProjectionMat; uniform sampler2D uCells; uniform ivec2 uSize; uniform bool uWall;
out vec2 vAt; flat out float vWalk;
void main() {
    vec3 p = aWall; vWalk = 0.;
    if (!uWall) {
        int c = gl_VertexID / 6, k = gl_VertexID % 6; ivec2 cell = ivec2(c % uSize.x, c / uSize.x), q = ivec2(k == 1 || k == 2 || k == 4 ? 1 : 0, k == 2 || k == 4 || k == 5 ? 1 : 0);
        p = vec3(cell.x + q.x, texelFetch(uCells, cell, 0)[q.x + 2 * q.y], cell.y + q.y);
        vWalk = texelFetch(uCells, cell + ivec2(0, uSize.y), 0).r;
    }
    vAt = p.xz; gl_Position = uProjectionMat * uModelViewMat * vec4(p, 1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec2 vAt; flat in float vWalk; uniform vec3 uWalk, uBlock, uLine; uniform bool uGrid, uWall; out vec4 o;
void main() {
    vec3 c = uWall ? uBlock * .78 : mix(uBlock, uWalk, vWalk);
    if (uGrid && !uWall) {
        vec2 px = max(fwidth(vAt), vec2(1e-5)), d = min(fract(vAt), 1. - fract(vAt)) / px;
        float far = clamp(1.4 - max(px.x, px.y) * 5., 0., 1.);   // no shimmer where cells are only a few pixels wide
        c = mix(c, vWalk > .5 ? uLine : mix(uBlock, uLine, .3), (1. - smoothstep(.4, 1.3, min(d.x, d.y))) * far);
    }
    o = vec4(c, 1.);
}`;

// The programs that draw the map's models: the game's still and animated ones, and Graphics Plus's grass.
const isScenery = (gl, p) => gl.getAttribLocation(p, 'aMatrixIndex') >= 0 || gl.getAttribLocation(p, 'aBlade') >= 0 || !!gl.getUniformLocation(p, 'uOccluderFadeMode');
const DRAWS = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'];
// While hidden, drawing with one of those programs does nothing. Its return puts everything back.
export function hideScenery(gl) {
    const known = new WeakMap();
    let skip = false;
    const names = ['useProgram', ...DRAWS], was = names.map(n => (Object.hasOwn(gl, n) ? gl[n] : null)), use = gl.useProgram;
    gl.useProgram = p => { if (p && !known.has(p)) known.set(p, isScenery(gl, p)); skip = !!p && known.get(p); use.call(gl, p); };
    for (const n of DRAWS) { const f = gl[n]; gl[n] = (...a) => { if (!skip) f.apply(gl, a); }; }
    return () => names.forEach((n, i) => { if (was[i]) gl[n] = was[i]; else delete gl[n]; });
}

export function createGrayMap(api, own) {
    let map = null, land = null, tex = null, buffer = null, program = null, show = null, depth = null;
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
    function unhide() { show?.(); show = null; if (depth) { depth.ctx.drawModelsDepth = depth.f; depth = null; } }
    function build(gl) {
        // shortcut: read once per map, so a cell a skill blocks (Ice Wall) keeps its colour until the next map
        land = cells(map.altitude);
        const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), pre = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, land.w, land.h * 2, 0, gl.RGBA, gl.FLOAT, land.data);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
        buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, land.walls.length ? land.walls : new Float32Array(9), gl.STATIC_DRAW);
        land.count = land.walls.length / 3; land.data = land.walls = null;
    }
    function render(stage, ctx) {
        const { gl } = ctx;
        if (!own.get('grayOn') || !map?.altitude?.width?.() || typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return unhide();
        if (!own.get('grayHide')) unhide();
        else if (!show) { show = hideScenery(gl); if (ctx.drawModelsDepth) { depth = { ctx, f: ctx.drawModelsDepth }; ctx.drawModelsDepth = () => {}; } }   // and their shadows
        if (stage !== 'ground') return;
        program ||= ctx.createProgram(VS, FS);
        if (!program) return;
        gl.activeTexture(gl.TEXTURE0);
        if (!land) build(gl);
        const was = [gl.DEPTH_TEST, gl.CULL_FACE, gl.BLEND].map(k => [k, gl.isEnabled(k)]), mask = gl.getParameter(gl.DEPTH_WRITEMASK), u = program.uniform, at = program.attribute.aWall;
        gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);   // only the game's ground is on the picture yet: ours instead
        gl.useProgram(program);
        gl.uniformMatrix4fv(u.uModelViewMat, false, ctx.modelView); gl.uniformMatrix4fv(u.uProjectionMat, false, ctx.projection);
        gl.uniform1i(u.uCells, 0); gl.uniform2i(u.uSize, land.w, land.h); gl.uniform1i(u.uGrid, own.get('grayGrid') ? 1 : 0);
        ['uWalk', 'uBlock', 'uLine'].forEach((k, i) => gl.uniform3fv(u[k], rgb(own.get(KEYS[i]))));
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(u.uWall, 0); gl.drawArrays(gl.TRIANGLES, 0, land.w * land.h * 6);
        if (land.count) {
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.enableVertexAttribArray(at); gl.vertexAttribDivisor(at, 0); gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, 0);
            gl.uniform1i(u.uWall, 1); gl.drawArrays(gl.TRIANGLES, 0, land.count);
            gl.disableVertexAttribArray(at);
        }
        for (const [k, v] of was) gl[v ? 'enable' : 'disable'](k);
        gl.depthMask(mask);
    }
    function free(gl) {
        unhide();
        if (tex) gl.deleteTexture(tex); if (buffer) gl.deleteBuffer(buffer); if (program) gl.deleteProgram(program);
        tex = buffer = program = land = map = null;
    }
    const unhook = api.graphics?.hook?.({ name: 'Falseworld gray map', init(gl, m) { map = m; land = null; }, render, free });
    return { supported: () => api.graphics?.supported?.() ?? !!api.graphics?.hook, dispose() { unhide(); if (typeof unhook === 'function') unhook(); } };
}
