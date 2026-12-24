// Falseworld v0.16.0: our own settings, changed in the Settings window while you play. They start from the mod
// manager's values and are kept per browser ("settings-v1"); on(key, f) hears a change at once.
export function createOwn(api, defaults) {
    const saved = { ...api.preferences.get('settings-v1', {}) }, heard = {};
    return {
        defaults,
        get: k => saved[k] ?? defaults[k],
        set(k, v) { saved[k] = v; try { api.preferences.set('settings-v1', saved); } catch {} for (const f of heard[k] || []) f(v); },
        on(k, f) { (heard[k] ||= []).push(f); },
    };
}

// One key press, for "click a key, then press the new one". test(event) gives the value to keep, or null to wait on.
export function captureKey(test, done) {
    const end = v => { for (const ev of ['keydown', 'pointerdown']) window.removeEventListener(ev, hear, true); done(v); };
    const hear = e => {
        if (e.type === 'pointerdown' && e.button !== 1) return end(null);
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.key === 'Escape') return end(null);
        const v = test(e);
        if (v != null) end(v);
    };
    for (const ev of ['keydown', 'pointerdown']) window.addEventListener(ev, hear, true);
    return () => end(null);
}
