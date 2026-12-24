// Falseworld v0.14.0: during a Ragnarok Survivor run only Survivor's own HUD shows (the author's pick A).
// Survivor marks every piece of the town's HUD it hides with data-rsv-hidden. v0.13.0 still relied on an inline style
// staying put; now the mark itself hides a piece, so nothing of ours can bring the skill bar or map back mid-run.
// The buff icons are the one exception: they move to just under Survivor's Pause button.
// Outside a run the buffs stand in a row under the map's name (draft 10C), and the tracker goes under them.

import { adopt, follow } from './kit.js';

const HIDDEN = ':host([data-rsv-hidden]) { visibility: hidden !important; } :host([data-rsv-hidden]) * { visibility: hidden !important; }';
const BUFFS = `
:host { top: var(--fw-buffs, 166px) !important; right: 16px !important; left: auto !important; width: 180px; pointer-events: none; }
#StatusIcons { display: flex !important; flex-direction: row-reverse; flex-wrap: wrap; gap: 5px; }
#StatusIcons .state { position: relative !important; top: auto !important; right: auto !important; pointer-events: auto; line-height: 0; }
#StatusIcons .state .description { top: 36px; right: 0; background: var(--fw-wb-14161cf5, rgba(20,22,28,.96)); border-color: var(--fw-wl-434852, #434852); text-shadow: none; }
:host([data-rsv-hidden]) { visibility: visible !important; top: 98px !important; right: 10px !important; transform: none !important; }
`;

export const inRun = api => api.components.current().some(c => /^(ShortCut|MiniMap|BasicInfo)/.test(c?.name || '') && !!c.host?.dataset?.rsvHidden);

export function createRun(api) {
    const off = follow(api, () => true, c => adopt(c.root, c.name === 'StatusIcons' ? BUFFS : HIDDEN));
    function place() {
        const comps = api.components.current(), buffs = comps.find(c => c.name === 'StatusIcons'), mini = comps.find(c => /^MiniMap/.test(c.name || ''));
        if (!buffs?.host) return;
        const r = mini?.host.getBoundingClientRect();
        const top = r?.width && getComputedStyle(mini.host).display !== 'none' ? `${Math.round(r.bottom + 6)}px` : '';
        if (buffs.host.style.getPropertyValue('--fw-buffs') !== top) buffs.host.style.setProperty('--fw-buffs', top || '166px');
    }
    const timer = setInterval(place, 400);
    place();
    return () => { clearInterval(timer); off(); };
}
