/* Basis: Bildschirmanpassung, Lernstand im Browser, Datei sichern und laden.
   Angelehnt an inf-rg/9-10. Lizenz: CC BY-NC-SA 4.0, Carsten Reinhardt, Rhein-Gymnasium Köln. */
var B = (function(){
  'use strict';
  var APP = KURS.app, KEY = APP + ':lernstand', LS = null, timer = null;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function $(s, r){ return (r || document).querySelector(s); }
  function $all(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(tag, attrs, html){ var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function(k){ if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }

  /* iPad quer 1024 × 768 als Grundmaß; andere Bildschirme werden gefüllt, Smartphones einspaltig */
  function scale(){
    var st = $('#stage'), w = window.innerWidth, hh = window.innerHeight, klein = w < 640 || hh < 480, k = klein ? 1 : Math.min(w / 800, hh / 768);
    document.documentElement.classList.toggle('klein', klein);
    document.documentElement.classList.toggle('hoch', !klein && hh > w);
    st.style.width = (w / k) + 'px'; st.style.height = (hh / k) + 'px'; st.style.transform = k === 1 ? 'none' : 'scale(' + k + ')';
  }
  window.addEventListener('resize', scale); window.addEventListener('orientationchange', function(){ setTimeout(scale, 200); });

  function laden(){
    if (LS) return LS;
    try { LS = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){ LS = null; }
    if (!LS || LS.app !== APP) LS = { app:APP, version:1, name:'', fassung:'ipad' };
    ['a','ok','ampel','auftrag'].forEach(function(k){ if (!LS[k] || typeof LS[k] !== 'object') LS[k] = {}; });
    return LS;
  }
  function sofort(){ clearTimeout(timer); if (LS) try { localStorage.setItem(KEY, JSON.stringify(LS)); } catch(e){} }
  function speichern(){ laden().geaendert = new Date().toISOString(); clearTimeout(timer); timer = setTimeout(sofort, 150); }
  window.addEventListener('pagehide', sofort);
  function exportieren(){
    sofort();
    var a = document.createElement('a'), n = (laden().name || 'ohne-name').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(laden(), null, 1)], { type:'application/json' }));
    a.download = 'lernstand-' + KURS.datei + '-' + n + '-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function importieren(){
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function(){ var r = new FileReader(); r.onload = function(){ try { var d = JSON.parse(r.result); if (!d || d.app !== APP) throw 0; LS = d; laden(); sofort(); location.reload(); } catch(e){ meldung('<h2>Falsche Datei</h2><p>Diese Datei ist kein Lernstand aus diesem Lehrgang.</p>'); } }; if (i.files[0]) r.readAsText(i.files[0]); };
    i.click();
  }
  function loeschen(){ LS = null; try { localStorage.removeItem(KEY); } catch(e){} location.hash = ''; location.reload(); }
  function meldung(html, knoepfe){
    var ov = h('div', { 'class':'ov', role:'dialog', 'aria-modal':'true' }), d = h('div', { 'class':'dlg' }, '<button class="btn ghost close">Schließen ✕</button>' + html), vor = document.activeElement;
    function zu(){ ov.remove(); document.removeEventListener('keydown', esc_); if (vor && vor.focus) vor.focus({ preventScroll:true }); }
    function esc_(e){ if (e.key === 'Escape') zu(); }
    if (knoepfe){ var r = h('div', { 'class':'row' }); knoepfe.forEach(function(k){ r.appendChild(h('button', { 'class':'btn ' + (k.k || ''), onclick:function(){ zu(); k.f(); } }, k.t)); }); d.appendChild(r); }
    ov.appendChild(d); $('#stage').appendChild(ov); $('.close', d).onclick = zu; $('.close', d).focus();
    ov.addEventListener('click', function(e){ if (e.target === ov) zu(); }); document.addEventListener('keydown', esc_);
    return { el:d, zu:zu };
  }
  return { esc:esc, $:$, $all:$all, h:h, scale:scale, laden:laden, speichern:speichern, sofort:sofort, exportieren:exportieren, importieren:importieren, loeschen:loeschen, meldung:meldung };
})();
