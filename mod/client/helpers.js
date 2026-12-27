// Falseworld v0.19.0: three small things RO Classic Plus has: seconds on a cooling skill, keys for our own windows
// (and one that hides the whole screen interface), and a warning when arrows or healing items run low.
import { follow, FONT } from './kit.js';
import { NO_CURSOR } from './cursor.js';

// ---- Seconds left on a cooling skill. The game draws a turning shade: how far it turned and how long that took
// give the rest.
export const secondsLeft = (turned, ms) => (turned > 0 && turned < 1 ? ms / turned - ms : null);
export const label = ms => (ms >= 60000 ? `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}` : ms >= 10000 ? String(Math.ceil(ms / 1000)) : (Math.ceil(ms / 100) / 10).toFixed(1));
export function createCooldowns(api, own) {
    return follow(api, n => n === 'ShortCut', c => {
        const since = new Map();
        const timer = setInterval(() => {
            const on = own.get('cooldowns'), now = performance.now();
            for (const e of c.root.querySelectorAll('.cooldown-overlay')) {
                if (!since.has(e)) since.set(e, now);
                let t = e.querySelector('.fw-cd');
                const deg = Number(e.style.background.match(/transparent ([\d.]+)deg, rgba/)?.[1]), left = on ? secondsLeft(deg / 360, now - since.get(e)) : null;
                if (left == null) { t?.remove(); continue; }
                if (!t) { t = document.createElement('span'); t.className = 'fw-cd'; t.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:700 11px ${FONT};text-shadow:0 0 2px #000,0 1px 2px #000;pointer-events:none`; e.append(t); }
                t.textContent = label(left);
            }
            for (const e of since.keys()) if (!e.isConnected) since.delete(e);
        }, 100);
        return () => { clearInterval(timer); c.root.querySelectorAll('.fw-cd').forEach(e => e.remove()); };
    });
}

// ---- Keys for our windows. Each entry: [id, name, what it does]. Empty until the player sets one.
export const keyName = e => (/^(Control|Shift|Alt|Meta|Enter|Tab|Escape)$/.test(e.key) ? null : [e.ctrlKey && 'CTRL', e.altKey && 'ALT', e.shiftKey && 'SHIFT', /^Key|^Digit/.test(e.code) ? e.code.replace(/^Key|^Digit/, '') : e.key.length === 1 ? e.key.toUpperCase() : e.key].filter(Boolean).join(' + '));
const typing = () => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); };
export function createKeys(own, list) {
    const hear = e => {
        if (e.repeat) return;
        const k = keyName(e), keys = own.get('windowKeys') || {}, hit = k && list.find(([id]) => keys[id] === k);
        // a plain letter is chat while you type; with Ctrl or Alt it is still a key
        if (!hit || (typing() && !e.ctrlKey && !e.altKey)) return;
        e.preventDefault(); e.stopImmediatePropagation();
        hit[2]();
    };
    window.addEventListener('keydown', hear, true);
    return () => window.removeEventListener('keydown', hear, true);
}
// Everything drawn over the game, away and back. Windows that open meanwhile show as usual.
export function createHideHud() {
    let away = null;
    const back = () => { away?.forEach(([e, v]) => { e.style.visibility = v; }); away = null; };
    return { toggle() { if (away) return back(); away = [...document.body.children].filter(e => e.shadowRoot && e.style.display !== 'none').map(e => [e, e.style.visibility]); away.forEach(([e]) => { e.style.visibility = 'hidden'; }); }, dispose: back };
}

// ---- Low stock. The server counts what you carry (@falseworldstock): the ammunition you wear, and healing items.
export function parseStock(text) {
    const [ok, ammo, n, heal] = String(text).split('|');
    return ok === 'ok' ? { ammo, n: Number(n) || 0, heal: Number(heal) || 0 } : null;
}
export const lowOf = (s, ammoAt, healAt, had) => [s.ammo && s.n < ammoAt && `${s.n} ${s.ammo} left`, had && s.heal < healAt && (s.heal ? `${s.heal} healing items left` : 'No healing items left')].filter(Boolean);
export function createStock(api, own) {
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>:host { position: fixed; z-index: 8985; left: 50%; bottom: var(--fw-note, 128px); transform: translateX(-50%); pointer-events: none; } div { display: flex; gap: 8px; } span { padding: 5px 12px; border: 1px solid var(--fw-hl-c9a749, #c9a749); border-radius: 4px; background: var(--fw-hb-39321f, #39321f); color: var(--fw-ht-f0c85e, #f0c85e); font: 600 12px ${FONT}; } ${NO_CURSOR}</style><div role="status"></div>`;
    document.body.append(host);
    const box = root.querySelector('div');
    let inMap = false, had = false;   // healing items: only warn someone who carries some
    async function look() {
        if (!inMap || !own.get('stockOn')) { box.innerHTML = ''; return; }
        let s = null;
        try { s = parseStock(await api.server.request('falseworldstock', 'count', { timeout: 5000, auto: true })); } catch {}
        if (!s) return;
        if (s.heal) had = true;
        box.innerHTML = '';
        for (const t of lowOf(s, own.get('stockAmmo'), own.get('stockHeal'), had)) { const e = document.createElement('span'); e.textContent = t; box.append(e); }
    }
    const offs = [api.on('map:enter', () => { inMap = true; setTimeout(look, 1500); }), api.on('exit', () => { inMap = false; look(); })], timer = setInterval(look, 20000);
    for (const k of ['stockOn', 'stockAmmo', 'stockHeal']) own.on(k, look);
    return () => { offs.forEach(f => f?.()); clearInterval(timer); host.remove(); };
}
