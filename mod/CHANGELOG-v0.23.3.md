# v0.23.3
- Fixed: the whole game could jump up and leave the lower half of the screen black, for example when you opened the Navigation window in a town full of shops. Thanks to buZZd22 for the video.

# v0.23.2
- Fixed: the game froze or stuttered when an NPC changed its text, worse the longer you played. Each line added the dialogue box's styles once more; they are added once now. Thanks to wacko, who found the cause.
- Fixed: the NPC's name and picture could blink or vanish when a page had more than one line.
- Fixed: the text on shop signs above players was white on white in the lighter looks. It reads in every look now. Thanks to buZZd22 and Zaphonia.

# v0.23.1
- Fixed: lines like "@falseworldstock 368 count" said aloud by your character while you talk to an NPC. Falseworld's own checks now wait until the talk is over.
- Warps, claims and other buttons pressed during a talk ask you to finish talking first.
- When the server does not answer, repeated checks slow down, and your face in the player frame keeps trying until it loads.
- Fixed: the Status window could lock, with every + greyed out until the game was restarted, when a map loaded while your points were being saved.
- Fixed: a stat showed one point too many for a moment while saving.
- Fixed: the white picture behind new items in the Inventory. They have a gold edge and dot now.
- Fixed: the zeny box stuck out of the smallest Inventory when you carry a lot.
- Fixed: a quest warp typed by hand could go to the jail, PvP, WoE and battleground maps. Every warp follows the same rules now.
- Storage has its own Ammo tab again.
- New: Status, Equipment and Inventory each have their own Compact switch (Settings, Layout and size).
- New: item descriptions can be made wider. Drag the right edge or the corner; double-click the edge for the normal width.

# v0.23.0
- New: the Adventure Hub. 43 instances and 221 dailies in one window, with what is ready, what is resting and for how long, a warp to each NPC and the way on foot.
- Skia Nerius stands beside it. Click a locked instance and she tells you how to unlock it and where to begin; otherwise she has a tip now and then.
- Its lines on top of the quest tracker show how much is ready and when the day starts over. Settings, Quest tracker hides them.
- Needs Apply & restart: the hub has its own server part.

# v0.22.1

- Edit layout: slower double-clicks on a corner (up to half a second) also bring back the normal size.
- Quest tracker: a long list no longer runs behind the menu bar while its settings or a route are open.

# v0.22.0
- Edit layout: resize the skill bar, player info, EXP bars, buffs, tracker, menu bar and the other pieces, 60% to 200%. Drag the corner of a piece's box; double-click the corner for the normal size. Undo, Revert and saved layouts include sizes.
- Settings, Layout and size: Skill bar size.
- Storage: point at an item to see its name and how many you have, as in the Inventory.
- The skill bar's hover text sits just above the bar.

# v0.21.0
- Night skies for character select and create: Charcoal, Moonlit and Aurora, or Light as before. Auto follows your look. Settings, Look.
- Compact windows: Status, Equipment and Inventory at about 300 pixels wide. Settings, Layout and size.
- Status can be resized by its corner. Double-click for the normal size.
- NPC names: Boxes, Plain text or Off. Settings, Names. The codes after a # (Guide#prt) no longer show.
- Character select shows the 15 slots the server really gives, not 30.
- Warpers from other mods that write their maps as "Prontera (prontera)" open as map cards too.

# v0.20.2
- First public release.
- Valhalla on a small game window: Settings, Quests and the other big windows keep their full height and their title stays on screen.
- An abandoned quest no longer comes back in the tracker for a few seconds.
- Licences added: GPL-3.0 for the mod, SIL Open Font License for its fonts.

# v0.20.1
- In the five new looks, your character in Equipment is twice as large, like in the Costumes window, and stands on its shadow.
- In the five new looks, the skill bar is the same size as in Current.
- The FPS counter follows the look, so it can be read again.

# v0.20.0
- Looks: Settings, Look changes every window at once. Choose Current (charcoal and gold, unchanged), Starlight, White Guild, Traveller's Journal, Valhalla or Classic, grown up. It changes at once and is remembered.
- Each look has its own colours, lettering, window shapes, player frame, hotbar and menu buttons. Valhalla puts your health above the hotbar.
- In the five new looks, item and skill pictures are twice as large and stay sharp, in larger bag, equipment and hotbar places.
- In the five new looks, Character page (Alt+V) opens Equipment and Inventory side by side. All but Classic also have tabs beside the big windows: Character, Quests, World map, Settings.
- Chat colours are darkened on the light looks so every line stays readable.

# v0.19.0
- New Quests window, laid out like Settings. It opens from "Tracking" or a quest's name in the tracker, Alt+U, and any map on the World Map.
- Take now: every quest your character can start, nearest first, with its level and how far it is. The server checks the same conditions the NPC does. Job change quests of other classes never show; your own class has its own page.
- A map's page: the quests that start there, the ones in your log, Show the way and Warp there.
- A quest's page: its quest line step by step, what it asks, what it takes, where to hand it in, and what it pays.
- Claim reward: finished hunts and brought items can be handed in from the window or the tracker, without going back to the NPC (281 quests). Quests whose NPC does more than pay a reward stay with the NPC.
- Achievements are in the same window, with Claim reward and Claim all.
- World Map: All maps shows each map's real name (prt_fild01, mjolnir_11). A gold ! marks maps with quests you can take, and a route shows its maps numbered, with the goal in green. Settings, Navigation has the line's colour and thickness.
- New settings: seconds left on cooling skills, warnings when arrows or healing items run low, and your own keys for Falseworld's windows and for hiding the interface.

# v0.18.0
- Traveller Passport: every option of standart-npc's Warper is a card with its map's picture: towns, fields (Geffen Field 12, 13 and 14 too), dungeons, guild castles, guild dungeons, instances and special areas. The menus above them are cards as well, with how many places each holds.
- Without standart-npc: Kafras, the teleport staff in the cities, Cool Event Corp., boats and teleport scrolls open the passport too, with their prices.
- Guild castles that share a map, and maps of a few small rooms, show a close-up with a dot where you land.
- Fix: long names pushed the last column off the window; maps that use another map's picture had none.

# v0.17.0
- Fix: a click on the World Map showed the map you stand on, on a pink background. It now opens the map you clicked: its own picture, its monsters, how far it is, and what it leads to.
- Warp there: go straight to a map from the World Map or Navigation. Not to PvP, WoE, battleground or quest-only maps.
- Midgard Pw02 and Midgard North have maps on the World Map. The game lists none there, so Falseworld placed ten.
- Fix: Navigation started no route without an active quest. A route now also shows the map it leads to, and says why when there is no way on foot.
- Gray map (Settings, Graphics): flat tiles instead of the ground, cell grid, hidden scenery, four colour sets or your own colours.
- Commands window (menu, Adventure): every server command as a button, with what it does on hover, search and groups. Drag it, fold it, set its background. Commands your account may not use are dimmed.
- Fix: with a resized Equipment or Skills window, leaving the game stopped Falseworld's clean-up halfway.

# v0.16.0
- New Settings window in the Escape menu, in place of Graphics, Sound and Hotkeys: 19 pages with switches, sliders, keys and search. The gear in the menu bar opens it too.
- Fix: the gear above the chat did nothing. It opens the new Chat settings: filters for each tab, colours for each kind of line, and the channel keys.
- Chat: buttons for a new tab, Global and emotes; the emoji you used last; timestamps, text size and background. Channel keys are now Alt+Y, O, B, P, D and N, and can be changed.
- New Navigation window: search maps, NPCs and monsters, every map on the way with its picture, recent places, Clear route. A route now survives closing the window.
- Quest window: Find quests lists the closest quests you don't have yet, and the quest you follow sits on top.
- World Map: drag and resize the window; a click on a map finds that map.
- Fix: an empty row at the top of the quest tracker, and redraws that could swallow a click on it.
- Fix: the player frame, tracker and menu bar covered parts of Falseworld's own windows and the World Map.
- Fix: a ping key also pinged while you typed in chat.

# v0.15.0
- The route on the ground is one smooth curve that stays put while you walk, cream with a glow, hidden under roofs. Colour, opacity, speed, size and spacing in the mod's settings.
- Pings: middle click the ground (or your own key) for a light pillar, a minimap dot and a chat line. Hold or drag for the ping wheel: Look here, Danger, Go here, On my way.
- Chat box: a Say button picks Say, Global, Map, Party, Guild or Whisper (Alt+Y/G/M/P/U/W while typing), an emoji picker with 7 groups, and the channels listed in the chat settings.
- Quest tracker: the route you follow sits on top with its next step and a Stop button.
- World Map in a charcoal window: Monsters and All maps switches, zoom and drag, maximise, and each map's monsters with their levels on hover.
- Auction house (menu, Social): every shop on the server, by item and lowest price, with Show the way and Warp there. Shop signs over vendors read "Red Potion x5 and 2 more"; click one to see that shop.
- Equipment: a Costumes button in the tab bar opens the Costumes window on its auras.
- Fix: the character in Costumes and Equipment sat off centre and big garments were cut off.

# v0.14.0
- New looks for Inventory, Storage, Equipment, Skill tree, Party and Create Chat Room, with search and sorting in Inventory and Storage.
- New Gear sets window: six named sets per character, worn with one click, also from buttons beside the hotbar.
- New Costumes window, with 28 auras that everyone can see: 20 from the game and 8 to unlock.
- Quest tracker: click the NPC's name to warp there. If the NPC isn't on your server, you can remove the quest.
- The chat box and the windows resize freely, to the pixel.
- Smaller minimap with its buttons down the side and your buffs under it.
- Fix: Falseworld's HUD showed during a Ragnarok Survivor run. Only Survivor's own HUD shows now.
- Fix: "@falseworld ... ping" lines in the chat.

# v0.13.0
- Resizable Inventory, Equipment, Skill tree and chat box: drag the corner, double-click it for the normal size. Sizes are kept.
- The skill bar no longer overlaps the chat: it steps aside, or above it when there is no room.
- Charcoal insides for over 50 more game windows: Storage, Cart, Guild, Trade, Mail, shops, options, Achievements, Navigation, item descriptions, prompts and more.
- Fix: the HUD could stay hidden until the next map change when the game's "entered a map" signal was missed. It now checks every second and comes back by itself. HUD pieces saved off screen (from a bigger window) come back to the edge.
- Fix: the skill bar showed on top of a Ragnarok Survivor run.
- Fix: NPC pictures in dialogs: see-through, tinted, scaled and turned parts are drawn as in the game (about 100 NPCs were wrong), large NPCs are no longer cut off, and an NPC without its own picture shows the game's stand-in.
- Fix: NPC pictures missing: the list of NPCs near you is refreshed as you walk (it was read once, on entering the map), names match more loosely, and files that did not load are tried again.

# v0.12.0
- New Quest window (Alt+U, or Quests in the menu): Active, Completed, Hidden and Questlines (951 official quests by where they start, with Show the way to each NPC), Tracked / Hidden, the game's text, hunts and rewards, and a Tracker switch.
- Charcoal insides for Inventory, Equipment (empty slots named), its Costume tab, the gear swap window, Skill tree, Party & Friends and Make a Room.
- Menu: Costumes and Gear set under Character; a Mods list with every button other mods add (Item Collection's menu icon, Huntcraft, Item Repair Hub, Edit layout and other Escape-menu buttons), also in Alt+V. Item Collection's icon sat in the game's hidden menu and could not be reached.
- Alt+V: a switch for the NPC name pills (kept after a restart).
- Edit layout: the presets now restyle the HUD: Guild Wars 2 (health orb between skill bars 1 and 2, SP arc), World of Warcraft (corner portrait frame, bars 1 and 2 side by side), Diablo 4 (HP and SP globes at either end of bar 1). The Grid size slider works (drag or click); the grid follows it.
- Fix: Back on character select now goes to the login screen. The game asks "quit?" there (its OK only goes back to the login screen); Back answers it for you.
- Fix: Escape → Character select right after a fight hid the whole HUD while you stayed on the map (the server refuses for a few seconds, and the HUD hid on the click). The HUD now hides only once the map is really left.
- Fix: the NPC portrait was soft (half-pixel blending): it is drawn pixel-sharp now, at your screen's real pixels. Talking to a new NPC no longer shows the last NPC's picture first.

# v0.11.0
- New menu bar at the bottom right: Character, Social, Adventure, Collections and Records open lists with each entry's key; Settings on its own. Alt+V opens every entry at once.
- Fix: Back on character select put the game's "quit?" prompt behind the screen; it now shows on top, one at a time.
- Fix: NPC dialogs showed no NPC (the game's NPC tables are compiled Lua); they are read now.
- Fix: button labels are centred.
- Removed v0.10.0's never-shown window code.

# v0.10.0
- Built outside this project's checks; its new windows never opened in game.

# v0.9.0
- Character select and create: a new scene behind them (pale sky, grid floor to the horizon, drifting blue specks), characters in two staggered rows.
- Character create: the classes a Novice can become stand on the stage in your look; click one for its description, what it advances to and three signature skills with their real icons.
- Character create: hairstyle and hair colour pictures are all one large size.
- Fix: the Windows cursor no longer shows on top of the game's own cursor over Falseworld's windows and buttons.
- Fix: character select said "36 of 30 slots" when the server has slots past its usual count; it now counts them all.

# v0.8.0
- New character select: your characters on a light stage with name pills, the selected one large and turnable, its details panel, Play / Create / Delete (with the game's delete waiting time) / Back, keys and paging.
- New character create: starting path (Human or Doram as the server offers), Male / Female, hairstyle and hair colour grids drawn from the game's head sprites, a turnable preview, name and Create.
- New setting: New character select and create.

# v0.7.0
- New NPC dialog: wide box at the bottom centre with the NPC drawn large, its name in a tab, a key hint and a gold Next page button; click or Space for the next page.
- NPC name pills in the parchment style with an icon for what the NPC is (warp, guild, shop, notices, storage, healer).
- Traveller Passport: map pictures without the magenta background, cropped to the map.
- Edit layout: presets (Default, Guild Wars 2, World of Warcraft, Diablo 4), saved layouts, grid size, grouped piece list with status, Undo / Revert / Reset all / Done. New pieces: Base and Job EXP bars apart from the frame, Buffs, Party frames, Map name, FPS, Clock, Item alerts, Announcements.
- Chat settings: message filters as gold switches on charcoal; emote list on charcoal.
- New setting: New NPC dialog.

# v0.6.0
- Fix: the iRO Wiki window stayed on "Looking up the wiki" (the game never loaded the embedded page). The page is now read from the wiki and drawn in the window itself, on charcoal; wiki links open inside it with Back.
- Fix: other mods' Escape menu entries were blank. They now show their own title; any mod's entry works, also future ones.
- New: warper NPCs open as a Traveller Passport of map stamps (works with any NPC whose list is mostly places).
- New: Edit layout (Escape menu): drag every HUD piece, snap to a grid, hide pieces, Reset / Cancel / Save.
- New: NPC name pills over nearby NPCs.
- Status: planned points show their new Hit, Flee and Critical.
- New settings: Traveller Passport for warpers, NPC name pills.

# v0.5.0
- iRO Wiki opens inside the game: a window the Cash Shop's size with the quest's wiki page (best matching page found by name). RockMMO still copies its link: their site blocks being shown in another window.
- Fix: the portrait kept the letter. It asked for your look the moment you entered a map, before the game could send it, and never asked again; now it retries. Hover the portrait to see why if it still can't.
- Fix (server): the look request also tried to warp you to a map named "0" or "1" after answering.
- New Status window: stat table with a points preview, stat radar, offence and defence, tooltips on every row, Save and Reset.
- NPC dialogs and response lists in charcoal with text buttons; the Escape menu as text buttons.
- Round minimap buttons and the map's name under the minimap.
- Ping pill at the top centre.
- New settings: New Status window, Ping at the top.

# v0.4.0
- Quest details: click a quest's name in the tracker for its full text, objectives, place with Route and Warp, rewards and deadline, with iRO Wiki and RockMMO links.
- The player frame shows your character's face: your head sprite with your hair style and colour.
- The Cash Shop and DB buttons sit beside the larger minimap and can be dragged anywhere.
- Every other window gets a charcoal title bar with a gold title and a rounded frame; the chat box is charcoal glass with gold tabs.
- New settings for each of these.

# v0.3.0
- New player frame at the top left: name, job and job level, a round base level badge, HP (orange and pulsing when low), SP (and AP), weight and zeny, and Base and Job EXP bars.
- The game's menu as round buttons at the bottom right, with More for the rest; hover for names and shortcut keys.
- New hotbar: the skill bar's rows side by side at the bottom centre as dark tiles, hotkeys in each corner, and a button for how many rows show.
- New settings to keep the game's own Basic Info window and skill bar.

# v0.2.0
- The route on the ground is now animated: pale chevrons flow along the way, toward your target or the portal on the way. It works for every route the game shows.
- Warp button beside each quest's name: warps you next to the quest's NPC. Refused while dead, from maps you can't teleport out of, and from PvP, WoE and battlegrounds. Needs Apply & restart.
- The minimap is larger and sharp: 200% at 1920x1080, following your window size, with a size setting (100–400%) and a setting to keep the game's own.
- The tracker now sits right under the minimap until you move it.

# v0.1.0
- First version. A new quest tracker in a charcoal and gold look: every active quest in full, objectives, kill counts with progress bars, a route button per objective, fold, drag, and settings for opacity, font size, width and text outline.
- The game's own tracker is hidden while the new one is on.
- Route arrows on the ground are clear pale chevrons, and the target marker is a gold ring.
