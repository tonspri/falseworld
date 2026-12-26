// Skia Nerius beside the Adventure Hub, alive: the player's own client has her as still pictures, and a small shader moves
// them while the window is open (breath, a tilt of the head, hair and skirt, blinking) and shows her laugh when pointed at.
import { clientArt } from './hub-ro.js';

// in the picture's own pixels. box: the part shown; tall: its height in the window; head: centre and radius; neck: what
// the head turns on; hip: what stands still; eyes: centre and radius; face: where the laugh replaces her;
// sway: centre, radius, how far (x, y), and how early or late it moves
const L = { art: 'ep16_skia_nerius01.png', smile: 'ep16_skia_nerius03.png', box: [42, 0, 316, 520], tall: 352, head: [205, 85, 95, 85], neck: [210, 165], hip: 330, eyes: [[189, 101, 20, 17], [243, 105, 19, 16]], face: [214, 113, 54, 46], sway: [[90, 175, 52, 75, 5, 2, 0], [310, 175, 52, 75, 5, 2, 0.7], [210, 205, 40, 45, 1.5, 2, 1.2], [130, 420, 60, 60, 4, 1, 1.8], [290, 420, 50, 60, 4, 1, 2.3]] };
const EYES = L.eyes.length, SWAY = L.sway.length;
const VERT = 'attribute vec2 p; uniform vec4 box; varying vec2 v; void main() { v = box.xy + vec2(p.x * .5 + .5, .5 - p.y * .5) * box.zw; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D art, happy; uniform vec2 size, neck; uniform vec4 head, face, eyes[${EYES}], at[${SWAY}], by[${SWAY}]; uniform float hip, t, turn, breath, blink, smile;
vec4 look(sampler2D s, vec2 q) { vec2 u = q / size; return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec4(0.) : texture2D(s, u); }
void main() {
    vec2 q = v; float up = clamp((hip - q.y) / hip, 0., 1.);
    q.x += up * up * 3. * sin(t * .7); q.y += breath * smoothstep(0., .45, up);
    float w = 1. - smoothstep(.75, 1.35, length((q - head.xy) / head.zw)); vec2 r = q - neck; q += w * turn * vec2(-r.y, r.x);
    vec2 d = vec2(0.); for (int i = 0; i < ${SWAY}; i++) { vec2 k = (q - at[i].xy) / at[i].zw; d += exp(-dot(k, k) * 1.6) * by[i].xy * sin(t * 1.5 - by[i].z) * 1.4; } q -= d;
    float lid = 0.; for (int i = 0; i < ${EYES}; i++) lid = max(lid, 1. - smoothstep(.85, 1.1, length((q - eyes[i].xy) / eyes[i].zw)));
    vec4 c = mix(look(art, q), look(happy, q), max(blink * lid, smile * (1. - smoothstep(.85, 1.1, length((q - face.xy) / face.zw)))));
    float rim = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .7854; rim = max(rim, look(art, q + 2.4 * vec2(cos(a), sin(a))).a); }
    gl_FragColor = c + vec4(1.) * rim * (1. - c.a); }`;

// { canvas, start }: canvas stays hidden until her picture is there; start() runs until the canvas is out of sight
export function hubSkia() {
    const canvas = Object.assign(document.createElement('canvas'), { hidden: true }), still = matchMedia('(prefers-reduced-motion: reduce)');
    canvas.setAttribute('aria-hidden', 'true'); canvas.style.height = `${L.tall}px`; canvas.style.aspectRatio = `${L.box[2]} / ${L.box[3]}`;
    let gl = null, prog = null, pics = null, on = 0, last = 0, shut = 0, nextBlink = 0, glad = 0, joy = 0, t = 0;
    const u = n => gl.getUniformLocation(prog, n);
    async function setup() {
        gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
        if (!gl) { const [x, y, w, h] = L.box; canvas.width = w; canvas.height = h; canvas.getContext('2d')?.drawImage(pics[0], -x, -y); return; }   // no 3D: she stands still
        prog = gl.createProgram();
        for (const [k, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(prog, o); }
        gl.linkProgram(prog);
        // the graphics driver takes a third of a second for this: ask now and then instead of holding the game up
        const par = gl.getExtension('KHR_parallel_shader_compile'); while (par && gl && !gl.isContextLost() && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30));
        if (!gl || gl.isContextLost()) return;
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Skia shader: ${gl.getProgramInfoLog(prog)}`);
        gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        pics.forEach((pic, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); });
        gl.uniform1i(u('art'), 0); gl.uniform1i(u('happy'), pics.length - 1); gl.uniform2f(u('size'), pics[0].width, pics[0].height); gl.uniform4fv(u('box'), L.box); gl.uniform4fv(u('head'), L.head); gl.uniform2fv(u('neck'), L.neck); gl.uniform1f(u('hip'), L.hip); gl.uniform4fv(u('face'), L.face);
        gl.uniform4fv(u('eyes'), L.eyes.flat()); gl.uniform4fv(u('at'), L.sway.flatMap(s => s.slice(0, 4))); gl.uniform4fv(u('by'), L.sway.flatMap(s => [s[4], s[5], s[6], 0]));
        gl.drawArrays(gl.TRIANGLES, 0, 3);   // the first drawing is the slow one: here, while nobody looks
    }
    function draw(now) {
        const r = canvas.getBoundingClientRect(), w = Math.round(r.width * devicePixelRatio), h = Math.round(r.height * devicePixelRatio), dt = Math.min(100, now - last) / 1000;
        if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) {   // a new size waits for the graphics card: only when it matters
            canvas.width = w; canvas.height = h; }
        last = now; if (!still.matches) t += dt;
        if (now > nextBlink) { shut = now; nextBlink = now + 2600 + Math.random() * 3600; }
        joy += ((now < glad ? 1 : 0) - joy) * Math.min(1, dt * 14);
        const b = Math.max(0, 1 - Math.abs(now - shut - 90) / 90), smile = pics[1] && joy > 0.02 ? joy : 0;
        gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(u('t'), t); gl.uniform1f(u('breath'), 1.6 * Math.sin(t * 1.9) + joy * 2); gl.uniform1f(u('turn'), 0.022 * Math.sin(t * 0.8) + 0.05 * joy); gl.uniform1f(u('blink'), still.matches || smile ? 0 : b); gl.uniform1f(u('smile'), smile); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(now) {
        if (!gl || !canvas.checkVisibility()) { on = 0; return; }
        if (now - last > 30) draw(now);   // about 30 pictures a second is plenty for a breath
        on = requestAnimationFrame(frame);
    }
    canvas.addEventListener('pointerenter', () => { glad = performance.now() + 1800; });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; canvas.hidden = true; }); canvas.addEventListener('webglcontextrestored', () => setup().then(() => { canvas.hidden = false; start(); }).catch(() => {}));
    function start() { if (gl && !on) { last = performance.now(); on = requestAnimationFrame(frame); } }
    let asked = null;   // her pictures are fetched once, when the window is first wanted
    const load = zoom => (asked ||= Promise.all([L.art, L.smile].map(f => clientArt(`illust/${f}`))).then(async p => { pics = p.filter(Boolean); if (!p[0]) return; const h = L.tall * zoom * devicePixelRatio; canvas.width = Math.round(h * L.box[2] / L.box[3]); canvas.height = Math.round(h); await setup(); canvas.hidden = false; start(); }).catch(e => console.warn('Falseworld hub, Skia:', e?.message || e)));
    return { canvas, load, start, greet: () => { glad = performance.now() + 1600; }, dispose: () => { cancelAnimationFrame(on); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; } };
}
