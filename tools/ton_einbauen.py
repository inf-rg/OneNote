#!/usr/bin/env python3
"""Übernimmt katja_onenote.zip: schneidet Stille ab, wandelt in kleine MP3 um und legt sie in <kurs>/assets/ton ab.
Aufruf: python3 tools/ton_einbauen.py <katja_onenote.zip>  (danach VERSION erhöhen und node tools/bauen.js)"""
import hashlib, json, os, shutil, subprocess, sys, tempfile, zipfile
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = tempfile.mkdtemp(); Z = zipfile.ZipFile(sys.argv[1]); L = json.loads(Z.read('lines_onenote.json').decode('utf-8'))
AF = ','.join(['silenceremove=start_periods=1:start_threshold=-50dB', 'areverse'] * 2)
for k in ('schueler', 'lehrer'):
    shutil.rmtree(f'{W}/{k}/assets/ton', ignore_errors=True); os.makedirs(f'{W}/{k}/assets/ton')
for x in L:
    n = 'katja_%s_%s.mp3' % (x['id'], hashlib.md5(x['text'].encode()).hexdigest()[:8]); q = os.path.join(T, n)
    open(q, 'wb').write(Z.read(n))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', q, '-af', AF, '-ar', '24000', '-ac', '1', '-b:a', '48k', f"{W}/{x['kurs']}/assets/ton/m{x['id'][1:]}.mp3"], check=True)
json.dump({x['id']: x['text'] for x in L}, open(f'{W}/lokal/ton_stand.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
shutil.rmtree(T); print(len(L), 'Tondateien eingebaut')
