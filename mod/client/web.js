// Falseworld v0.6.0: an in-game window (the Cash Shop's size) showing a quest's iRO Wiki page.
// v0.5.0 showed the page in an iframe, which the game never loaded ("Looking up the wiki..." forever). Now the page
// comes from the wiki's own API (api.php answers any origin: origin=*) and is drawn here, on charcoal: tables, item
// pictures, headings. Wiki links open in the same window (with Back); other links are copied.
// RockMMO's pages can't be read from the game (Cloudflare, no CORS), so that link still goes to the clipboard (index.js).

import { NO_CURSOR } from './cursor.js';
const WIKI = 'https://irowiki.org';
const API = `${WIKI}/w/api.php?format=json&origin=*`;
const SEARCH = `${API}&action=query&list=search&srlimit=50`;
const PAGE = t => `${WIKI}/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`;
const STOP = new Set(['the', 'and', 'for', 'with', 'from', 'quest', 'into', 'your', 'you']);

export const words = t => [...new Set(String(t).toLowerCase().match(/[a-z0-9']{3,}/g) || [])].filter(w => !STOP.has(w));

// The page whose title shares the most words with the quest's title (ties: the shorter title). null if none share any.
export function bestWikiTitle(title, titles) {
    const want = words(title);
    let best = null, score = 0;
    for (const t of new Set(titles)) {
        const have = new Set(words(t));
        const s = want.filter(w => have.has(w)).length;
        if (s > score || (s === score && s && t.length < best.length)) { best = t; score = s; }
    }
    return best;
}

const getJson = u => fetch(u).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });

// The wiki's search matches all words, which quest names rarely do: so also ask per word (titles only) and score.
export async function findWikiPage(title, fetchJson = getJson) {
    const ask = q => fetchJson(q).then(j => (j?.query?.search || []).map(s => s.title)).catch(() => []);
    const per = words(title).sort((a, b) => b.length - a.length).slice(0, 4);
    const lists = await Promise.all([ask(`${SEARCH}&srsearch=${encodeURIComponent(title)}`),
        ...per.map(w => ask(`${SEARCH}&srwhat=title&srsearch=${encodeURIComponent(w)}`))]);
    return bestWikiTitle(title, lists.flat());
}

// The page's HTML from the wiki, made safe to show: no scripts, styles, frames, forms or event attributes; links and
// pictures made absolute. Wiki links get data-page so a click opens them here.
export function cleanWikiHtml(html, doc = document) {
    const box = doc.createElement('div');
    box.innerHTML = new DOMParser().parseFromString(String(html), 'text/html').body.innerHTML;
    box.querySelectorAll('script, style, link, meta, iframe, object, embed, form, input, button, textarea, select, noscript, .mw-editsection, #toc, .toc').forEach(e => e.remove());
    for (const e of box.querySelectorAll('*')) {
        for (const a of [...e.attributes]) {
            const n = a.name.toLowerCase(), v = a.value.trim();
            if (n.startsWith('on') || n === 'srcset' || n === 'style' && /url\(|expression/i.test(v)) e.removeAttribute(a.name);
            else if ((n === 'href' || n === 'src') && /^\s*(javascript|data|vbscript):/i.test(v)) e.removeAttribute(a.name);
        }
        if (e.tagName === 'IMG') {
            const src = e.getAttribute('src') || '';
            if (src.startsWith('//')) e.setAttribute('src', `https:${src}`); else if (src.startsWith('/')) e.setAttribute('src', WIKI + src);
            e.setAttribute('loading', 'lazy'); e.setAttribute('referrerpolicy', 'no-referrer');
        }
        if (e.tagName === 'A') {
            const href = e.getAttribute('href') || '';
            const m = /^\/wiki\/([^?#]+)/.exec(href);
            if (m && !/^(File|Special|Category|Template|Talk|User):/i.test(decodeURIComponent(m[1]))) e.dataset.page = decodeURIComponent(m[1]).replace(/_/g, ' ');
            else if (href.startsWith('/')) e.setAttribute('href', WIKI + href);
        }
    }
    return box;
}

const CSS = `
:host { position: fixed; z-index: 9100; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.web { box-sizing: border-box; width: 723px; height: 540px; max-width: 96vw; max-height: 92vh; display: flex; flex-direction: column;
    background: var(--fw-wb-23262f, #23262f); border: 1px solid var(--fw-wl-3c404b, #3c404b); border-radius: 6px; box-shadow: 0 10px 40px var(--fw-ws-0000008c, rgba(0,0,0,.55));
    font: 12px/1.5 var(--fw-font, "Segoe UI"), system-ui, sans-serif; color: var(--fw-wt-d9dce3, #d9dce3); overflow: hidden; }
header { display: flex; align-items: center; gap: 8px; height: 34px; flex: none; padding: 0 6px 0 12px; background: var(--fw-wb-2b2e37, #2b2e37);
    border-bottom: 1px solid var(--fw-wl-3c404b, #3c404b); cursor: move; user-select: none; }
header b { font-weight: 600; color: var(--fw-wt-e6e6e6, #e6e6e6); }
header span { flex: 1; color: var(--fw-wt-e8b84b, #e8b84b); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.btn { height: 24px; padding: 0 10px; border-radius: 4px; border: 1px solid var(--fw-wl-3c404b, #3c404b); background: var(--fw-wb-32353e, #32353e); color: var(--fw-wt-e6e6e6, #e6e6e6);
    font: inherit; font-size: 11px; cursor: pointer; }
.btn:hover:not(:disabled) { border-color: var(--fw-wl-e8b84bb3, rgba(232,184,75,.7)); color: var(--fw-wt-e8b84b, #e8b84b); }
.btn:disabled { opacity: .4; cursor: default; }
.x { width: 26px; padding: 0; font-size: 14px; }
.body { flex: 1; overflow: auto; padding: 12px 18px 18px; scrollbar-width: thin; scrollbar-color: var(--fw-wa-4a4e59, #4a4e59) transparent; user-select: text; }
.wait { color: var(--fw-wt-9aa0ab, #9aa0ab); text-align: center; margin-top: 180px; }
.page h1 { margin: 0 0 8px; font-size: 18px; color: var(--fw-wt-e8b84b, #e8b84b); font-weight: 600; }
.page h2, .page h3, .page h4 { margin: 16px 0 6px; padding-bottom: 3px; border-bottom: 1px solid var(--fw-wl-3c404b, #3c404b); color: var(--fw-wt-e6e6e6, #e6e6e6); font-weight: 600; }
.page h2 { font-size: 15px; } .page h3 { font-size: 13px; } .page h4 { font-size: 12px; border: 0; }
.page p, .page li { color: var(--fw-wt-c9ccd3, #c9ccd3); }
.page a { color: var(--fw-wt-7fb2ff, #7fb2ff); text-decoration: none; } .page a:hover { text-decoration: underline; }
.page table { border-collapse: collapse; margin: 6px 0; max-width: 100%; background: transparent !important; color: var(--fw-wt-d9dce3, #d9dce3) !important; }
.page th, .page td { border: 1px solid var(--fw-wl-3c404b, #3c404b); padding: 3px 6px; background: transparent !important; color: inherit !important; vertical-align: top; }
.page th { background: var(--fw-wb-2b2e37, #2b2e37) !important; color: var(--fw-wt-e6e6e6, #e6e6e6) !important; }
.page img { max-width: 100%; height: auto; vertical-align: middle; }
.page [style*="background"] { background: transparent !important; }
.page [style*="color"] { color: inherit !important; }
.page .thumb, .page .floatright { float: right; margin: 0 0 8px 12px; }
.page .navbox, .page .metadata { display: none; }
.page pre, .page code { background: var(--fw-wb-15181f, #15181f); color: var(--fw-wt-d9dce3, #d9dce3); border-radius: 3px; padding: 1px 4px; }
.note { margin-top: 10px; font-size: 11px; color: var(--fw-wt-7d8390, #7d8390); }
`;

export function createWebWindow() {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}${NO_CURSOR}</style><div class="web"><header><b>iRO Wiki</b><span></span>
        <button class="btn back" title="Back" disabled>‹ Back</button><button class="btn copy" title="Copy this page's link">Copy link</button><button class="btn x" title="Close">✕</button></header>
        <div class="body"></div></div>`;
    host.style.display = 'none';
    const $ = s => root.querySelector(s);
    let url = '', ask = 0;
    const history = [];
    const body = $('.body');
    const say = text => { body.innerHTML = '<div class="wait"></div>'; body.firstChild.textContent = text; };

    async function show(page, push = true) {
        const mine = ++ask;
        say('Loading the page…');
        $('header span').textContent = page;
        try {
            const j = await getJson(`${API}&action=parse&page=${encodeURIComponent(page)}&prop=text|displaytitle&redirects=1&disableeditsection=1&disabletoc=1`);
            if (mine !== ask) return;
            if (!j?.parse?.text) throw new Error(j?.error?.info || 'no such page');
            const title = j.parse.title;
            if (push && history.at(-1) !== title) history.push(title);
            url = PAGE(title);
            $('header span').textContent = title;
            const page$ = document.createElement('div');
            page$.className = 'page';
            const h1 = document.createElement('h1'); h1.textContent = title;
            page$.append(h1, cleanWikiHtml(j.parse.text['*']));
            body.replaceChildren(page$);
            body.scrollTop = 0;
        } catch (e) {
            if (mine === ask) say(`The wiki didn't answer (${e.message}). Copy link opens it in your browser.`);
        }
        $('.back').disabled = history.length < 2;
    }
    async function open(title) {
        const mine = ++ask;
        host.style.display = '';
        history.length = 0;
        url = `${WIKI}/wiki/index.php?search=${encodeURIComponent(title)}`;
        $('header span').textContent = title;
        $('.copy').textContent = 'Copy link';
        $('.back').disabled = true;
        say('Looking up the wiki…');
        const found = await findWikiPage(title);
        if (mine !== ask) return;
        if (found) return show(found);
        say(`No iRO Wiki page matches "${title}". Copy link searches the wiki in your browser.`);
    }

    $('.x').onclick = () => { host.style.display = 'none'; ask++; };
    $('.back').onclick = () => { if (history.length > 1) { history.pop(); show(history.at(-1), false); } };
    $('.copy').onclick = async () => {
        try { await navigator.clipboard.writeText(url); $('.copy').textContent = 'Copied'; } catch { $('.copy').textContent = 'Copy failed'; }
    };
    body.addEventListener('click', async e => {
        const a = e.target.closest('a');
        if (!a) return;
        e.preventDefault();
        if (a.dataset.page) return show(a.dataset.page);
        const href = a.getAttribute('href') || '';
        if (href.startsWith('#')) return root.getElementById(href.slice(1))?.scrollIntoView();
        if (/^https?:/i.test(href)) { try { await navigator.clipboard.writeText(href); $('.copy').textContent = 'Link copied'; } catch {} }
    });
    // drag by the header; keep game clicks and keys from going through
    $('header').addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = host.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = m => { host.style.transform = 'none'; host.style.left = `${m.clientX - dx}px`; host.style.top = `${Math.max(0, m.clientY - dy)}px`; };
        const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    });
    for (const ev of ['mousedown', 'pointerdown', 'wheel', 'keydown', 'contextmenu']) host.addEventListener(ev, e => e.stopPropagation());
    document.body.append(host);
    return { open, host, dispose: () => { ask++; host.remove(); } };
}
