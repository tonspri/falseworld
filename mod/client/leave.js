// When our HUD shows and when it hides. The game's 'exit' event fires on the Escape menu's click, before the server
// agrees, and a fight can make the server refuse: so the HUD hides only when the map is really left or the game's own
// Basic Info window goes away.
// v0.13.0: it used to come back only on 'map:enter', so one missed event left the screen empty until the next map.
// Now it also looks at what is really there (on a map, with Basic Info up) every second and when Basic Info returns.
export function presence(api, enter, leave) {
    let on = null;
    const set = (now, e) => { const was = on; on = now; if (now) enter(e); else if (was !== false) leave(); };
    const here = () => {
        const s = api.snapshot?.();
        return (!s || !('map' in s) || !!s.map) && api.components.current().some(c => /^BasicInfo/.test(c?.name || ''));
    };
    const sync = () => { let now; try { now = here(); } catch { return; } if (now !== (on === true)) set(now); };
    const offs = [
        api.on('map:enter', e => set(true, e)),
        api.on('map:leave', () => set(false)),
        api.on('ui:remove', c => { if (/^BasicInfo/.test(c?.name || '')) set(false); }),
        api.on('ui:append', c => { if (/^BasicInfo/.test(c?.name || '')) setTimeout(sync, 0); }),
    ];
    const timer = setInterval(sync, 1000);
    return () => { clearInterval(timer); offs.forEach(off => off()); };
}
