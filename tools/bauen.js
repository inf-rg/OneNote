/* Baut beide Lehrgänge: kopiert das Grundgerüst aus quelle/ und erzeugt assets/daten.js aus lokal/<kurs>.js.
   Lösungen stehen im Ergebnis nur als Hash. Aufruf: node tools/bauen.js */
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '..'), Q = path.join(W, 'quelle'), H = require(Q + '/hash.js');
const hz = s => parseInt(H('misch', s).slice(0, 8), 16);
const misch = (a, id) => a.map((x, i) => [hz(id + i + x), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const eindeutig = (a, id) => { if (new Set(a).size !== a.length) throw new Error('Doppelte Antwort in ' + id); return a; };
const WEG = ['Seite verteilen','Gruppenverteilung','Einzelverteilung','Teams-Aufgabe','In der Inhaltsbibliothek lassen','In „Nur für Lehrer“ lassen'];
function block(b, id){
  const o = { t:b.t, id, q:b.q };
  if (b.t === 'wahl'){ const r = b.r || 1, opt = misch(eindeutig(b.o, id), id); o.o = opt; o.m = r > 1 ? 1 : 0; o.h = H(id, opt.map((x, i) => b.o.indexOf(x) < r ? i : -1).filter(i => i >= 0).join('-')); }
  if (b.t === 'zuord'){ const p = misch(b.p.map((x, i) => i), id).map(i => b.p[i]); o.l = p.map(x => x[0]); o.o = misch([...new Set(b.p.map(x => x[1]).concat(b.mehr || []))], id); o.h = p.map((x, i) => H(id + '/' + i, x[1])); }
  if (b.t === 'sort'){ const p = misch(b.p.map((x, i) => i), id).map(i => b.p[i]); o.l = eindeutig(p.map(x => x[0]), id); o.o = b.o; p.forEach(x => { if (!b.o.includes(x[1])) throw new Error(id + ': Fach fehlt ' + x[1]); }); o.h = p.map((x, i) => H(id + '/' + i, x[1])); }
  if (b.t === 'tipp'){ o.z = b.z; o.ende = b.ende; o.s = b.s.map((x, i) => ({ q:x[0], h:[].concat(x[1]).map(k => H(id + '/' + i, k)), z:x[2] || {}, tip:x[3] })); PRUEF.push([id, b]); }
  if (b.t === 'vert'){ for (const k of ['kurs','gruppen','seite','ja','nein']) if (b[k]) o[k] = b[k]; o.h = b.r.map(r => { if (!WEG.includes(r[0])) throw new Error(id + ' ' + r[0]); return H(id, [r[0], r[1] || '', r[2] || ''].join('|')); }); }
  if (!['wahl','zuord','sort','tipp','vert','text'].includes(b.t)) throw new Error(id + ': Typ ' + b.t);
  return o;
}
const PRUEF = [], V = fs.readFileSync(W + '/VERSION', 'utf8').trim();
for (const kurs of ['schueler', 'lehrer']){
  const K = require(W + '/lokal/' + kurs + '.js'), Z = path.join(W, kurs); PRUEF.length = 0;
  /* Tondateien bleiben erhalten; geänderte Sprechsätze werden gemeldet */
  fs.mkdirSync(Z + '/assets', { recursive:true });
  const TON = fs.existsSync(Z + '/assets/ton') ? fs.readdirSync(Z + '/assets/ton').filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)) : [];
  if (TON.length && fs.existsSync(W + '/lokal/ton_stand.json')){ const S = JSON.parse(fs.readFileSync(W + '/lokal/ton_stand.json')), N = JSON.parse(fs.readFileSync(W + '/lokal/lines_onenote.json')); for (const x of N) if (x.kurs === kurs && S[x.id] !== x.text) console.warn('  Ton veraltet oder fehlt: ' + x.id + ' ' + x.text); }
  for (const f of ['hash.js','basis.js','notizbuch.js','bloecke.js','app.js','karte.css']) fs.copyFileSync(Q + '/' + f, Z + '/assets/' + f);
  fs.cpSync(Q + '/fonts', Z + '/assets/fonts', { recursive:true });
  const M = K.MODULE.map(m => {
    if (m.schritte.length !== 3 || m.test.length !== 5 || (K.KURS.didaktik && !m.didaktik)) throw new Error('Modul ' + m.n + ' unvollständig');
    return { ...m, schritte:m.schritte.map((s, i) => ({ ...s, b:s.b.map((b, j) => block(b, 'm' + m.n + 's' + (i + 1) + 'b' + (j + 1))) })), test:m.test.map((t, i) => block({ t:'wahl', q:t[0], o:t[1] }, 'm' + m.n + 't' + (i + 1))) };
  });
  fs.writeFileSync(Z + '/assets/daten.js', '/* Automatisch erzeugt von tools/bauen.js – nicht von Hand ändern. Lösungen stehen nur als Hash hier.\n   Lizenz: CC BY-NC-SA 4.0, Carsten Reinhardt, Rhein-Gymnasium Köln. */\nvar KURS = ' + JSON.stringify(K.KURS) + ';\nvar DATEN = {\nSTUFEN:' + JSON.stringify(K.STUFEN) + ',\nMODULE:[\n' + M.map(m => JSON.stringify(m)).join(',\n') + '\n],\nTON:' + JSON.stringify(TON) + ',\nV:' + JSON.stringify(V) + '\n};\n');
  fs.writeFileSync(Z + '/index.html', fs.readFileSync(Q + '/index.html', 'utf8').replace(/%TITEL%/g, K.KURS.titel).replace(/%FARBE%/g, K.KURS.farbe).replace(/%V%/g, V));
  fs.writeFileSync(W + '/lokal/antippen_' + kurs + '.json', JSON.stringify(PRUEF.map(p => [p[0], p[1].s.map(x => [].concat(x[1])[0])])));
  console.log(kurs + ': ' + M.length + ' Module, ' + M.reduce((s, m) => s + m.karten.length, 0) + ' Karten, ' + M.reduce((s, m) => s + m.karten.reduce((a, k) => a + k.s.length, 0), 0) + ' Schritte, ' + M.reduce((s, m) => s + m.schritte.reduce((a, x) => a + x.b.length, 0), 0) + ' Aufgaben, ' + M.length * 5 + ' Testfragen');
}
