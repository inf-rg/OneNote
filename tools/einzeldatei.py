#!/usr/bin/env python3
"""Packt jeden Lehrgang samt Schrift und Ton in eine einzige HTML-Datei zum Öffnen ohne Internet.
Aufruf: python3 tools/einzeldatei.py <Zielordner>"""
import base64, glob, json, os, re, sys
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
for k, n in (('schueler', 'Mein Heft in OneNote'), ('lehrer', 'Unterrichten mit dem Kursnotizbuch')):
    A = f'{W}/{k}/assets/'; R = lambda f: open(A + f, encoding='utf-8').read(); s = open(f'{W}/{k}/index.html', encoding='utf-8').read()
    c = R('karte.css').replace('fonts/Nunito-var.woff', 'data:font/woff;base64,' + b64(A + 'fonts/Nunito-var.woff'))
    ton = {os.path.basename(f)[:-4]: 'data:audio/mpeg;base64,' + b64(f) for f in sorted(glob.glob(A + 'ton/*.mp3'))}
    js = lambda f: R(f) + ('\nDATEN.TONDATEN=' + json.dumps(ton) + ';' if f == 'daten.js' and ton else '')
    s = re.sub(r'<link href="assets/karte.css[^>]*>', lambda m: '<style>' + c + '</style>', s)
    s = re.sub(r'<script src="assets/(\w+\.js)[^>]*></script>', lambda m: '<script>' + js(m[1]).replace('</script', '<\\/script') + '</script>', s)
    z = os.path.join(sys.argv[1], n + '.html'); open(z, 'w', encoding='utf-8').write(s); print(z, os.path.getsize(z) // 1024, 'KB')
