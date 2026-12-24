/* Leitet aus den Erklärkarten je Schritt einen Sprechsatz ab (iPad-Ansicht) und schreibt lokal/lines_onenote.json.
   Eigene Fassungen für einzelne Schritte stehen in lokal/sprechtexte_eigen.json. Aufruf: node tools/sprechtexte.js */
const fs = require('fs'), W = require('path').join(__dirname, '..');
const E = fs.existsSync(W + '/lokal/sprechtexte_eigen.json') ? JSON.parse(fs.readFileSync(W + '/lokal/sprechtexte_eigen.json', 'utf8')) : {};
const Z = { 0:'null', 1:'eins', 2:'zwei', 3:'drei' };
function sprich(t){
  return t.replace(/<[^>]+>/g, '').replace(/[»«]/g, '').replace(/\b([0-3]) – /g, (m, z) => Z[z] + ', ').replace(/(^|\s)\+ (?=\S)/g, '$1Plus ').replace(/(^|[\s(])_(?=\S)/g, '$1')
    .replace(/\bAB (\d)/g, 'Arbeitsblatt $1').replace(/\bPDF\b/g, 'P-D-F').replace(/\bz\. B\./g, 'zum Beispiel').replace(/\bKI\b/g, 'K-I').replace(/ – /g, ', ').replace(/ ?…/g, '').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());
}
const L = [];
for (const [k, kurz] of [['schueler', 's'], ['lehrer', 'l']]) for (const m of require(W + '/lokal/' + k + '.js').MODULE) m.karten.forEach((c, ci) => c.s.forEach((x, si) => {
  const id = kurz + m.n + 'k' + (ci + 1) + 's' + (si + 1), t = typeof x[0] === 'string' ? x[0] : x[0].i; L.push({ id, kurs:k, text:E[id] || sprich(t) });
}));
fs.writeFileSync(W + '/lokal/lines_onenote.json', JSON.stringify(L, null, 1)); console.log(L.length + ' Sätze');
