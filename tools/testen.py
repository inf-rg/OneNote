#!/usr/bin/env python3
"""Öffnet beide Lehrgänge im Browser: prüft jede Erklärkarte in allen drei Ansichten und löst jede Aufgabe.
Braucht playwright und die Quelldateien in lokal/. Aufruf: python3 tools/testen.py"""
import json, os, subprocess, sys
from playwright.sync_api import sync_playwright
W = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fehler = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    for kurs in ('schueler', 'lehrer'):
        Q = json.loads(subprocess.check_output(['node', '-e', f"console.log(JSON.stringify(require('{W}/lokal/{kurs}.js')))"]))
        did = 1 if Q['KURS']['didaktik'] else 0
        pg = b.new_page(viewport={'width': 1180, 'height': 820})
        pg.on('pageerror', lambda e: fehler.append(f'{kurs}: {e}'))
        pg.goto(f'file://{W}/{kurs}/index.html')
        def geh(m, s):
            pg.evaluate(f"location.hash='#m{m}-{s}'"); pg.wait_for_timeout(25)
        for m in Q['MODULE']:
            geh(m['n'], 1)
            for a in ('iPad', 'Online', 'Windows'):
                pg.click(f'.schalter button:text-is("{a}")')
                for ki, k in enumerate(m['karten']):
                    pg.click(f'.ek-kopf .chips .chip >> nth={ki}')
                    for si in range(len(k['s'])):
                        pg.click(f'.eb-s button >> nth={si}')
                        r = pg.evaluate("""()=>{const w=document.querySelector('.nbw'),o=[];if(w.dataset.fehlt)o.push('Marke fehlt: '+w.dataset.fehlt);
                          const n=w.querySelector('.nb').getBoundingClientRect(),x=w.querySelector('.mk');if(x){const r=x.getBoundingClientRect();if(!r.width||r.right>n.right+2||r.left<n.left-2||r.bottom>n.bottom+2||r.top<n.top-2)o.push('Marke außerhalb: '+x.dataset.z);
                          const p=x.closest('.li,.rb,.pa');if(p){const q=p.getBoundingClientRect();if(r.bottom>q.bottom+3||r.right>q.right+3)o.push('Marke abgeschnitten: '+x.dataset.z)}}
                          w.querySelectorAll('.pop').forEach(q=>{const r=q.getBoundingClientRect();if(r.bottom>n.bottom||r.right>n.right)o.push('Menü ragt heraus')});
                          const bl=w.querySelector('.bl');if(bl&&bl.scrollHeight>bl.clientHeight+4)o.push('Seiteninhalt zu lang');return o}""")
                        fehler += [f"{kurs} M{m['n']} K{ki+1} S{si+1} {a}: {x}" for x in r]
            if did:
                geh(m['n'], 2)
                if pg.locator('.did .box').count() != 4 or 'undefined' in pg.inner_text('#main'): fehler.append(f"{kurs} M{m['n']} Didaktik")
            for ai, s in enumerate(m['schritte']):
                geh(m['n'], 2 + did + ai)
                for bi, x in enumerate(s['b']):
                    t = pg.locator('section.task').nth(bi)
                    if x['t'] == 'tipp':
                        for a in ('Windows', 'Online', 'iPad'):
                            pg.click(f'.schalter button:text-is("{a}")'); t = pg.locator('section.task').nth(bi)
                            t.locator('button:has-text("Von vorn")').click()
                            for st in x['s']:
                                z = st[1][0] if isinstance(st[1], list) else st[1]
                                e = t.locator(f'[data-z="{z}"]').first
                                try: e.click(timeout=1500)
                                except Exception: fehler.append(f"{kurs} M{m['n']} A{ai+1} {a}: {z} nicht antippbar"); break
                    if x['t'] == 'text': t.locator('textarea').fill('Antwort zum Testen')
                    if x['t'] == 'wahl':
                        for o in x['o'][:x.get('r', 1)]: t.locator('.opt').filter(has_text=o).first.click()
                        if x.get('r', 1) > 1: t.locator('button:text-is("Prüfen")').click()
                    if x['t'] == 'zuord':
                        for l, r in x['p']:
                            t.get_by_label('Zuordnung zu ' + l, exact=True).select_option(label=r)
                        t.locator('button:text-is("Prüfen")').click()
                    if x['t'] == 'sort':
                        for l, r in x['p']:
                            t.locator('.pool .chip', has_text=l).first.click(); t.get_by_label('Fach ' + r, exact=True).click(position={'x': 8, 'y': 8})
                        t.locator('button:text-is("Prüfen")').click()
                    if x['t'] == 'vert':
                        weg, an, ziel = (x['r'][0] + ['', ''])[:3]
                        for i, v in enumerate([v for v in (weg, an, ziel) if v]): t.locator('select').nth(i).select_option(label=v)
                        t.locator('button:text-is("Prüfen")').click()
                    if x['t'] != 'text' and not t.locator('.fb.ok').count(): fehler.append(f"{kurs} M{m['n']} A{ai+1} B{bi+1} ({x['t']}) nicht gelöst: " + t.locator('.fb').inner_text())
            geh(m['n'], 3 + did + 2)
            for c in pg.locator('.ex input').all(): c.check()
            geh(m['n'], 3 + did + 3)
            for i, (q, o) in enumerate(m['test']): pg.locator('section.task').nth(i).locator('.opt').get_by_text(o[0], exact=True).click() if False else pg.locator('section.task').nth(i).locator('.opt').filter(has_text=o[0]).first.click()
            geh(m['n'], 3 + did + 4)
            if '100 %' not in pg.inner_text('#main'): fehler.append(f"{kurs} M{m['n']}: " + pg.inner_text('#main .box'))
        pg.evaluate("location.hash=''"); pg.wait_for_timeout(50)
        if 'Alles geschafft' not in pg.inner_text('#main'): fehler.append(kurs + ': Startseite nicht vollständig')
        print(kurs, 'durchlaufen')
print('\n'.join(dict.fromkeys(fehler)) or 'Keine Fehler.'); sys.exit(bool(fehler))
