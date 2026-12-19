"""Samler alt Robo kan lese høyt, og sjekker at hver tekst har et klipp.
   python3 verktoy/tekster.py http://127.0.0.1:8124/index.html [utfil.json]"""
import sys,json
from playwright.sync_api import sync_playwright
INIT="localStorage.setItem('hefter.v1',JSON.stringify({kids:[{id:'a',n:'Test',c:'teal'}],cur:'a',prog:{},last:{},set:{lyd:false,les:false},tip:1}));window.__sagt=[]"
JS=r"""()=>{const ut={},W=H.W,add=(t,h)=>{t=t.toLowerCase();ut[t]=ut[t]||h};
for(const b of __T.BOOKS)b.pages.forEach((p,i)=>p.i.forEach((it,j)=>{const h=`${b.id}/${i+1}/${j+1}`;__sagt.length=0;__T.play(b,i,j);document.querySelector('[data-les]').click();document.querySelectorAll('[data-say]').forEach(e=>e.click());
 document.querySelectorAll('.lst button').forEach(e=>e.click());__sagt.forEach(x=>add(x[0],h));
 if(it.ps)it.ps.forEach(x=>add(W[x],h));if(it.k==='prikk')it.p.forEach((_,n)=>add(String(n+1),h));
 if(it.k==='cross'||it.k==='ws')document.querySelectorAll('.clues button').forEach(e=>{__sagt.length=0;e.click();__sagt.forEach(x=>add(x[0],h))})}));
Object.values(W).forEach(w=>add(w,'ord'));return ut}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_context(viewport={'width':1180,'height':820}).new_page(); pg.add_init_script(INIT); pg.goto(sys.argv[1]); pg.wait_for_timeout(300)
    t=pg.evaluate(JS); har=pg.evaluate("window.LYD"); b.close()
mangler=[x for x in t if x not in har]
print(len(t),'tekster ·',len(mangler),'uten klipp ·',len([x for x in har if x not in t]),'klipp som ikke brukes'); print(mangler[:12])
if len(sys.argv)>2: json.dump(t,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
