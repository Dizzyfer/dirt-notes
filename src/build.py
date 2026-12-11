#!/usr/bin/env python3
"""Build both apps from one source: KF Motorsports (fixed livery) and Dirt Notes (team settings).
Run from anywhere: python3 src/build.py. Expects the kf-motorsports repo cloned next to this one."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(HERE, f)).read()
head = rd('head.part.html')
js = rd('app.part.js')
widths = rd('widths.js')
APPS = {
  'kf': dict(out=os.path.join(HERE, '..', '..', 'kf-motorsports', 'index.html'), name='KF Motorsports',
             blurb='KF Motorsports: setup sheets, motor and car maintenance for car 58.',
             config=dict(id='kfm-setup', name='KF Motorsports', settings=False,
                         keys=dict(sheets='kfm.setup.v1', car='kfm.car.v1', settings='kfm.settings.v1', mode='kfm.mode'),
                         fixed=dict(number='58', team='KF Motorsports', c1='#ff4f12', c2='#1f8be8'),
                         others={'sprint-setup': 'Dirt Notes'})),
  'gen': dict(out=os.path.join(HERE, '..', 'index.html'), name='Dirt Notes',
             blurb='Dirt Notes: sprint car setup sheets, motor and car maintenance for any team. Number, team name and colours come from Settings.',
             config=dict(id='sprint-setup', name='Dirt Notes', settings=True, appBar=True,
                         keys=dict(sheets='ssu.sheets.v1', car='ssu.car.v1', settings='ssu.settings.v1', mode='ssu.mode'),
                         others={'kfm-setup': 'KF Motorsports'})),
}
for k, a in APPS.items():
    h = head.replace('{{MODE_KEY}}', a['config']['keys']['mode']).replace('{{NAME}}', a['name'])
    j = js.replace('{{CONFIG}}', json.dumps(a['config'])).replace('{{BLURB}}', a['blurb']).replace('{{WIDTHS}}', widths.strip())
    out = h + j
    assert '{{' not in out, k
    open(a['out'], 'w').write(out)
    print(k, len(out.splitlines()), 'lines ->', a['out'])
