// Falseworld v0.14.0: Party & Friends and Create Chat Room as in the approved drafts 4 and 5. The game's own lists,
// right-click menus, fields and buttons (each button is the game's; only its face changes from a picture to words).

import { adopt, follow, FONT, PARTS, scrollCss, shown, titleCss } from './kit.js';

const BTN = `position: relative; float: none !important; width: auto !important; height: 28px !important; padding: 0 10px !important; margin: 0 !important; box-sizing: border-box; background: var(--fw-wb-2b3036, #2b3036) !important; border: 1px solid var(--fw-wl-434852, #434852) !important; border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 600 12px/26px ${FONT}; white-space: nowrap; cursor: pointer;`;
const P = '#PartyFriends';
const WORDS = { mail: 'Mail', privatemessage: 'Whisper', agency: 'Find a party', info: 'Party setup', remove: 'Remove', create: 'Create party', add: 'Invite', leave: 'Leave', sort: 'Frame settings' };
const PARTY = `
${titleCss('PartyFriends', 46)}
:host { width: auto !important; height: auto !important; }
${P} { display: flex !important; flex-direction: column; width: max-content; min-width: 320px; }
${P} .titlebar .left { order: 0; } ${P} .titlebar .fw-lock { order: 1; } ${P} .titlebar .right { order: 2; }
${P} .titlebar .left .party, ${P} .titlebar .left .friend { color: var(--fw-wt-ffffff, #fff) !important; } ${P} .titlebar .partyname:not(:empty) { margin-left: 4px; color: var(--fw-wt-f0c85e, #f0c85e); }
${P} .titlebar .left .friend { font-size: 0 !important; } ${P} .titlebar .left .friend .text { font-size: 14px !important; } ${P} .titlebar .left .friend > span:not(.text) { display: none; }
${P} > .footer { order: 1; display: block !important; width: auto !important; height: 34px !important; padding: 0 11px; box-sizing: border-box; background: none !important; border: 0; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); }
${P} > .footer > ui-image, ${P} > .footer .member-count-container, ${P} > .footer .switchtab ui-image { display: none !important; }
${P} > .footer .party, ${P} > .footer .friend { padding: 0 !important; }
${P} > .footer .switchtab { height: 34px !important; margin-right: 2px; padding: 2px 12px 0 !important; background: none !important; border: 0; border-bottom: 2px solid transparent !important; color: var(--fw-wt-9aa0aa, #9aa0aa); font: 600 12px ${FONT}; cursor: pointer; }
${P} > .footer .switchtab.on { color: var(--fw-wt-ffffff, #fff); border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; } ${P} > .footer .switchtab:hover { color: var(--fw-wt-ffffff, #fff); }
${P} > .footer .resize { display: none !important; }
${P} .fw-tri { order: 2; display: grid; grid-template-columns: 1fr 1fr 1fr; margin: 8px 11px 0; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; color: var(--fw-wt-b6bac2, #b6bac2); font: 600 12px/22px ${FONT}; text-align: center; } ${P} .fw-tri[hidden] { display: none; }
${P} > .content { order: 3; box-sizing: border-box; min-width: calc(100% - 22px); min-height: 190px; margin: 8px 11px; background: var(--fw-wb-161b1f, #161b1f) !important; border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px ${FONT}; }
${P} > .content .fw-none { padding: 18px 10px; color: var(--fw-wt-7d828c, #7d828c); text-align: center; }
${P} > .navigation { order: 4; display: flex !important; flex-wrap: wrap; gap: 6px; width: 0 !important; min-width: 100%; height: auto !important; box-sizing: border-box; padding: 0 11px 10px; background: none !important; }
${P} > .navigation > ui-image, ${P} > .navigation > .clear, ${P} > .navigation > .lock, ${P} > .navigation .overlay { display: none !important; }
${P} > .navigation ui-button { ${BTN} } ${P} > .navigation ui-button:hover { border-color: var(--fw-wl-6a707c, #6a707c) !important; } ${P} > .navigation .create { background: var(--fw-wb-e1bb4e, #e1bb4e) !important; border-color: var(--fw-wl-e1bb4e, #e1bb4e) !important; color: var(--fw-wt-1d2025, #1d2025); }
${Object.entries(WORDS).map(([k, v]) => `${P} > .navigation .${k}::before { content: '${v}'; }`).join('\n')} ${P}.fw-friends > .navigation .info::before { content: 'Friend setup'; }
${P} .content .friend .node .name { color: var(--fw-wt-e6e8ec, #e6e8ec) !important; } ${P} .content .node .selection, ${P} .content .friend .node .selection { background-color: var(--fw-wb-39321f, #39321f) !important; }
${P} .content .party.info-v2 .node { background: none !important; border-bottom: 1px solid var(--fw-wl-22282d, #22282d); } ${P} .content .party.info-v2 .node:hover { background: var(--fw-wb-232a30, #232a30) !important; } ${P} .content .party.info-v2 .node.detached { background: var(--fw-wb-1d2833, #1d2833) !important; }
${P} .content .party.info-v2 .node .name { color: var(--fw-wt-ffffff, #fff) !important; } ${P} .content .party.info-v2 .node .level { color: var(--fw-wt-f0c85e, #f0c85e) !important; } ${P} .content .party.info-v2 .node .map, ${P} .content .party.info-v2 .node .hp { color: var(--fw-wt-9aa0aa, #9aa0aa) !important; }
${P} .content .party.info-v2 .node .job-icon-container { background: var(--fw-wb-22282d, #22282d); border-color: var(--fw-wl-434852, #434852); } ${P} .content .party.info-v2 .node:not(.online) .name { color: var(--fw-wt-7d828c, #7d828c) !important; }
${scrollCss(`${P} > .content`)}
${PARTS}`;

const R = '#ChatRoomCreate';
const head = (n, text) => `${R} tr:nth-child(${n}) > .head:first-child { font-size: 0 !important; } ${R} tr:nth-child(${n}) > .head:first-child::before { content: '${text}'; font-size: 12px; }`;
const ROOM = `
${titleCss('ChatRoomCreate', 46)}
:host { width: 320px !important; height: auto !important; }
${R} { position: relative !important; width: 320px !important; height: auto !important; }
${R} .titlebar .left span.text { font-size: 0 !important; } ${R} .titlebar .text::before { content: 'Create Chat Room'; font: 700 14px/1.1 ${FONT}; } ${R} .titlebar .text::after { content: 'Set the room up before you open it'; display: block; margin-top: 3px; color: var(--fw-wt-8b909a, #8b909a); font: 400 12px/1.1 ${FONT}; }
${R} .panel { background: none !important; } ${R} form { margin: 0; }
${R} .container { display: grid !important; grid-template-columns: 1fr 1fr; gap: 4px 9px; width: auto !important; padding: 12px 13px !important; box-sizing: border-box; } ${R} tbody, ${R} tr { display: contents; } ${R} td { display: block; padding: 0; min-width: 0; }
${R} .head { width: auto !important; text-align: left !important; color: var(--fw-wt-b6bac2, #b6bac2) !important; text-shadow: none !important; font: 600 12px ${FONT}; }
${R} tr:nth-child(1) > td, ${R} tr:nth-child(3) > td { grid-column: 1 / -1; } ${R} tr:nth-child(1) > td:nth-child(2) { margin-bottom: 5px; }
${R} tr:nth-child(2) > td:nth-child(1) { grid-area: 3 / 1; } ${R} tr:nth-child(2) > td:nth-child(2) { grid-area: 4 / 1; margin-bottom: 5px; }
${R} tr:nth-child(2) > td:nth-child(3) { grid-area: 3 / 2; font-size: 0; } ${R} tr:nth-child(2) > td:nth-child(3)::before { content: 'Type'; font-size: 12px; } ${R} tr:nth-child(2) > td:nth-child(4) { grid-area: 4 / 2; }
${head(1, 'Room title')} ${head(2, 'Capacity')} ${head(3, 'Access')}
${R} input.title, ${R} input.password, ${R} select { width: 100% !important; height: 30px !important; box-sizing: border-box; padding: 0 9px !important; background: var(--fw-wb-161b1f, #161b1f) !important; border: 1px solid var(--fw-wl-434852, #434852) !important; border-radius: 4px; outline: 0; color: var(--fw-wt-ffffff, #fff); font: 12px ${FONT}; }
${R} input.title:focus, ${R} input.password:focus, ${R} select:focus { border-color: var(--fw-wl-c9a749, #c9a749) !important; }
${R} .mode { display: grid !important; grid-template-columns: 1fr 1fr; white-space: normal; }
${R} .mode > span { position: relative; display: block; height: 28px; padding: 2px; box-sizing: border-box; overflow: hidden; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); color: var(--fw-wt-b6bac2, #b6bac2); text-align: center; }
${R} .mode > span:nth-of-type(1) { border-right: 0; border-radius: 4px 0 0 4px; } ${R} .mode > span:nth-of-type(2) { border-left: 0; border-radius: 0 4px 4px 0; }
${R} .mode input[type=radio] { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; } ${R} .mode input[type=radio] + span { display: block; border-radius: 3px; font-size: 0; }
${R} .mode input[type=radio] + span::before { content: 'Private'; font: 600 12px/22px ${FONT}; } ${R} .mode input[value="1"] + span::before { content: 'Public'; }
${R} .mode input[type=radio]:checked + span { background: var(--fw-wb-39404a, #39404a); color: var(--fw-wt-ffffff, #fff); } ${R} .mode input[type=radio]:focus-visible + span { outline: 2px solid var(--fw-wl-dfbb50, #dfbb50); outline-offset: -2px; }
${R} .mode > span.head { grid-column: 1 / -1; height: auto; margin-top: 9px; padding: 0; background: none; border: 0; font-size: 0; } ${R} .mode > .head::before { content: 'Password'; font-size: 12px; } ${R} .mode > .password { grid-column: 1 / -1; margin-top: 4px; }
${R} .mode:has(input[value="1"]:checked) > .head, ${R} .mode:has(input[value="1"]:checked) > .password { opacity: .5; }
${R} .footer { display: flex; justify-content: flex-end; align-items: center; gap: 8px; height: 50px !important; padding: 0 11px !important; box-sizing: border-box; background: none !important; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47); border-radius: 0 !important; }
${R} .footer button { ${BTN} height: 34px !important; padding: 0 20px !important; } ${R} .footer button::before { content: 'Cancel'; }
${R} .footer .ok { order: 2; background: var(--fw-wb-e1bb4e, #e1bb4e) !important; border-color: var(--fw-wl-e1bb4e, #e1bb4e) !important; color: var(--fw-wt-1d2025, #1d2025); } ${R} .footer .ok::before { content: 'Create room'; }
`;

export function createParty(api, comp) {
    const room = follow(api, n => n === 'ChatRoomCreate', c => {
        const undo = adopt(c.root, ROOM), f = c.root.querySelector('input.title');
        f.placeholder = 'Name your room';
        return () => { f.placeholder = ''; undo(); };
    });
    const party = follow(api, n => /^PartyFriends/.test(n), c => {
        const undo = adopt(c.root, PARTY), $ = s => c.root.querySelector(s), win = $(P);
        const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });
        const small = make('small', ''), lock = make('button', 'fw-b fw-lock'), tri = make('div', 'fw-tri'), none = make('div', 'fw-none');
        tri.innerHTML = '<span></span><span></span><span></span>';
        $('.titlebar .left').append(small); $('.titlebar').append(lock); win.append(tri);
        for (const ev of ['mousedown', 'pointerdown']) lock.addEventListener(ev, e => e.stopPropagation());
        // the game shows one of its two lock buttons with an inline style: "lock on" means it is locked now
        const lockButton = () => [...c.root.querySelectorAll('.navigation .lock')].find(b => b.style.display !== 'none');
        lock.addEventListener('click', () => { lockButton()?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); paint(); });
        // How the party shares: only the game's Party Setup window shows it. Open it, read it and close it in one go.
        let shares = null, read = '';
        function sharing(count) {
            if (!parseInt(count, 10)) { read = count; return ['Each', 'Each', 'Solo']; }
            if (read === count || comp('PartyHelper')?.host.isConnected) return shares;
            const press = () => $('.navigation .info').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
            press();
            const h = comp('PartyHelper');
            if (!h?.host.isConnected) return shares;
            const v = k => h.root.querySelector(`.${k} button.on`)?.dataset.value === '1';
            const got = [v('exp_share') ? 'Even' : 'Each', v('item_share') ? 'Party' : 'Each', v('item_sharing_type') ? 'Shared' : 'Solo'];
            press();
            read = count;
            return got;
        }
        function paint() {
            const friends = getComputedStyle($('.titlebar .party')).display === 'none', count = $('.inner-count')?.textContent.trim() || '0/12';
            win.classList.toggle('fw-friends', friends);
            const set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
            set(small, friends ? `${$('.friendcount')?.textContent || 0}/${$('.friendmax')?.textContent.trim() || 0} friends` : `${count} members`);
            set(lock, lockButton()?.classList.contains('on') ? 'Unlock' : 'Lock');
            set(none, friends ? 'No friends yet. Right-click a player to add one.' : 'Not in a party. Create one or wait for an invite.');
            if (!$(friends ? '.content .friend' : '.content .party').querySelector('.node')) { if (!none.isConnected) $('.content').append(none); } else none.remove();
            tri.hidden = friends;
            if (friends) return;
            shares = sharing(count) || shares;
            if (shares) ['EXP', 'Loot', 'Split'].forEach((k, i) => set(tri.children[i], `${k}: ${shares[i]}`));
        }
        // shortcut: if the leader changes how the party shares, the line follows when the party's size next changes
        const timer = setInterval(() => { if (shown(c.host)) paint(); }, 500);
        paint();
        return () => { clearInterval(timer); small.remove(); lock.remove(); tri.remove(); none.remove(); win.classList.remove('fw-friends'); undo(); };
    });
    return () => { room(); party(); };
}
