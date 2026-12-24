// Falseworld v0.16.0: the chat box's channels, emoji and Chat settings, as in RO Classic Plus. A "Say" button by the
// input picks where you talk (Say, Global, Map, Party, Guild, Whisper; Alt+key while typing, keys of your choice), a
// chip in the header shows it, ☺ in the header opens the game's emotes, the emoji picker and Send sit by the input.
// The gear presses the chat box's own filter button; the window it opens is ours (Chat settings), which drives the
// game's filter list for that tab out of sight.
//
// Global and Map are the server's #global and #map channels. The server takes a line for a channel as a whisper to the
// channel's name, and lets you in with your first line. Emoji travel as short codes (":grin:"), because the game's
// text can't carry them; Falseworld shows them as pictures again, in the chat log.
import { adopt, esc, follow, ownWindow } from './kit.js';
import { captureKey } from './own.js';
import { LOOKS, readable } from './looks.js';

export const CHANNELS = [
    { id: 'say', label: 'Say', note: 'Everyone nearby', key: 'Y', prefix: '', color: '#ffffff' },
    { id: 'global', label: 'Global', note: '#global channel', key: 'O', prefix: '', to: '#global', color: '#7fe0a0' },
    { id: 'map', label: 'Map', note: 'Everyone on this map', key: 'B', prefix: '', to: '#map', color: '#e88fc0' },
    { id: 'party', label: 'Party', note: 'Your party only', key: 'P', prefix: '%', color: '#7fb2ea' },
    { id: 'guild', label: 'Guild', note: 'Your guild only', key: 'D', prefix: '$', color: '#b798ea' },
    { id: 'whisper', label: 'Whisper', note: 'One character', key: 'N', prefix: '', color: '#eac05a' },
];
const hexOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const CHAT_DEFAULTS = { chatSize: 100, chatBack: 80, chatTimes: false, chatClose: false, chatKeys: {}, chatColors: {}, chatRecent: [] };
const keyOf = (own, c) => own.get('chatKeys')[c.id] || c.key;
// which kind of line this is, from the colour the game gave it (and the server's channel names in front)
const KIND = { 'rgb(0, 255, 0)': 'say', 'rgb(200, 200, 100)': 'party', 'rgb(230, 215, 200)': 'party', 'rgb(180, 255, 180)': 'guild', 'rgb(255, 255, 0)': 'whisper', 'rgb(255, 0, 0)': 'error',
    'rgb(255, 255, 99)': 'info', 'rgb(0, 255, 255)': 'cast', 'rgb(244, 210, 147)': 'mail', white: 'say', 'rgb(255, 255, 255)': 'say' };
export const kindOf = (text, color) => (/^\[Global\]/i.test(text) ? 'global' : /^\[Map\]/i.test(text) ? 'map' : KIND[color] || null);
const COLOURS = [['say', 'Public chat', '#ffffff'], ['global', 'Global', '#7fe0a0'], ['map', 'Map', '#e88fc0'], ['party', 'Party', '#e6d7c8'], ['guild', 'Guild', '#b4ffb4'], ['whisper', 'Whisper', '#ffff00'],
    ['info', 'Info', '#ffff63'], ['error', 'Errors', '#ff0000'], ['cast', 'Broadcasts', '#00ffff'], ['mail', 'Mail', '#f4d293']];
// the game's message kinds by its own numbers, in their groups
const FILTERS = { Chat: [0, 1, 2, 3, 4, 21], Combat: [15, 16, 10, 20, 13], Items: [5, 6, 12, 8], Status: [7, 9, 11, 14, 17, 18, 19] };
const NAMES = ['Public log', 'Public chat', 'Whisper', 'Party', 'Guild', 'Items', 'Equipment on/off', 'Status effects', 'Party items', 'Party status', 'Skill fail', 'Party setup', 'Equip damage', 'WOE', 'Party search', 'Battle', 'Party battle', 'EXP', 'Party EXP', 'Quests', 'Battlefield', 'Clan'];

// A line (or "/command") sent the way the game sends what you type: in its box, with Enter. to: whisper it to a player
// or a channel. What you were typing stays. False when the chat box is not on screen.
let typing = false;
export function typeLine(comp, text, to = '') {
    const c = comp('ChatBox'), $ = s => c?.root.querySelector(s), input = $('.input-chatbox'), who = $('.input .username'), bar = $('.input');
    if (!input || getComputedStyle(c.host).display === 'none') return false;
    const hidden = getComputedStyle(bar).display === 'none', had = c.root.activeElement === input, kept = input.innerHTML, name = who?.value || '';
    const enter = () => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, composed: true }));
    typing = true;
    try {
        if (hidden) $('.battlemode .bmtoggle')?.click();
        input.focus();
        input.textContent = text;
        if (who) who.value = to;
        enter();
        const sent = !input.textContent;
        if (who) who.value = name;
        if (hidden && sent) enter();   // Enter on an empty line closes the chat line again
        else { input.innerHTML = kept; if (!had) input.blur(); }
        return sent;
    } finally { typing = false; }
}
export const EMOJI = {
    Smileys: 'grin😀 joy😂 smile😊 wink😉 love😍 kiss😘 cool😎 think🤔 neutral😐 roll🙄 smirk😏 sad😢 sob😭 angry😠 rage😡 shock😱 sleep😴 sick🤢 nerd🤓 party🥳 hug🤗 shush🤫 zany🤪 sweat😅 halo😇 skull💀 ghost👻 clown🤡',
    People: 'wave👋 ok👌 up👍 down👎 clap👏 pray🙏 muscle💪 point👉 fist👊 peace✌️ think2🧐 shrug🤷 facepalm🤦 bow🙇 run🏃 dance💃 mage🧙 elf🧝 fairy🧚 vamp🧛 zombie🧟 genie🧞 knight🤺 crown👑 eyes👀 brain🧠',
    Nature: 'cat🐱 dog🐶 fox🦊 wolf🐺 bear🐻 panda🐼 frog🐸 chick🐥 owl🦉 bat🦇 bee🐝 bug🐛 snail🐌 spider🕷️ dragon🐉 fish🐟 rose🌹 tulip🌷 tree🌳 leaf🍀 maple🍁 mushroom🍄 sun☀️ moon🌙 star⭐ cloud☁️ snow❄️ fire🔥',
    Food: 'apple🍎 grape🍇 melon🍉 peach🍑 cherry🍒 berry🍓 banana🍌 carrot🥕 corn🌽 bread🍞 cheese🧀 meat🍖 egg🍳 pizza🍕 burger🍔 fries🍟 rice🍚 ramen🍜 sushi🍣 cake🎂 cookie🍪 candy🍬 honey🍯 milk🥛 tea🍵 beer🍺 wine🍷 potion🧪',
    Activities: 'trophy🏆 medal🏅 gift🎁 balloon🎈 tada🎉 sparkle✨ dice🎲 game🎮 target🎯 music🎵 guitar🎸 art🎨 ticket🎫 ball⚽ swim🏊 fishing🎣 bow2🏹 sword⚔️ shield🛡️ boom💥 zap⚡ gem💎 ring💍 bag💰 key🔑 map🗺️',
    Objects: 'bell🔔 bulb💡 book📖 scroll📜 mail✉️ pin📌 clock⏰ hourglass⌛ lock🔒 hammer🔨 pick⛏️ axe🪓 wand🪄 crystal🔮 bomb💣 pill💊 coin🪙 chest🧰 lamp🏮 candle🕯️ phone📱 pc💻 camera📷 hat🎩 shoe👟 glasses👓',
    Symbols: 'heart❤️ orange🧡 yellow💛 green💚 blue💙 purple💜 black🖤 broken💔 hundred💯 check✅ cross❌ warn⚠️ no🚫 question❓ exclaim❗ zzz💤 plus➕ minus➖ arrow➡️ back⬅️ new🆕 free🆓 top🔝 sos🆘 up2⬆️ down2⬇️',
};
// "grin😀 joy😂" -> [['grin', '😀'], ...] (the name is the letters and digits, the rest is the picture)
export const parse = s => s.split(' ').map(w => { const m = /^([a-z0-9]+)(.+)$/.exec(w); return m ? [m[1], m[2]] : null; }).filter(Boolean);
const ALL = Object.values(EMOJI).flatMap(parse);
const TO_CODE = new Map(ALL.map(([n, e]) => [e, n])), TO_PIC = new Map(ALL);
// on the way out: pictures -> :codes:; on the way in: :codes: -> pictures
export const encode = text => [...TO_CODE.keys()].sort((a, b) => b.length - a.length).reduce((t, e) => t.split(e).join(`:${TO_CODE.get(e)}:`), text);
export const decode = text => text.replace(/:([a-z0-9]+):/g, (m, n) => TO_PIC.get(n) || m);
// The line to send for a channel: its prefix, unless you typed a command or a prefix yourself.
export const outgoing = (text, ch) => (!ch.prefix || /^[/@%$#]/.test(text) ? text : ch.prefix + text);

const CSS = `
.fw-chan { position: absolute; z-index: 2; left: 3px; top: 50%; transform: translateY(-50%); width: 78px; height: 22px; padding: 0 6px; display: flex; align-items: center; gap: 5px; overflow: hidden; white-space: nowrap; background: var(--fw-hb-2b3036, #2b3036); border: 1px solid var(--fw-hl-434852, #434852); border-radius: 4px; color: var(--fw-ht-ffffff, #fff); font: 600 11px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; }
.fw-chan::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--fw-ch, var(--fw-hb-ffffff, #fff)); flex: none; } .fw-chan::after { content: '⌄'; margin: -5px 0 0 auto; color: var(--fw-ht-8b909a, #8b909a); } .fw-chan:hover { border-color: var(--fw-hl-8b909a, #8b909a); }
/* the whisper name field only shows for Whisper, after the channel button */
#chatbox:not(.fw-wh) .input .username, #chatbox:not(.fw-wh) .input .list { display: none !important; }
#chatbox .input .username { left: 86px !important; } #chatbox .input .list { left: 179px !important; } #chatbox .input .filter { display: none !important; }
#chatbox .input .wrapper { position: relative; margin-left: 84px !important; width: calc(100% - 84px - var(--fw-in, 62px)) !important; } #chatbox.fw-wh .input .wrapper { margin-left: 190px !important; width: calc(100% - 190px - var(--fw-in, 62px)) !important; }
#chatbox .input .message:empty::before { content: 'Say something…'; color: var(--fw-ht-7a808b, #7a808b); pointer-events: none; }
.fw-in { position: absolute; z-index: 2; right: 3px; top: 50%; transform: translateY(-50%); display: flex; gap: 2px; align-items: center; }
.fw-in button { height: 22px; min-width: 22px; padding: 0 3px; background: none; border: 1px solid transparent; border-radius: 4px; color: var(--fw-ht-b6bac2, #b6bac2); font: 14px/1 var(--fw-font, "Segoe UI"), "Segoe UI Emoji", sans-serif; cursor: pointer; } .fw-in button:hover { border-color: var(--fw-hl-8b909a, #8b909a); color: var(--fw-ht-ffffff, #fff); }
.fw-in .fold { min-width: 14px; font-size: 13px; } .fw-in .go { background: var(--fw-hb-2b3036, #2b3036); border-color: var(--fw-hl-434852, #434852); } .fw-in .go svg { width: 12px; height: 12px; display: block; margin: auto; fill: currentColor; }
.fw-head { position: absolute; right: 24px; top: 3px; z-index: 3; display: flex; gap: 4px; }
.fw-head button { height: 20px; padding: 0 7px; background: none; border: 1px solid transparent; border-radius: 4px; color: var(--fw-ht-b6bac2, #b6bac2); font: 600 10.5px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; } .fw-head button:hover { color: var(--fw-ht-ffffff, #fff); border-color: var(--fw-hl-8b909a, #8b909a); }
.fw-head .chip { background: var(--fw-hb-2b3036, #2b3036); border-color: var(--fw-hl-454a54, #454a54); color: var(--fw-ht-e6e8ec, #e6e8ec); letter-spacing: .03em; } .fw-head .chip.on { background: var(--fw-hb-39321f, #39321f); border-color: var(--fw-hl-c9a749, #c9a749); color: var(--fw-ht-f0c85e, #f0c85e); } .fw-head .emo, .fw-head .gear { font-size: 13px; padding: 0 4px; }
#chatbox .chat-function { display: none !important; }
/* battle mode: the chat line is closed and the keys play the game */
#chatbox .battlemode { position: relative; height: 20px; border: 0 !important; text-align: left !important; } #chatbox .battlemode .bmtoggle { width: 100%; height: 100%; padding: 0 10px; border: 0; background: none; color: transparent; font-size: 0; text-align: left; cursor: pointer; }
#chatbox .battlemode .bmtoggle::before { content: ''; display: inline-block; width: 7px; height: 7px; margin-right: 7px; border-radius: 50%; background: var(--fw-hb-e5484d, #e5484d); } #chatbox .battlemode .bmtoggle::after { content: 'Battle mode — keys go to the game. Press Enter to chat.'; color: var(--fw-ht-9aa0aa, #9aa0aa); font: 11px var(--fw-font, "Segoe UI"), sans-serif; }
/* Chat page of the Settings window */
#chatbox { background: rgba(35,38,47, var(--fw-back, .8)) !important; }
#chatbox .contentwrapper .content { font-size: var(--fw-fs, 12px) !important; line-height: 1.4 !important; }
#chatbox.fw-times .content > [data-fw-t]::before { content: attr(data-fw-t); margin-right: 6px; color: var(--fw-ht-8b909a, #8b909a); font-size: .88em; }
${COLOURS.map(([k]) => `#chatbox.fw-k-${k} .content > [data-fw-k=${k}] { color: var(--fw-k-${k}) !important; }`).join('\n')}
.fw-pop { position: fixed; z-index: 9500; background: var(--fw-hb-161b1ffa, rgba(22,27,31,.98)); border: 1px solid var(--fw-hl-3a3f47, #3a3f47); border-radius: 6px; box-shadow: 0 8px 22px var(--fw-hs-00000080, rgba(0,0,0,.5)); font: 12px var(--fw-font, "Segoe UI"), sans-serif; color: var(--fw-ht-e6e8ec, #e6e8ec); }
.fw-pop[hidden] { display: none; }
.fw-chans { width: 204px; padding: 4px; } .fw-chans button { display: flex; width: 100%; gap: 9px; align-items: center; padding: 6px 12px; background: none; border: 0; border-radius: 4px; color: var(--fw-ht-b6bac2, #b6bac2); font: 600 12px var(--fw-font, "Segoe UI"), sans-serif; text-align: left; cursor: pointer; }
.fw-chans button:hover, .fw-chans button.on { background: var(--fw-hb-262b31, #262b31); color: var(--fw-ht-ffffff, #fff); } .fw-chans i { width: 8px; height: 8px; border-radius: 50%; flex: none; } .fw-chans span { flex: 1; } .fw-chans small { display: block; color: var(--fw-ht-6f7580, #6f7580); font-weight: 400; font-size: 10.5px; } .fw-chans kbd { color: var(--fw-ht-6f7580, #6f7580); font: 10px var(--fw-font, "Segoe UI"), sans-serif; }
.fw-emo { width: 286px; } .fw-emo nav { display: flex; gap: 2px; padding: 4px; border-bottom: 1px solid var(--fw-hl-3a3f47, #3a3f47); } .fw-emo nav button { flex: 1; height: 26px; background: none; border: 0; border-radius: 4px; font-size: 15px; cursor: pointer; } .fw-emo nav button.on { background: var(--fw-hb-2f343b, #2f343b); box-shadow: inset 0 -2px var(--fw-hs-dfbb50, #dfbb50); }
.fw-emo h4 { margin: 6px 8px 2px; color: var(--fw-ht-8b909a, #8b909a); font: 600 11px var(--fw-font, "Segoe UI"), sans-serif; } .fw-emo .grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 2px; padding: 2px 6px 8px; max-height: 150px; overflow: auto; }
.fw-emo .grid button { height: 30px; background: none; border: 0; border-radius: 4px; font-size: 18px; cursor: pointer; } .fw-emo .grid button:hover { background: var(--fw-hb-2f343b, #2f343b); }`;

// opts.settings(page): opens the Settings window
export function createChat(api, comp, own, opts = {}) {
    let ch = CHANNELS[0];
    const off = [];
    off.push(follow(api, n => n === 'ChatBox', c => {
        const undo = adopt(c.root, CSS), $ = s => c.root.querySelector(s), box = $('#chatbox'), input = $('.message'), who = $('.input .username'), added = [];
        const el = (html, parent, before) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; before ? parent.insertBefore(e, before) : parent.append(e); added.push(e); return e; };
        const chan = el('<button class="fw-chan" title="Where you talk"></button>', $('.input'), $('.input .wrapper'));
        const side = el('<div class="fw-in"><span class="rec"></span><button class="fold" title="Emoji you used last"></button><button class="emo" title="Emoji">🙂</button><button class="go" title="Send (Enter)"><svg viewBox="0 0 16 16"><path d="M14.5 1.5 1.5 6.8l5 1.9 1.9 5.3Z"/></svg></button></div>', $('.input'));
        const head = el('<div class="fw-head"><button class="tab" title="New chat tab">+</button><button class="chip" title="Talk to everyone on the server (#global). Click again for Say.">GLOBAL</button><button class="emotes" title="Emotes (Alt+L)">☺</button><button class="gear" title="Chat settings">⚙</button></div>', box);
        const chans = el('<div class="fw-pop fw-chans" hidden></div>', box);
        const groups = Object.keys(EMOJI);
        const emo = el(`<div class="fw-pop fw-emo" hidden><nav>${groups.map((g, i) => `<button data-g="${i}" title="${g}">${parse(EMOJI[g])[0][1]}</button>`).join('')}</nav><h4></h4><div class="grid"></div></div>`, box);
        const group = i => {
            emo.querySelectorAll('nav button').forEach((b, k) => b.classList.toggle('on', k === i));
            emo.querySelector('h4').textContent = groups[i];
            emo.querySelector('.grid').innerHTML = parse(EMOJI[groups[i]]).map(([n, e]) => `<button data-e="${esc(e)}" title=":${n}:">${e}</button>`).join('');
        };
        group(0);
        let recent = false;
        function recents() {
            const list = own.get('chatRecent');
            side.querySelector('.rec').innerHTML = recent ? list.map(e => `<button data-e="${esc(e)}">${e}</button>`).join('') : '';
            side.querySelector('.fold').textContent = recent ? '›' : '‹';
            side.querySelector('.fold').hidden = !list.length;
            box.style.setProperty('--fw-in', `${64 + (recent ? list.length * 25 : 0)}px`);
        }
        recents();
        function pick(id, focus = true) {
            ch = CHANNELS.find(x => x.id === id) || CHANNELS[0];
            chan.textContent = ch.label; head.querySelector('.chip').classList.toggle('on', ch.id === 'global');
            box.style.setProperty('--fw-ch', ch.color);
            box.classList.toggle('fw-wh', ch.id === 'whisper');
            if (who && ch.id !== 'whisper') who.value = '';
            if (focus) (ch.id === 'whisper' ? who : input)?.focus();
        }
        pick(ch.id, false);
        // the pop-ups float above the chat box (it clips what sticks out), from the button that opened them
        const toggle = (pop, other, from) => {
            other.hidden = true; pop.hidden = !pop.hidden;
            if (pop.hidden) return;
            if (pop === chans) chans.innerHTML = CHANNELS.map(x => `<button data-ch="${x.id}" class="${x === ch ? 'on' : ''}"><i style="background:${x.color}"></i><span>${x.label}<small>${x.note}</small></span><kbd>Alt+${esc(keyOf(own, x))}</kbd></button>`).join('');
            const r = from.getBoundingClientRect(), w = pop.offsetWidth;
            pop.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, pop === emo ? r.right - w : r.left))}px`;
            pop.style.bottom = `${innerHeight - $('.input').getBoundingClientRect().top + 6}px`;
        };
        const enter = () => { input.focus(); input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, composed: true })); };
        const press = sel => $(sel)?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const click = e => {
            const b = e.target.closest('button');
            if (!b) return;
            e.stopPropagation();
            if (b === chan) toggle(chans, emo, chan);
            else if (b.classList.contains('chip')) pick(ch.id === 'global' ? 'say' : 'global');
            else if (b.classList.contains('tab')) press('.battleopt2');          // the game's own buttons, hidden by us
            else if (b.classList.contains('gear')) { if (own.get('gear') === 'settings') opts.settings?.('chat'); else press('.battleopt'); }
            else if (b.classList.contains('emotes')) { const m = comp('Emoticons'); if (m) m.host.style.display = m.host.style.display === 'none' ? '' : 'none'; }
            else if (b.classList.contains('emo')) toggle(emo, chans, b);
            else if (b.classList.contains('fold')) { recent = !recent; recents(); }
            else if (b.classList.contains('go')) { if (input.textContent.trim()) enter(); else input.focus(); }
            else if (b.dataset.ch) { pick(b.dataset.ch); chans.hidden = true; }
            else if (b.dataset.g) group(Number(b.dataset.g));
            else if (b.dataset.e) {
                input.focus(); document.execCommand('insertText', false, b.dataset.e);
                if (!recent) { own.set('chatRecent', [b.dataset.e, ...own.get('chatRecent').filter(x => x !== b.dataset.e)].slice(0, 5)); recents(); }
            }
        };
        const ours = [chan, side, head, chans, emo];
        for (const ev of ['mousedown', 'pointerdown']) for (const e of ours) e.addEventListener(ev, x => x.stopPropagation());
        for (const e of ours) e.addEventListener('click', click);
        // Enter: to the channel, with the party and guild prefix and emoji as codes; Alt+key while typing: pick a channel
        const key = e => {
            if (typing) return;
            if (e.altKey && !e.ctrlKey) {
                const x = CHANNELS.find(k => keyOf(own, k).toUpperCase() === e.key.toUpperCase());
                if (x) { e.preventDefault(); e.stopPropagation(); pick(x.id); }
                return;
            }
            if (e.key !== 'Enter') return;
            const text = input.textContent.trim();
            if (!text) return;
            const out = encode(outgoing(text, ch));
            if (out !== input.textContent) input.textContent = out;
            if (ch.to && who) { who.value = ch.to; setTimeout(() => { if (ch.to || who.value[0] === '#') who.value = ''; }); }
            if (own.get('chatClose')) setTimeout(() => { if (!input.textContent) enter(); }, 30);   // an empty Enter closes the line
        };
        input?.addEventListener('keydown', key, true);
        // the log: codes back to pictures, the time and kind of each line
        const log = $('.contentwrapper');
        const show = node => {
            const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            for (let t = walk.nextNode(); t; t = walk.nextNode()) if (t.nodeValue.includes(':')) { const v = decode(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; }
        };
        // the game's line colours are made for a dark box: the same hue, dark enough to read, on a light look
        const tint = n => {
            const p = LOOKS[own.get('look')]?.h, c = (getComputedStyle(box).getPropertyValue(`--fw-k-${n.dataset.fwK}`).trim() || n.style.color).match(/[\da-f]{6}|\d+/gi);
            if (!p || !c) { delete n.dataset.fwC; return; }
            n.dataset.fwC = '';
            n.style.setProperty('--fw-c', `rgb(${readable(c.length > 2 ? c.slice(0, 3).map(Number) : hexOf(`#${c[0]}`), hexOf(p.paper), hexOf(p.ink))})`);
        };
        const mark = (n, now) => {
            if (n.nodeType !== 1 || !n.parentNode?.classList?.contains('content') || n.dataset.fwK !== undefined) return;
            if (now) n.dataset.fwT = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            n.dataset.fwK = kindOf(n.textContent, n.style.color) || '';
            tint(n);
        };
        const watch = new MutationObserver(list => { for (const m of list) m.addedNodes.forEach(n => { mark(n, true); if (n.nodeType === 1) show(n); else if (n.nodeType === 3) show(n.parentNode); }); });
        if (log) { watch.observe(log, { childList: true, subtree: true }); show(log); log.querySelectorAll('.content > *').forEach(n => mark(n)); }
        function look() {
            box.style.setProperty('--fw-fs', `${(12 * own.get('chatSize') / 100).toFixed(1)}px`);
            box.style.setProperty('--fw-back', own.get('chatBack') / 100);
            box.classList.toggle('fw-times', own.get('chatTimes'));
            const mine = own.get('chatColors');
            for (const [k] of COLOURS) { box.classList.toggle(`fw-k-${k}`, !!mine[k]); if (mine[k]) box.style.setProperty(`--fw-k-${k}`, mine[k]); }
        }
        look();
        for (const k of ['chatSize', 'chatBack', 'chatTimes', 'chatColors']) own.on(k, look);
        for (const k of ['look', 'chatColors']) own.on(k, () => log?.querySelectorAll('.content > *').forEach(tint));
        const away = e => { if (!e.composedPath().some(x => ours.includes(x))) { chans.hidden = true; emo.hidden = true; } };
        addEventListener('pointerdown', away, true);
        return () => { watch.disconnect(); removeEventListener('pointerdown', away, true); input?.removeEventListener('keydown', key, true); added.forEach(e => e.remove()); box.classList.remove('fw-wh', 'fw-times'); undo(); };
    }));
    off.push(createChatSettings(api, comp, own, opts));
    return () => off.forEach(f => f());
}

// ---- Chat settings: opened by the chat box's filter button (our gear) ----
const SET_CSS = `.w { width: 800px; max-height: 92vh; } header { height: 48px; } .cols { display: grid; grid-template-columns: 370px 1fr; gap: 8px; padding: 10px; align-items: start; overflow: auto; }
.well { padding: 9px 10px; margin-bottom: 8px; } .well b.t { display: block; margin-bottom: 3px; color: var(--fw-ht-ffffff, #fff); font-size: 13px; } .well p { margin: 0 0 8px; color: var(--fw-ht-6f7580, #6f7580); font-size: 11.5px; line-height: 1.35; }
.r { display: flex; align-items: center; justify-content: space-between; min-height: 28px; color: var(--fw-ht-c9ccd3, #c9ccd3); } .key { width: 108px; height: 23px; background: var(--fw-hb-161b1f, #161b1f); border: 1px solid var(--fw-hl-434852, #434852); border-radius: 4px; color: var(--fw-ht-ffffff, #fff); font: 600 11.5px var(--fw-font, "Segoe UI"), sans-serif; cursor: pointer; } .key:hover { border-color: var(--fw-hl-8b909a, #8b909a); } .key.cap { border-color: var(--fw-hl-dfbb50, #dfbb50); color: var(--fw-ht-f0c85e, #f0c85e); background: var(--fw-hb-39321f, #39321f); }
.top { display: flex; gap: 6px; align-items: flex-start; } .top p { flex: 1; } .tabs { padding: 0; margin-bottom: 6px; } .f { display: flex; align-items: center; min-height: 31px; border-bottom: 1px solid var(--fw-hl-262b31, #262b31); color: var(--fw-ht-ffffff, #fff); font-weight: 600; } .f:last-child { border: 0; } .f span { flex: 1; }
.cl { display: grid; grid-template-columns: 1fr 1fr; column-gap: 16px; } .cl .f { gap: 6px; color: var(--fw-ht-c9ccd3, #c9ccd3); } .cl .auto { height: 22px; padding: 0 8px; } .cl .auto.on { border-color: var(--fw-hl-c9a749, #c9a749); color: var(--fw-ht-f0c85e, #f0c85e); } input[type=color] { width: 37px; height: 22px; padding: 2px; background: var(--fw-hb-161b1f, #161b1f); border: 1px solid var(--fw-hl-434852, #434852); border-radius: 4px; cursor: pointer; } input[type=color]::-webkit-color-swatch-wrapper { padding: 1px; } input[type=color]::-webkit-color-swatch { border: 0; border-radius: 1px; }
.fw-sw { border-radius: 3px; width: 34px; } .fw-sw::after { border-radius: 2px; background: var(--fw-hb-b6bac2, #b6bac2); } .fw-sw[aria-checked=true] { background: var(--fw-hb-6b5622, #6b5622); } .fw-sw[aria-checked=true]::after { left: 17px; background: var(--fw-hb-f0c85e, #f0c85e); }`;
function createChatSettings(api, comp, own, opts) {
    const win = ownWindow(api, { pref: 'chatset-at', css: SET_CSS, html: '<header><h3>Chat settings<small></small></h3><span class="fw-g"></span><button class="x" aria-label="Close">×</button></header><div class="cols"><div><div class="well app"><b class="t">Appearance</b><div class="r"><span>Text size, background and timestamps</span><button class="fw-b open">Open in Settings</button></div></div><div class="well ch"></div></div><div class="well fl"></div></div>',
        onClose: () => { if (game) game.host.style.display = 'none'; }, keep: () => !!cap });
    const { $, root } = win;
    let game = null, tab = 'Chat', cap = null, capId = '';
    const btn = id => game?.root.querySelector(`.listoption button[data-id="${id}"]`);
    function draw() {
        if (!win.isOpen()) return;
        const name = game?.root.querySelector('.tabname')?.textContent || 'Main';
        $('header small').innerHTML = `Filters apply to <b>${esc(name)}</b>`;
        $('.ch').innerHTML = `<b class="t">Chat channels</b><p>Jump straight to a channel while you type. Click a key, then press a new letter (always with Alt).</p>${CHANNELS.map(c => `<div class="r"><span>${c.label}</span><button class="key${capId === c.id ? ' cap' : ''}" data-key="${c.id}">${capId === c.id ? 'Press a key…' : `ALT + ${esc(keyOf(own, c))}`}</button></div>`).join('')}`;
        const mine = own.get('chatColors');
        $('.fl').innerHTML = `<div class="top"><div style="flex:1"><b class="t">Message filters</b><p>A message shows in every chat tab whose filters accept it: turn a kind on there and off here to move it to another tab.</p></div><button class="fw-b" data-all="1">All on</button><button class="fw-b" data-all="0">All off</button></div>
            <div class="r" style="justify-content:flex-start;gap:8px">Editing tab <span class="fw-chip"><b>${esc(name)}</b></span></div><nav class="tabs">${[...Object.keys(FILTERS), 'Colours'].map(t => `<button data-t="${t}" class="${t === tab ? 'on' : ''}">${t}</button>`).join('')}</nav>
            ${tab === 'Colours' ? `<div class="cl">${COLOURS.map(([k, n, d]) => `<div class="f"><span>${n}</span><button class="fw-b auto${mine[k] ? '' : ' on'}" data-auto="${k}">Auto</button><input type="color" data-col="${k}" value="${mine[k] || d}" aria-label="${n} colour"></div>`).join('')}</div>`
        : FILTERS[tab].map(id => `<div class="f"><span>${NAMES[id]}</span><button class="fw-sw" role="switch" data-f="${id}" aria-label="${NAMES[id]}" aria-checked="${!!btn(id)?.classList.contains('on')}"></button></div>`).join('')}`;
    }
    root.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.classList.contains('open')) { win.close(); opts.settings?.('chat'); }
        else if (b.dataset.t) tab = b.dataset.t;
        else if (b.dataset.f) btn(b.dataset.f)?.click();
        else if (b.dataset.all) { const a = game?.root.querySelector('.all-on input'); if (a) { a.checked = b.dataset.all === '1'; a.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (b.dataset.auto) { const m = { ...own.get('chatColors') }; delete m[b.dataset.auto]; own.set('chatColors', m); }
        else if (b.dataset.key) { cap?.(); capId = b.dataset.key; cap = channelKey(own, capId, () => { cap = null; capId = ''; draw(); }); }
        draw();
    });
    root.addEventListener('change', e => { const k = e.target.dataset?.col; if (k) { own.set('chatColors', { ...own.get('chatColors'), [k]: e.target.value }); draw(); } });
    own.on('chatKeys', draw);
    const unfollow = follow(api, n => n === 'ChatBoxSettings', c => {
        const undo = adopt(c.root, ':host { opacity: 0 !important; pointer-events: none !important; }');
        const sync = () => { const on = getComputedStyle(c.host).display !== 'none'; if (on && !win.isOpen()) win.open(); else if (!on && win.isOpen()) win.close(); draw(); };
        game = c;
        const o = new MutationObserver(sync);
        o.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        const name = c.root.querySelector('.tabname');
        if (name) o.observe(name, { childList: true, characterData: true, subtree: true });
        return () => { o.disconnect(); undo(); if (game === c) game = null; };
    });
    return () => { unfollow(); win.dispose(); };
}

// Wait for a letter or digit and make it the channel's key; a key another channel has is swapped with it.
export function channelKey(own, id, done) {
    return captureKey(e => (/^Key[A-Z]$|^Digit\d$/.test(e.code) ? e.code.at(-1) : null), v => {
        if (v) {
            const now = Object.fromEntries(CHANNELS.map(c => [c.id, keyOf(own, c)])), other = CHANNELS.find(c => now[c.id] === v && c.id !== id);
            if (other) now[other.id] = now[id];
            own.set('chatKeys', { ...now, [id]: v });
        }
        done();
    });
}
export const channelKeys = own => CHANNELS.map(c => [c.id, c.label, keyOf(own, c)]);
