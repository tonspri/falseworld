// Falseworld v0.9.0: the scene behind the character screens, after RO Classic Plus's: a pale sky, a grid floor running
// back to a horizon near the top, and small blue specks drifting up. One full-screen 2D canvas; the sky and grid are
// drawn once per size, the specks every frame.

export const HORIZON = 0.12; // the horizon's height, as a share of the screen from the top

// Rows of the floor grid between the horizon and the bottom edge: y of each line (perspective: 1/depth).
export function gridRows(h, horizon = HORIZON, rows = 18) {
    const top = h * horizon, out = [];
    for (let z = 1; z <= rows; z++) out.push(top + (h - top) / (z * 0.55 + 0.45));
    return out.filter(y => y <= h && y > top);
}

function paintBack(c, w, h, sky) {
    if (sky) return sky.paint(c, w, h, gridRows);
    const g = c.getContext('2d');
    const top = h * HORIZON;
    const day = g.createLinearGradient(0, 0, 0, h);
    day.addColorStop(0, '#aac3ea'); day.addColorStop(HORIZON, '#e3ecf9'); day.addColorStop(0.55, '#e8eff9'); day.addColorStop(1, '#cfdcf1');
    g.fillStyle = day; g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, Math.max(w, h) * 0.55);
    glow.addColorStop(0, 'rgba(255,255,255,.55)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
    // the floor grid: rows closer together towards the horizon, columns meeting at its middle
    g.lineWidth = 1;
    for (const y of gridRows(h)) { g.strokeStyle = `rgba(80,115,175,${0.05 + 0.2 * (y - top) / (h - top)})`; g.beginPath(); g.moveTo(0, Math.round(y) + 0.5); g.lineTo(w, Math.round(y) + 0.5); g.stroke(); }
    const vx = w / 2, step = 90;
    for (let k = -Math.ceil(w * 3 / step); k <= Math.ceil(w * 3 / step); k++) {
        const bx = vx + k * step * 2.4;
        const fade = g.createLinearGradient(0, top, 0, h);
        fade.addColorStop(0, 'rgba(80,115,175,0)'); fade.addColorStop(1, 'rgba(80,115,175,.22)');
        g.strokeStyle = fade; g.beginPath(); g.moveTo(vx, top); g.lineTo(bx, h); g.stroke();
    }
}

// Starts the scene on a canvas that fills its parent; sky: one of skies.js, or the pale one. Returns stop().
export function startScene(canvas, sky = null) {
    const speck = sky?.speck || '58,112,226';
    const back = document.createElement('canvas');
    const specks = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 3.2, v: 0.006 + Math.random() * 0.018, d: (Math.random() - 0.5) * 0.004, a: 0.2 + Math.random() * 0.5, p: Math.random() * 6.28 }));
    let raf = 0, last = performance.now(), w = 0, h = 0;
    const frame = now => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        const r = canvas.getBoundingClientRect();
        const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
        if (W !== w || H !== h) { w = canvas.width = back.width = W; h = canvas.height = back.height = H; paintBack(back, w, h, sky); }
        const g = canvas.getContext('2d');
        g.drawImage(back, 0, 0);
        for (const s of specks) {
            s.y -= s.v * dt; s.x += s.d * dt; s.p += dt;
            if (s.y < -0.02) { s.y = 1.02; s.x = Math.random(); }
            g.fillStyle = `rgba(${speck},${s.a * (0.75 + 0.25 * Math.sin(s.p * 1.7))})`;
            g.shadowColor = `rgba(${speck},.6)`; g.shadowBlur = s.r * 2;
            g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, 6.283); g.fill();
        }
        g.shadowBlur = 0;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
}
