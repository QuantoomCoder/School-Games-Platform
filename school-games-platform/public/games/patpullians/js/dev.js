'use strict';
/* DEV ONLY: kontrol keyboard buat testing cepat (W A S D / panah = jalan, E = interaksi).
   Sebelum rilis, hapus baris <script src="js/dev.js"> di index.html. File ini tidak mengubah file lain. */
(() => {
  const KEYS = {w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
  const $ = id => document.getElementById(id);
  let lock = false;

  const tag = document.createElement('div');
  tag.textContent = 'DEV: W A S D jalan, E interaksi';
  tag.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9;background:#ffc93c;color:#0f1f4a;font:14px monospace;padding:3px 8px;border:2px solid #0f1f4a;pointer-events:none';
  document.body.append(tag);

  document.addEventListener('keydown', async e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (!(k in KEYS) && k !== 'e') return;
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;          // lagi ngetik angka di blok
    if ($('game').hidden || lock || run.busy) return;                    // satu aksi sekali jalan
    if (!$('dlg').hidden || $('fade').classList.contains('on')) return;  // lagi dialog / transisi
    if ($('cv').classList.contains('outro') || $('cv').getAnimations().some(a => a.playState === 'running')) return; // intro/ending
    e.preventDefault();
    lock = true;
    try { if (k === 'e') await interact(); else await step(KEYS[k]); }
    finally { lock = false; }
  });
})();
