/* Aufgabentypen: Auswahl, Zuordnen, Freitext, Antippen, Einsortieren, Verteilen.
   Auswahl, Zuordnen und Freitext nach inf-rg/excel. Lizenz: CC BY-NC-SA 4.0, Carsten Reinhardt, Rhein-Gymnasium Köln. */
var BLOCK = (function(){
  'use strict';
  var h = B.h, $ = B.$, $all = B.$all, esc = B.esc;
  function baue(b, L, fertig, nr){
    var el = h('section', { 'class':'task' }), S = L.a[b.id], fb = h('div', { 'class':'fb', role:'status' });
    el.appendChild(h('div', { 'class':'q' }, (nr ? '<span class="nr">' + nr + '</span>' : '') + b.q));
    function melde(ok, t){ fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.innerHTML = t || (ok ? '✔ Richtig!' : 'Noch nicht richtig. Versuche es noch einmal.'); if (ok) L.ok[b.id] = 1; else delete L.ok[b.id]; B.speichern(); fertig(); }
    function offen(){ fb.className = 'fb'; delete L.ok[b.id]; B.speichern(); fertig(); }
    function pruefzeile(f){ var p = h('button', { 'class':'btn deep', type:'button' }, 'Prüfen'), r = h('div', { 'class':'pr' }); p.onclick = f; r.appendChild(p); r.appendChild(fb); el.appendChild(r); }

    if (b.t === 'text'){
      var ta = h('textarea', { rows:3, 'aria-label':b.q.replace(/<[^>]+>/g, '') }); ta.value = S || '';
      ta.oninput = function(){ L.a[b.id] = ta.value; if (ta.value.trim().length > 2) L.ok[b.id] = 1; else delete L.ok[b.id]; B.speichern(); fertig(); }; el.appendChild(ta); return el;
    }
    if (b.t === 'wahl'){
      var sel = Array.isArray(S) ? S : [], box = h('div', { 'class':'opts' });
      var mal = function(){ $all('.opt', box).forEach(function(x, i){ var an = sel.indexOf(i) >= 0; x.className = 'opt' + (an ? ' on' + (L.ok[b.id] ? ' ok' : !b.m ? ' no' : '') : ''); x.setAttribute('aria-pressed', an); }); };
      b.o.forEach(function(o, i){ var x = h('button', { 'class':'opt', type:'button', 'aria-pressed':'false' }, esc(o)); x.onclick = function(){
        if (b.m){ var p = sel.indexOf(i); if (p >= 0) sel.splice(p, 1); else sel.push(i); sel.sort(); offen(); } else { sel = [i]; melde(HASH(b.id, String(i)) === b.h); }
        L.a[b.id] = sel; B.speichern(); mal(); }; box.appendChild(x); });
      el.appendChild(box); if (b.m) pruefzeile(function(){ melde(HASH(b.id, sel.join('-')) === b.h); mal(); }); else el.appendChild(fb);
      if (sel.length && !b.m || L.ok[b.id]) melde(!!L.ok[b.id]); mal(); return el;
    }
    if (b.t === 'zuord'){
      if (!S || typeof S !== 'object') S = L.a[b.id] = {}; var z = h('div', { 'class':'zo' });
      b.l.forEach(function(l, i){ z.appendChild(h('div', {}, esc(l))); var s = h('select', { 'aria-label':'Zuordnung zu ' + l }, '<option value="">Bitte wählen …</option>' + b.o.map(function(o){ return '<option' + (S[i] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('')); s.onchange = function(){ S[i] = s.selectedIndex ? s.value : ''; $all('select', z).forEach(function(q){ q.className = ''; }); offen(); }; z.appendChild(s); });
      el.appendChild(z); pruefzeile(function(){ var n = 0; $all('select', z).forEach(function(s, i){ var ok = HASH(b.id + '/' + i, S[i] || '') === b.h[i]; s.className = ok ? 'ok' : 'no'; if (ok) n++; }); melde(n === b.l.length, n === b.l.length ? '' : n + ' von ' + b.l.length + ' stimmen.'); });
      if (L.ok[b.id]) melde(true); return el;
    }
    /* Antippen: Schritt für Schritt die richtige Stelle in der nachgebauten Oberfläche finden */
    if (b.t === 'tipp'){
      var i = L.ok[b.id] ? b.s.length : 0, fehl = 0, fo = h('div', { 'class':'fort' }), an = h('p', { 'class':'lead', style:'margin:0 0 8px' }), fe = h('div'), fuss = h('div', { 'class':'pr' }), neu = h('button', { 'class':'btn ghost', type:'button' }, '↺ Von vorn');
      el.classList.add('tp'); fuss.appendChild(fo); fuss.appendChild(fb); fuss.appendChild(neu); [fuss, an, fe].forEach(function(x){ el.appendChild(x); });
      var zustand = function(){ var s = b.z; b.s.forEach(function(x, j){ if (j < i) s = NB.verbinde(s, x.z); }); return s; };
      var zeig = function(){
        fo.innerHTML = b.s.map(function(x, j){ return '<i class="' + (j < i ? 'f' : j === i ? 'a' : '') + '"></i>'; }).join('') + ' <span>' + (i < b.s.length ? 'Schritt ' + (i + 1) + ' von ' + b.s.length : 'Geschafft') + '</span>';
        an.innerHTML = i < b.s.length ? b.s[i].q : ''; an.style.display = i < b.s.length ? '' : 'none'; fe.innerHTML = '';
        fe.appendChild(NB.baue(zustand(), L.fassung, null, i < b.s.length ? function(k){
          if (b.s[i].h.indexOf(HASH(b.id + '/' + i, k)) >= 0){ i++; fehl = 0; if (i === b.s.length) melde(true, '✔ ' + (b.ende || 'Geschafft!')); else { fb.className = 'fb ok'; fb.innerHTML = '✔ Genau.'; } zeig(); }
          else { fehl++; fb.className = 'fb hint'; fb.innerHTML = fehl > 1 && b.s[i].tip ? b.s[i].tip : 'Dort nicht. Schau noch einmal genau hin.'; }
        } : null));
      };
      neu.onclick = function(){ i = 0; fehl = 0; offen(); zeig(); }; zeig(); if (L.ok[b.id]) melde(true, '✔ ' + (b.ende || 'Geschafft!')); return el;
    }
    /* Einsortieren: erst die Seite antippen, dann das Fach */
    if (b.t === 'sort'){
      if (!S || typeof S !== 'object') S = L.a[b.id] = {}; var wahl = null, pool = h('div', { 'class':'pool' }), kas = h('div', { 'class':'kasten' }), falsch = {};
      var ma = function(){
        pool.innerHTML = ''; kas.innerHTML = '';
        var chip = function(l, j){ var c = h('button', { 'class':'chip' + (wahl === j ? ' on' : '') + (falsch[j] ? ' no' : '') + (L.ok[b.id] ? ' ok' : ''), type:'button' }, esc(l)); c.onclick = function(e){ e.stopPropagation(); if (L.ok[b.id]) return; wahl = wahl === j ? null : j; ma(); }; return c; };
        b.l.forEach(function(l, j){ if (!S[j]) pool.appendChild(chip(l, j)); }); if (!pool.children.length && !L.ok[b.id]) pool.appendChild(h('small', {}, 'Alles einsortiert. Tippe auf »Prüfen«.'));
        b.o.forEach(function(o){ var f = h('div', { 'class':'fach' + (wahl != null ? ' bereit' : ''), role:'button', tabindex:'0', 'aria-label':'Fach ' + o }, '<b>' + esc(o) + '</b>'); b.l.forEach(function(l, j){ if (S[j] === o) f.appendChild(chip(l, j)); });
          var leg = function(){ if (wahl == null) return; S[wahl] = o; delete falsch[wahl]; wahl = null; offen(); ma(); }; f.onclick = leg; f.onkeydown = function(e){ if (e.target === f && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); leg(); } }; kas.appendChild(f); });
      };
      el.appendChild(h('small', {}, 'Tippe zuerst auf eine Karte und dann auf das passende Fach.')); el.appendChild(pool); el.appendChild(kas);
      pruefzeile(function(){ var n = 0; falsch = {}; b.l.forEach(function(l, j){ if (HASH(b.id + '/' + j, S[j] || '') === b.h[j]) n++; else falsch[j] = 1; }); melde(n === b.l.length, n === b.l.length ? '' : n + ' von ' + b.l.length + ' liegen richtig.'); ma(); });
      ma(); if (L.ok[b.id]) melde(true); return el;
    }
    /* Verteilen: Weg, Empfänger und Zielabschnitt wählen, danach das Ergebnis in den Heften sehen */
    if (b.t === 'vert'){
      if (!S || typeof S !== 'object') S = L.a[b.id] = {}; var fld = h('div', { 'class':'felder' }), erg = h('div'), G = b.gruppen || {}, WEGE = ['Seite verteilen','Gruppenverteilung','Einzelverteilung','Teams-Aufgabe','In der Inhaltsbibliothek lassen','In „Nur für Lehrer“ lassen'];
      var bauf = function(){
        fld.innerHTML = ''; var feld = function(k, l, o){ var x = h('label', {}, l), s = h('select', {}, '<option value="">Bitte wählen …</option>' + o.map(function(q){ return '<option' + (S[k] === q ? ' selected' : '') + '>' + esc(q) + '</option>'; }).join('')); s.onchange = function(){ S[k] = s.selectedIndex ? s.value : ''; if (k === 'weg') delete S.an; erg.innerHTML = ''; offen(); if (k === 'weg') bauf(); }; x.appendChild(s); fld.appendChild(x); };
        feld('weg', 'Weg', WEGE); if (S.weg === 'Gruppenverteilung') feld('an', 'Gruppe', Object.keys(G)); if (S.weg === 'Einzelverteilung') feld('an', 'Person', b.kurs); if (WEGE.indexOf(S.weg) >= 0 && WEGE.indexOf(S.weg) < 4) feld('ziel', 'Zielabschnitt', ['Handouts','Hausaufgaben','Kursnotizen','Quizfragen']);
      };
      el.appendChild(fld); bauf();
      pruefzeile(function(){
        var w = WEGE.indexOf(S.weg), bekommt = w === 0 || w === 3 ? b.kurs : w === 1 ? G[S.an] || [] : w === 2 ? [S.an] : [], voll = w >= 4 || w >= 0 && S.ziel && (w === 0 || w === 3 || S.an);
        if (!voll){ fb.className = 'fb hint'; fb.innerHTML = 'Fülle zuerst alle Felder aus.'; return; }
        erg.innerHTML = '<div class="hefte">' + b.kurs.map(function(p){ return '<div class="heft"><b>' + esc(p) + '</b>' + (bekommt.indexOf(p) >= 0 ? S.ziel + '<span class="neu">' + esc(b.seite) + (w === 3 ? ' · Abgabe' : '') + '</span>' : '<span class="leer">' + (w === 4 ? 'kann die Seite nur lesen' : w === 5 ? 'sieht die Seite nicht' : 'keine neue Seite') + '</span>') + '</div>'; }).join('') + '</div>';
        var ok = b.h.indexOf(HASH(b.id, [S.weg, w === 1 || w === 2 ? S.an : '', w < 4 ? S.ziel : ''].join('|'))) >= 0; melde(ok, ok ? '✔ ' + (b.ja || 'Das passt.') : 'Schau in die Hefte: Kommt das an, was du wolltest? ' + (b.nein || ''));
      });
      el.appendChild(erg); if (L.ok[b.id]) melde(true, '✔ ' + (b.ja || 'Das passt.')); return el;
    }
    return el;
  }
  return { baue:baue };
})();
