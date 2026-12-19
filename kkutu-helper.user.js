// ==UserScript==
// @name         Kkutu Word Helper
// @namespace    https://github.com/4330cfHelioChrome/kkutu-helper
// @version      1.11.0
// @description  Reads the current chain letter on Kkutu and lists usable words.
// @match        https://kkutu.io/*
// @match        https://kkutu.kr/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

(() => {
  const HANGUL = /[가-힣]/;
  const CHO = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  const JUNG_I = ['ㅑ','ㅕ','ㅖ','ㅛ','ㅠ','ㅣ'].map(c => 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.indexOf(c));
  const JUNG_N = ['ㅏ','ㅐ','ㅗ','ㅚ','ㅜ','ㅡ'].map(c => 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.indexOf(c));

  // Korean initial-sound rule: 녀/려 -> 여, 라 -> 나, ...
  function dueum(ch) {
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return null;
    const cho = Math.floor(code / 588), jung = Math.floor((code % 588) / 28), jong = code % 28;
    const make = (c) => String.fromCharCode(0xAC00 + c * 588 + jung * 28 + jong);
    const name = CHO[cho];
    if (name === 'ㄴ' && JUNG_I.includes(jung)) return make(11);
    if (name === 'ㄹ' && JUNG_I.includes(jung)) return make(11);
    if (name === 'ㄹ' && JUNG_N.includes(jung)) return make(2);
    return null;
  }
  const starts = (ch) => { const d = dueum(ch); return d ? [ch, d] : [ch]; };

  const index = new Map(); // first syllable -> words[]
  // Per-site settings: base dictionary on/off + imported word lists (e.g. kkutu.kr special 낱말집)
  const CFG_KEY = 'kh-lists:' + location.hostname;
  let cfg = { base: true, en: true, auto: true, lists: [], banned: [] };
  let customAll = []; // words of active imported lists (used by topic mode)
  let packs = []; // pack (낱말집) names shown by the room, read from the page
  const isActive = (l) => l.always || l.enabled && (!cfg.auto || !packs.length || packs.includes(l.name));
  try { cfg = Object.assign(cfg, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); return true; } catch (e) { return false; } };
  let baseWords = [], baseEn = [], total = 0;
  function rebuild() {
    index.clear();
    const banned = new Set(cfg.banned);
    const seen = new Set(banned); // banned words are never indexed
    const add = (w) => { if (!w) return; if (/^[A-Z]/.test(w)) w = w.toLowerCase(); if (seen.has(w) || !/^[가-힣a-z]/.test(w)) return; seen.add(w); const k = w[0]; (index.get(k) || index.set(k, []).get(k)).push(w); return w; };
    if (cfg.base) baseWords.forEach(add);
    if (cfg.en) baseEn.forEach(add);
    customAll = [];
    const cset = new Set();
    cfg.lists.forEach(l => isActive(l) && l.words.forEach(w => {
      add(w);
      if (/^[A-Z]/.test(w)) w = w.toLowerCase();
      if (w && !banned.has(w) && /^[가-힣a-z]/.test(w) && !cset.has(w)) { cset.add(w); customAll.push(w); }
    }));
    ready = true;
    total = seen.size;
  }
  let ready = false;
  const validList = (t) => typeof t === 'string' && t.length > 100000 && /^[가-힣a-z]/.test(t);
  const loadList = (key, file, set) => {
    const url = 'https://raw.githubusercontent.com/4330cfHelioChrome/kkutu-helper/main/' + file;
    const apply = (t) => { set(t.split('\n')); rebuild(); refresh(true); };
    let cached = '';
    try { cached = GM_getValue(key, ''); } catch (e) {}
    if (validList(cached)) { setTimeout(() => apply(cached), 0); return; }
    // not cached (or the cache is broken): download, and cache only a good response
    GM_xmlhttpRequest({
      method: 'GET', url, timeout: 120000,
      onload: (r) => {
        if (r.status === 200 && validList(r.responseText)) { try { GM_setValue(key, r.responseText); } catch (e) {} apply(r.responseText); }
        else note('Download failed: ' + file + ' (HTTP ' + r.status + ')');
      },
      onerror: () => note('Download failed: ' + file + ' (network / @connect permission?)'),
      ontimeout: () => note('Download timed out: ' + file),
    });
  };
  loadList('words', 'words.txt', (a) => { baseWords = a; });
  loadList('words_en', 'words-en.txt', (a) => { baseEn = a; });

  // Locked letters (자물쇠 표시 글자): words containing one of them cannot be played.
  let locked = new Set(), lockedKey = '';
  const lockCnt = new Map(); // start letter -> number of playable follow-up words
  const hasLocked = (w) => locked.size > 0 && [...w].some(ch => locked.has(ch));
  // The game rejects most words ending in 하다, so they are hidden by default (checkbox in the panel).
  let hideHada = true, lastHada = true, reqLetters = '';
  const bad = (w) => hasLocked(w) || (hideHada && w.endsWith('하다'));
  const cnt = (c) => {
    const a = index.get(c) || [];
    if (!locked.size && !hideHada) return a.length;
    if (!lockCnt.has(c)) lockCnt.set(c, a.filter(w => !bad(w)).length);
    return lockCnt.get(c);
  };
  const followers = (w) => starts(w[w.length - 1]).reduce((n, c) => n + cnt(c), 0);

  // ---------- panel ----------
  // Shadow DOM isolates the panel from the site's CSS.
  const PANEL_CSS = `#kh-panel{position:fixed;top:60px;right:10px;width:230px;max-height:70vh;z-index:2147483647;background:#1e1e2ecc;color:#eee;font:13px/1.4 sans-serif;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;box-shadow:0 2px 10px #0008}
#kh-panel *{box-sizing:border-box}
#kh-head{display:flex;justify-content:space-between;align-items:center;cursor:move;font-weight:bold}
#kh-src{font-size:11px;color:#999;word-break:break-all}
#kh-panel.kh-picking{outline:2px solid #ffd866}
#kh-lists{background:#2a2a3c;border-radius:4px;padding:4px;display:flex;flex-direction:column;gap:3px;font-size:12px}
#kh-lists button,#kh-lists-btn{background:#444;color:#eee;border:0;border-radius:4px;padding:3px;cursor:pointer}
#kh-shield-row{display:flex;flex-direction:column;font-size:11px;color:#ccc}
#kh-mission-row{display:flex;flex-direction:column;font-size:11px;color:#ccc}
#kh-missions{color:#9cf}
#kh-missions .kh-off{color:#777;text-decoration:line-through}
.kh-bonus{color:#6af;font-size:10px;border:1px solid #6af;border-radius:3px;padding:0 2px;margin-left:4px}
#kh-locks{color:#f99;font-weight:bold}
#kh-shield-state{color:#ffd866;font-weight:bold}
.kh-kill{color:#f66;font-size:10px;border:1px solid #f66;border-radius:3px;padding:0 2px;margin-left:4px}
#kh-addrow{display:flex;gap:3px}
#kh-addrow input{flex:1;min-width:0;background:#333;color:#eee;border:1px solid #555;border-radius:4px;padding:2px 4px}
#kh-bans{color:#f99;font-size:11px}
.kh-x{color:#f66;padding:0 4px}
#kh-packs{color:#9cf;font-size:11px}
#kh-custom .kh-on{color:#ffd866;font-weight:bold}
#kh-custom div{display:flex;justify-content:space-between;align-items:center}
#kh-custom button{width:auto;padding:0 5px;background:none}
#kh-head button{background:none;border:0;color:#eee;cursor:pointer;font-size:14px}
#kh-char{font-size:20px;color:#ffd866}
#kh-row{display:flex;gap:4px}
#kh-row input,#kh-row select{flex:1;min-width:0;background:#333;color:#eee;border:1px solid #555;border-radius:4px;padding:2px 4px}
#kh-list{overflow-y:auto;flex:1;display:flex;flex-direction:column}
#kh-list div{padding:2px 4px;cursor:pointer;border-radius:3px;display:flex;justify-content:space-between}
#kh-list div:hover{background:#445}
#kh-list small{color:#999}
#kh-panel.kh-min #kh-body{display:none}`;
  const host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;top:0;left:0;z-index:2147483647';
  const shadow = host.attachShadow({ mode: 'open' });
  const st = document.createElement('style'); st.textContent = PANEL_CSS; shadow.appendChild(st);
  const p = document.createElement('div');
  p.id = 'kh-panel';
  p.innerHTML = `
    <div id="kh-head"><span>Kkutu Helper <small style="font-weight:normal;color:#999">v1.11.0</small> <span id="kh-char"></span></span><span><button id="kh-pick" title="Pick the on-screen letter">Pick</button><button id="kh-min">_</button></span></div>
    <div id="kh-src"></div>
    <div id="kh-count" style="font-size:11px;color:#999"></div>
    <div id="kh-body" style="display:contents">
      <div id="kh-row"><select id="kh-mode" title="Chain: word chain (끝말잇기). Topic: 단어 대결, list words of the room topic."><option value="auto">Mode: Auto</option><option value="chain">Mode: Chain</option><option value="topic">Mode: Topic</option></select></div>
      <div id="kh-row"><input id="kh-in" maxlength="1" placeholder="letter (manual)">
        <select id="kh-sort"><option value="long">긴 순</option><option value="short">짧은 순</option><option value="kill">방어단어 적은 순</option><option value="abc">가나다순</option></select></div>
      <div id="kh-row"><input id="kh-min-len" type="number" min="2" value="2" title="min length">
        <input id="kh-max-len" type="number" min="2" placeholder="max" title="max length"><input id="kh-filter" placeholder="ends with"></div>
      <div id="kh-hada-row" style="font-size:11px;color:#ccc"><label><input type="checkbox" id="kh-hada" checked> Hide ~하다 words (game rejects most)</label></div>
      <div id="kh-mission-row"><label><input type="checkbox" id="kh-mprio" checked> Prioritize mission words</label><div id="kh-missions"></div></div>
      <div id="kh-shield-row"><label><input type="checkbox" id="kh-shield-hide" checked> Hide killer words when shield</label><label><input type="checkbox" id="kh-shield-force"> Force shield</label><span id="kh-shield-state"></span><span id="kh-locks"></span></div>
      <button id="kh-lists-btn">Word lists</button>
      <div id="kh-lists" style="display:none">
        <label><input type="checkbox" id="kh-base"> Korean dictionary</label>
        <label><input type="checkbox" id="kh-en"> English dictionary</label>
        <label><input type="checkbox" id="kh-auto"> Auto: use lists named like room packs</label>
        <div id="kh-packs"></div>
        <div id="kh-custom"></div>
        <div id="kh-addrow"><input id="kh-add" placeholder="add a word the game accepts"><button id="kh-add-btn">+</button></div>
        <div id="kh-bans"></div>
        <button id="kh-import">Import .txt (one word per line)</button>
        <input type="file" id="kh-file" accept=".txt,text/plain" multiple style="display:none">
      </div>
      <div id="kh-list"></div>
    </div>`;
  shadow.appendChild(p);
  document.documentElement.appendChild(host);
  const $ = (s) => p.querySelector(s);
  // Buttons react to pointerup (and click as fallback) in case the site swallows click events.
  const tap = (el, fn) => {
    let last = 0;
    const h = (e) => { e.stopPropagation(); if (Date.now() - last < 500) return; last = Date.now(); fn(e); };
    el.addEventListener('pointerup', h); el.addEventListener('click', h);
  };
  tap($('#kh-min'), () => p.classList.toggle('kh-min'));
  // ---------- word lists ----------
  function renderLists() {
    $('#kh-base').checked = cfg.base;
    $('#kh-en').checked = cfg.en;
    $('#kh-auto').checked = cfg.auto;
    $('#kh-bans').textContent = cfg.banned.length ? 'Banned words: ' + cfg.banned.length + ' (click to clear)' : '';
    $('#kh-packs').textContent = packs.length ? 'Room packs: ' + packs.join(', ') : 'Room packs: none detected';
    const box = $('#kh-custom'); box.innerHTML = '';
    cfg.lists.forEach((l, i) => {
      const row = document.createElement('div');
      const lab = document.createElement('label');
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = l.enabled;
      cb.onchange = () => { l.enabled = cb.checked; saveCfg(); rebuild(); render(); };
      if (packs.includes(l.name)) lab.className = 'kh-on';
      lab.append(cb, ' ' + l.name + ' (' + l.words.length + ')');
      const del = document.createElement('button'); del.textContent = 'x'; del.title = 'Delete list';
      tap(del, () => { cfg.lists.splice(i, 1); saveCfg(); rebuild(); renderLists(); render(); });
      row.append(lab, del); box.appendChild(row);
    });
  }
  tap($('#kh-bans'), () => { if (confirm('Clear all banned words?')) { cfg.banned = []; saveCfg(); rebuild(); renderLists(); render(); } });
  function addWord() {
    const w = $('#kh-add').value.trim().replace(/^[A-Z]/, (c) => c.toLowerCase());
    if (!/^([가-힣]{2,}|[A-Za-z]{2,})$/.test(w)) { note('Enter a Korean or English word (2+ letters).'); return; }
    let mine = cfg.lists.find(l => l.always);
    if (!mine) cfg.lists.push(mine = { name: 'My words', enabled: true, always: true, words: [] });
    if (!mine.words.includes(w)) mine.words.push(w);
    cfg.banned = cfg.banned.filter(x => x !== w);
    saveCfg(); rebuild(); renderLists(); render(); $('#kh-add').value = '';
  }
  tap($('#kh-add-btn'), addWord);
  $('#kh-add').addEventListener('keydown', (e) => { if (e.key === 'Enter') addWord(); e.stopPropagation(); });
  tap($('#kh-lists-btn'), () => { const l = $('#kh-lists'); l.style.display = l.style.display === 'none' ? 'flex' : 'none'; });
  $('#kh-auto').onchange = () => { cfg.auto = $('#kh-auto').checked; saveCfg(); rebuild(); render(); };
  $('#kh-en').onchange = () => { cfg.en = $('#kh-en').checked; saveCfg(); rebuild(); render(); };
  $('#kh-base').onchange = () => { cfg.base = $('#kh-base').checked; saveCfg(); rebuild(); render(); };
  tap($('#kh-import'), () => $('#kh-file').click());
  $('#kh-file').onchange = async (e) => {
    const inp = e.target;
    for (const f of inp.files) {
      const words = [...new Set((await f.text()).split(/\r?\n/).map(s => s.trim()).filter(Boolean))];
      cfg.lists.push({ name: f.name.replace(/\.txt$/i, ''), enabled: true, words });
    }
    inp.value = '';
    if (!saveCfg()) note('Storage full: list too large to save (only kept until reload).');
    rebuild(); renderLists(); render();
  };
  renderLists();
  let drag = null;
  $('#kh-head').onmousedown = (e) => { drag = [e.clientX - p.offsetLeft, e.clientY - p.offsetTop]; };
  addEventListener('mousemove', (e) => { if (drag) { p.style.left = e.clientX - drag[0] + 'px'; p.style.top = e.clientY - drag[1] + 'px'; p.style.right = 'auto'; } });
  addEventListener('mouseup', () => (drag = null));

  const used = new Set(); // marked by hand (right-click)
  let autoUsed = new Set(), usedKey = ''; // read from the game's word history
  let cur = '';

  function render() { try { renderInner(); } catch (e) { $('#kh-list').textContent = 'Error: ' + e.message; } }
  function renderInner() {
    const list = $('#kh-list');
    $('#kh-count').textContent = 'Indexed words: ' + total.toLocaleString() + (baseWords.length ? '' : ' (Korean list not loaded)') + (baseEn.length || !cfg.en ? '' : ' (English list not loaded)');
    if (!ready) { list.textContent = 'Loading words...'; return; }
    const ch = $('#kh-in').value.trim() || cur;
    const msel = $('#kh-mode').value;
    const topic = msel === 'topic' || (msel === 'auto' && !ch && packs.length > 0);
    $('#kh-char').textContent = topic && !ch ? 'topic' : ch.length > 1 ? ch[0] + '(' + ch.slice(1) + ')' : ch;
    if (!ch && !topic) { list.textContent = 'Waiting for a letter...'; return; }
    reqLetters = ch;
    hideHada = $('#kh-hada').checked;
    if (hideHada !== lastHada) { lastHada = hideHada; lockCnt.clear(); }
    const srcs = [...new Set([...ch].flatMap(starts))];
    const minLen = +$('#kh-min-len').value || 2, maxLen = +$('#kh-max-len').value || 0, end = $('#kh-filter').value.trim(), mode = $('#kh-sort').value;
    let ws = (topic ? (ch ? customAll.filter(w => srcs.includes(w[0])) : customAll) : srcs.flatMap(c => index.get(c) || [])).filter(w => w.length >= minLen && (!maxLen || w.length <= maxLen) && !bad(w) && !used.has(w) && !autoUsed.has(w) && (!end || w.endsWith(end)));
    $('#kh-locks').textContent = locked.size ? 'Locked letters: ' + [...locked].join(' ') : '';
    const box = $('#kh-missions'); box.innerHTML = '';
    for (const m of missions) {
      const sp = document.createElement('div');
      sp.textContent = m.text + ' +' + m.bonus + (m.pred ? '' : ' (unsupported)');
      if (m.dim || !m.pred) sp.className = 'kh-off';
      box.appendChild(sp);
    }
    const mprio = $('#kh-mprio').checked && missions.some(m => !m.dim && m.pred);
    const shield = shieldOn || $('#kh-shield-force').checked;
    const hideKill = shield && $('#kh-shield-hide').checked;
    $('#kh-shield-state').textContent = shield ? 'Shield ON' + (hideKill ? ': killer words hidden' : '') : '';
    let rows = ws.map(w => ({ w, f: followers(w) }));
    if (mprio) rows.forEach(r => { r.hits = missionHits(r.w); r.b = r.hits.reduce((n, m) => n + m.bonus, 0); });
    if (hideKill) rows = rows.filter(r => r.f > 0); // killer word = opponent has no word to continue
    if (mode === 'abc') rows.sort((a, b) => a.w.localeCompare(b.w, 'ko'));
    else if (mode === 'kill') rows.sort((a, b) => a.f - b.f || b.w.length - a.w.length);
    else if (mode === 'long') rows.sort((a, b) => b.w.length - a.w.length || a.f - b.f);
    else rows.sort((a, b) => a.w.length - b.w.length || a.f - b.f);
    if (mprio) rows.sort((a, b) => b.b - a.b); // stable: keeps the chosen sort inside each bonus level
    list.innerHTML = '';
    for (const { w, f, b, hits } of rows.slice(0, 60)) {
      const d = document.createElement('div');
      const s = document.createElement('span'); s.className = 'kh-w'; s.textContent = w;
      if (f === 0) { const k = document.createElement('b'); k.className = 'kh-kill'; k.textContent = 'KILL'; k.title = 'Killer word: no word can follow it'; s.appendChild(k); }
      const n = document.createElement('small'); n.textContent = f;
      if (b) { const bb = document.createElement('b'); bb.className = 'kh-bonus'; bb.textContent = '+' + b; bb.title = hits.map(m => m.text).join(', '); s.appendChild(bb); }
      const x = document.createElement('span'); x.className = 'kh-x'; x.textContent = '\u2715'; x.title = 'Game rejected this word: ban it';
      tap(x, () => { cfg.banned.push(w); saveCfg(); rebuild(); renderLists(); render(); });
      d.append(s, n, x);
      d.title = 'Click: copy + fill input. Right-click: mark used. x: game rejected it (ban)';
      d.onclick = () => { navigator.clipboard?.writeText(w).catch(() => {}); const i = document.querySelector('.game-input input, #Talk'); if (i) { i.value = w; i.focus(); } };
      d.oncontextmenu = (e) => { e.preventDefault(); used.add(w); render(); };
      list.appendChild(d);
    }
    if (!rows.length) list.textContent = topic ? 'No topic words. Import lists named like the room topic (e.g. 속담.txt).' : 'No words.';
  }
  function refresh(force) { render(); }
  for (const id of ['#kh-hada', '#kh-mprio', '#kh-shield-hide', '#kh-shield-force', '#kh-mode', '#kh-in', '#kh-sort', '#kh-min-len', '#kh-max-len', '#kh-filter']) $(id).addEventListener('input', render);

  // ---------- screen reading ----------
  // Kkutu shows the required letter in .jjo-display (e.g. "가" or "가(나)").
  const SEL_KEY = 'kh-selector';
  const store = { get: () => { try { return localStorage.getItem(SEL_KEY) || ''; } catch (e) { return ''; } }, set: (v) => { try { localStorage.setItem(SEL_KEY, v); } catch (e) {} } };
  let selector = store.get();
  const cssPath = (el) => {
    const parts = [];
    while (el && el.nodeType === 1 && el !== document.body) {
      let s = el.tagName.toLowerCase();
      if (el.id) { parts.unshift(s + '#' + CSS.escape(el.id)); break; }
      const cls = [...el.classList].slice(0, 2).map(c => '.' + CSS.escape(c)).join('');
      const idx = [...el.parentElement.children].indexOf(el) + 1;
      parts.unshift(s + cls + ':nth-child(' + idx + ')');
      el = el.parentElement;
    }
    return parts.join(' > ');
  };
  function setSrc() { $('#kh-src').textContent = selector ? 'src: ' + selector : 'src: auto (.jjo-display / div.mx-auto) - click Pick, then click the required letter on screen'; }
  setSrc();
  const note = (t) => { $('#kh-src').textContent = t; };
  // Pick mode: a full-screen transparent layer inside our shadow root receives the click
  // (site scripts cannot block it), then we look at what is underneath that point.
  tap($('#kh-pick'), () => {
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;cursor:crosshair;background:rgba(255,216,102,.12);z-index:1';
    shadow.appendChild(ov);
    p.classList.add('kh-picking');
    note('Pick mode: click the required letter on screen (Esc = cancel)');
    const end = () => { ov.remove(); p.classList.remove('kh-picking'); removeEventListener('keydown', onKey, true); };
    const onKey = (ev) => { if (ev.key === 'Escape') { end(); setSrc(); } };
    addEventListener('keydown', onKey, true);
    let fired = false;
    const onPick = (ev) => {
      if (fired) return; fired = true;
      const pt = ev.changedTouches ? ev.changedTouches[0] : ev;
      const stack = document.elementsFromPoint(pt.clientX, pt.clientY).filter(x => x !== host && x !== document.documentElement && x !== document.body);
      end();
      const top = stack[0];
      if (!top) { note('Nothing found under the click.'); return; }
      const hit = stack.find(x => letters(x.textContent) && x.textContent.trim().length <= 12);
      if (!hit) {
        const tag = top.tagName.toLowerCase();
        note(['canvas', 'iframe', 'img', 'svg', 'video'].includes(tag) ? 'Clicked <' + tag + '>: letter is drawn as image/canvas, not readable text.' : 'No short Hangul text under click. Top element: <' + tag + '> "' + top.textContent.trim().slice(0, 20) + '"');
        return;
      }
      selector = cssPath(hit);
      store.set(selector);
      setSrc(); cur = ''; tick();
    };
    ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'click'].forEach(t => ov.addEventListener(t, onPick));
  });
  // "니 (이)" -> "니이": first syllable plus the optional alternative in parentheses
  function letters(text) {
    if (/^\s*[A-Za-z]\s*$/.test(text || '')) return text.trim().toLowerCase(); // English chain letter
    const m = (text || '').match(/^\s*([가-힣])\s*(?:\(\s*([가-힣])\s*\))?\s*$/); // strict: a longer text (a wrongly typed word) is not a letter
    return m ? m[1] + (m[2] || '') : '';
  }
  // Returns the letter, '' when there is none, or null when the letter spot shows something else
  // (e.g. a wrongly typed word): the caller then keeps the previous letter ("hold").
  let letterPath = '';
  function readChar() {
    let el = null;
    if (selector) { try { el = document.querySelector(selector); } catch (e) {} }
    if (!el && !selector) el = document.querySelector('#GameBox .jjo-display, .jjo-display');
    // kkutu.kr: the required letter is a lone syllable in <div class="mx-auto">
    if (!el && !selector) el = [...document.querySelectorAll('div.mx-auto')].find(d => letters(d.textContent) && d.getClientRects().length);
    // letter spot now shows other text: look at the element where the letter was last seen
    if (!el && letterPath) { try { el = document.querySelector(letterPath); } catch (e) {} }
    if (!el) return '';
    const t = el.textContent.trim();
    if (!t) return '';
    const l = letters(t);
    if (l) { letterPath = cssPath(el); return l; }
    return null;
  }
  // Room packs: <li><div class="truncate"><i style="mask-image:..."></i>NAME</div></li>
  function detectPacks() {
    return [...document.querySelectorAll('li > div.truncate')].filter(d => d.querySelector(':scope > i[style*="mask-image"]')).map(d => d.textContent.trim()).filter(Boolean);
  }
  // Word history: <li><div class='flex ...'><span>#2</span><div class='... break-all ...'>태안-반도</div>...
  // Every character except Hangul/English letters ('-', '^', spaces, digits, symbols) is removed. An empty history means the round has not started.
  function detectUsed() {
    return [...document.querySelectorAll('li > div.flex > div.break-all')]
      .filter(d => d.parentElement.querySelector(':scope > span'))
      .map(d => d.textContent.replace(/[^가-힣A-Za-z]/g, '').toLowerCase()).filter(Boolean);
  }
  // Missions (추가 점수): <ol><li><div><label><b>ㄷ</b> 쓰기</label></div><div><b>+3</b></div></li>...
  // Supported: "X 쓰기" (jamo / syllable / letter / 쌍자음), "N글자 이상|이하|낱말".
  // Jamo are matched exactly as written (initial, vowel or final consonant), without splitting compound vowels/finals.
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const jamoSet = (w) => {
    const s = new Set();
    for (const ch of w) {
      const code = ch.charCodeAt(0) - 0xAC00;
      if (code < 0 || code > 11171) continue;
      s.add(CHO[Math.floor(code / 588)]); s.add(JUNG[Math.floor((code % 588) / 28)]);
      const j = JONG[code % 28]; if (j) s.add(j);
    }
    return s;
  };
  const DOUBLE = ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ'];
  function missionPred(m) {
    const t = m.text, key = m.key;
    let r;
    if (/같은\s*글자/.test(t) && /끝/.test(t)) return (w) => { const l = w[w.length - 1]; return l === w[0] || [...reqLetters].includes(l); }; // ends with the letter it started with
    if ((r = t.match(/(\d+)\s*글자\s*이상/))) return (w) => w.length >= +r[1];
    if ((r = t.match(/(\d+)\s*글자\s*이하/))) return (w) => w.length <= +r[1];
    if ((r = t.match(/(\d+)\s*글자/))) return (w) => w.length === +r[1];
    if (/쓰기/.test(t)) {
      const k = (key || t.replace(/\s*쓰기.*/, '')).trim();
      if (k === '쌍자음') return (w) => { const s = jamoSet(w); return DOUBLE.some(d => s.has(d)); };
      if (/^[ㄱ-ㅎㅏ-ㅣ]$/.test(k)) return (w) => jamoSet(w).has(k);
      if (/^[가-힣A-Za-z]$/.test(k)) { const kk = k.toLowerCase(); return (w) => w.includes(kk); }
    }
    return null;
  }
  let missions = [], missionKey = '';
  function detectMissions() {
    const out = [];
    document.querySelectorAll('ol > li').forEach(li => {
      const lab = li.querySelector(':scope > div > label'), bon = li.querySelector(':scope > div > b');
      if (!lab || !bon || !/^\+\d+$/.test(bon.textContent.trim())) return;
      const m = { text: lab.textContent.trim().replace(/\s+/g, ' '), key: ((lab.querySelector('b') || {}).textContent || '').trim(), bonus: +bon.textContent.trim().slice(1), dim: false }; // opacity is ignored: every mission counts
      m.pred = missionPred(m);
      out.push(m);
    });
    return out;
  }
  const missionHits = (w) => missions.filter(m => !m.dim && m.pred && m.pred(w));

  // Locked letters: <li><div class='rounded-full ...'><span>구</span><svg class='lucide-lock'>...
  function detectLocked() {
    return [...document.querySelectorAll('svg.lucide-lock')]
      .filter(s => s.parentElement && s.parentElement.classList.contains('rounded-full'))
      .map(s => (s.parentElement.querySelector(':scope > span') || {}).textContent)
      .map(t => (t || '').trim().toLowerCase()).filter(t => /^[가-힣a-z]$/.test(t));
  }
  let packsKey = '';
  // Shield (보호막): the page shows a lucide 'diamond-minus' svg icon while a shield is active
  let shieldOn = false;
  function tick() { try { tickInner(); } catch (e) { note('Error: ' + e.message); } }
  function tickInner() {
    const sh = !!document.querySelector('svg.lucide-diamond-minus');
    if (sh !== shieldOn) { shieldOn = sh; render(); }
    const ms = detectMissions();
    const mk = ms.map(m => m.text + m.bonus + m.dim).join('|');
    if (mk !== missionKey) { missionKey = mk; missions = ms; render(); }
    const lk = detectLocked();
    if (lk.join('|') !== lockedKey) { lockedKey = lk.join('|'); locked = new Set(lk); lockCnt.clear(); render(); }
    const us = detectUsed();
    if (us.join('|') !== usedKey) {
      if (usedKey && !us.length) used.clear(); // history emptied: a new round
      usedKey = us.join('|'); autoUsed = new Set(us); render();
    }
    const pk = detectPacks();
    if (pk.join('|') !== packsKey) { packsKey = pk.join('|'); packs = pk; rebuild(); renderLists(); render(); }
    const c = readChar();
    if (c === null) return; // wrong word shown at the letter spot: keep the current list
    if (c !== cur) { cur = c; if (c) $('#kh-in').value = ''; render(); }
  }
  new MutationObserver(tick).observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(tick, 500);
  // a new game round clears the used list
  const reset = () => used.clear();
  new MutationObserver(() => { if (document.querySelector('.game-result, #ResultDiag')?.offsetParent) reset(); }).observe(document.body, { childList: true, subtree: true });
  render();
})();
