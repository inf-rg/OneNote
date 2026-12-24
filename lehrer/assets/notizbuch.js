/* Nachgebautes Notizbuch in drei Ansichten (iPad, Online, Windows) für Erklärkarten und Übungen.
   Eigene, vereinfachte Zeichnung. Lizenz: CC BY-NC-SA 4.0, Carsten Reinhardt, Rhein-Gymnasium Köln. */
var NB = (function(){
  'use strict';
  var esc = B.esc, FARBE = ['#13a538','#7cc01b','#5b2a9a','#0b93d6','#7f8a93','#e3141b','#e8a33b','#00b7a8'];
  var KNOEPFE = {
    'Start':['F','K','U','Hervorheben','Liste','Formatvorlagen','Aufgabe','Tag'],
    'Einfügen':['Tabelle','Bilder','Kamera','Audio','Datei','PDF','Link','Forms'],
    'Zeichnen':['Text','Lasso','Radierer','Stift schwarz','Stift blau','Stift rot','Textmarker','Lineal'],
    'Ansicht':['Plastischer Reader','100 %','Seitenbreite','Papierfarbe','Papierformatvorlage'],
    'Kursnotizbuch':['Seite verteilen','Neuen Abschnitt verteilen','In Inhaltsbibliothek kopieren','Arbeit der Schüler überprüfen','Notizbücher verwalten']
  };
  var ANDERS = { online:{ PDF:'Dateiausdruck' }, windows:{ PDF:'Dateiausdruck', Papierfarbe:'Seitenfarbe', Papierformatvorlage:'Regellinien' } };
  var PFEIL = /verteilen$|überprüfen$|^Tag$|^Papier|^Hervor|^Formatv/, STIFT = { 'Stift schwarz':'#111', 'Stift blau':'#1f5fbf', 'Stift rot':'#d0312d', 'Textmarker':'#ffe94d' };
  function verbinde(a, d){ var o = {}, k; for (k in a) o[k] = a[k]; for (k in d || {}) if (d[k] === null) delete o[k]; else o[k] = d[k]; return o; }
  function name(x){ return x.replace(/^\s*[>v]?\s*/, ''); }
  function z(id, kl, html, st){ return '<div class="' + kl + '" data-z="' + esc(id) + '"' + (st ? ' style="' + st + '"' : '') + '>' + html + '</div>'; }
  function sp(id, kl, html, st){ return '<span class="' + kl + '" data-z="' + esc(id) + '"' + (st || '') + '>' + html + '</span>'; }

  function html(s, f){
    if (s.app === 'teams') return teams(s);
    var tabs = ['Start','Einfügen','Zeichnen','Ansicht','Kursnotizbuch']; if (f !== 'ipad') tabs.unshift('Datei'); if (s.ohneKN) tabs.pop();
    var tab = s.tab || 'Start', t = '<div class="tabs">' + tabs.map(function(x){ return sp('tab:' + x, x === tab ? 'an' : '', x); }).join('') + '</div>', lupe = '<div class="lupe" data-z="suche"><i></i></div>', nb = esc(s.nb || 'Deutsch 8a – Notizbuch');
    var o = f === 'ipad' ? '<div class="ko">' + lupe + '<div class="nm">' + nb + '</div>' + t + '</div>' : f === 'online' ? '<div class="ko"><b>OneNote</b><div class="nm">' + nb + '</div></div><div class="tabz">' + t + '<span style="margin-left:auto"></span>' + lupe + '</div>' : '<div class="ko"><div class="nm">' + nb + ' – OneNote</div><span class="fen">–□×</span></div><div class="tabz">' + t + '<span style="margin-left:auto"></span>' + lupe + '</div>';
    o += '<div class="rb">' + (KNOEPFE[tab] || []).concat(s.mehr || []).filter(function(b){ return !(b === 'Kamera' && f !== 'ipad'); }).map(function(b){
      var l = (ANDERS[f] || {})[b] || b, auf = s.menu && s.menu.an === b || s.wz === b;
      return sp('btn:' + b, (STIFT[b] ? 'pen' + (b === 'Textmarker' ? ' mk2' : '') : /^[FKU]$/.test(b) ? 'ic' : '') + (auf ? ' auf' : ''), esc(l) + (PFEIL.test(b) ? ' ▾' : ''), STIFT[b] ? ' style="--c:' + STIFT[b] + '" title="' + b + '"' : '');
    }).join('') + '</div><div class="mi">';
    if (s.nbs) o += '<div class="sp" style="width:176px"><div class="kopfz">Notizbücher</div><div class="li">' + s.nbs.map(function(x, i){ return z('nb:' + x, 'z' + (x === s.nbsel ? ' an' : ''), '<i class="bu" style="--c:' + FARBE[i % 8] + '"></i><b>' + esc(x) + '</b>'); }).join('') + '</div>' + z('plus:Notizbuch', 'plus', '+ Notizbuch') + '</div>';
    if (s.nav){
      var fi = 0;
      o += '<div class="sp" style="width:' + (s.nbs ? 180 : 184) + 'px"><div class="li" data-z="leiste">' + s.nav.map(function(x){
        var n = name(x), ti = /^ /.test(x) ? (/^  /.test(x) ? ' enk' : ' kind') : '', g = /^\s*[>v]/.test(x) && x.trim().length > 1 && /^[>v]/.test(x.trim()) && x.trim().charAt(1) !== '' ? x.trim().charAt(0) : '';
        return z('nav:' + n, 'z' + ti + (n === s.sel ? ' an' : ''), (g ? '<i class="pf">' + (g === '>' ? '›' : '⌄') + '</i>' : '<i class="fa" style="--c:' + FARBE[fi++ % 8] + '"></i>') + '<b>' + esc(n) + '</b>');
      }).join('') + '</div>' + z('plus:Abschnitt', 'plus', '+ Abschnitt') + '</div>';
    }
    if (s.pages) o += '<div class="sp seiten" style="width:' + (s.panel || s.nbs ? 136 : 150) + 'px"><div class="li" data-z="seitenliste">' + s.pages.map(function(x){ return z('p:' + x, 'se' + (x === s.p || (s.pm || []).indexOf(x) >= 0 ? ' an' : ''), '<b>' + esc(x) + '</b><small>' + (x === s.p && s.b ? 'Text und Notizen' : 'Kein zusätzlicher Text') + '</small>'); }).join('') + '</div>' + z('plus:Seite', 'plus', '+ Seite') + '</div>';
    o += '<div class="bl ' + (s.lin || '') + '" data-z="seite">' + (s.p != null || s.titel != null ? '<div class="ti" data-z="titel">' + esc(s.titel != null ? s.titel : s.p) + '</div><div class="da">Dienstag, 12. Januar 2027 &nbsp; 08:04</div>' : '') + '<div class="in">' + (s.b || '') + '</div></div>';
    if (s.panel) o += panel(s.panel);
    if (s.menu) o += '<div class="pop" data-an="btn:' + esc(s.menu.an) + '"><h5>' + esc(s.menu.t || (ANDERS[f] || {})[s.menu.an] || s.menu.an) + '</h5>' + s.menu.i.map(function(x){ return sp('m:' + x, x === s.menu.hi ? 'auf' : '', esc(x)); }).join('') + '</div>';
    if (s.ctx) o += '<div class="pop" data-an="' + esc(s.ctx.an) + '" data-re="1">' + s.ctx.i.map(function(x){ return sp('m:' + x, x === s.ctx.hi ? 'auf' : '', esc(x)); }).join('') + '</div>';
    if (s.toast) o += '<div class="to">' + esc(s.toast) + '</div>';
    return o + '</div>';
  }
  function panel(p){
    return '<div class="pa"><h5>' + esc(p.t) + '</h5>' + (p.info ? '<p>' + p.info + '</p>' : '') + (p.feld != null ? z('feld', 'fe', esc(p.feld) || '&nbsp;') : '') + (p.z || []).map(function(x){ var an = (p.x || []).indexOf(x) >= 0; return z('pz:' + x, 'r' + (an ? ' x' : '') + (p.ohne ? ' o' : ''), '<i>' + (an ? '✓' : '') + '</i>' + esc(x)); }).join('') + (p.fertig ? '<div class="fertig">✓ ' + esc(p.fertig) + '</div>' : '') + (p.btn ? z('pb', 'bt' + (p.zu ? ' zu' : ''), esc(p.btn)) : '') + '</div>';
  }
  function teams(s){
    var t = '<div class="mi"><div class="ra">' + ['Aktivität','Chat','Teams','Aufgaben'].map(function(x){ return sp('r:' + x, x === (s.leiste || 'Teams') ? 'an' : '', x); }).join('') + '</div><div class="tl"><h5>' + esc(s.t) + '</h5>';
    if (s.apps) t += '<div class="ap">' + s.apps.map(function(x){ return sp('t:' + x, /notizbuch/i.test(x) ? 'n' : '', esc(x), ' data-k="' + (/notizbuch/i.test(x) ? 'N' : x.charAt(0)) + '"'); }).join('') + '</div>';
    t += (s.karten || []).map(function(x){ return sp('t:' + x, 'kt', esc(x)); }).join('') + (s.knopf ? sp('t:' + s.knopf, 'kt kn', esc(s.knopf)) : '') + '</div>' + (s.panel ? panel(s.panel) : '') + (s.toast ? '<div class="to">' + esc(s.toast) + '</div>' : '');
    return t + '</div>';
  }
  /* Baut die Ansicht; marke = Kennung des hervorgehobenen Elements; tipp = Rückruf mit der angetippten Kennung */
  function baue(s, f, marke, tipp){
    var w = B.h('div', { 'class':'nbw' }), n = B.h('div', { 'class':'nb ' + (s.app === 'teams' ? 'teams ' : '') + f + (tipp ? ' tippbar' : '') }, html(s, f)); w.appendChild(n);
    function finde(id){ return B.$all('[data-z]', n).filter(function(e){ return e.getAttribute('data-z') === id; })[0]; }
    if (marke){ var m = finde(marke); if (m) m.classList.add('mk'); else w.setAttribute('data-fehlt', marke); }
    if (tipp){
      B.$all('[data-z]', n).forEach(function(e){ if (!/^(leiste|seitenliste|seite)$/.test(e.getAttribute('data-z'))){ e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); } });
      n.addEventListener('click', function(e){ var x = e.target.closest('[data-z]'); if (x) tipp(x.getAttribute('data-z')); });
      n.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ var x = e.target.closest('[data-z]'); if (x){ e.preventDefault(); tipp(x.getAttribute('data-z')); } } });
    } else { w.setAttribute('role', 'img'); w.setAttribute('aria-label', 'Nachgebautes Notizbuch zum Schritt'); }
    function passe(){
      if (!w.clientWidth) return; var k = w.clientWidth / 760; n.style.transform = 'scale(' + k + ')'; w.style.height = Math.round(500 * k) + 'px';
      B.$all('.pop', n).forEach(function(p){
        var a = finde(p.getAttribute('data-an')), mi = B.$('.mi', n); if (!a) return; var x = 0, y = 0, e = a; while (e && e !== n){ x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
        if (p.getAttribute('data-re')){ p.style.left = Math.min(x + Math.min(a.offsetWidth, 150) - 10, 750 - p.offsetWidth) + 'px'; p.style.top = Math.min(y - mi.offsetTop + 22, mi.offsetHeight - p.offsetHeight - 6) + 'px'; }
        else { p.style.left = Math.max(6, Math.min(x + a.offsetWidth / 2 - p.offsetWidth / 2, 754 - p.offsetWidth)) + 'px'; p.style.top = '4px'; }
      });
    }
    w.passe = passe; requestAnimationFrame(passe); setTimeout(passe, 60); return w;
  }
  window.addEventListener('resize', function(){ setTimeout(function(){ B.$all('.nbw').forEach(function(w){ if (w.passe) w.passe(); }); }, 30); });
  return { baue:baue, verbinde:verbinde };
})();
