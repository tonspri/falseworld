// Falseworld v0.17.0: the command window. Every @command of the game server as a button, in a small panel you can drag
// and fold like the quest tracker; hover one to read what it does. A command that needs more words asks for them
// at the bottom; one that hurts asks first. Which ones your account may use comes from the server's own @commands list.
import { esc, ownInput, PARTS, FONT } from './kit.js';
import { NO_CURSOR } from './cursor.js';
import { presence } from './leave.js';
import { TALK } from './gate.js';

// One command per line: name | what it needs, if anything ([ ] = may be left out) | what it does. ! asks before it runs.
const LIST = {
    'You': `heal|[HP] [SP]|Fills your HP and SP, or adds the amounts you give
healap|[AP]|Fills your AP, or adds the amount you give
alive||Brings you back to life where you lie
resurrect||Brings you back with a Token of Siegfried or a similar effect, if you have one
save||Makes this spot your save point
storage||Opens your storage anywhere
guildstorage||Opens the guild storage
mail||Opens your mailbox
auction||Opens the auction window
stats||Lists your character's stats in chat
exp||Your levels and how far you are to the next one
speed|1 to 1000|Walking speed: 150 is normal, lower is faster
hide||Makes you invisible; use it again to come back
monsterignore||Monsters and players can't attack you; use it again to stop
killer||Lets you attack other players outside PvP
killable||Lets other players attack you outside PvP
size|0, 1 or 2|Your size: 0 normal, 1 small, 2 large
refresh||Fixes your position when the screen and the server disagree
autotrade||Your vending shop stays open while you are offline. It logs you out!
memo|[slot]|Saves this place for Warp Portal, or lists your saved places
fakename|name|Another name over your head until you log out
showexp||Shows EXP gains in chat
showzeny||Shows Zeny gains in chat
showdelay||Shows or hides the skill delay message
showrate||Shows or hides the server rates when you change map
autoloot|on, off or a %|Drops go straight into your bag, up to this drop chance
autolootitem|+ID, -ID or reset|Always picks up one item, by its ID
autoloottype|+type, -type or reset|Always picks up one kind of item, such as card or healing
noask||Turns down every trade and invite for you
ksprotection|[self, party or guild]|Stops others from taking your monsters
request|message|Sends a message to the GMs who are online
email|old address new address|Changes your account's e-mail address
langtype|language|The language of the server's messages`,
    'Level and stats': `baselevelup|levels|Adds base levels (a minus takes them away)
joblevelup|levels|Adds job levels (a minus takes them away)
jobchange|job name or ID|Changes your class
statuspoint|points|Gives status points
skillpoint|points|Gives skill points
traitpoint|points|Gives trait points (4th classes)
stat_all|[points]|Adds to every stat, or fills them all
trait_all|[points]|Adds to every trait, or fills them all
str|points|Adds STR
agi|points|Adds AGI
vit|points|Adds VIT
int|points|Adds INT
dex|points|Adds DEX
luk|points|Adds LUK
pow|points|Adds POW
sta|points|Adds STA
wis|points|Adds WIS
spl|points|Adds SPL
con|points|Adds CON
crt|points|Adds CRT
allskill||Gives you every skill of your class
questskill|skill ID|Gives you one quest skill
lostskill|skill ID|Takes one quest skill away
!resetstat||Gives all your status points back to spend again
!resetskill||Gives all your skill points back to spend again
!reset||Gives back both your status and skill points
feelreset||Forgets a Star Gladiator's marked maps
hatereset||Forgets a Star Gladiator's marked monsters
addfame|points|Adds to your fame as a Blacksmith, Alchemist or Taekwon
spiritball|1 to 100|Gives you spirit spheres
soulball|0 to 20|Gives you soul spheres`,
    'Travel': `go|town name or number|Takes you to a town
mapmove|map [x y]|Takes you to a map, and a cell if you give one
jump|[x y]|Teleports you on this map: random, or to a cell
load||Takes you to your save point
jumpto|character|Takes you to a player
recall|character|Brings a player to you
follow|character|Walks after a player; use it again to stop
where|character|The map and cell a player is on
tonpc|NPC name|Takes you to an NPC
!recallall||Brings everyone online to you
partyrecall|party|Brings a whole party to you
guildrecall|guild|Brings a whole guild to you`,
    'Items and Zeny': `item|name or ID [amount]|Gives you an item
item2|ID amount identified refine broken card card card card|Gives you an item with its refine and cards already set
itembound|ID amount bound|Gives you an item that can't be traded
itembound2|ID amount identified refine broken card card card card bound|The same, with refine and cards set
delitem|name or ID amount|Takes an item out of your bag
zeny|amount|Gives you Zeny (a minus takes it)
cash|amount|Gives you Cash Points
points|amount|Gives you Kafra Points
iteminfo|name or ID|What an item is: kind, price, weight and who drops it
idsearch|part of a name|Finds item IDs by name
whodrops|name or ID|The monsters that drop an item
refine|slot amount|Refines worn gear (slot 0 lists the slots)
grade|slot amount|Changes the grade of worn gear
setcard|slot place card|Puts a card or enchant in worn gear
produce|name or ID element stones|Makes a forged weapon with an element
identify||Opens the list of items to identify
identifyall||Identifies everything in your bag
repairall||Repairs everything in your bag
refineui||Opens the refine window
enchantgradeui||Opens the grade window
roulette||Opens the roulette
limitedsale||Opens the limited sale shop
itemlist||Lists your bag in chat
storagelist||Lists your storage in chat
cartlist||Lists your cart in chat
storeall||Puts your whole bag in storage
stockall|[item type]|Moves your cart into your bag
!dropall|[item type]|Throws your whole bag on the ground
!itemreset||Deletes everything in your bag
!clearstorage||Deletes everything in your storage
!clearcart||Deletes everything in your cart
!cleargstorage||Deletes everything in the guild storage
cleanarea||Removes items lying on the ground near you
cleanmap||Removes items lying on the ground on this map`,
    'Look': `model|hair colour clothes|Hair style, hair colour and clothes colour in one go
hair_style|number|Your hair style
hair_color|number|Your hair colour
dye|number|Your clothes colour
changelook|slot view|Shows another headgear, weapon or robe on you
bodystyle|job ID or off|The other outfit of your class
costume|name|Puts on a costume outfit, such as Hanbok or Summer
changedress||Takes off every costume outfit
stylist||Opens the stylist
changesex||Swaps your account's gender. It logs you out!
changecharsex||Swaps this character's gender. It logs you out!
disguise|monster or NPC|Makes you look like a monster
undisguise||Back to your own look
cart|0 to 9|Gives you a cart, or takes it away with 0
mount_peco||Gets you on or off your class's mount
mount2||Gets you on or off a cash mount
font|0 to 9|The font of your chat
fontcolor|colour|The colour of your channel chat
option|number number number|Shows effects or states on your character
effect|effect ID|Plays an effect on you
misceffect|effect ID|Plays a small effect, such as a level up
sound|file|Plays a sound file of the game
camerainfo|[range rotation latitude]|Shows or sets the camera`,
    'Monsters': `monster|name or ID [amount]|Makes monsters appear next to you
monstersmall|name or ID [amount]|The same, in small
monsterbig|name or ID [amount]|The same, in large
summon|name or ID [minutes]|A monster that fights for you
killmonster|[map]|Kills every monster on the map; they drop items
killmonster2||Kills every monster on the map, no drops
mobinfo|name or ID|A monster's stats, EXP and drops
mobsearch|name or ID|Where a monster is on this map
showmobs|name or ID|Marks a monster on your minimap
whereis|name or ID|The maps a monster lives on
clone|character|A copy of a player that fights for you
slaveclone|character|A copy that also follows you
evilclone|character|A copy that attacks`,
    'Pets and homunculus': `makeegg|pet|Gives you a pet egg
hatch||Opens your list of pet eggs
petfriendly|0 to 1000|How much your pet likes you
pethungry|0 to 100|How full your pet is
petrename||Lets you name your pet again
pettalk|message|Your pet says something
makehomun|homunculus ID|Makes a homunculus
homlevel|levels|Adds homunculus levels
homevolution||Evolves your homunculus, if it can
hommutate|[homunculus ID]|Mutates your homunculus, if it can
homfriendly|0 to 1000|How much your homunculus likes you
homhungry|0 to 100|How full your homunculus is
hominfo||Your homunculus's numbers
homstats||Your homunculus's stats against the average
homshuffle||Rolls your homunculus's stats again
homtalk|message|Your homunculus says something`,
    'Party and guild': `companion|list, summon NAME…|Your companions: list, summon, dismiss, gear, skills
party|name|Makes a party
partyoption|yes/no yes/no|Party sharing: who may pick up, then how items are dealt out
partysharelvl|levels|The level gap a party may share EXP over, for now
changeleader|character|Hands your party to someone
guild|name|Makes a guild
guildlevelup|levels|Adds guild levels
changegm|character|Hands your guild to someone
!breakguild||Ends your guild for good
trade|character|Opens a trade with a player, wherever they are
marry|character|Marries you to a player
divorce||Ends your marriage
adopt|parent, parent, child|Two married players adopt a third
duel|[players or a name]|Starts a duel
invite|character|Asks a player into your duel
accept||Accepts a duel
reject||Turns a duel down
leave||Leaves the duel`,
    'Chat': `channel|[join, leave, list…]|Chat channels; on its own it lists what you can do
join|#channel [password]|Joins a chat channel
me|message|Says it as an action: * name message *
broadcast|message|A yellow line for everyone, with your name
localbroadcast|message|The same, on this map only
kami|message|A yellow line for everyone, without your name
kamib|message|The same in blue
kamic|RRGGBB message|The same in a colour you pick
lkami|message|Without your name, on this map only
npctalk|NPC, message|Makes an NPC say something
gmotd||Shows everyone the message of the day
partyspy|party|Lets you read a party's chat
guildspy|guild|Lets you read a guild's chat
clanspy|clan|Lets you read a clan's chat`,
    'Quests and skills': `setquest|quest ID|Gives you a quest
completequest|quest ID|Finishes a quest
erasequest|quest ID|Takes a quest out of your log
checkquest|quest ID|Whether you have or finished a quest
skillid|part of a name|Finds a skill's ID
skilltree|skill ID character|What a player still needs for a skill
useskill|skill ID level target|Uses a skill on a player
resetcooltime||Every skill is ready again
displayskill|skill ID [level]|Plays a skill's effect only
displayskillcast|skill ID [level]|Plays a skill's casting only
displayskillunit|unit ID [level]|Plays a ground skill's effect only
displaystatus|status ID on time|Shows a status icon only
skillon||Allows skills on this map
skilloff||Forbids skills on this map`,
    'Players': `who|[name]|Who is online, with party and guild
who2|[name]|Who is online, with class and level
who3|[name]|Who is online, with map and cell
whomap|[map]|Who is on a map
whomap2|[map]|The same, with class and level
whomap3|[map]|The same, with cell
whogm|[name]|Which GMs are online
users||How many players each map has
accinfo|account or name|Account details of a player
raise|character|Brings a player back to life
raisemap||Brings everyone on this map back to life
cloneequip|character|Wears a copy of a player's gear
clonestat|character|Copies a player's stats
!kill|character|Kills a player
!nuke|character|Blows a player up, with all around them
!doom||Kills everyone on the server who is not a GM
!doommap||Kills everyone on this map who is not a GM
!kick|character|Throws a player off the server
!kickall||Throws everyone off the server
mute|minutes character|A player can't talk or use skills for a while
unmute|character|Lets a muted player talk again
!mutearea|minutes|Mutes everyone on your screen
!fullstrip|character|Takes off all of a player's gear
!jail|character|Puts a player in jail
!jailfor|time character|Puts a player in jail for a time
jailtime||How long you still sit in jail
unjail|character|Lets a player out of jail
!ban|time character|Bans an account for a time, such as +1d
unban|character|Lifts an account's ban
!char_ban|time character|Bans one character for a time
char_unban|character|Lifts a character's ban
!char_block|character|Blocks an account until you undo it
char_unblock|character|Unblocks an account
vip|time character|VIP for a player, for a time
macrochecker|[map]|Sends everyone on a map the bot check
disguiseall|monster|Turns everyone online into a monster
undisguiseall||Everyone back to their own look
disguiseguild|monster, guild|Turns a guild into a monster
undisguiseguild|guild|A guild back to its own look
sizeall|0, 1 or 2|Everyone's size
sizeguild|0, 1 or 2 guild|A guild's size
refreshall||Fixes the position of everyone online`,
    'Weather and map': `day||Daylight for everyone
night||Night for everyone
snow||Snow on this map
sakura||Cherry blossoms on this map
leaves||Falling leaves on this map
fog||Fog on this map
clouds||Clouds on this map
clouds2||Darker clouds on this map
fireworks||Fireworks on this map
clearweather||Ends the weather on this map
pvpon||Turns PvP on here
pvpoff||Turns PvP off here
gvgon||Turns guild war rules on here
gvgoff||Turns guild war rules off here
allowks||Allows or forbids taking others' monsters here
mapinfo|[0 to 3] [map]|What a map is and what it allows
mapflag|[flag 0 or 1]|Shows or changes this map's rules
gat||The kinds of ground around you
agitstart||Starts War of Emperium
agitend||Ends War of Emperium
agitstart2||Starts War of Emperium: Second Edition
agitend2||Ends War of Emperium: Second Edition
agitstart3||Starts War of Emperium: Training Edition
agitend3||Ends War of Emperium: Training Edition`,
    'NPCs': `hidenpc|NPC name|Hides an NPC
shownpc|NPC name|Shows a hidden NPC
npcmove|x y NPC name|Moves an NPC
addwarp|map x y name|Makes a warp here to another map
loadnpc|file|Loads an NPC script file
!unloadnpc|NPC name|Removes one NPC until the next restart
!unloadnpcfile|file|Removes a script file's NPCs until the next restart
!reloadnpcfile|file|Loads a script file again`,
    'Server': `commands||Lists the commands you may use
charcommands||Lists the # commands you may use on others
help|command|Explains a command
rates||The server's EXP and drop rates
servertime||The server's date and time
uptime||How long the server has been running
version||The server's version
extensions||The server's extensions, and which are on
extensioninfo|ID|What one extension does
populate|amount [map], or stop|Fills maps with stand-in players, when the app has them on
set|variable [value]|Reads or sets a script variable
setbattleflag|setting value|Changes a server setting until the next restart
adjgroup|group ID|Another GM level for you, until you log out
addperm|permission|Adds a permission to a player, for now
rmvperm|permission|Takes a permission away, for now
send|hex|Sends a raw packet. For testing
!reload|type|Loads one of the server's lists again
!reloadscript||Loads every NPC again. The game stops for a moment
!reloaditemdb||Loads the items again
!reloadmobdb||Loads the monsters again
!reloadskilldb||Loads the skills again
!reloadquestdb||Loads the quests again
!reloadstatusdb||Loads the status effects again
!reloadpcdb||Loads the player tables again
!reloadinstancedb||Loads the instances again
!reloadachievementdb||Loads the achievements again
!reloadattendancedb||Loads the attendance rewards again
!reloadbarterdb||Loads the barter shops again
!reloadcashdb||Loads the cash shop again
!reloadbattleconf||Loads the battle settings again
!reloadatcommand||Loads the command settings again
!reloadlogconf||Loads the log settings again
!reloadmotd||Loads the message of the day again
!reloadmsgconf||Loads the server's messages again
!mapexit||Turns the map server off. The game stops for everyone`,
};
// -> [{ name, args, desc, ask, group }]
export const COMMANDS = Object.entries(LIST).flatMap(([group, text]) => text.split('\n').map(l => { const [n, args, desc] = l.split('|'); return { name: n.replace('!', ''), args, desc, ask: n[0] === '!', group }; }));
const needs = c => !!c.args && c.args[0] !== '[';

// The server's answer to @commands, line by line: feed(text) is true for a line of it. done(Set of names) at its end.
export function listReader(done) {
    let on = false;
    const names = new Set();
    return text => {
        const t = text.trim();
        if (/^Commands available:/i.test(t)) { on = true; return true; }
        if (!on) return false;
        if (/^\d+ commands found/i.test(t) || /^No commands found/i.test(t)) { on = false; done(names); return true; }
        if (!/^[a-z0-9_]+(\s+[a-z0-9_]+)*$/.test(t)) return false;   // someone talks in between
        t.split(/\s+/).forEach(n => names.add(n));
        return true;
    };
}

const CSS = `
:host { position: fixed; z-index: 9010; top: 0; left: 0; user-select: none; } * { box-sizing: border-box; } [hidden] { display: none !important; } ${PARTS}
.p { --o: .92; --bg-rgb: var(--fw-wb3-23262f, 35, 38, 47); --ln-rgb: var(--fw-wb3-4a4f5c, 74, 79, 92); width: 286px; padding: 6px 8px 8px; color: var(--fw-wt-e6e8ee, #e6e8ee); font: 12px/1.35 ${FONT}; background: rgba(var(--bg-rgb),var(--o)); border: 1px solid rgba(var(--ln-rgb),var(--o)); border-radius: 6px; box-shadow: 0 4px 16px rgba(0,0,0,calc(.45 * var(--o))); }
.head { display: flex; align-items: center; gap: 6px; padding-bottom: 5px; margin-bottom: 6px; border-bottom: 1px solid var(--fw-wl-4a4f5cb3, rgba(74,79,92,.7)); cursor: grab; touch-action: none; } .head:active { cursor: grabbing; } .head b { font-weight: 600; } .head .n { flex: 1; color: var(--fw-wt-7f8493, #7f8493); font-size: 11px; }
.icon { display: flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 4px; background: none; color: var(--fw-wt-a7acb8, #a7acb8); cursor: pointer; } .icon:hover { background: var(--fw-wb-ffffff14, rgba(255,255,255,.08)); color: var(--fw-wt-ffffff, #fff); } .icon svg { width: 13px; height: 13px; fill: currentColor; } .fold svg { transition: transform .15s; }
.folded .fold svg { transform: rotate(-90deg); } .folded .head { padding-bottom: 0; margin-bottom: 0; border-bottom: 0; } .folded .body { display: none; }
.set { margin-bottom: 7px; padding: 8px; border-radius: 4px; background: var(--fw-wb-32353ef2, rgba(50,53,62,.95)); border: 1px solid var(--fw-wl-4a4f5ce6, rgba(74,79,92,.9)); color: var(--fw-wt-a7acb8, #a7acb8); font-size: 11px; } .set label, .set div { display: flex; align-items: center; justify-content: space-between; gap: 8px; } .set div { margin-top: 7px; } .set input { flex: 1; accent-color: var(--fw-wa-e8b84b, #e8b84b); }
.fw-sr { width: 100%; margin-bottom: 6px; } .list { max-height: min(46vh, 420px); overflow: auto; scrollbar-width: thin; scrollbar-color: var(--fw-wa-6b5622, #6b5622) transparent; }
.list h4 { position: sticky; top: 0; z-index: 1; margin: 0; } .list h4 button { display: flex; width: 100%; height: 25px; align-items: center; gap: 6px; padding: 0 4px; border: 0; background: var(--fw-wb-2a2d36, #2a2d36); border-radius: 3px; color: var(--fw-wt-c9a75a, #c9a75a); font: 600 12px ${FONT}; text-align: left; cursor: pointer; } .list h4 button:hover { color: var(--fw-wt-f0c85e, #f0c85e); } .list h4 em { margin-left: auto; color: var(--fw-wt-7f8493, #7f8493); font: 11px ${FONT}; }
.grid { display: flex; flex-wrap: wrap; gap: 4px; padding: 5px 2px 9px; } .c { height: 25px; padding: 0 8px; border: 1px solid var(--fw-wl-434852, #434852); border-radius: 4px; background: var(--fw-wb-2b3036, #2b3036); color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px ${FONT}; cursor: pointer; } .c:hover, .c:focus-visible { border-color: var(--fw-wl-c9a749, #c9a749); color: var(--fw-wt-ffffff, #fff); outline: 0; } .c.on { border-color: var(--fw-wl-c9a749, #c9a749); background: var(--fw-wb-39321f, #39321f); color: var(--fw-wt-f0c85e, #f0c85e); } .c.ask { border-color: var(--fw-wl-7a3a3e, #7a3a3e); } .c.off { opacity: .42; }
.foot { margin-top: 7px; padding-top: 7px; border-top: 1px solid var(--fw-wl-4a4f5cb3, rgba(74,79,92,.7)); min-height: 47px; } .foot b { color: var(--fw-wt-f0c85e, #f0c85e); } .foot p { margin: 0; color: var(--fw-wt-a7acb8, #a7acb8); } .foot form { display: flex; gap: 5px; margin-top: 6px; } .foot .fw-sr { margin: 0; flex: 1; } .foot .red { background: var(--fw-wb-7a2b2f, #7a2b2f); border-color: var(--fw-wl-a33b40, #a33b40); color: #fff; }
.tip { position: fixed; z-index: 2; width: 232px; padding: 7px 10px; color: var(--fw-wt-e6e8ee, #e6e8ee); font: 12px/1.35 ${FONT}; border: 1px solid var(--fw-wl-4a4f5c, #4a4f5c); border-radius: 5px; background: var(--fw-wb-1b1e25, #1b1e25); box-shadow: 0 6px 18px var(--fw-ws-00000080, rgba(0,0,0,.5)); pointer-events: none; } .tip code { display: block; margin-bottom: 2px; color: var(--fw-wt-f0c85e, #f0c85e); font: 600 12px ${FONT}; } .tip small { display: block; margin-top: 3px; color: var(--fw-wt-e89a8a, #e89a8a); }`;
const FOLD = '<svg viewBox="0 0 16 16"><path d="M2.5 5h11L8 11.5Z"/></svg>', GEAR = '<svg viewBox="0 0 16 16"><path fill-rule="evenodd" d="M6.4 1.5h3.2l.35 1.55c.42.16.81.38 1.16.64l1.52-.52 1.6 2.77-1.22 1.02c.07.32.11.66.11 1.01s-.04.69-.11 1.01l1.22 1.02-1.6 2.77-1.52-.52a5.3 5.3 0 0 1-1.16.64L9.6 14.5H6.4l-.35-1.55a5.3 5.3 0 0 1-1.16-.64l-1.52.52-1.6-2.77 1.22-1.02A4.7 4.7 0 0 1 2.88 8c0-.35.04-.69.11-1.01L1.77 5.97l1.6-2.77 1.52.52c.35-.26.74-.48 1.16-.64ZM8 6.15A1.85 1.85 0 1 0 8 9.85 1.85 1.85 0 0 0 8 6.15Z"/></svg>', CLOSE = '<svg viewBox="0 0 16 16"><path d="m4 2.6 4 4 4-4L13.4 4l-4 4 4 4-1.4 1.4-4-4-4 4L2.6 12l4-4-4-4Z"/></svg>';

export function createCommands(api, comp) {
    const prefs = { x: null, y: 130, folded: false, open: false, back: 92, mine: false, shut: Object.keys(LIST).slice(1), ...api.preferences.get('commands-v1', {}) };
    const save = () => { try { api.preferences.set('commands-v1', prefs); } catch {} };
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${NO_CURSOR}</style><div class="p" role="dialog" aria-label="Commands"><div class="head"><b>Commands</b><span class="n"></span><button class="icon fold" title="Fold" aria-label="Fold">${FOLD}</button><button class="icon gear" title="Settings" aria-label="Settings">${GEAR}</button><button class="icon shut" title="Close" aria-label="Close">${CLOSE}</button></div>
<div class="body"><div class="set" hidden><label>Background<input type="range" min="0" max="100" aria-label="Background"></label><div>Only the ones I can use<button class="fw-sw" role="switch" aria-label="Only the ones I can use"></button></div></div>
<label class="fw-sr">⌕<input class="q" placeholder="Search a command or what it does" aria-label="Search commands"></label><div class="list"></div><div class="foot"></div></div></div><div class="tip" hidden></div>`;
    document.body.append(host);
    const $ = s => root.querySelector(s), box = $('.p'), tip = $('.tip'), q = ownInput($('.q'));
    let allowed = null, picked = null, note = '', inGame = false, asked = -1e9;
    const can = c => !allowed || allowed.has(c.name);
    const isOpen = () => prefs.open && inGame;

    for (const ev of ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu']) host.addEventListener(ev, e => e.stopPropagation());
    function place() {
        const w = box.offsetWidth || 286, x = prefs.x ?? innerWidth - w - 330;
        host.style.left = `${Math.round(Math.max(0, Math.min(innerWidth - w, x)))}px`; host.style.top = `${Math.round(Math.max(0, Math.min(innerHeight - 36, prefs.y)))}px`;
    }
    function look() {
        host.style.display = isOpen() ? '' : 'none';
        box.classList.toggle('folded', prefs.folded); box.style.setProperty('--o', prefs.back / 100);
        $('.set input').value = prefs.back; $('.set .fw-sw').setAttribute('aria-checked', prefs.mine); $('.fold').title = prefs.folded ? 'Unfold' : 'Fold';
        tip.hidden = true;
        if (isOpen()) place();
    }
    const btn = c => `<button class="c${c.ask ? ' ask' : ''}${can(c) ? '' : ' off'}${picked === c ? ' on' : ''}" data-c="${c.name}">${c.name}${needs(c) ? '…' : ''}</button>`;
    function draw() {
        const s = q.value.trim().toLowerCase().replace(/^@/, ''), list = COMMANDS.filter(c => (!prefs.mine || can(c)) && (!s || `${c.name} ${c.desc}`.toLowerCase().includes(s))), top = $('.list').scrollTop;
        $('.n').textContent = allowed ? `${COMMANDS.filter(can).length} of ${COMMANDS.length} yours` : `${COMMANDS.length}`;
        $('.list').innerHTML = Object.keys(LIST).map(g => {
            const some = list.filter(c => c.group === g), shut = !s && prefs.shut.includes(g);
            return some.length ? `<h4><button data-g="${g}" aria-expanded="${!shut}">${shut ? '▸' : '▾'} ${g}<em>${some.length}</em></button></h4>${shut ? '' : `<div class="grid">${some.map(btn).join('')}</div>`}` : '';
        }).join('') || '<p class="fw-dim">Nothing by that name.</p>';
        $('.list').scrollTop = top;
    }
    function foot() {
        const c = picked, f = $('.foot');
        if (!c) { f.innerHTML = `<p role="status">${esc(note || 'Point at a command to read what it does. Answers show in the chat box.')}</p>`; return; }
        f.innerHTML = `<b>@${c.name}</b> <span class="fw-dim">${esc(c.args)}</span><p>${esc(c.desc)}</p><form>${c.args ? `<label class="fw-sr"><input class="a" placeholder="${esc(c.args)}" aria-label="${esc(c.args)}"></label>` : ''}<button class="fw-b ${c.ask ? 'red' : 'gold'}">${c.ask ? 'Yes, run it' : 'Run'}</button><button type="button" class="fw-b no">Cancel</button></form>`;
        if (c.args) ownInput($('.a')).focus();
    }
    function send(c, args = '') {
        const line = `@${c.name}${args ? ` ${args}` : ''}`;
        let ok = false;
        try { ok = api.server.command(line) !== false; } catch {}
        note = ok ? `Sent ${line}` : api.talking() ? TALK : 'Could not send it. Are you on a map?';
        picked = null; draw(); foot();
    }

    // What this account may use: asked once with @commands; its answer is read from the chat box and kept out of sight.
    let wait = null;
    function ask() {
        if (allowed || wait || !comp('ChatBox') || performance.now() - asked < 5000) return;
        asked = performance.now();
        const read = listReader(names => { if (names.size) { allowed = names; draw(); } stop(); }), chat = comp('ChatBox').root;
        const seen = new MutationObserver(rs => { for (const r of rs) for (const n of r.addedNodes) if (n.nodeType === 1 && wait && read(n.textContent)) n.style.setProperty('display', 'none', 'important'); });
        const stop = () => { seen.disconnect(); clearTimeout(wait); wait = null; };
        wait = setTimeout(stop, 4000); ask.stop = stop;
        seen.observe(chat, { childList: true, subtree: true });
        try { if (api.server.command('@commands') === false) stop(); } catch { stop(); }
    }

    root.addEventListener('click', e => {
        const b = e.target.closest('button'), d = b?.dataset;
        if (!b) return;
        if (d.g) { const i = prefs.shut.indexOf(d.g); if (i < 0) prefs.shut.push(d.g); else prefs.shut.splice(i, 1); save(); draw(); }
        else if (d.c) {
            const c = COMMANDS.find(x => x.name === d.c);
            tip.hidden = true;
            if (!can(c)) { picked = null; note = `Your account may not use @${c.name}. A GM account can.`; draw(); foot(); }
            else if (c.args || c.ask) { picked = c; note = ''; draw(); foot(); }
            else send(c);
        }
        else if (b.classList.contains('fold')) { prefs.folded = !prefs.folded; save(); look(); }
        else if (b.classList.contains('gear')) { if (prefs.folded) { prefs.folded = false; save(); look(); $('.set').hidden = false; } else $('.set').hidden = !$('.set').hidden; }
        else if (b.classList.contains('shut')) toggle();
        else if (b.classList.contains('fw-sw')) { prefs.mine = !prefs.mine; save(); look(); draw(); }
        else if (b.classList.contains('no')) { picked = null; draw(); foot(); }
    });
    root.addEventListener('submit', e => {
        e.preventDefault();
        const args = $('.a')?.value.trim().replace(/[\r\n]+/g, ' ') || '';
        if (needs(picked) && !args) return $('.a').focus();
        send(picked, args);
    });
    q.addEventListener('input', draw);
    $('.set input').addEventListener('input', e => { prefs.back = Number(e.target.value); box.style.setProperty('--o', prefs.back / 100); save(); });
    const hint = e => {
        const b = e.target.closest?.('.c');
        tip.hidden = !b;
        if (!b) return;
        const c = COMMANDS.find(x => x.name === b.dataset.c), r = b.getBoundingClientRect();
        tip.innerHTML = `<code>@${c.name}${c.args ? ` ${esc(c.args)}` : ''}</code>${esc(c.desc)}${can(c) ? '' : '<small>Your account may not use this one.</small>'}`;
        const t = tip.getBoundingClientRect();
        tip.style.left = `${Math.max(4, Math.min(innerWidth - t.width - 4, r.left))}px`;
        tip.style.top = `${r.bottom + 6 + t.height > innerHeight ? r.top - t.height - 6 : r.bottom + 6}px`;
    };
    root.addEventListener('pointerover', hint); root.addEventListener('focusin', hint); root.addEventListener('focusout', () => { tip.hidden = true; }); $('.list').addEventListener('scroll', () => { tip.hidden = true; });
    host.addEventListener('pointerleave', () => { tip.hidden = true; });
    $('.head').addEventListener('pointerdown', e => {
        if (e.button || e.target.closest('button')) return;
        const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = m => { prefs.x = Math.round(m.clientX - dx); prefs.y = Math.round(m.clientY - dy); place(); };
        const up = () => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); save(); };
        addEventListener('pointermove', move, true); addEventListener('pointerup', up, true);
    });
    function toggle() { prefs.open = !prefs.open; save(); look(); if (isOpen()) ask(); }
    addEventListener('resize', place);
    const offMap = presence(api, () => { inGame = true; look(); if (isOpen()) ask(); }, () => { inGame = false; allowed = null; picked = null; look(); });
    draw(); foot(); look();
    return { toggle, isOpen, dispose() { ask.stop?.(); offMap(); removeEventListener('resize', place); host.remove(); } };
}
