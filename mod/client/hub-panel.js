// The Adventure Hub's lines on top of the quest tracker: what is ready, and when the day starts over. It uses the
// tracker's own classes, so it follows the tracker's settings and every look.
import { span } from './hub.js';

export const PANEL_CSS = `
.hubbox { padding-bottom: 8px; margin-bottom: 7px; border-bottom: 1px solid rgba(var(--border-rgb), .7); } .hubbox[hidden], .show-settings .hubbox { display: none; }   /* a small screen has no room for both */
.hubbox .line { padding-left: 0; } .hubbox .line b { color: var(--text); font-weight: 600; font-variant-numeric: tabular-nums; } .hubbox .line b.up { color: var(--accent); }
.hubbox p { margin: 0; font-size: 11px; color: var(--faint); text-shadow: var(--shadow); } .hubbox button:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; border-radius: 4px; }`;

// box: the tracker's place for it. x: { hub, open(), own }
export function hubPanel(box, { hub, open, own }) {
    const line = (name, value, up) => `<div class="line"><span class="line-text">${name}</span><b class="${up ? 'up' : ''}">${value}</b></div>`;
    box.innerHTML = '<div class="quest-head"><button class="quest-title" title="Open the Adventure Hub" style="text-align: left">Adventure Hub</button></div><div class="now"></div>';
    const now = box.querySelector('.now');
    const draw = () => { const s = hub.summary(); now.innerHTML = s ? line('Instances ready', s.instances, 1) + line('Dailies ready', s.dailies, 1) + line('Daily reset', span(s.reset)) : `<p>${hub.problem() || 'Asking the server…'}</p>`; };
    const look = () => { box.hidden = !own.get('hubPanel'); };
    box.querySelector('button').addEventListener('click', open);
    own.on('hubPanel', look); look();
    return hub.onChange(draw);
}
