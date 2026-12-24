/* SHA-256 (eigene Umsetzung, läuft auch unter file://). Lösungen stehen nur als Hash im Code. */
var HASH = (function(){
  'use strict';
  function sha256(ascii){
    function rr(v, n){ return (v >>> n) | (v << (32 - n)); }
    var bytes = unescape(encodeURIComponent(ascii));
    var K = [], H = [], primes = [], cand = 2;
    while (primes.length < 64){ var isP = true; for (var i = 0; i < primes.length && primes[i]*primes[i] <= cand; i++) if (cand % primes[i] === 0){ isP = false; break; } if (isP) primes.push(cand); cand++; }
    for (i = 0; i < 64; i++){ var p = primes[i]; if (i < 8) H[i] = (Math.pow(p, 1/2) * 4294967296) | 0; K[i] = (Math.pow(p, 1/3) * 4294967296) | 0; }
    var l = bytes.length * 8; bytes += '\x80';
    while (bytes.length % 64 !== 56) bytes += '\x00';
    var w = [];
    for (i = 0; i < bytes.length; i++) w[i >> 2] |= bytes.charCodeAt(i) << ((3 - i % 4) * 8);
    w[w.length] = (l / 4294967296) | 0; w[w.length] = l | 0;
    for (var j = 0; j < w.length; j += 16){
      var W = w.slice(j, j + 16), a = H.slice(0);
      for (i = 0; i < 64; i++){
        if (i >= 16){ var w15 = W[i-15], w2 = W[i-2];
          W[i] = (W[i-16] + (rr(w15,7) ^ rr(w15,18) ^ (w15 >>> 3)) + W[i-7] + (rr(w2,17) ^ rr(w2,19) ^ (w2 >>> 10))) | 0; }
        var e = a[4], t1 = a[7] + (rr(e,6) ^ rr(e,11) ^ rr(e,25)) + ((e & a[5]) ^ (~e & a[6])) + K[i] + W[i];
        var t2 = (rr(a[0],2) ^ rr(a[0],13) ^ rr(a[0],22)) + ((a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]));
        a = [(t1 + t2) | 0].concat(a); a[4] = (a[4] + t1) | 0; a.length = 8;
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }
  return function(id, wert){ return sha256('onenote:' + id + ':' + wert).slice(0, 20); };
})();
if (typeof module !== 'undefined') module.exports = HASH;
