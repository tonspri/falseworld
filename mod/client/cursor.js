// The game draws its own cursor and hides the Windows one inside its windows with this rule (keyed on the
// --ro-game-cursor custom property it sets on the page). Our own shadow roots need the same rule, or the Windows
// cursor shows on top of the game's.
import { OURS } from './looks-css.js';
export const NO_CURSOR = OURS + '@container style(--ro-game-cursor: on) { *, *::before, *::after { cursor: none !important; } }\n:host([data-rsv-hidden]) { visibility: hidden !important; }'; // a Ragnarok Survivor run hides the town's HUD (run.js)
