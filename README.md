# Falseworld

A full UI for [Ragnarok Offline](https://github.com/Flux159/ragnarokoffline.app). It replaces the game's windows, tracks your quests and puts the server's commands one click away.

![A short tour: follow a quest's route, claim a reward, search and run a command, pick a warp by its map, switch looks](docs/falseworld-demo.gif)

> Pictures and GIF are made with a demo character, so names, quests and numbers are examples.

## Every quest stays in sight

Kill counts, the next step, and a button that draws the way there on the ground. Click an NPC's name to warp next to them.

<img src="docs/1-tracker.png" width="720" alt="Quest tracker on the right, with yellow arrows on the ground leading from the character">

## All your instances and dailies in one place

The Adventure Hub lists 43 instances and 221 dailies: what's ready, what's resting and for how long, and a button that takes you there. Click a locked instance and Skia tells you how to unlock it.

<img src="docs/howto-adventure-hub.gif" width="720" alt="Opening the Adventure Hub from the tracker, asking how to unlock an instance, browsing dailies and warping to an NPC">

## Claim rewards without walking back

The Quests window hands in finished hunts and item quests, and lists the quests you can take now, nearest first. It checks what the quest's NPC would check.

<img src="docs/2-quests.png" width="720" alt="Quests window with seven active quests, three of them with a Claim reward button">

## Stop memorizing @commands

All 317 server commands in one window. Search by name or by what they do, then click. Commands your account can't use are dimmed, and the risky ones ask first. Falseworld doesn't give anyone extra rights.

<img src="docs/3-commands.png" width="360" alt="Commands window with a search field and commands such as heal, storage and speed as buttons">

## See where you're warping

The Warper's and Kafra's lists turn into map cards.

<img src="docs/4-warper.png" width="720" alt="Traveller Passport: town maps as cards, with Payon picked and a Travel button">

## Six looks

Current, Starlight, White Guild, Traveller's Journal, Valhalla and Classic. Switch any time in Settings, Look.

<img src="docs/5-looks.png" width="720" alt="The Equipment window in all six looks">

## Make the screen yours

Press Esc and pick Edit layout: drag a box to move a piece, or its gold corner to resize it. Settings, Layout and size, also has a Skill bar size slider, and a Compact switch each for Status, Equipment and Inventory. Item descriptions get wider when you drag their right edge.

<img src="docs/howto-resize.gif" width="720" alt="Edit layout: the player info is resized by its corner, reset with a double-click, then the skill bar is made larger">

## How to

**Choose which quests stay on screen.** Click Tracking (or Alt+U), pick a quest, then Untrack or Track.

<img src="docs/howto-tracker.gif" width="720" alt="Untracking and tracking a quest, drawing the way to an NPC, and changing the tracker's text size">

**Turn off the boxes on NPC names.** Settings, Names: Boxes, Plain text or Off.

<img src="docs/howto-npc-names.gif" width="720" alt="NPC names switched from boxes to plain text, then off">

**Change the sky behind your characters.** Settings, Look, Character screens.

<img src="docs/howto-night-skies.gif" width="720" alt="Character select with the Charcoal, Moonlit, Aurora and Light skies">

## And more

There's more: Inventory, Status with a points preview, Skills, Party, chat channels, an Auction house over every open shop, a World Map you can warp from, layout presets and character select. The [full guide](mod/README-v0.23.1.md) covers each window.

## Install

1. Download `Falseworld-v….zip` from the [latest release](https://github.com/tonspri/falseworld/releases/latest).
2. Unzip it into `%APPDATA%\Ragnarok Offline\state\mods\` so that folder contains `falseworld`.
3. In the Ragnarok Offline app, press **Apply & restart**. Then close the game fully and open it again.

Needs app 1.7.4 or newer. It works on a normal player account.

## Limits

- The Adventure Hub is made for renewal.
- Tested in play on renewal. Pre-renewal is allowed but hasn't been played.
- [Dynamic Item Info](https://github.com/tonspri/dynamic-item-info) restyles some of the same windows. From v0.8.1 it steps aside by itself while Falseworld is on. With an older version, update it or turn one of the two off.
- More in the [guide](mod/README-v0.23.1.md#known-limits).

## Support

☕ https://buymeacoffee.com/miisteryap

## License

[GPL-3.0](LICENSE). The quest and Adventure Hub data is generated from rAthena's scripts, which use the same licence. The fonts are under the [SIL Open Font License](mod/client/fonts/OFL.txt). No game art is included; it loads from your own client.
