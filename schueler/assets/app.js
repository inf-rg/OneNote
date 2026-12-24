/* Oberfläche: Startseite, Hamburger-Menü, Ablauf eines Moduls. Adressen: #m4-2 = Modul 4, Schritt 2.
   Lizenz: CC BY-NC-SA 4.0, Carsten Reinhardt, Rhein-Gymnasium Köln. */
(function(){
  'use strict';
  var h = B.h, $ = B.$, $all = B.$all, esc = B.esc, M = DATEN.MODULE, L = B.laden(), n = 0, s = 0, tippStufe = {}, karteNr = 0, bildNr = 0, film = null, ton = null;
  var main = $('#main'), bar = $('#bar'), burger = $('#burger'), menu = $('#menu');
  var DID = !!KURS.didaktik, NAMEN = ['Start','Erklärkarten'].concat(DID ? ['Didaktik'] : [], ['','','',KURS.praxis,'Selbsttest','Abschluss']), A0 = DID ? 3 : 2, PX = A0 + 3, TE = A0 + 4, EN = A0 + 5;
  function mod(k){ return M[k - 1]; }
  function istA(i){ return i >= A0 && i < PX; }
  function titel(m, i){ return istA(i) ? m.schritte[i - A0].titel : NAMEN[i]; }
  function ids(m, i){ if (istA(i)) return m.schritte[i - A0].b.map(function(b){ return b.id; }); return i === TE ? m.test.map(function(b){ return b.id; }) : []; }
  function fertig(m, i){ if (i === PX) return m.auftrag.every(function(x, j){ return (L.auftrag[m.n] || {})[j]; }); var a = ids(m, i); return a.length > 0 && a.every(function(x){ return L.ok[x]; }); }
  function stand(m){ var a = [A0,A0+1,A0+2,TE].reduce(function(o, i){ return o.concat(ids(m, i)); }, []); return a.filter(function(x){ return L.ok[x]; }).length / a.length; }
  function geh(m, i){ location.hash = m ? 'm' + m + '-' + i : ''; }

  /* ---------- Menü ---------- */
  function bauMenu(){
    var t = '<h3>' + esc(KURS.titel) + '</h3><a href="#"' + (n ? '' : ' class="cur" aria-current="page"') + '><span class="n">⌂</span>Startseite</a>';
    DATEN.STUFEN.forEach(function(st){
      t += '<h3>Stufe ' + st.n + ' · ' + esc(st.titel) + (st.kl ? ' (' + st.kl + ')' : '') + '</h3>';
      M.filter(function(m){ return m.st === st.n; }).forEach(function(m){
        var p = stand(m); t += '<a href="#m' + m.n + '-0"' + (n === m.n ? ' class="cur"' : '') + '><span class="n ' + (p === 1 ? 'done' : p ? 'work' : '') + '">' + (p === 1 ? '✔' : m.n) + '</span>' + esc(m.titel) + '</a>';
        if (n === m.n) for (var i = 1; i <= EN; i++) t += '<a class="sub' + (s === i ? ' cur' : '') + '"' + (s === i ? ' aria-current="page"' : '') + ' href="#m' + m.n + '-' + i + '">' + (istA(i) ? 'Aufgabe ' + (i - A0 + 1) + ': ' : '') + esc(titel(m, i)) + (fertig(m, i) ? '<span class="hk">✔</span>' : '') + '</a>';
      });
    });
    t += '<div class="sep"></div><div class="info">Lernstand' + (L.name ? ' von <b>' + esc(L.name) + '</b>' : '') + ': nur auf diesem Gerät</div><button class="lnk" data-a="exp"><span class="n">↓</span>Lernstand speichern (Datei)</button><button class="lnk" data-a="imp"><span class="n">↑</span>Lernstand laden</button><button class="lnk" data-a="weg"><span class="n">⏻</span>Sichern und abmelden</button><button class="lnk" data-a="ds"><span class="n">i</span>Datenschutz</button>';
    menu.innerHTML = t;
  }
  function zu(){ menu.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.onclick = function(e){ e.stopPropagation(); if (menu.classList.contains('open')){ zu(); return; } bauMenu(); menu.classList.add('open'); burger.classList.add('open'); burger.setAttribute('aria-expanded', 'true'); var c = $('a.cur', menu); if (c) menu.scrollTop = Math.max(0, c.offsetTop - 90); };
  document.addEventListener('pointerdown', function(e){ if (!menu.contains(e.target) && !burger.contains(e.target)) zu(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && menu.classList.contains('open')){ zu(); burger.focus(); } });
  menu.addEventListener('click', function(e){
    if (e.target.closest('a')) { zu(); return; } var b = e.target.closest('button[data-a]'); if (!b) return; zu(); var a = b.getAttribute('data-a');
    if (a === 'exp') B.exportieren(); if (a === 'imp') B.importieren(); if (a === 'ds') datenschutz();
    if (a === 'weg') B.meldung('<h2>Sichern und abmelden</h2><p>Speichere zuerst deinen Lernstand als Datei. Danach löschst du ihn von diesem Gerät. Das ist wichtig, wenn mehrere Personen das iPad benutzen.</p>', [{ t:'1. Als Datei speichern', k:'deep', f:function(){ B.exportieren(); setTimeout(loeschFrage, 1200); } }, { t:'Ohne Datei löschen', k:'ghost', f:loeschFrage }]);
  });
  function loeschFrage(){ B.meldung('<h2>Lernstand löschen?</h2><p>Alle Eingaben auf diesem Gerät werden gelöscht. Hast du deine Datei gesichert?</p>', [{ t:'Ja, jetzt löschen', k:'or', f:B.loeschen }]); }
  function datenschutz(){ B.meldung('<h2>Datenschutz</h2><p>Deine Eingaben werden nur im Browser dieses Geräts gespeichert. Der Lehrgang überträgt keine Eingaben an einen Server und lädt keine Inhalte von fremden Anbietern.</p><p>Die Seite selbst wird von GitHub Pages ausgeliefert. Dabei verarbeitet GitHub technisch notwendige Daten wie die IP-Adresse.</p><p>Mit »Lernstand speichern« erhältst du deine Daten als Datei. Mit »Sichern und abmelden« löschst du sie vom Gerät.</p>'); }

  /* ---------- Kopf und Fuß ---------- */
  function kopf(){
    var m = mod(n), st = $('#steps'); $('#tag').textContent = n ? 'Modul ' + n : KURS.fuer; $('#titel').textContent = n ? m.titel : KURS.titel; document.title = (n ? m.titel + ' – ' : '') + KURS.titel; st.innerHTML = '';
    if (n) for (var i = 0; i <= EN; i++) (function(i){ var f = fertig(m, i), x = h('button', { 'aria-label':titel(m, i) + (f ? ', erledigt' : ''), title:titel(m, i) }, i === s ? esc(istA(i) ? 'Aufgabe ' + (i - A0 + 1) : NAMEN[i]) : f ? '✔' : ['⌂','K'].concat(DID ? ['D'] : [], ['1','2','3','P','T','★'])[i]); if (i === s){ x.className = 'cur'; x.setAttribute('aria-current', 'step'); } else if (f) x.className = 'done'; x.onclick = function(){ geh(n, i); }; st.appendChild(x); })(i);
  }
  function fuss(){
    bar.innerHTML = ''; bar.style.display = n ? '' : 'none'; main.style.bottom = n ? '' : '0'; if (!n) return; var m = mod(n);
    var z = h('button', { 'class':'btn ghost' }, '← Zurück'); z.onclick = function(){ if (s) geh(n, s - 1); else geh(0); }; bar.appendChild(z);
    var mi = h('div', { 'class':'mid' }); if (istA(s)){ var a = h('button', { 'class':'btn' }, '? Tipp'); a.onclick = tipp; mi.appendChild(a); var k = h('button', { 'class':'btn ghost' }, 'Erklärkarten'); k.onclick = function(){ geh(n, 1); }; mi.appendChild(k); } bar.appendChild(mi);
    var w = h('button', { 'class':'btn or' }, s < EN ? 'Weiter →' : n < M.length ? 'Nächstes Modul →' : 'Zur Startseite →'); w.onclick = function(){ if (s < EN) geh(n, s + 1); else geh(n < M.length ? n + 1 : 0, 0); }; bar.appendChild(w);
  }
  function tipp(){
    var t = mod(n).schritte[s - A0].tipps, k = n + '-' + s; tippStufe[k] = tippStufe[k] || 1;
    var d = B.meldung('<h2>Tipps</h2><div id="tp"></div>');
    (function mal(){ $('#tp', d.el).innerHTML = t.slice(0, tippStufe[k]).map(function(x, i){ return '<div class="stufe"><b class="h">Tipp ' + (i + 1) + '</b>' + esc(x) + '</div>'; }).join('') + (tippStufe[k] < t.length ? '<button class="btn">Noch ein Tipp</button>' : ''); var b = $('#tp .btn', d.el); if (b) b.onclick = function(){ tippStufe[k]++; mal(); }; })();
  }

  /* ---------- Seiten ---------- */
  function schalter(neu){ var x = h('div', { 'class':'schalter', role:'group', 'aria-label':'Ansicht' }); [['ipad','iPad'],['online','Online'],['windows','Windows']].forEach(function(f){ var b = h('button', { type:'button', 'aria-pressed':L.fassung === f[0], 'class':L.fassung === f[0] ? 'on' : '' }, f[1]); b.onclick = function(){ L.fassung = f[0]; B.speichern(); neu(); }; x.appendChild(b); }); return x; }
  function start(){
    var weiter = M.filter(function(m){ return stand(m) < 1; })[0], beg = M.some(function(m){ return stand(m) > 0; });
    var d = h('div', { 'class':'start' }, '<div class="left"><h2>' + (L.name ? 'Hallo ' + esc(L.name) + '!' : 'Willkommen!') + '</h2><p>' + KURS.start + '</p><div><label for="nm">Dein Vorname</label><div class="nm"><input id="nm" type="text" autocomplete="off" value="' + esc(L.name) + '"></div></div><div><label>Diese Ansicht benutze ich</label><div id="fs" style="margin-top:4px"></div></div><button class="btn or" id="los">' + (weiter ? (beg ? 'Weiter mit Modul ' + weiter.n : 'Los geht’s') + ' →' : 'Alles geschafft ★') + '</button><button class="btn" id="ld">Lernstand laden</button><div class="foot">Dein Lernstand bleibt auf diesem Gerät.<br>CC BY-NC-SA 4.0 · C. Reinhardt, Rhein-Gymnasium Köln</div></div><div class="right"></div>');
    (function f(){ var p = $('#fs', d); p.innerHTML = ''; p.appendChild(schalter(f)); })();
    $('#nm', d).onchange = function(){ L.name = this.value.trim(); B.speichern(); }; $('#los', d).onclick = function(){ geh(weiter ? weiter.n : M.length, 0); }; $('#ld', d).onclick = B.importieren;
    $('.right', d).innerHTML = DATEN.STUFEN.map(function(st){ return '<h3>Stufe ' + st.n + ': ' + esc(st.titel) + '<small>' + (st.kl || '') + '</small></h3><div class="tiles">' + M.filter(function(m){ return m.st === st.n; }).map(function(m){ var p = stand(m); return '<a class="tile' + (m === weiter ? ' next' : '') + '" href="#m' + m.n + '-0"><div class="hd"><span class="n ' + (p === 1 ? 'done' : p ? 'work' : '') + '">' + (p === 1 ? '✔' : m.n) + '</span><span class="tt">' + esc(m.titel) + '</span></div><div class="sub">' + esc(m.kurz) + '</div>' + '<div class="bk" role="img" aria-label="' + Math.round(p * 100) + ' Prozent erledigt"><i style="width:' + p * 100 + '%"></i></div></a>'; }).join('') + '</div>'; }).join('');
    main.appendChild(d);
  }
  /* Erklärkarten: Ein Tipp auf einen Schritt zeigt das passende Bild. Texte und Marken können je Ansicht verschieden sein. */
  function je(x){ return x && typeof x === 'object' && !Array.isArray(x) ? (L.fassung === 'ipad' ? x.i : L.fassung === 'online' ? x.o : x.w) : x; }
  function karten(sc, m){
    if (karteNr >= m.karten.length) karteNr = 0;
    (function mal(){
      tonStopp(); sc.innerHTML = ''; var k = m.karten[karteNr], ko = h('div', { 'class':'ek-kopf' }), ch = h('div', { 'class':'chips' });
      m.karten.forEach(function(x, i){ var c = h('button', { 'class':'chip' + (i === karteNr ? ' on' : ''), 'aria-pressed':i === karteNr }, (i + 1) + '. ' + esc(x.titel)); c.onclick = function(){ karteNr = i; bildNr = 0; mal(); }; ch.appendChild(c); });
      ko.appendChild(ch); ko.appendChild(schalter(mal)); sc.appendChild(ko); bebildert(sc, k);
    })();
  }
  /* Ton: Dateien assets/ton/m<Modul>k<Karte>s<Schritt>.mp3, aufgelistet in DATEN.TON. Weicht der Text in der Ansicht vom iPad ab, bleibt der Schritt stumm. */
  function tonStopp(){ clearTimeout(film); film = null; if (ton){ ton.onended = ton.onerror = null; ton.pause(); } }
  function tonDatei(k, i){ var id = 'm' + n + 'k' + (karteNr + 1) + 's' + (i + 1), x = k.s[i][0]; return (DATEN.TON || []).indexOf(id) >= 0 && (typeof x === 'string' || L.fassung === 'ipad') ? (DATEN.TONDATEN || {})[id] || 'assets/ton/' + id + '.mp3?v=' + DATEN.V : ''; }
  function bebildert(sc, k){
    var art = h('article', { 'class':'ek eb' }), li = h('div', {}, '<h2>' + esc(k.titel) + '</h2>'), re = h('div', { 'class':'eb-b' }), liste = h('div', { 'class':'eb-s' }), N = k.s.length; li.appendChild(liste); if (bildNr >= N) bildNr = 0;
    k.s.forEach(function(x, i){ var b = h('button', { type:'button' }, '<i>' + (i + 1) + '</i><span>' + je(x[0]) + '</span>'); b.onclick = function(){ stopp(); bildNr = i; zeig(); }; liste.appendChild(b); });
    var fb = h('button', { 'class':'btn or', type:'button' }, '▶ Ablauf abspielen'); li.appendChild(fb); if (k.merk && N <= 4) li.appendChild(h('div', { 'class':'merk', style:'margin-top:14px' }, '<b>Merke:</b> ' + je(k.merk)));
    if ((DATEN.TON || []).length){ var tb = h('button', { 'class':'btn ghost', type:'button', style:'margin-left:8px' }); var tm = function(){ tb.textContent = L.stumm ? '🔇' : '🔊'; tb.setAttribute('aria-label', L.stumm ? 'Ton einschalten' : 'Ton ausschalten'); tb.setAttribute('aria-pressed', !L.stumm); }; tm(); tb.onclick = function(){ L.stumm = L.stumm ? 0 : 1; B.speichern(); tm(); if (ton) ton.muted = !!L.stumm; }; fb.after(tb); }
    function stopp(){ tonStopp(); fb.textContent = '▶ Ablauf abspielen'; }
    function spiele(){
      if (!document.contains(art)){ tonStopp(); return; } var d = tonDatei(k, bildNr), da = false;
      var weiter = function(pause){ if (da) return; da = true; if (ton) ton.onended = ton.onerror = null; film = setTimeout(function(){ if (bildNr >= N - 1){ stopp(); return; } bildNr++; zeig(); spiele(); }, pause); };
      film = 1; if (!d){ weiter(3200); return; }
      if (!ton) ton = new Audio(); ton.muted = !!L.stumm; ton.onended = function(){ weiter(700); }; ton.onerror = function(){ weiter(3200); }; ton.src = d; var v = ton.play(); if (v && v.catch) v.catch(function(e){ if (e.name !== 'AbortError') weiter(3200); });
    }
    fb.onclick = function(){ if (film){ stopp(); return; } bildNr = 0; zeig(); fb.textContent = '❚❚ Anhalten'; spiele(); };
    function zeig(){
      var z = k.z || {}; k.s.forEach(function(x, i){ if (i <= bildNr) z = NB.verbinde(z, x[1]); });
      $all('button', liste).forEach(function(b, i){ b.classList.toggle('on', i === bildNr); b.setAttribute('aria-pressed', i === bildNr); });
      re.innerHTML = ''; re.appendChild(NB.baue(z, L.fassung, je(k.s[bildNr][2])));
      var r = h('div', { 'class':'eb-n' }), v = h('button', { 'class':'btn ghost', type:'button' }, '← Schritt'), w = h('button', { 'class':'btn', type:'button' }, 'Schritt →'); v.disabled = bildNr === 0; w.disabled = bildNr === N - 1; v.onclick = function(){ stopp(); bildNr--; zeig(); }; w.onclick = function(){ stopp(); bildNr++; zeig(); }; r.appendChild(v); r.appendChild(h('span', {}, (bildNr + 1) + ' von ' + N)); r.appendChild(w); re.appendChild(r);
      if (k.merk && N > 4) re.appendChild(h('div', { 'class':'merk' }, '<b>Merke:</b> ' + je(k.merk)));
      if (L.fassung !== 'ipad') re.appendChild(h('div', { 'class':'hinweis' }, 'Vereinfachte Zeichnung. Knöpfe können bei dir etwas anders aussehen oder liegen.'));
    }
    zeig(); art.appendChild(li); art.appendChild(re); sc.appendChild(art);
  }
  function zeige(){
    var t = /^#m(\d+)-(\d)$/.exec(location.hash); n = t && mod(+t[1]) ? +t[1] : 0; s = t ? Math.min(EN, +t[2]) : 0; tonStopp(); zu(); main.innerHTML = ''; $all('.ov').forEach(function(x){ x.remove(); }); kopf(); fuss();
    if (!n){ start(); return; }
    var m = mod(n), sc = h('div', { 'class':'scroll' }); main.appendChild(sc);
    function neu(){ kopf(); }
    if (s === 0) sc.innerHTML = '<div class="cols w3"><div><h2>' + esc(m.titel) + '</h2><p class="lead">' + esc(m.lead) + '</p><div class="box"><b>Das kannst du danach</b><ul class="kann">' + m.kann.map(function(k){ return '<li>Ich kann ' + esc(k) + '</li>'; }).join('') + '</ul></div></div><div><div class="box blue"><b>So läuft das Modul ab</b><ol style="margin:6px 0 0;padding-left:22px;font-weight:700"><li>Erklärkarten ansehen</li>' + (DID ? '<li>Didaktische Hinweise lesen</li>' : '') + m.schritte.map(function(x, i){ return '<li>' + ['Leicht','Mittel','Knifflig'][i] + ': ' + esc(x.titel) + '</li>'; }).join('') + '<li>' + KURS.praxisLang + '</li><li>Selbsttest mit fünf Fragen</li></ol></div></div></div>';
    if (s === 1) karten(sc, m);
    if (DID && s === 2) sc.innerHTML = '<h2>Didaktik</h2><div class="did">' + [['Wann sinnvoll?','wann','green'],['Wann nicht?','nicht','yellow'],['Für die Stunde','stunde','blue'],['Typischer Fehler','fehler','']].map(function(x){ return '<div class="box ' + x[2] + '"><b>' + x[0] + '</b>' + m.didaktik[x[1]] + '</div>'; }).join('') + '</div>' + (m.didaktik.mehr ? '<div class="box" style="margin-top:12px">' + m.didaktik.mehr + '</div>' : '');
    if (istA(s)){ var a = m.schritte[s - A0]; var ak = h('div', { 'class':'ek-kopf' }); ak.appendChild(h('h2', { style:'flex:1;margin:0' }, esc(a.titel) + ' <small>' + ['leicht','mittel','knifflig'][s - A0] + '</small>')); if (a.b.some(function(b){ return b.t === 'tipp'; })) ak.appendChild(schalter(zeige)); sc.appendChild(ak); var nr = 0, viele = a.b.filter(function(b){ return b.id; }).length > 1; a.b.forEach(function(b){ sc.appendChild(BLOCK.baue(b, L, neu, b.id && viele ? ++nr : 0)); }); }
    if (s === PX){
      var e = L.auftrag[n] || (L.auftrag[n] = {}), kasten = h('div', { 'class':'cols w3' }, '<div class="task ex"><h2>' + KURS.praxisLang + '</h2>' + m.auftrag.map(function(x, i){ return '<label><input type="checkbox" data-i="' + i + '"' + (e[i] ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div><div>' + KURS.hilfe + '</div>');
      kasten.onchange = function(ev){ var i = ev.target.getAttribute('data-i'); if (i != null){ e[i] = ev.target.checked ? 1 : 0; B.speichern(); kopf(); } }; sc.appendChild(kasten);
    }
    if (s === TE){ sc.appendChild(h('h2', {}, 'Selbsttest')); m.test.forEach(function(b, i){ sc.appendChild(BLOCK.baue(b, L, neu, i + 1)); }); }
    if (s === EN){
      var p = Math.round(stand(m) * 100), am = L.ampel[n] || (L.ampel[n] = {});
      sc.innerHTML = '<h2>' + (p === 100 ? 'Modul geschafft! ★' : 'Abschluss') + '</h2><div class="cols w3"><div class="task"><div class="q">Wie sicher fühlst du dich?</div><div class="ampel">' + m.kann.map(function(k, i){ return '<div>Ich kann ' + esc(k) + '</div><div class="chips" data-i="' + i + '" role="group">' + [['1','noch nicht'],['2','teilweise'],['3','sicher']].map(function(x){ return '<button class="chip' + (am[i] === x[0] ? ' on' : '') + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }).join('') + '</div></div><div class="box ' + (p === 100 ? 'green' : 'yellow') + '"><b>Dein Stand: ' + p + ' %</b>' + [A0,A0+1,A0+2,TE].filter(function(i){ return !fertig(m, i); }).map(function(i){ return '<br><a href="#m' + n + '-' + i + '">Offen: ' + esc(titel(m, i)) + '</a>'; }).join('') + (p === 100 ? '<p style="margin:6px 0 0">Alle Aufgaben und der Selbsttest sind gelöst.</p>' : '') + '</div></div>';
      sc.onclick = function(ev){ var b = ev.target.closest('button[data-v]'); if (!b) return; var g = b.parentNode; am[g.getAttribute('data-i')] = b.getAttribute('data-v'); $all('button', g).forEach(function(x){ x.classList.toggle('on', x === b); }); B.speichern(); };
    }
  }
  window.addEventListener('hashchange', function(){ var alt = n, t = /^#m(\d+)/.exec(location.hash); if (!t || +t[1] !== alt){ karteNr = 0; bildNr = 0; } zeige(); });
  B.scale(); zeige();
})();
