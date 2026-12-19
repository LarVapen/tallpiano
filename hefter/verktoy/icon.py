import json,re
from playwright.sync_api import sync_playwright
a=open('../art.js').read(); A=json.loads(a[len('window.ART='):a.index(';\nwindow.COL')])
vb,i=A['robohode']
h=f'<body style="margin:0;background:#ffc02e;width:512px;height:512px;display:grid;place-items:center"><svg viewBox="{vb}" width="300" height="372" style="margin-bottom:6px">{i}</svg>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':512,'height':512}); pg.set_content(h); pg.screenshot(path='../icon-512.png'); b.close()
