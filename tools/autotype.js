// Auto-typer for the LOCAL mock game only (tools/mock-game.html). Not part of the extension/userscript.
(() => {
  if (!window.__KH_MOCK) return; // refuses to run anywhere but the mock page
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:10px;bottom:10px;background:#2a2f3c;color:#e8eaf0;padding:8px;border-radius:8px;font:13px sans-serif';
  box.innerHTML = '<label><input type="checkbox" id="at-on"> Auto-type</label> <input id="at-cpm" type="number" value="300" min="30" max="1500" style="width:64px"> CPM <small id="at-st"></small>';
  document.body.appendChild(box);
  const $ = id => document.getElementById(id), input = $('mock-input');
  let busy = false, lastTried = '';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // The helper's list is already ordered by priority (missions, no used words, sort mode), so take the top row.
  const best = () => { const h = document.querySelector('div'); for (const d of document.querySelectorAll('div')) if (d.shadowRoot) { const r = d.shadowRoot.querySelector('#kh-list .kh-w'); if (r) return r.textContent.replace(/\s*(KILL|\+\d+)\s*/g, '').trim(); } return ''; };
  async function type(w) {
    const delay = 60000 / Math.max(30, +$('at-cpm').value || 300);
    for (const ch of w) { input.value += ch; input.dispatchEvent(new Event('input', { bubbles: true })); await sleep(delay); }
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  }
  setInterval(async () => {
    if (!$('at-on').checked || busy) return;
    const letter = document.getElementById('letter').textContent, hist = document.getElementById('hist').firstChild;
    const mineLast = hist && hist.querySelector('small').textContent === 'me';
    if (mineLast) return; // wait for the opponent
    busy = true;
    try { await sleep(700); const w = best(); const key = letter + w + document.getElementById('hist').children.length;
      if (w && key !== lastTried) { lastTried = key; $('at-st').textContent = 'typing ' + w; await type(w); } }
    finally { busy = false; }
  }, 500);
})();
