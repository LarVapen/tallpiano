"""Løser hver eneste oppgave i appen gjennom selve skjermen og sjekker at den godkjennes."""
import sys, json, time
from playwright.sync_api import sync_playwright
URL=sys.argv[1]
SOLVE=r'''async()=>{
const {BOOKS,S,play}=window.__T;const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const key=v=>{const b=$(`.pad [data-v="${CSS.escape(String(v))}"]`);if(!b)throw Error('mangler tast '+v);b.click()};
const pev=(t,x,y,el)=>el.dispatchEvent(new PointerEvent(t,{pointerId:1,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:true}));
Element.prototype.setPointerCapture=()=>{};
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
const fail=[],wrongOk=[];let n=0;const kid=S.kids[0].id;
for(const b of BOOKS)for(let pi=0;pi<b.pages.length;pi++){const p=b.pages[pi];for(let ii=0;ii<p.i.length;ii++){const it=p.i[ii];n++;
 const isD=()=>{const q=S.prog[kid][b.id][pi];return !!q.d[ii]};
 try{play(b,pi,ii);const task=$('.task');
 if(it.k==='fill'){const own=it.own||it.free;let a=it.a;if(it.own)a=it.own==='+'?['2','3','5']:it.own==='-'?['9','4','5']:['4','4','8'];else if(it.free)a=a.map(()=>'sirkel');
   const sl=$$('.slot',task);if(sl.length!==a.length)throw Error('ruter '+sl.length+' svar '+a.length);
   a.forEach((v,i)=>{if(!own||1){$(`.slot[data-i="${i}"]`,task).click()}if(it.pad==='num')[...v].forEach(key);else key(v)});
   if(it.pad==='num')key('go');else if(it.free)$('.acts .btn').click()}
 else if(it.k==='pick'){const o=$$('.opt',task);const w=o.findIndex((_,i)=>i!==it.a);o[w].click();if(isD())wrongOk.push(b.id+pi+ii);o[it.a].click()}
 else if(it.k==='multi')$$('.letters button',task).forEach((x,i)=>(it.ps?window.H.W[it.ps[i]][0]===it.t:x.textContent===it.t)&&x.click());
 else if(it.k==='prikk')it.p.forEach((_,i)=>$(`[data-p="${i}"]`,task).dispatchEvent(new MouseEvent('click',{bubbles:true})));
 else if(it.k==='listen'){$$('.lst button',task).forEach(x=>x.click());await new Promise(r=>setTimeout(r,950))}
 else if(it.k==='ten'){$$('.tenb button',task).slice(0,it.n||4).forEach(x=>x.click());$('.acts .btn').click()}
 else if(it.k==='hand'){const s=$('.clock',task),[x,y]=mid(s),r=s.getBoundingClientRect().width*.38,a=it.n*Math.PI/6;s.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:x+Math.sin(a)*r,clientY:y-Math.cos(a)*r}));$('.acts .btn').click()}
 else if(it.k==='match'){const bx=$('.match',task);for(let i=0;i<it.l.length;i++){for(const e of [$(`[data-l="${i}"]`,bx),$(`[data-r="${it.m[i]}"]`,bx)]){const [x,y]=mid(e);pev('pointerdown',x,y,e);pev('pointerup',x,y,bx)}}}
 else if(it.k==='order'){for(const w of it.a.split(' ')){const t=$$('[data-w]',task).find(x=>x.textContent===w&&!x.disabled);t.click()}}
 else if(it.k==='sud'){const N=it.N;[...it.p].forEach((x,i)=>{if(x==='0'){$(`.sud [data-c="${i}"]`).click();key(it.s[i])}})}
 else if(it.k==='nut'){const a=it.d[1].concat(it.d[3][3]);a.forEach((v,i)=>{const s=$(`.slot[data-i="${i}"]`,task);s.click();[...String(v)].forEach(key);key('go')})}
 else if(it.k==='cross'){const ws=$$('.clues button');const list=it.w.map(x=>x);for(let g=0;g<12&&!isD();g++){const i=$$('.clues button').findIndex(x=>!x.classList.contains('ok'));if(i<0)break;const bt=$$('.clues button')[i];bt.click();/* finn ordet via uthevede ruter */const hl=$$('.cw .hl,.cw .sel').map(c=>c.dataset.c);const w=it.w.find(([k,w,r,q,d])=>{const cs=[...w].map((_,j)=>d?`${r+j},${q}`:`${r},${q+j}`);return cs.length===hl.length&&cs.every(c=>hl.includes(c))});const cs=[...w[1]].map((_,j)=>w[4]?`${w[2]+j},${w[3]}`:`${w[2]},${w[3]+j}`);[...w[1]].forEach((l,j)=>{const c=$(`.cw [data-c="${cs[j]}"]`);if(c&&!c.classList.contains('ok')&&c.classList.contains('sel'))key(l)})}}
 else if(it.k==='ws'){const g=$('.wsg'),r=g.getBoundingClientRect(),N=it.g.length,at=(R,Q)=>[r.left+(Q+.5)*r.width/N,r.top+(R+.5)*r.height/N];for(const [k,R,Q,y,x,n] of it.p){pev('pointerdown',...at(R,Q),g);pev('pointermove',...at(R+y*(n-1),Q+x*(n-1)),g);pev('pointerup',...at(R+y*(n-1),Q+x*(n-1)),g)}}
 else if(['draw','trace','col'].includes(it.k)){for(let z=0;z<60&&!$('.pa');z++)await new Promise(r=>setTimeout(r,20));if(it.k==='col')await new Promise(r=>setTimeout(r,160));const cv=$('.pa'),r=cv.getBoundingClientRect();if(r.width<120||r.height<120)throw Error('lite ark '+r.width+'x'+r.height);pev('pointerdown',r.left+12,r.top+12,cv);pev('pointermove',r.left+40,r.top+40,cv);pev('pointerup',r.left+40,r.top+40,cv);$('[data-a=ok]').click()}
 if(!isD())fail.push([b.id,pi+1,ii+1,it.k,$('.say p').textContent])}catch(e){fail.push([b.id,pi+1,ii+1,it.k,String(e)])}}}
 const st=BOOKS.map(b=>b.id+':'+b.pages.filter((p,i)=>S.prog[kid][b.id][i]&&S.prog[kid][b.id][i].s).length+'/'+b.pages.length);
 return{n,fail,wrongOk,st}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,w,h in (('iPhone',390,844),('iPad liggende',1180,820)):
        cx=b.new_context(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=2,locale='nb-NO'); pg=cx.new_page(); err=[]
        pg.on('pageerror',lambda e:err.append(str(e))); pg.on('console',lambda m:m.type=='error' and err.append(m.text))
        pg.add_init_script("localStorage.setItem('hefter.v1',JSON.stringify({kids:[{id:'a',n:'Test',c:'teal'}],cur:'a',prog:{},last:{},set:{lyd:false,les:false},tip:1}))")
        pg.goto(URL); pg.wait_for_timeout(400); t=time.time(); r=pg.evaluate(SOLVE)
        print(name,'løst',r['n']-len(r['fail']),'av',r['n'],'på %.0f s'%(time.time()-t)); print('  feil:',json.dumps(r['fail'][:25],ensure_ascii=False)); print('  feil svar godtatt:',r['wrongOk']); print('  stjerner:',' '.join(r['st'])); print('  JS-feil:',list(dict.fromkeys(err))[:5]); cx.close()
    b.close()
