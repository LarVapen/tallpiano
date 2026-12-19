"""Finner elementer som ligger oppå hverandre eller stikker ut av rammen sin, på alle sider og fem skjermstørrelser."""
import sys
from playwright.sync_api import sync_playwright
INIT="localStorage.setItem('hefter.v1',JSON.stringify({kids:[{id:'a',n:'Test',c:'teal'}],cur:'a',prog:{},last:{},set:{lyd:false,les:false},tip:1}))"
OV=r'''()=>{const out=[],R=e=>e.getBoundingClientRect(),N=e=>(e.className.baseVal??e.className)||e.tagName;
 for(const t of [document.querySelector('.task'),document.querySelector('.pad')])for(const p of [t,...t.querySelectorAll('*')]){if(p.closest('svg')||getComputedStyle(p).display==='contents'||p.matches('.bond,.sud,.cw,.wsg,.sheet,.clock,.match,.clues,.sud *'))continue;
  const k=[...p.children].filter(e=>{const r=R(e),c=getComputedStyle(e);return r.width>2&&r.height>2&&c.position!=='absolute'&&c.display!=='contents'});
  for(let i=0;i<k.length;i++){const a=R(k[i]),q=R(p);for(let j=i+1;j<k.length;j++){const b=R(k[j]),x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>3&&y>3)out.push(N(k[i])+' oppå '+N(k[j]))}
   if(a.bottom>q.bottom+4||a.right>q.right+4||a.top<q.top-4||a.left<q.left-4)out.push(N(k[i])+' utenfor '+N(p))}}
 return[...new Set(out)].slice(0,4)}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h in ((390,844),(390,664),(820,1180),(1180,820),(1180,700),(844,390)):
        pg=b.new_context(viewport={'width':w,'height':h},has_touch=True).new_page(); pg.add_init_script(INIT); pg.goto(sys.argv[1]); pg.wait_for_timeout(300); bad=[]; n=0
        for bid,pages in pg.evaluate("__T.BOOKS.map(b=>[b.id,b.pages.map(p=>p.i.length)])"):
            for i,m in enumerate(pages):
                for j in range(m):
                    pg.evaluate("([id,i,j])=>__T.play(__T.BOOKS.find(b=>b.id===id),i,j)",[bid,i,j]); n+=1; o=pg.evaluate(OV)
                    if o: bad.append((bid,i+1,j+1,o))
        print(f'{w}x{h}: {n} oppgaver, {len(bad)} med overlapp',bad[:8])
    b.close()
