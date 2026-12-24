// Falseworld v0.14.0: the Equipment window as in the approved draft 2. The game's own slots, character picture, tabs,
// drag and drop and buttons stay; they are laid out anew. Added: the Effects tab (what your worn gear says it does, from
// the items' own descriptions), Attack / Defence, and buttons to our Gear sets and the Status window.

import { adopt, esc, follow, FONT, PARTS, scrollCss, shown, titleCss } from './kit.js';
import { probeData } from './bag.js';

const GENERAL = { head_top: 'Head (top)', head_bottom: 'Head (low)', weapon: 'Weapon', garment: 'Garment', accessory1: 'Accessory', head_mid: 'Head (mid)', armor: 'Armor', shield: 'Shield', shoes: 'Shoes', accessory2: 'Accessory' };
const COSTUME = { costume_head_top: 'Costume (top)', costume_head_bottom: 'Costume (low)', shadow_weapon: 'Shadow weapon', shadow_garment: 'Costume garment', shadow_accessory1: 'Shadow acc.',
    costume_head_mid: 'Costume (mid)', shadow_armor: 'Shadow armor', shadow_shield: 'Shadow shield', shadow_shoes: 'Shadow shoes', shadow_accessory2: 'Shadow acc.' };
const ID = '#EquipmentV4', T = `${ID} table.content`;
const label = (a, text) => `${ID} .tab a[href="#${a}"]::after { content: '${text}'; }`;

const CSS = `
${titleCss('EquipmentV4')}
:host { width: 520px !important; height: auto !important; }
${ID} { width: 520px !important; overflow: hidden; display: flex; flex-direction: column; }
${ID} .fw-costumes { margin-left: auto; align-self: center; height: 24px; padding: 0 10px; background: var(--fw-wb-39321f, #39321f); border: 1px solid var(--fw-wl-c9a749, #c9a749); border-radius: 12px; color: var(--fw-wt-f0c85e, #f0c85e); font: 600 12px ${FONT}; cursor: pointer; } ${ID} .fw-costumes:hover { background: var(--fw-wb-4a3f22, #4a3f22); color: var(--fw-wt-ffffff, #fff); }
${ID} .tab-manager { display: flex; gap: 2px; width: auto !important; height: auto !important; padding: 0 11px; background: none !important; border-bottom: 1px solid var(--fw-wl-32373f, #32373f); }
${ID} .tab-manager > .tab { flex: none !important; height: auto !important; }
${ID} .tab a { display: block !important; height: auto !important; width: auto !important; padding: 8px 12px 6px !important; background: none !important; border: 0 !important; border-bottom: 2px solid transparent !important; border-radius: 0 !important;
    color: var(--fw-wt-9aa0aa, #9aa0aa) !important; font: 600 12px ${FONT} !important; cursor: pointer; }
${ID} .tab a span { display: none !important; } ${ID} .tab a:hover { color: var(--fw-wt-ffffff, #fff) !important; }
${label('general', 'Equipment')} ${label('costume', 'Cosmetics')} ${label('title', 'Titles')} ${label('damageskin', 'Damage font')} ${ID} .tab a.fw-fx-tab::after { content: 'Effects'; }
${ID} .tab a.selected { color: var(--fw-wt-ffffff, #fff) !important; border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; }
${ID}.fw-fx .tab a.selected:not(.fw-fx-tab), ${ID}.fw-fx .tab.selected a:not(.fw-fx-tab) { color: var(--fw-wt-9aa0aa, #9aa0aa) !important; border-bottom-color: transparent !important; }
${ID}.fw-fx .tab a.fw-fx-tab { color: var(--fw-wt-ffffff, #fff) !important; border-bottom-color: var(--fw-wl-dfbb50, #dfbb50) !important; }
${ID} .panel { height: auto !important; padding: 0; background: none !important; border: 0 !important; }
${T} { width: auto !important; height: auto !important; margin: 10px 11px 12px; background: none !important; border-spacing: 0; }
${T}.hide { display: none !important; }
${T}#general:not(.hide), ${T}#costume:not(.hide) { display: grid !important; grid-template-columns: minmax(0, 182px) minmax(0, 1fr) minmax(0, 182px); grid-template-rows: repeat(5, 40px); gap: 6px 8px; }
${T}#general tbody, ${T}#general tr, ${T}#costume tbody, ${T}#costume tr { display: contents; }
${[1, 2, 3, 4, 5].map(n => `${T} tr:nth-child(${n}) > .col1 { grid-area: ${n} / 1; } ${T} tr:nth-child(${n}) > .col3 { grid-area: ${n} / 3; }`).join('\n')}
${T} td[rowspan] { grid-area: 1 / 2 / 6 / 3; padding: 0; min-width: 0; }
${ID} td.col1, ${ID} td.col3 { display: block; width: auto !important; min-width: 0 !important; height: 40px !important; box-sizing: border-box; padding: 0 8px !important; background-color: var(--fw-wb-161b1f, #161b1f) !important; background-position: -999px 0 !important; border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; overflow: hidden; }
${ID} td.col1:hover, ${ID} td.col3:hover { border-color: var(--fw-wl-c9a749, #c9a749); }
/* the game lights a slot you can drop on with a picture: ours is a gold edge */
${ID} td.col1[style*="url("], ${ID} td.col3[style*="url("] { border-color: var(--fw-wl-dfbb50, #dfbb50) !important; background-color: var(--fw-wb-39321f, #39321f) !important; }
${ID} td.col1:empty::after, ${ID} td.col3:empty::after { display: block; padding-left: 32px; color: var(--fw-wt-7d828c, #7d828c); font: 12px/38px ${FONT}; }
${ID} td.col3:empty::after { padding: 0 32px 0 0; text-align: right; }
${Object.entries({ ...GENERAL, ...COSTUME }).map(([k, v]) => `${ID} td.${k}:empty::after { content: '${v}'; }`).join('\n')}
${ID} td .item { display: flex !important; align-items: center; gap: 8px; height: 38px; padding: 0 !important; } ${ID} td.col3 .item { flex-direction: row-reverse; }
${ID} td .item button { flex: none; float: none !important; image-rendering: pixelated; }
${ID} td .item .itemName { display: -webkit-box !important; -webkit-box-orient: vertical; -webkit-line-clamp: 2; float: none !important; flex: 1; width: auto !important; height: auto !important; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px/15px ${FONT}; text-shadow: none !important; word-break: normal !important; overflow-wrap: anywhere; }
${ID} td.col3 .item .itemName { text-align: right; }
${ID} .ammo_container { display: flex; flex-direction: column; align-items: stretch; height: 100%; }
${ID} .ammo_container canvas:not(.fw-look) { order: 0; display: block; box-sizing: border-box; width: 100%; height: 146px; padding: 10px 0; object-fit: contain; object-position: bottom; background: var(--fw-wb-0d0f12, #0d0f12); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; image-rendering: pixelated; }
${ID} #costume .ammo_container canvas:not(.fw-look) { height: 224px; }
${ID}.fw-drawn .ammo_container canvas:not(.fw-look) { display: none !important; }
/* ours waits out of the flow (but measurable) until it has drawn the figure; the game's small one shows meanwhile */
${ID}:not(.fw-drawn) .ammo_container { position: relative; } ${ID}:not(.fw-drawn) .ammo_container canvas.fw-look { position: absolute; left: 0; top: 0; visibility: hidden; }
${ID} .ammo_container canvas.fw-look { order: 0; display: block; box-sizing: border-box; width: 100%; height: 146px; background: var(--fw-wb-0d0f12, #0d0f12); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px;  }
${ID} #costume canvas.fw-look { height: 224px; }
${ID} .ammo { position: static !important; order: 1; height: 44px; box-sizing: border-box; margin-top: 6px; padding: 0 8px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; overflow: hidden; }
${ID} .ammo:empty::after { content: 'Ammo'; color: var(--fw-wt-7d828c, #7d828c); font: 12px/42px ${FONT}; }
${ID} .ammo .item { display: flex !important; align-items: center; gap: 6px; height: 42px; text-align: left !important; } ${ID} .ammo .item button { flex: none; }
${ID} .ammo .item span { width: auto !important; height: auto !important; max-height: 28px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 11px/14px ${FONT}; text-shadow: none !important; word-break: normal !important; }
${ID} .fw-off { order: 2; margin-top: 6px; height: 22px; padding: 0; font-size: 11px; }
${ID} .fw-strip { display: grid; grid-template-columns: 1fr 1fr 84px; margin: 0 11px 11px; padding: 6px 12px; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; color: var(--fw-wt-b6bac2, #b6bac2); }
${ID} .fw-strip b { display: block; color: var(--fw-wt-ffffff, #fff); font-size: 16px; line-height: 1.1; } ${ID} .fw-strip .fw-dim { white-space: pre; }
${ID} .fw-page { display: none; height: 288px; margin: 10px 11px; padding: 12px; box-sizing: border-box; overflow: auto; background: var(--fw-wb-161b1f, #161b1f); border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; }
${ID} .fw-page p { display: flex; justify-content: space-between; gap: 16px; margin: 7px 0; } ${ID} .fw-page span { flex: none; max-width: 40%; color: var(--fw-wt-8b909a, #8b909a); text-align: right; }
${ID}.fw-fx .fw-page { display: block; } ${ID}.fw-fx table.content, ${ID}.fw-fx .fw-strip { display: none !important; }
${ID}:not(.fw-gen) .fw-strip { display: none; }
${ID} .attachment-controls { height: 30px; margin: 0 11px 8px; gap: 16px; align-items: center; background: none !important; } ${ID} .attachment-control { position: static !important; color: var(--fw-wt-b6bac2, #b6bac2); text-shadow: none !important; }
${ID} .footer { display: flex !important; align-items: center; gap: 8px; height: 47px !important; padding: 0 11px; background: none !important; border: 0 !important; border-top: 1px solid var(--fw-wl-3a3f47, #3a3f47) !important; }
${ID} .footer > .left, ${ID} .footer > .right, ${ID} .footer > .clear { display: none !important; } ${ID} .footer b { white-space: nowrap; }
${ID} #title .title-list { width: 496px !important; height: 264px !important; box-sizing: border-box; background: var(--fw-wb-161b1f, #161b1f) !important; border: 1px solid var(--fw-wl-32373f, #32373f) !important; border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec); font: 12px ${FONT}; }
${ID} .title-option { box-sizing: border-box; padding: 5px 8px !important; border-radius: 3px; } ${ID} .title-option:hover { background: var(--fw-wb-2b3036, #2b3036) !important; } ${ID} .title-option.selected { background: var(--fw-wb-39321f, #39321f) !important; color: var(--fw-wt-f0c85e, #f0c85e); }
${ID} #damageskin .damageskin-selector { width: 496px !important; padding: 20px 0; background: var(--fw-wb-161b1f, #161b1f) !important; border: 1px solid var(--fw-wl-32373f, #32373f); border-radius: 4px; gap: 24px; box-sizing: border-box; color: var(--fw-wt-e6e8ec, #e6e8ec); } ${ID} #damageskin .skin-option span { color: var(--fw-wt-222222, #222); }
${ID} .overlay { padding: 3px 8px !important; background: var(--fw-wb-14161cf7, rgba(20,22,28,.97)) !important; border: 1px solid var(--fw-wl-434852, #434852) !important; border-radius: 4px; color: var(--fw-wt-e6e8ec, #e6e8ec) !important; font: 12px ${FONT} !important; text-shadow: none !important; }
${scrollCss(`${ID} .fw-page, ${ID} .title-list`)}
${PARTS}`;

// The lines of an item's description that say what it does: not its weight, its level, its jobs or its story.
const HEAD = /^\s*(type|class|compound on|weight|defen[cs]e|attack|magic attack|property|element|position|location|equipped on|required level|weapon level|armor level|level requirement|jobs?|requirement|indestructible)\s*:/i;
const EFFECT = /([+-]\s?\d|\d\s?%|\b(increase|reduce|decrease|add|enable|allow|gain|restore|recover|autocast|chance|immun|prevent|cannot be|bypass|ignore|inflict|resist)\w*)/i;
export const effectLines = text => String(text || '').split(/\n+/).map(s => s.trim()).filter(s => s && !HEAD.test(s) && !/^[_-]+$/.test(s) && EFFECT.test(s));

// Is the tick box picture ticked? The game only swaps the picture, so look at it: a tick is dark in the middle.
export async function ticked(button) {
    const url = /url\("?([^")]+)/.exec(button?.style.backgroundImage || '')?.[1];
    if (!url) return null;
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { return null; }
    const c = document.createElement('canvas'), w = c.width = img.width, h = c.height = img.height, g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const d = g.getImageData(2, 2, Math.max(1, w - 4), Math.max(1, h - 4)).data;
    let dark = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128 && d[i] + d[i + 1] + d[i + 2] < 330) dark++;
    return dark > 5;
}

export const cardsOf = d => Object.values(d?.slot || {}).map(Number).filter(id => id > 4000 && id < 5e6);

export function createEquipment(api, comp, openers) {
    return follow(api, n => n === 'EquipmentV4', c => {
        const undo = adopt(c.root, CSS), $ = s => c.root.querySelector(s), win = $(ID), added = [];
        const add = (parent, html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const els = [...t.content.children]; parent.append(...els); added.push(...els); return els[0]; };
        const tab = add($('.tab-manager'), '<div class="tab"><a class="fw-fx-tab" href="#effects"></a></div>').firstElementChild;
        $('.tab-manager a[href="#costume"]')?.closest('.tab').after(tab.parentNode);
        // v0.15.0: a way into the Costumes window (costumes you carry, and auras you earn by reaching goals)
        const link = add($('.tab-manager'), '<button class="fw-costumes" title="Costumes you carry, and auras you unlock by reaching goals">✦ Costumes</button>');
        link.addEventListener('click', e => { e.stopPropagation(); openers.costumes?.(); });
        for (const ev of ['mousedown', 'pointerdown']) link.addEventListener(ev, e => e.stopPropagation());
        const page = add($('.panel'), '<div class="fw-page"></div>');
        const strip = add($('.panel'), '<div class="fw-strip"><div>Attack<b class="atk">0</b></div><div>Defence<b class="def">0</b></div><div class="fw-dim"></div></div>');
        $('.attachment-controls').before(page, strip);
        add($('#general .ammo_container'), '<button class="fw-b fw-off" title="Take off everything you wear">Take all off</button>').addEventListener('click', () => $('.remove_equip').click());
        const footer = add($('.footer'), `<button class="fw-sw" data-for="show_costume" role="switch" aria-label="Show costume"></button><b>Show costume</b>
            <button class="fw-sw" data-for="show_equip" role="switch" aria-label="Let others see your gear"></button><b title="Other players may look at your equipment">Let others look</b>
            <span class="fw-g"></span><button class="fw-b" data-open="gear">Gear sets</button><button class="fw-b" data-open="status">Status</button>`).parentNode;
        const press = e => {
            const s = e.target.closest('.fw-sw'), b = e.target.closest('[data-open]');
            if (s) $(`.${s.dataset.for}`).click(); else if (b) openers[b.dataset.open]?.();
        };
        const still = e => { if (e.target.closest('button')) e.stopPropagation(); };   // or the game starts moving the window
        footer.addEventListener('click', press);
        for (const ev of ['mousedown', 'pointerdown']) footer.addEventListener(ev, still);

        tab.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); win.classList.add('fw-fx'); effects(); });
        const others = e => { if (e.target.closest('.tab') && !e.target.closest('.fw-fx-tab')) { win.classList.remove('fw-fx'); soon(); } };
        $('.tab-manager').addEventListener('click', others);

        const worn = () => [...new Map([...c.root.querySelectorAll('#general .item')].map(i => [i.dataset.index, i])).values()];
        const texts = new Map();
        let run = 0, queued = 0;
        async function effects() {
            const rows = [], me = ++run;
            for (const i of worn()) {
                const d = probeData(i);
                for (const id of d ? [Number(d.ITID), ...cardsOf(d)] : []) {
                    if (!texts.has(id)) { const it = await Promise.resolve(api.items.get(id)).catch(() => null); texts.set(id, { name: it?.name || `Item ${id}`, lines: effectLines(it?.description) }); }
                    const t = texts.get(id);
                    for (const line of t.lines) rows.push(`<p>${esc(line)} <span>${esc(t.name)}</span></p>`);
                }
            }
            if (me !== run) return;
            page.innerHTML = `<b>Gear effects</b>${rows.join('') || '<p class="fw-dim">Nothing you wear describes an effect.</p>'}`;
        }
        function numbers() {
            const s = comp('WinStatsV2', 'WinStatsV1', 'WinStats')?.root, n = k => parseInt(String(s?.querySelector(k)?.textContent || '0').replace(/[^\d-]/g, ''), 10) || 0;
            strip.querySelector('.atk').textContent = n('.atak') + n('.atak2');
            strip.querySelector('.def').textContent = n('.def') + n('.def2');
        }
        function pieces() {
            const on = worn(), cards = on.reduce((k, i) => k + cardsOf(probeData(i)).length, 0);
            strip.querySelector('.fw-dim').textContent = `${on.length} piece${on.length === 1 ? '' : 's'}\n${cards} card${cards === 1 ? '' : 's'}`;
        }
        function soon() {
            clearTimeout(queued);
            queued = setTimeout(async () => {
                win.classList.toggle('fw-gen', !$('#general').classList.contains('hide'));
                if (!shown(c.host)) return;
                numbers(); pieces();
                if (win.classList.contains('fw-fx')) effects();
                for (const s of footer.querySelectorAll('.fw-sw')) s.setAttribute('aria-checked', String(!!await ticked($(`.${s.dataset.for}`))));
            }, 60);
        }
        // v0.15.0: the character is drawn by our own stage, centred, feet on a line near the bottom. The game's own
        // canvas is 55 x 125 with the feet below its bottom edge, so big garments and weapons were cut off.
        const stages = [...c.root.querySelectorAll('#general .ammo_container, #costume .ammo_container')].map(box => {
            const cv = document.createElement('canvas'); cv.className = 'fw-look';
            box.prepend(cv); added.push(cv);
            return { box, cv, stage: null, size: '' };
        });
        let lookRun = 0;
        async function figure() {
            const tabName = !$('#general').classList.contains('hide') ? 'equip' : !$('#costume').classList.contains('hide') ? 'costume' : null;
            const s = stages[tabName === 'equip' ? 0 : 1];
            stages.forEach(o => { if (o !== s || !shown(c.host)) o.stage?.clear(); });   // a stage with a figure redraws every frame
            if (!tabName || !s || !shown(c.host) || typeof api.screens?.stage !== 'function') return;
            const me = ++lookRun, r = s.cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
            if (!r.width || !r.height) return;
            const size = `${Math.round(r.width * dpr)}x${Math.round(r.height * dpr)}`, look = !!document.documentElement.dataset.fwLook;   // the looks have a wider picture: the figure twice its size, like in Costumes
            const Z = Math.max(1, Math.floor((look ? Math.min(r.height / 106, r.width / 80) : Math.min(r.height / 140, r.width / 95)) * dpr));
            if (s.size !== size) {   // new size: a new stage that fits it
                s.stage?.dispose(); s.size = size;
                [s.cv.width, s.cv.height] = size.split('x').map(Number);
                // whole scales only (1.5 doubles pixels unevenly), small enough for the height and for a wide garment (~90 px) across
                try { s.stage = api.screens.stage(s.cv, { scale: Z }); } catch { s.stage = null; }
            }
            let reply = '';
            try { reply = String(await api.server.request('falseworldaura', `look ${tabName}`, { timeout: 4000 }) ?? ''); } catch {}
            const n = reply.split('|');
            if (me !== lookRun) return;
            win.classList.toggle('fw-drawn', n[0] === 'ok' && !!s.stage);   // else the game's own small figure shows
            if (n[0] !== 'ok' || !s.stage) return;
            const v = n.slice(1).map(Number);
            s.stage.clear();
            s.stage.add({ job: v[0], sex: v[1], head: v[2], headpalette: v[3], bodypalette: v[4], accessory: v[5], accessory2: v[6], accessory3: v[7], robe: v[8] }, // the feet are drawn 9 sprite pixels above the point asked for; the looks have a shadow 14 px from the bottom
                { x: 0.5, y: look ? 1 - 14 / s.cv.offsetHeight + 9 * Z / s.cv.height : 0.86, direction: 0 });
        }
        let figureSoon = 0;
        const refigure = () => { clearTimeout(figureSoon); figureSoon = setTimeout(figure, 250); };
        const watch = new MutationObserver(soon);
        const watchLook = new MutationObserver(refigure);
        for (const slot of c.root.querySelectorAll('#general td, #costume td')) watchLook.observe(slot, { childList: true });
        for (const t of ['#general', '#costume']) if ($(t)) watchLook.observe($(t), { attributes: true, attributeFilter: ['class'] });
        let wasShown = shown(c.host);   // the host's style also changes while it is dragged: only opening it counts
        const host = new MutationObserver(() => { const now = shown(c.host); if (now !== wasShown) { wasShown = now; refigure(); } });
        host.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        const sized = typeof ResizeObserver === 'function' ? new ResizeObserver(refigure) : null;
        stages.forEach(s => sized?.observe(s.cv));
        refigure();
        for (const slot of c.root.querySelectorAll('#general td, #general .ammo')) watch.observe(slot, { childList: true });
        for (const b of ['.show_equip', '.show_costume']) if ($(b)) watch.observe($(b), { attributes: true, attributeFilter: ['style'] });
        watch.observe(c.host, { attributes: true, attributeFilter: ['style'] });
        const timer = setInterval(() => { if (shown(c.host)) numbers(); }, 1000);
        soon();
        return () => {
            run++; lookRun++; clearTimeout(queued); clearTimeout(figureSoon); clearInterval(timer); watch.disconnect(); watchLook.disconnect(); host.disconnect(); sized?.disconnect();
            stages.forEach(s => s.stage?.dispose());
            $('.tab-manager').removeEventListener('click', others); footer.removeEventListener('click', press);
            for (const ev of ['mousedown', 'pointerdown']) footer.removeEventListener(ev, still);
            win.classList.remove('fw-fx', 'fw-gen', 'fw-drawn'); added.forEach(e => e.remove()); undo();
        };
    });
}
