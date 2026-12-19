(function(){
'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const app=$('#app'),over=$('#over'),{pic,W}=window.H,BOOKS=window.BOOKS,SERIES=window.SERIES,COL=window.COL;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};

/* ---------- lagring: alt ligger bare på denne enheten ---------- */
const KEY='hefter.v1';let S={kids:[],cur:null,prog:{},last:{},set:{lyd:true,les:false},tip:0};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.kids)S=Object.assign(S,o)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const mem={};let dbp=null;
const db=()=>dbp||(dbp=new Promise(r=>{try{const q=indexedDB.open('hefter',1);q.onupgradeneeded=()=>q.result.createObjectStore('t');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}}));
const pget=k=>db().then(d=>d?new Promise(r=>{const q=d.transaction('t').objectStore('t').get(k);q.onsuccess=()=>r(q.result||mem[k]);q.onerror=()=>r(mem[k])}):mem[k]);
const pset=(k,v)=>{mem[k]=v;return db().then(d=>{if(d)try{const s=d.transaction('t','readwrite').objectStore('t');v?s.put(v,k):s.delete(k)}catch(e){}})};
const pdel=pre=>db().then(d=>{Object.keys(mem).forEach(k=>k.startsWith(pre)&&delete mem[k]);if(d)try{const s=d.transaction('t','readwrite').objectStore('t');s.delete(IDBKeyRange.bound(pre,pre+'\uffff'))}catch(e){}});
const kid=()=>S.kids.find(k=>k.id===S.cur)||S.kids[0];
const bp=(b,k=kid())=>{const p=S.prog[k.id]||(S.prog[k.id]={});return p[b.id]||(p[b.id]={})};
const pp=(b,i)=>{const o=bp(b);return o[i]||(o[i]={d:{},v:{}})};
const stars=(b,k)=>{const o=bp(b,k);return b.pages.filter((p,i)=>o[i]&&o[i].s).length};

/* ---------- lyd ---------- */
let ac=null;
const tone=(f,t,d,v=.12)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,ac.currentTime+t);g.gain.linearRampToValueAtTime(v,ac.currentTime+t+.02);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+d);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d+.05)};
const snd=n=>{if(!S.set.lyd)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 if(n==='ok'){tone(660,0,.18);tone(880,.1,.3)}else if(n==='no')tone(220,0,.22,.09);else if(n==='fest')[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.4));else tone(520,0,.07,.05)}catch(e){}};
let voice=null;const pickV=()=>{try{const v=speechSynthesis.getVoices().filter(x=>/^(nb|no)/i.test(x.lang));voice=v.find(x=>/enhanced|premium|nora/i.test(x.name))||v[0]||null}catch(e){}};
if('speechSynthesis'in window){pickV();speechSynthesis.onvoiceschanged=pickV}
/* Robo leser fra ferdig innspilte klipp (lyd.js + lyd/). Stemmen i enheten brukes bare hvis et klipp mangler. */
const LYD=window.LYD||{},klipp=new Map();let lt=0,kilde=null;
const lyd=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running'){const r=ac.resume();if(r&&r.catch)r.catch(()=>{})}return ac};
['touchend','pointerup','click'].forEach(n=>addEventListener(n,()=>{try{lyd()}catch(e){}},{capture:true,passive:true}));
const hush=()=>{lt++;if(kilde){kilde.onended=null;try{kilde.stop()}catch(e){}kilde=null}try{speechSynthesis.cancel()}catch(e){}document.body.classList.remove('leser')};
document.addEventListener('visibilitychange',()=>document.hidden&&hush());
const hent=f=>{if(!klipp.has(f))klipp.set(f,fetch(`lyd/${f}.mp3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(x=>new Promise((ok,no)=>{const p=lyd().decodeAudioData(x,ok,no);if(p&&p.catch)p.catch(no)})).catch(e=>{klipp.delete(f);throw e}));return klipp.get(f)};
const reserve=(s,my)=>{if(!('speechSynthesis'in window))return document.body.classList.remove('leser');s=s.toLowerCase().replace(/(\d)\s*\+\s*(\d)/g,'$1 pluss $2').replace(/(\d)\s*[−]\s*(\d)/g,'$1 minus $2').replace(/=/g,' er lik ').replace(/×/g,' ganger ').replace(/(\d)–(\d)/g,'$1 til $2').replace(/…/g,'');
 setTimeout(()=>{if(my!==lt)return;try{const u=new SpeechSynthesisUtterance(s);u.lang='nb-NO';if(voice)u.voice=voice;u.rate=.75;u.onend=u.onerror=()=>my===lt&&document.body.classList.remove('leser');speechSynthesis.speak(u)}catch(e){}},90)};
const speak=(t,opp)=>{hush();const my=lt,d=document.createElement('div');d.innerHTML=t;const s=d.textContent.replace(/\s+/g,' ').trim(),f=LYD[s.toLowerCase()];if(window.__sagt)window.__sagt.push([s.toLowerCase(),f||null]);
 if(opp)document.body.classList.add('leser');if(!f)return reserve(s,my);try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 hent(f).then(b=>{if(my!==lt)return;const a=lyd(),n=a.createBufferSource();n.buffer=b;n.connect(a.destination);n.onended=()=>{if(kilde===n){kilde=null;document.body.classList.remove('leser')}};kilde=n;n.start()}).catch(()=>my===lt&&reserve(s,my))};
/* Henter alle klippene i bakgrunnen, så opplesningen virker uten nett. */
const hentAlle=async()=>{try{const c=await caches.open('heftelyd'),vil=new Set(Object.values(LYD).map(f=>new URL(`lyd/${f}.mp3`,location.href).href)),har=new Set();for(const r of await c.keys())vil.has(r.url)?har.add(r.url):await c.delete(r);
 const ko=[...vil].filter(u=>!har.has(u));await Promise.all([1,2,3,4].map(async()=>{while(ko.length)await c.add(ko.shift()).catch(()=>{})}))}catch(e){}};

/* ---------- småting ---------- */
const I={back:'<svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
spk:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3z" fill="currentColor"/><path d="M15 8.5a5 5 0 010 7M17.6 5.5a9 9 0 010 13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
pen:'<svg viewBox="0 0 24 24"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>',
del:'<svg viewBox="0 0 24 24"><path d="M8 5h13v14H8l-6-7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M11.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
go:'<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
bak:'<svg viewBox="0 0 24 24"><path d="M9 7L4 12l5 5M4 12h10a6 6 0 010 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
fyll:'<svg viewBox="0 0 24 24"><path d="M5 13l8-8 7 7-7 7a2 2 0 01-3 0l-5-5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 13h13l-6 6-3 0z" fill="currentColor"/><path d="M10 8L7 3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
visk:'<svg viewBox="0 0 24 24"><path d="M4 15L14 5l6 6-9 9H8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 10l6 6" stroke="currentColor" stroke-width="2.2"/></svg>',
bin:'<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
str:'<svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="2.4" fill="currentColor"/><circle cx="15" cy="10" r="5" fill="currentColor"/></svg>'};
const star=(on)=>`<svg class="star${on?' on':''}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.5l5 10.6 11.6 1.5-8.5 8 2.1 11.5L20 29.5 9.8 35.1l2.1-11.5-8.5-8L15 14.1z"/></svg>`;
const robo=(b)=>pic(b?'robo':'robohode','robo');
const goTo=h=>{if(location.hash===h)route();else location.hash=h};
let token=0,cleanup=[];
const reset=()=>{token++;cleanup.forEach(f=>f());cleanup=[];over.innerHTML='';hush()};
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);cleanup.push(()=>t.removeEventListener(e,f,o))};
const COLORS=['teal','coral','purple','sky','orange','green'];
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

/* ---------- forside ---------- */
function newKid(first){const b=el(`<form class="fest teal">${robo(1)}<h2>HEI! JEG ER ROBO</h2><p>Hva heter du?</p><input type="text" maxlength="14" autocomplete="off" aria-label="Navn" placeholder="SKRIV NAVNET DITT"><button class="btn">START</button>${first?'':'<button type="button" class="btn alt" data-x>AVBRYT</button>'}</form>`);
 over.replaceChildren(b);b.onsubmit=e=>{e.preventDefault();const n=$('input',b).value.trim()||'MEG';const k={id:'k'+Date.now().toString(36),n,c:COLORS[S.kids.length%6]};S.kids.push(k);S.cur=k.id;save();over.innerHTML='';home()};const x=$('[data-x]',b);if(x)x.onclick=()=>{over.innerHTML=''}}
const glyph=b=>{const i=b.ic;if(b.ser==='farge'){const k={f1:'sommerfugl',f2:'katt'}[b.id];return k?`<svg class="big" viewBox="${COL.find(c=>c[0]===k)[3]}">${COL.find(c=>c[0]===k)[4]}</svg>`:pic('robo','big')}
 return i.map(x=>x[0]==='@'?pic(x.slice(1)):/^[+−=×]$/.test(x)&&b.id[0]==='m'?`<span>${x}</span>`:`<i>${esc(x)}</i>`).join('')};
function home(){reset();const k=kid();document.title='Robos hefter';
 if(!k){app.innerHTML='<div class="home"></div>';return newKid(true)}
 const L=S.last[k.id],lb=L&&BOOKS.find(b=>b.id===L[0]),lp=lb&&lb.pages[L[1]];
 app.innerHTML=`<div class="home"><div class="hello">${robo()}<h1>HEI, ${esc(k.n.toUpperCase())}!</h1></div>
 <div class="who" role="group" aria-label="Hvem er du?">${S.kids.map(x=>`<button class="${x.c}" data-k="${x.id}" aria-pressed="${x===k}"><i>${esc(x.n[0].toUpperCase())}</i>${esc(x.n)}</button>`).join('')}<button class="plus" data-new>+ NYTT BARN</button></div>
 ${!standalone()&&isIOS&&!S.tip?`<div class="tipbox"><p><b>Til den voksne:</b> Trykk på Del-knappen i Safari og velg «Legg til på Hjem-skjerm» før dere starter. Da åpner appen i full skjerm, virker uten nett og tar vare på svarene.</p><button class="btn sm teal" data-tip>OK</button></div>`:''}
 ${lp?`<button class="cont ${lp.c}" data-go="#/${lb.id}/${L[1]+1}"><span>FORTSETT<b>${lp.t}</b>${lb.n} · SIDE ${L[1]+1}</span><svg viewBox="0 0 24 24"><path d="M7 4l12 8-12 8z" fill="currentColor"/></svg></button>`:''}
 ${Object.entries(SERIES).map(([s,[n,c]])=>`<section class="shelf ${c}"><h2>${n}</h2><div class="books">${BOOKS.filter(b=>b.ser===s).map(b=>{const t=stars(b),m=b.pages.length;return`<button class="book" data-go="#/${b.id}"><b>${b.n}</b><small>${b.s}</small><span class="g">${glyph(b)}</span><span class="bar"><i style="width:${t/m*100}%"></i></span><span class="cnt">${star(t>0)} ${t} av ${m}</span></button>`}).join('')}</div></section>`).join('')}
 <div class="foot teal"><button class="btn alt sm" data-voksen>FOR VOKSNE</button></div></div>`;
 app.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.k){S.cur=t.dataset.k;save();home()}else if('new'in t.dataset)newKid();else if('tip'in t.dataset){S.tip=1;save();home()}else if('voksen'in t.dataset)gate();else if(t.dataset.go)goTo(t.dataset.go)}}

/* ---------- hefte ---------- */
function book(b){reset();document.title=b.n;const c=SERIES[b.ser][1],o=bp(b),all=stars(b)===b.pages.length,next=b.pages.findIndex((p,i)=>!(o[i]&&o[i].s));
 app.innerHTML=`<div class="${c}"><header class="top"><button class="ico" aria-label="Tilbake til hylla" data-go="#/">${I.back}</button><div><h1>${b.n}</h1><small>${SERIES[b.ser][0]} · ${stars(b)} av ${b.pages.length} stjerner</small></div></header>
 <div class="pages">${b.pages.map((p,i)=>{const q=o[i]||{d:{}},n=Object.keys(q.d).length,m=p.i.length;return`<button class="pgc ${p.c}${i===next?' now':''}" data-go="#/${b.id}/${i+1}"><em>${i+1}</em>${star(q.s)}<b>${p.t}</b><small>${q.s?'FERDIG!':n?`${n} av ${m}`:m>1?`${m} oppgaver`:p.g.toLowerCase()}</small></button>`}).join('')}
 <button class="pgc dip" data-go="#/${b.id}/diplom" ${all?'':'disabled'}><em>★</em><b>DIPLOM</b><small>${all?'TRYKK HER!':'når alle stjernene er samlet'}</small></button></div></div>`;
 app.onclick=e=>{const t=e.target.closest('[data-go]');if(t&&!t.disabled)goTo(t.dataset.go)};scrollTo(0,0);const nw=$('.now');if(nw&&next>5)nw.scrollIntoView({block:'center'})}
function diploma(b){reset();const c=SERIES[b.ser][1];if(stars(b)<b.pages.length)return goTo('#/'+b.id);
 app.innerHTML=`<div class="${c}"><header class="top"><button class="ico" aria-label="Tilbake" data-go="#/${b.id}">${I.back}</button><div><h1>${b.n}</h1></div></header><div style="padding:0 16px"><div class="diplom"><h1>DIPLOM</h1><h2>${b.n}</h2>${robo()}<p>DETTE DIPLOMET ER TIL</p><div class="navn">${esc(kid().n.toUpperCase())}</div><p>${b.dip}!</p><div class="rad">${star(1).repeat(5)}</div></div></div></div>`;app.onclick=e=>{const t=e.target.closest('[data-go]');if(t)goTo(t.dataset.go)};confetti();snd('fest')}
function confetti(){const c=el('<div class="conf"></div>'),k=['#13a89b','#ff6f5e','#ffc02e','#46beea','#8c7be6','#4fbc67'];for(let i=0;i<34;i++)c.append(el(`<i style="left:${Math.random()*100}%;background:${k[i%6]};animation-delay:${Math.random()*.6}s"></i>`));document.body.append(c);setTimeout(()=>c.remove(),3200)}

/* ---------- oppgaveside ---------- */
const CHEER=['RIKTIG!','BRA JOBBA!','DU KLARTE DET!','FLOTT TENKT!','JA! HELT RIKTIG!','SÅ BRA!'],OOPS=['NESTEN! PRØV IGJEN.','IKKE HELT. SE EN GANG TIL!','PRØV PÅ NYTT – FEIL HJELPER HJERNEN Å VOKSE.'];
const MATTE={t1:1,t2:1,m1:1,m2:1,m3:1};
function play(b,pi,ii){reset();const p=b.pages[pi],q=pp(b,pi),my=token;document.title=p.t;
 if(ii==null){ii=p.i.findIndex((x,i)=>!q.d[i]);if(ii<0)ii=0}
 S.last[kid().id]=[b.id,pi];save();const it=p.i[ii],n=p.i.length,isDone=!!q.d[ii],kl=MATTE[b.id]&&['fill','nut','pick'].includes(it.k);
 app.innerHTML=`<section class="play ${p.c}"><header class="pbar"><div class="r"><button class="ico" data-back aria-label="Tilbake til heftet">${I.back}</button><h1>${p.t}</h1>${kl?`<button class="ico" data-kladd aria-pressed="false" aria-label="Kladd">${I.pen}</button>`:''}</div>
 ${n>1?`<nav class="dots-n${n>9?' many':''}" aria-label="Oppgaver">${p.i.map((x,i)=>`<button data-i="${i}" class="${q.d[i]?'d':''}" ${i===ii?'aria-current="true"':''} aria-label="Oppgave ${i+1}${q.d[i]?', ferdig':''}"><i></i></button>`).join('')}</nav>`:''}</header>
 <main class="stage"><div class="say">${robo()}<p>${p.s}</p><button class="hoer" data-les aria-label="Les oppgaven høyt">${I.spk}</button></div>${p.x?`<details class="ex" ${ii===0&&!isDone&&!p.xc?'open':''}><summary>SLIK</summary><div class="in">${/^</.test(p.x)?p.x:`<span>${p.x}</span>`}</div></details>`:''}<div class="task"></div></main><footer class="pad"></footer></section>`;
 const root=$('.play'),sayE=$('.say'),say0=p.s;let trang='',miss=0,sayT=0,fin=false;
 const bubble=(t,cls,ms)=>{clearTimeout(sayT);sayE.className=`say ${cls||''} ${trang}`;$('p',sayE).innerHTML=t;if(ms)sayT=setTimeout(()=>{if(my===token){sayE.className='say '+trang;$('p',sayE).innerHTML=say0}},ms)};
 const key=`${kid().id}/${b.id}/${pi}/${ii}`;
 const c={it,el:$('.task'),pad:$('.pad'),root,st:q.v[ii],isDone,key,bubble,
  save:v=>{q.v[ii]=v;save()},
  miss:t=>{miss++;snd('no');bubble(t||OOPS[miss%3],'oi',2600);if(miss>=2&&c.help&&!$('[data-hjelp]',sayE)){const h=el('<button class="btn sm" data-hjelp>HJELP</button>');sayE.append(h);h.onclick=()=>{c.help();snd('tap')}}},
  done:(v,quiet)=>{if(fin)return;fin=true;if(v!==undefined)q.v[ii]=v;q.d[ii]=1;const full=p.i.every((x,i)=>q.d[i]);if(full)q.s=1;save();const h=$('[data-hjelp]',sayE);if(h)h.remove();
   const dd=$(`.dots-n [data-i="${ii}"]`);if(dd)dd.classList.add('d');snd('ok');bubble(quiet||CHEER[Math.random()*CHEER.length|0],'glad');
   setTimeout(()=>{if(my!==token)return;if(full)feast(b,pi);else{let j=-1;for(let k=1;k<=n;k++)if(!q.d[(ii+k)%n]){j=(ii+k)%n;break}play(b,pi,j)}},quiet?700:1250)}};
 if(isDone&&!['draw','trace','col'].includes(it.k)){const r=el('<button class="btn alt sm">EN GANG TIL</button>');sayE.append(r);r.onclick=()=>{delete q.d[ii];delete q.v[ii];save();play(b,pi,ii)}}
 T[it.k](c);
 if(!c.pad.childNodes.length&&!c.pad.textContent)root.classList.add('nopad');
 {const g=$('.stage'),x=$('.ex'),tr=()=>g.scrollHeight>g.clientHeight+4;if(tr()&&x&&x.open)x.open=false;if(tr())sayE.classList.add(trang='trang')}
 const read=()=>speak(it.say||(it.k==='draw'||it.k==='trace')&&it.h&&!/<svg/.test(it.h)&&!b.les&&it.h||say0,1);
 if((S.set.les||b.les)&&!isDone&&(ii===0||it.say))setTimeout(()=>my===token&&read(),b.les&&ii?250:60);
 app.onclick=null;
 on(root,'click',e=>{const t=e.target.closest('button,.ob.tap,.hit,.say p,.say .robo');if(!t)return;
  if('back'in t.dataset)goTo('#/'+b.id);else if('les'in t.dataset||t.matches('.say p,.say .robo'))document.body.classList.contains('leser')?hush():read();else if('kladd'in t.dataset)kladd(t);else if(t.dataset.say)speak(t.dataset.say);
  else if(t.matches('.dots-n button'))play(b,pi,+t.dataset.i);else if(t.matches('.ob.tap')){t.classList.toggle('x');snd('tap')}
  else if(t.matches('.hit')){const s=t.ownerSVGElement;$('.arcs',s).innerHTML=window.ARCS(+s.dataset.start,+t.dataset.n);snd('tap')}})}
function feast(b,pi){const p=b.pages[pi],last=pi===b.pages.length-1,all=stars(b)===b.pages.length;snd('fest');confetti();
 over.replaceChildren(el(`<div class="fest ${p.c}" role="dialog" aria-label="Siden er ferdig">${star(1)}<h2>DETTE KLARTE JEG!</h2><p>${p.t} er ferdig. ${stars(b)} av ${b.pages.length} stjerner.</p>${all?`<button class="btn" data-go="#/${b.id}/diplom">SE DIPLOMET</button>`:last?'':`<button class="btn" data-go="#/${b.id}/${pi+2}">NESTE SIDE</button>`}<button class="btn alt" data-go="#/${b.id}">TILBAKE TIL HEFTET</button></div>`));
 over.onclick=e=>{const t=e.target.closest('[data-go]');if(t){over.innerHTML='';goTo(t.dataset.go)}}}
function kladd(btn){const st=$('.stage'),old=$('.kladd',st);if(old){old.remove();$('.klbar',st).remove();btn.setAttribute('aria-pressed','false');return}
 btn.setAttribute('aria-pressed','true');st.scrollTop=0;const w=st.clientWidth,h=Math.max(st.clientHeight,st.scrollHeight),r=Math.min(2,devicePixelRatio||1),cv=el(`<canvas class="kladd" width="${w*r}" height="${h*r}" style="width:${w}px;height:${h}px" aria-label="Kladd"></canvas>`),x=cv.getContext('2d');x.scale(r,r);x.lineWidth=3.5;x.lineCap=x.lineJoin='round';x.strokeStyle='#5b48bd';
 let l=null;const xy=e=>{const q=cv.getBoundingClientRect();return[e.clientX-q.left,e.clientY-q.top]};
 cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);l=xy(e);x.beginPath();x.moveTo(...l);x.lineTo(l[0]+.1,l[1]);x.stroke()};cv.onpointermove=e=>{if(!l)return;const p=xy(e);x.beginPath();x.moveTo(...l);x.lineTo(...p);x.stroke();l=p};cv.onpointerup=cv.onpointercancel=()=>l=null;
 const bar=el('<div class="klbar"><button class="btn alt sm">VISK UT</button></div>');$('button',bar).onclick=()=>x.clearRect(0,0,w,h);st.append(cv,bar)}

/* ---------- tastatur ---------- */
const ABC='QWERTYUIOPÅASDFGHJKLØÆZXCVBNM'; /* norsk qwerty: 11 + 11 + 7 taster og slett */
function keys(c,kind,fn,extra){const low=kind==='abc2';let h='';
 if(kind==='num')h=[1,2,3,4,5].map(n=>`<button data-v="${n}">${n}</button>`).join('')+`<button class="del" data-v="del" aria-label="Slett">${I.del}</button>`+[6,7,8,9].map(n=>`<button data-v="${n}">${n}</button>`).join('')+`<button class="n0" data-v="0">0</button><button class="go" data-v="go" aria-label="Sjekk svaret">${I.go}</button>`;
 else if(kind==='abc'||low)h=[...ABC].map(l=>`<button data-v="${low?l.toLowerCase():l}">${low?l.toLowerCase():l}</button>`).join('')+`<button class="del" data-v="del" aria-label="Slett">${I.del}</button>`;
 else if(kind==='shape')h=['sirkel','firkant','trekant','stjerne','hjerte'].map(s=>`<button data-v="${s}" aria-label="${s}">${pic(s)}</button>`).join('')+`<button class="del" data-v="del" aria-label="Slett">${I.del}</button>`;
 const k=el(`<div class="keys k-${kind}">${h}</div>`);c.pad.append(k);if(kind==='abc'||low)c.root.classList.add('abc');k.onclick=e=>{const t=e.target.closest('button');if(t){fn(t.dataset.v);if(t.dataset.v!=='go')snd('tap')}};
 on(document,'keydown',e=>{if(e.metaKey||e.ctrlKey||e.target.matches('input'))return;let v=e.key;if(v==='Backspace')v='del';else if(v==='Enter')v='go';else if(kind==='abc')v=v.toUpperCase();else if(low)v=v.toLowerCase();if(v==='go'||v==='del'||$(`[data-v="${CSS.escape(v)}"]`,k)){e.preventDefault();fn(v)}});return k}

/* ---------- oppgavetyper ---------- */
const T={};
T.fill=c=>{const it=c.it,own=it.own||it.free;c.el.innerHTML=it.h.replace(/\{(\d+)\}/g,'<button class="slot" data-i="$1"></button>');
 const sl=$$('.slot',c.el).sort((a,b)=>a.dataset.i-b.dataset.i),n=sl.length,v=(c.st||Array(n).fill('')).slice(),ok=Array(n).fill(false);let cur=0;
 if(c.isDone&&!own)it.a.forEach((a,i)=>{v[i]=a;ok[i]=true});
 const max=Math.max(2,...it.a.map(a=>a.length));
 const draw=()=>{sl.forEach((s,i)=>{s.innerHTML=it.pad==='shape'?(v[i]?pic(v[i]):''):esc(v[i]||(i===0&&it.ghost?it.ghost:''));s.className='slot'+(i===cur&&!c.isDone?' cur':'')+(ok[i]?' ok':'')+(!v[i]&&i===0&&it.ghost?' gh':'');s.setAttribute('aria-label','Rute '+(i+1)+(v[i]?': '+v[i]:', tom'))});const g=$('.go',c.pad);if(g)g.classList.toggle('klar',v.every(Boolean))};
 const next=()=>{for(let k=1;k<=n;k++){const j=(cur+k)%n;if(!ok[j]&&!v[j]){cur=j;return}}};
 const check=()=>{if(own){if(v.some(x=>!x))return c.bubble('FYLL UT ALLE RUTENE FØRST.','oi',2000);if(it.own){const [a,b,s]=v.map(Number),r=it.own==='-'?a-b===s:a+b===s&&(it.own!=='d'||a===b);if(!r)return c.miss(it.own==='d'&&a!==b?'EN DOBBEL ER TO LIKE TALL. PRØV IGJEN!':'REGN EN GANG TIL – STEMMER SVARET?')}ok.fill(true);draw();return c.done(v)}
  let bad=[];v.forEach((x,i)=>{if(!x||ok[i])return;if(String(x)===it.a[i])ok[i]=true;else bad.push(i)});
  if(ok.every(Boolean)){cur=-1;draw();return c.done(v)}
  if(bad.length){draw();bad.forEach(i=>sl[i].classList.add('bad'));c.miss();const t=token;setTimeout(()=>{if(t!==token)return;bad.forEach(i=>v[i]='');cur=bad[0];draw()},750)}else{next();draw();snd('tap')}c.save(v.map((x,i)=>ok[i]?x:''))};
 c.help=()=>{const i=ok.findIndex(x=>!x);if(i<0)return;v[i]=it.a[i];ok[i]=true;if(ok.every(Boolean)){draw();return c.done(v)}next();draw();c.bubble('ROBO HJALP DEG MED ÉN RUTE.','',2200)};
 if(own)c.help=null;
 sl.forEach((s,i)=>s.onclick=()=>{if(ok[i]&&!own)return;cur=i;draw()});
 if(c.st&&!c.isDone&&!own)v.forEach((x,i)=>{if(x)ok[i]=true});
 if(!c.isDone||own){if(v[cur])next();keys(c,it.pad,k=>{if(cur<0||(c.isDone&&!own))return;if(k==='go')return check();if(k==='del'){if(v[cur])v[cur]=it.pad==='num'?v[cur].slice(0,-1):'';else if(cur>0&&!ok[cur-1]){cur--;v[cur]=''}return draw()}
   if(ok[cur]&&!own)return;if(it.pad==='num'){const w=(v[cur]+k).replace(/^0+(?=\d)/,'');if(w.length<=max)v[cur]=w;draw()}else{v[cur]=k;const full=v.every(Boolean);if(full){draw();if(!it.free)check()}else{next();draw()}}});
  if(it.pad==='shape'&&own||it.own&&it.pad!=='num'){const a=el('<div class="acts"><button class="btn">FERDIG</button></div>');a.firstChild.onclick=check;c.pad.append(a)}}
 draw()};
T.pick=c=>{const it=c.it;c.el.innerHTML=`<div style="display:contents">${it.h}</div><div class="opts">${it.o.map((o,i)=>`<button class="opt${it.big?' big':''}${it.txt?' txt':''}${c.isDone&&i===it.a?' ok':''}" data-o="${i}">${o}</button>`).join('')}</div>`;if(c.isDone)return;
 $$('.ob',c.el).forEach(o=>o.classList.remove('tap'));
 $('.opts',c.el).onclick=e=>{const t=e.target.closest('.opt');if(!t)return;if(+t.dataset.o===it.a){t.classList.add('ok');const u=$('u',c.el);if(u){u.textContent=t.textContent;u.style.width='auto'}c.done()}else if(!t.classList.contains('no')){t.classList.add('no');t.disabled=true;c.miss()}}};
T.multi=c=>{const it=c.it,ps=it.ps,L=ps?ps.map(x=>W[x][0]):[...it.l],need=L.filter(x=>x===it.t).length;let f=c.isDone?need:0;
 c.el.innerHTML=(it.h||`<div class="target">${it.t}</div>`)+`<div class="letters${ps?' ps':L.length>20?' fem':''}">${L.map((l,i)=>`<button data-l="${i}" class="${c.isDone&&l===it.t?'ok':''}">${ps?pic(ps[i]):l}</button>`).join('')}</div>`;if(c.isDone)return;
 $('.letters',c.el).onclick=e=>{const t=e.target.closest('button');if(!t||t.classList.contains('ok'))return;if(ps)speak(W[ps[t.dataset.l]].toLowerCase());if(L[t.dataset.l]===it.t){t.classList.add('ok');if(++f===need)c.done();else snd('tap')}else{t.classList.remove('no');void t.offsetWidth;t.classList.add('no');c.miss(it.vok?'DET ER IKKE EN VOKAL. VOKALENE ER A E I O U Y Æ Ø Å.':ps?'SI ORDET. HVA HØRER DU FØRST?':`SE ETTER ${it.t}. PRØV IGJEN!`)}}};
T.listen=c=>{const C=c.it.c,seen=new Set(c.isDone?C.keys():[]);c.el.innerHTML=`<div class="lst${c.it.big?' stor':''}">${C.map((x,i)=>`<button data-c="${i}" class="${seen.has(i)?'on':''}">${x[0]}</button>`).join('')}</div>`;
 $('.lst',c.el).onclick=e=>{const t=e.target.closest('button');if(!t)return;const i=+t.dataset.c;speak(C[i][1]);t.classList.add('on');seen.add(i);if(seen.size===C.length&&!c.isDone)setTimeout(()=>c.done(undefined,'DU KAN ALLE!'),900)}};
T.ten=c=>{const n=c.it.n,f=n===null,m=c.it.m||10,on_=new Set(c.isDone?(f?c.st||[]:Array.from({length:n},(_,i)=>i)):c.st||[]);
 c.el.innerHTML=`${c.it.h||`<p class="q">${f?'VELG ET TALL OG TEGN DET PÅ TIERAMMA:':'TEGN SÅ MANGE PRIKKER:'}</p><div class="bign">${f?on_.size:n}</div>`}<div class="tenb">${Array.from({length:m},(_,i)=>`<button data-c="${i}" aria-label="Rute ${i+1}" class="${on_.has(i)?'on':''}"><i></i></button>`).join('')}</div>`;
 if(c.isDone&&!f)return;$('.tenb',c.el).onclick=e=>{const t=e.target.closest('button');if(!t)return;const i=+t.dataset.c;on_.has(i)?on_.delete(i):on_.add(i);t.classList.toggle('on');snd('tap');if(f)$('.bign',c.el).textContent=on_.size;c.save([...on_])};
 const a=el(`<div class="acts"><button class="btn">${f?'FERDIG':'SJEKK'}</button></div>`);a.firstChild.onclick=()=>{if(f?on_.size:on_.size===n)c.done([...on_]);else c.miss(f?'SETT NOEN PRIKKER FØRST.':c.it.m?'TELL EN GANG TIL. ÉN RUTE FOR HVER TING!':`DU HAR ${on_.size} PRIKKER. DET SKAL VÆRE ${n}.`)};c.pad.append(a)};
T.prikk=c=>{const P=c.it.p;let k=c.isDone?P.length:c.st||0;const dr=()=>{const full=k===P.length;c.el.innerHTML=`<svg class="prikk" viewBox="0 0 240 240"><path d="${k?'M'+P.slice(0,k).map(p=>p.join(' ')).join('L')+(full?'Z':''):''}" fill="${full?'#ffc02e':'none'}" stroke="${full?'#2c2c46':'#2aa5d6'}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${full?'':P.map((p,i)=>`<g data-p="${i}" style="cursor:pointer"><circle cx="${p[0]}" cy="${p[1]}" r="21" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="12" fill="${i<k?'#2aa5d6':'#fff'}" stroke="#2aa5d6" stroke-width="2.6"/><text x="${p[0]}" y="${p[1]+5}" fill="${i<k?'#fff':'#14789f'}">${i+1}</text></g>`).join('')}</svg>`};dr();if(c.isDone)return;
 c.el.onclick=e=>{const t=e.target.closest('[data-p]');if(!t)return;const i=+t.dataset.p;if(i===k){k++;c.save(k);dr();speak(String(k));k===P.length?c.done(k,c.it.n):snd('tap')}else if(i>k)c.miss(`FINN TALLET ${k+1}!`)}};
T.hand=c=>{const n=c.it.n;let h=c.isDone?n:null;const dr=()=>{c.el.innerHTML=`<p class="q">SETT DEN LILLE VISEREN SÅ KLOKKA ER ${n}</p>${window.H.clock(h)}`;const s=$('.clock',c.el);s.style.cursor='pointer';s.onclick=e=>{if(c.isDone)return;const r=s.getBoundingClientRect(),a=Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2));h=((Math.round(a/(Math.PI/6))+11)%12)+1;snd('tap');dr()}};dr();if(c.isDone)return;
 const a=el('<div class="acts"><button class="btn">SJEKK</button></div>');a.firstChild.onclick=()=>h===n?c.done():c.miss(h===null?'TRYKK PÅ KLOKKA FOR Å SETTE VISEREN.':undefined);c.pad.append(a)};
T.match=c=>{const it=c.it,n=it.l.length,ok=new Set(c.isDone?it.l.keys():c.st||[]);let cur=null,drag=null;
 c.el.innerHTML=`<div class="match"><svg class="ln"></svg>${it.l.map((l,i)=>`<button class="mc l" data-l="${i}" style="grid-row:${i+1}">${l}</button><button class="mc r" data-r="${i}" style="grid-row:${i+1}">${it.r[i]}</button>`).join('')}</div>`;
 const box=$('.match',c.el),sv=$('.ln',box),L=i=>$(`[data-l="${i}"]`,box),Rr=i=>$(`[data-r="${i}"]`,box);
 const pt=(e,side)=>{const b=box.getBoundingClientRect(),r=e.getBoundingClientRect();return[(side?r.left:r.right)-b.left,r.top+r.height/2-b.top]};
 const ln=(a,b,col)=>`<path d="M${a}L${b}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${a[0]}" cy="${a[1]}" r="6" fill="${col}"/><circle cx="${b[0]}" cy="${b[1]}" r="6" fill="${col}"/>`;
 const dr=x=>{sv.innerHTML=[...ok].map(i=>ln(pt(L(i),0),pt(Rr(it.m[i]),1),'#35a04e')).join('')+(x||'');it.l.forEach((_,i)=>{L(i).classList.toggle('ok',ok.has(i));Rr(it.m[i]).classList.toggle('ok',ok.has(i));L(i).classList.toggle('cur',cur&&cur.s==='l'&&cur.i===i);Rr(i).classList.toggle('cur',cur&&cur.s==='r'&&cur.i===i)})};
 const tryP=(l,r)=>{cur=null;if(it.m[l]===r){ok.add(l);c.save([...ok]);dr();ok.size===n?c.done():snd('ok')}else{dr();[L(l),Rr(r)].forEach(b=>{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500)});c.miss()}};
 c.help=()=>{const i=it.l.findIndex((_,j)=>!ok.has(j));if(i>=0)tryP(i,it.m[i])};
 requestAnimationFrame(()=>dr());on(window,'resize',()=>dr());if(c.isDone)return;
 const info=b=>{if(!b||b.classList.contains('ok'))return null;return b.dataset.l!=null?{s:'l',i:+b.dataset.l,e:b}:b.dataset.r!=null?{s:'r',i:+b.dataset.r,e:b}:null};
 const pair=(a,b)=>a.s==='l'?tryP(a.i,b.i):tryP(b.i,a.i);
 box.onpointerdown=e=>{const a=info(e.target.closest('.mc'));if(!a)return;e.preventDefault();drag={a,x:e.clientX,y:e.clientY,m:false};box.setPointerCapture(e.pointerId)};
 box.onpointermove=e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12)drag.m=true;if(drag.m){const b=box.getBoundingClientRect();dr(ln(pt(drag.a.e,drag.a.s==='r'),[e.clientX-b.left,e.clientY-b.top],'#7f6de0'))}};
 box.onpointerup=e=>{if(!drag)return;const a=drag.a,m=drag.m;drag=null;if(m){const t=document.elementFromPoint(e.clientX,e.clientY),b=info(t&&t.closest('.mc'));if(b&&b.s!==a.s)pair(a,b);else dr();return}
  if(cur&&cur.s!==a.s)pair(cur,a);else{cur=cur&&cur.i===a.i&&cur.s===a.s?null:a;snd('tap');dr()}};box.onpointercancel=()=>{drag=null;dr()};
 box.onclick=e=>{if(e.detail===0){const a=info(e.target.closest('.mc'));if(a){if(cur&&cur.s!==a.s)pair(cur,a);else{cur=a;dr()}}}}};
T.order=c=>{const it=c.it,w=it.w;let u=c.isDone?it.a.split(' ').map(x=>w.indexOf(x)):[];
 const dr=()=>{const full=u.length===w.length;c.el.innerHTML=`${pic(it.p,'xl')}<div class="sline${c.isDone?' ok':''}">${u.map((x,i)=>`<button class="tile" data-u="${i}">${w[x]}</button>`).join('')}${full?'<b>.</b>':''}</div><div class="opts">${w.map((x,i)=>`<button class="tile${u.includes(i)?' used':''}" data-w="${i}" ${u.includes(i)?'disabled':''}>${x}</button>`).join('')}</div>`};dr();if(c.isDone)return;
 c.el.onclick=e=>{const t=e.target.closest('.tile');if(!t)return;if(t.dataset.u!=null)u.splice(+t.dataset.u,1);else u.push(+t.dataset.w);snd('tap');dr();if(u.length===w.length){if(u.map(x=>w[x]).join(' ')===it.a){$('.sline',c.el).classList.add('ok');c.done()}else{c.miss('SETNINGEN BEGYNNER MED STOR BOKSTAV. PRØV IGJEN!');const k=token;setTimeout(()=>{if(k===token){u=[];dr()}},1100)}}}};

T.sud=c=>{const {N,p,s,sh}=c.it,[br,bc]={4:[2,2],6:[2,3],9:[3,3]}[N],st=c.st||{},v=[...(c.isDone?s:st.g||p)],nt={...(st.n||{})};let sel=c.isDone?-1:v.indexOf('0'),note=false;
 c.el.classList.add('board');const g=el(`<div class="sud" style="--n:${N}" role="grid">${v.map((_,i)=>{const r=i/N|0,q=i%N;return`<button data-c="${i}" class="${p[i]!=='0'?'g':''}${q%bc===bc-1&&q<N-1?' br':''}${r%br===br-1&&r<N-1?' bb':''}"></button>`}).join('')}</div>`);c.el.append(g);const cs=[...g.children];
 const peer=(a,b)=>{const r=a/N|0,q=a%N,R=b/N|0,Q=b%N;return r===R||q===Q||((r/br|0)===(R/br|0)&&(q/bc|0)===(Q/bc|0))};
 const val=x=>sh?pic('f'+x):x;
 const dr=()=>{cs.forEach((b,i)=>{const x=v[i];b.innerHTML=x!=='0'?val(x):nt[i]?`<small>${[...'123456789'].slice(0,N).map(k=>`<span>${nt[i].includes(k)?(sh?'•':k):''}</span>`).join('')}</small>`:'';
   b.classList.toggle('sel',i===sel);b.classList.toggle('hl',sel>=0&&i!==sel&&peer(i,sel));b.classList.toggle('sm',sel>=0&&i!==sel&&x!=='0'&&x===v[sel]);b.classList.toggle('kon',p[i]==='0'&&x!=='0'&&v.some((y,j)=>j!==i&&y===x&&peer(i,j)));b.setAttribute('aria-label',`Rad ${(i/N|0)+1}, kolonne ${i%N+1}, ${x==='0'?'tom':x}`)});
  if(k)$$('[data-v]',k).forEach(b=>{if(+b.dataset.v)b.classList.toggle('tom',v.filter(x=>x===b.dataset.v).length===N)})};
 const keep=()=>c.save({g:v.join(''),n:nt});let k=null;
 const wrong=()=>v.map((x,i)=>x!=='0'&&x!==s[i]?i:-1).filter(i=>i>=0);
 const flag=w=>{w.forEach(i=>{cs[i].classList.remove('bad');void cs[i].offsetWidth;cs[i].classList.add('bad');setTimeout(()=>cs[i].classList.remove('bad'),1600)})};
 const put=x=>{if(c.isDone||sel<0)return;if(x==='note'){note=!note;$('[data-v=note]',k).setAttribute('aria-pressed',note);return}
  if(x==='go'){const w=wrong();if(w.length){flag(w);c.miss('NOE STEMMER IKKE. SE PÅ DE RØDE RUTENE.')}else c.bubble('ALT ER RIKTIG SÅ LANGT!','glad',1800);return}
  if(p[sel]!=='0')return;if(x==='del'){v[sel]='0';delete nt[sel]}else if(note){v[sel]='0';const a=nt[sel]||'';nt[sel]=a.includes(x)?a.replace(x,''):a+x}else{v[sel]=v[sel]===x?'0':x;delete nt[sel];if(v[sel]!=='0')cs.forEach((_,i)=>{if(nt[i]&&peer(i,sel))nt[i]=nt[i].replace(x,'')})}
  dr();keep();if(!v.includes('0')){const w=wrong();if(!w.length){sel=-1;dr();g.classList.add('win');c.done({g:s})}else{flag(w);c.miss('NESTEN! SE PÅ DE RØDE RUTENE.')}}};
 c.help=()=>{let i=sel>=0&&p[sel]==='0'&&v[sel]!==s[sel]?sel:v.findIndex((x,j)=>x!==s[j]);if(i<0)return;note=false;sel=i;v[i]='0';put(s[i])};
 g.onclick=e=>{const b=e.target.closest('button');if(!b||c.isDone)return;sel=+b.dataset.c;dr()};
 if(!c.isDone){const kn=N+3;k=el(`<div class="keys k-s" style="--k:${N===4?7:N===6?5:6}">${Array.from({length:N},(_,i)=>`<button data-v="${i+1}" aria-label="${i+1}">${val(String(i+1))}</button>`).join('')}<button class="del" data-v="del" aria-label="Slett">${I.del}</button><button class="del" data-v="note" aria-pressed="false" aria-label="Små kladdetall">${I.pen}</button><button class="go" data-v="go" aria-label="Sjekk">${I.go}</button></div>`);c.pad.append(k);k.onclick=e=>{const t=e.target.closest('button');if(t){put(t.dataset.v);snd('tap')}};
  on(document,'keydown',e=>{const a={ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1}[e.key];if(a){e.preventDefault();sel=Math.max(0,Math.min(N*N-1,sel+a));dr()}else if(/^[1-9]$/.test(e.key)&&+e.key<=N)put(e.key);else if(e.key==='Backspace')put('del')})}
 dr();if(c.isDone)g.classList.add('win')};

T.nut=c=>{const [sy,va,rows,q]=c.it.d,n=sy.length,o=x=>x>0?'+':'−',ans=va.map(String).concat(String(q[3])),v=(c.isDone?ans:c.st||Array(n+1).fill('')).slice(),ok=v.map((x,i)=>x!==''&&x===ans[i]);let cur=0;
 c.el.innerHTML=`<span class="nnum">${c.it.num}</span><div class="nut">${rows.map(r=>`<div class="e">${pic(sy[r[0]])}<span>${o(r[1])}</span>${pic(sy[r[2]])}<span>=</span><span>${r[3]}</span></div>`).join('')}<div class="e sp">${pic(sy[q[0]])}<span>${o(q[1])}</span>${pic(sy[q[2]])}<span>=</span><button class="slot" data-i="${n}"></button></div></div><div class="worth">${sy.map((s,i)=>`<span>${pic(s)}=<button class="slot" data-i="${i}"></button></span>`).join('')}</div>`;
 const sl=$$('.slot',c.el).sort((a,b)=>a.dataset.i-b.dataset.i);const dr=()=>{sl.forEach((s,i)=>{s.textContent=v[i];s.className='slot'+(i===cur&&!c.isDone?' cur':'')+(ok[i]?' ok':'');s.setAttribute('aria-label',i===n?'Svaret':'Hva bildet er verdt')});const g=$('.go',c.pad);if(g)g.classList.toggle('klar',!!v[cur])};
 const next=()=>{const j=ok.findIndex(x=>!x);if(j>=0)cur=j};
 c.help=()=>{const j=ok.findIndex(x=>!x);if(j<0)return;v[j]=ans[j];ok[j]=true;if(j===n)return dr(),c.done(v);next();dr();c.bubble('ROBO HJALP DEG MED ETT BILDE.','',2200)};
 if(!c.isDone){next();sl.forEach((s,i)=>s.onclick=()=>{if(!ok[i]){cur=i;dr()}});
 keys(c,'num',k=>{if(c.isDone)return;if(k==='del'){v[cur]=v[cur].slice(0,-1);return dr()}if(k==='go'){const bad=[];v.forEach((x,i)=>{if(x===''||ok[i])return;x===ans[i]?ok[i]=true:bad.push(i)});c.save(v.map((x,i)=>ok[i]?x:''));if(ok[n])return cur=-1,dr(),c.done(v);if(bad.length){dr();bad.forEach(i=>sl[i].classList.add('bad'));c.miss(bad.includes(n)?undefined:'SE PÅ RADEN MED TO LIKE BILDER FØRST.');const t=token;setTimeout(()=>{if(t!==token)return;bad.forEach(i=>v[i]='');cur=bad[0];dr()},750)}else{next();dr();snd('ok')}return}
  if(ok[cur])return;const w=(v[cur]+k).replace(/^0+(?=\d)/,'');if(w.length<=2)v[cur]=w;dr()})}dr()};

T.cross=c=>{const ws=c.it.w.map(([k,w,r,q,d])=>({k,w,d,cells:[...w].map((_,i)=>d?`${r+i},${q}`:`${r},${q+i}`)})),sol={};ws.forEach(w=>w.cells.forEach((x,i)=>sol[x]=w.w[i]));
 const ks=Object.keys(sol).map(x=>x.split(',').map(Number)),Hh=Math.max(...ks.map(x=>x[0]))+1,Ww=Math.max(...ks.map(x=>x[1]))+1,starts=[...new Set(ws.map(w=>w.cells[0]))].sort((a,b)=>{const [r,q]=a.split(',').map(Number),[R,Q]=b.split(',').map(Number);return r-R||q-Q});
 ws.forEach(w=>w.n=starts.indexOf(w.cells[0])+1);ws.sort((a,b)=>a.d-b.d||a.n-b.n);
 const v=Object.assign({},c.isDone?sol:c.st||{}),done=()=>ws.map(w=>w.cells.every((x,i)=>v[x]===w.w[i]));let dn=done(),wi=Math.max(0,dn.findIndex(x=>!x)),ci=0;
 c.el.classList.add('board');const g=el(`<div class="cw" style="--w:${Ww};--h:${Hh}">${Object.keys(sol).map(x=>{const [r,q]=x.split(',');const i=starts.indexOf(x);return`<button data-c="${x}" style="grid-area:${+r+1}/${+q+1}">${i>=0?`<em>${i+1}</em>`:''}<span></span></button>`}).join('')}</div>`);c.el.append(g);
 const cl=el(`<div class="clues">${ws.map((w,i)=>`<button data-w="${i}" aria-label="Ord ${w.n}">${w.n}${w.d?'↓':'→'}${pic(w.k)}</button>`).join('')}</div>`);c.pad.append(cl);
 const cell=x=>$(`[data-c="${x}"]`,g),lock=x=>ws.some((w,i)=>dn[i]&&w.cells.includes(x));
 const dr=()=>{const w=ws[wi];Object.keys(sol).forEach(x=>{const b=cell(x);b.lastChild.textContent=v[x]||'';b.className=(lock(x)?'ok ':'')+(!c.isDone&&w.cells.includes(x)?'hl ':'')+(!c.isDone&&w.cells[ci]===x?'sel':'');b.setAttribute('aria-label',v[x]||'tom rute')});[...cl.children].forEach((b,i)=>b.className=(dn[i]?'ok ':'')+(!c.isDone&&i===wi?'cur':''))};
 const setW=(i,sp)=>{wi=i;const w=ws[i];ci=Math.max(0,w.cells.findIndex(x=>!lock(x)&&!v[x]));dr();const b=cl.children[i];if(cl.scrollWidth>cl.clientWidth)cl.scrollLeft=b.offsetLeft-cl.offsetLeft-60;if(sp)speak((W[w.k]||w.w).toLowerCase())};
 cl.onclick=e=>{const b=e.target.closest('button');if(b)c.isDone?speak(ws[+b.dataset.w].w.toLowerCase()):setW(+b.dataset.w,1)};if(c.isDone)return dr();
 g.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.c,cand=ws.map((w,i)=>w.cells.includes(x)?i:-1).filter(i=>i>=0);if(ws[wi].cells[ci]===x&&cand.length>1)wi=cand[(cand.indexOf(wi)+1)%cand.length];else if(!cand.includes(wi))wi=cand.find(i=>!dn[i])??cand[0];ci=ws[wi].cells.indexOf(x);dr()};
 const step=()=>{const w=ws[wi];for(let i=ci+1;i<w.cells.length;i++)if(!lock(w.cells[i])){ci=i;return}};
 const check=()=>{const w=ws[wi];if(w.cells.some(x=>!v[x]))return;const was=dn;dn=done();if(dn[wi]){c.save(v);if(dn.every(Boolean)){dr();return c.done(v)}if(!was[wi]){snd('ok');c.bubble(`${w.w}! DET STEMMER.`,'glad',1500);const j=dn.findIndex((x,i)=>!x&&i>wi),q=j>=0?j:dn.findIndex(x=>!x);setW(q)}}
  else{const bad=w.cells.filter((x,i)=>v[x]!==w.w[i]&&!lock(x));bad.forEach(x=>cell(x).classList.add('bad'));c.miss(`HØR PÅ ORDET EN GANG TIL. TRYKK PÅ BILDET!`);const t=token;setTimeout(()=>{if(t!==token)return;bad.forEach(x=>delete v[x]);ci=w.cells.indexOf(bad[0]);dr()},900)}};
 c.help=()=>{const w=ws[wi],i=w.cells.findIndex((x,j)=>v[x]!==w.w[j]);if(i<0)return;v[w.cells[i]]=w.w[i];ci=i;dr();if(w.cells.every(x=>v[x]))check();else{step();dr()}};
 keys(c,'abc',k=>{const w=ws[wi],x=w.cells[ci];if(k==='go')return;if(k==='del'){if(v[x]&&!lock(x))delete v[x];else for(let i=ci-1;i>=0;i--)if(!lock(w.cells[i])){ci=i;delete v[w.cells[i]];break}dr();return c.save(v)}if(!lock(x))v[x]=k;step();dr();c.save(v);check()});setW(wi)};

T.ws=c=>{const {w,g,p}=c.it,N=g.length,pos=i=>{const [,r,q,y,x,n]=p[i];return[r,q,r+y*(n-1),q+x*(n-1)]},f=new Map(c.st||[]);if(c.isDone)p.forEach((_,i)=>f.has(i)||f.set(i,pos(i)));c.el.classList.add('board');
 const b=el(`<div class="wsg" style="--n:${N}"><svg viewBox="0 0 ${N} ${N}"></svg>${[...g.join('')].map(l=>`<span>${l}</span>`).join('')}</div>`);c.el.append(b);const sv=$('svg',b),cl=el(`<div class="clues">${p.map(x=>`<button data-k="${x[0]}">${pic(x[0])}<span>${W[x[0]]}</span></button>`).join('')}</div>`);c.pad.append(cl);cl.style.flexWrap='wrap';cl.style.justifyContent='center';cl.style.overflow='visible';
 const K=['#13a89b','#ff6f5e','#8c7be6','#ff9a3d','#46beea','#4fbc67'],cap=(a,z,col,o=.45)=>`<path d="M${a[1]+.5} ${a[0]+.5}L${z[1]+.501} ${z[0]+.5}" stroke="${col}" stroke-opacity="${o}" stroke-width=".8" stroke-linecap="round"/>`;
 const dr=x=>{sv.innerHTML=[...f].map(([i,[r,q,R,Q]])=>cap([r,q],[R,Q],K[i%6])).join('')+(x||'');[...cl.children].forEach((e,i)=>e.className=f.has(i)?'ok':'')};dr();
 cl.onclick=e=>{const t=e.target.closest('button');if(t)speak(W[t.dataset.k].toLowerCase())};if(c.isDone)return;
 const at=e=>{const r=b.getBoundingClientRect(),q=Math.floor((e.clientX-r.left)/r.width*N),R=Math.floor((e.clientY-r.top)/r.height*N);return[Math.max(0,Math.min(N-1,R)),Math.max(0,Math.min(N-1,q))]};let a=null,tap=null;
 const snap=(s,e)=>{let y=e[0]-s[0],x=e[1]-s[1];const A=Math.abs(y),B=Math.abs(x);if(!A&&!B)return e;if(A>2*B)x=0;else if(B>2*A)y=0;else{const m=Math.max(A,B);y=Math.sign(y)*m;x=Math.sign(x)*m}const z=[s[0]+y,s[1]+x];return z.every(t=>t>=0&&t<N)?z:e};
 const word=(s,e)=>{const n=Math.max(Math.abs(e[0]-s[0]),Math.abs(e[1]-s[1])),y=Math.sign(e[0]-s[0]),x=Math.sign(e[1]-s[1]);let t='';for(let i=0;i<=n;i++)t+=g[s[0]+y*i][s[1]+x*i];return t};
 const test=(s,e)=>{const t=word(s,e),r=[...t].reverse().join(''),i=p.findIndex(([k],j)=>!f.has(j)&&(W[k]===t||W[k]===r));if(i>=0){f.set(i,[...s,...e]);c.save([...f]);dr();f.size===p.length?c.done([...f]):(snd('ok'),c.bubble(`${W[p[i][0]]}! DU FANT DET.`,'glad',1300))}else{dr();c.miss('DET VAR IKKE ET AV ORDA. LET VIDERE!')}};
 c.help=()=>{const i=p.findIndex((_,j)=>!f.has(j));if(i<0)return;const [,r,q]=p[i];dr(cap([r,q],[r,q],'#ffc02e',.95));c.bubble(`${W[p[i][0]]} STARTER DER DET LYSER.`,'',3500)};
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);a=at(e);dr(cap(tap||a,a,'#ffc02e',.8))};b.onpointermove=e=>{if(a)dr(cap(a,snap(a,at(e)),'#ffc02e',.8))};
 b.onpointerup=e=>{if(!a)return;const z=snap(a,at(e)),s=a;a=null;if(z[0]===s[0]&&z[1]===s[1]){if(tap&&(tap[0]!==s[0]||tap[1]!==s[1])){const t=tap;tap=null;test(t,s)}else{tap=s;dr(cap(s,s,'#ffc02e',.8))}}else{tap=null;test(s,z)}};b.onpointercancel=()=>{a=null;dr()}};

/* ---------- tegning ---------- */
const PEN=['#2c2c46','#e2503b','#ff9a3d','#ffc02e','#8bc34a','#2f9e4f','#13a89b','#46beea','#2f6fd0','#8c7be6','#ff93c4','#ffd9bf','#a9744f','#6b4630','#9aa0ab','#ffffff'];
function ink(c,o){c.el.classList.add('board');c.el.style.gap='10px';if(o.h){c.el.before(el(`<div class="dh">${o.h}</div>`))}
 const box=c.el.getBoundingClientRect(),ra=o.sq?1:Math.max(.75,Math.min(1.9,box.width/Math.max(120,box.height))),Wd=ra>=1?1000:Math.round(1000*ra),Ht=ra>=1?Math.round(1000/ra):1000;
 const sh=el(`<div class="sheet" style="width:min(100cqw,calc(100cqh*${ra}));height:min(100cqh,calc(100cqw/${ra}))">${o.under?`<canvas width="${Wd}" height="${Ht}"></canvas>`:''}<canvas class="pa" width="${Wd}" height="${Ht}"></canvas>${o.lines?`<canvas class="li" width="${Wd}" height="${Ht}"></canvas>`:''}</div>`);c.el.append(sh);
 if(o.under)o.under(sh.firstChild.getContext('2d'),Wd,Ht);const cv=$('.pa',sh),x=cv.getContext('2d',{willReadFrequently:true});x.lineCap=x.lineJoin='round';
 let tool=o.fill?'fyll':'pen',col=o.fill?PEN[1]:PEN[0],size=o.size||12,undo=[],l=null,dirty=false,pen=false,wall=null,tm=0;
 pget(c.key).then(u=>{if(u){const i=new Image();i.onload=()=>{const s=Math.min(Wd/i.width,Ht/i.height);x.drawImage(i,(Wd-i.width*s)/2,(Ht-i.height*s)/2,i.width*s,i.height*s);dirty=true};i.src=u}});
 if(o.lines){const i=new Image(),lc=$('.li',sh).getContext('2d',{willReadFrequently:true});i.onload=()=>{lc.fillStyle='#fff';lc.fillRect(0,0,Wd,Ht);lc.drawImage(i,0,0,Wd,Ht);const d=lc.getImageData(0,0,Wd,Ht).data;wall=new Uint8Array(Wd*Ht);for(let k=0;k<wall.length;k++)wall[k]=d[k*4]<150?1:0};i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht}" viewBox="${o.lines[3]}">${o.lines[4]}</svg>`)}
 const snap=()=>{undo.push(x.getImageData(0,0,Wd,Ht));if(undo.length>8)undo.shift()},keep=()=>{dirty=true;clearTimeout(tm);tm=setTimeout(flush,700)},flush=()=>{clearTimeout(tm);tm=0;pset(c.key,cv.toDataURL('image/png'))};cleanup.push(()=>{if(tm)flush()});on(document,'visibilitychange',()=>{if(document.hidden&&tm)flush()});
 const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*Wd,(e.clientY-r.top)/r.height*Ht]};
 function flood(px,py){px|=0;py|=0;if(!wall||px<0||py<0||px>=Wd||py>=Ht)return;let s=py*Wd+px;if(wall[s]){let f=0;for(let r=1;r<9&&!f;r++)for(let a=0;a<16&&!f;a++){const X=Math.round(px+Math.cos(a*Math.PI/8)*r),Y=Math.round(py+Math.sin(a*Math.PI/8)*r),k=Y*Wd+X;if(X>=0&&Y>=0&&X<Wd&&Y<Ht&&!wall[k])f=k}if(!f)return;s=f}
  const im=x.getImageData(0,0,Wd,Ht),d=im.data,t=[d[s*4],d[s*4+1],d[s*4+2],d[s*4+3]],C=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)),same=k=>{k*=4;return Math.abs(d[k+3]-t[3])<90&&(t[3]<30||Math.abs(d[k]-t[0])+Math.abs(d[k+1]-t[1])+Math.abs(d[k+2]-t[2])<90)};
  const seen=new Uint8Array(Wd*Ht),st=[s],reg=[];seen[s]=1;while(st.length){const k=st.pop();reg.push(k);const q=k%Wd;if(q>0&&!seen[k-1]&&!wall[k-1]&&same(k-1)){seen[k-1]=1;st.push(k-1)}if(q<Wd-1&&!seen[k+1]&&!wall[k+1]&&same(k+1)){seen[k+1]=1;st.push(k+1)}if(k>=Wd&&!seen[k-Wd]&&!wall[k-Wd]&&same(k-Wd)){seen[k-Wd]=1;st.push(k-Wd)}if(k<Wd*(Ht-1)&&!seen[k+Wd]&&!wall[k+Wd]&&same(k+Wd)){seen[k+Wd]=1;st.push(k+Wd)}}
  snap();const put=k=>{k*=4;d[k]=C[0];d[k+1]=C[1];d[k+2]=C[2];d[k+3]=255};for(const k of reg){put(k);const q=k%Wd;for(let a=-3;a<4;a++)for(let b=-3;b<4;b++){const j=k+a*Wd+b;if(q+b>=0&&q+b<Wd&&j>=0&&j<wall.length&&wall[j])put(j)}}x.putImageData(im,0,0);snd('tap');keep()}
 const seg=(a,b,p)=>{x.globalCompositeOperation=tool==='visk'?'destination-out':'source-over';x.strokeStyle=col;x.lineWidth=(tool==='visk'?size*2.6:size)*(p?.55+p*.9:1);x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.globalCompositeOperation='source-over'};
 cv.onpointerdown=e=>{e.preventDefault();if(e.pointerType==='pen')pen=true;else if(pen&&e.pointerType==='touch')return;if(l)return;const p=xy(e);if(tool==='fyll')return flood(...p);snap();try{cv.setPointerCapture(e.pointerId)}catch(_){ }l={id:e.pointerId,p};seg(p,[p[0]+.1,p[1]],e.pointerType==='pen'?e.pressure:0)};
 cv.onpointermove=e=>{if(!l||e.pointerId!==l.id)return;const ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const q of ev.length?ev:[e]){const p=xy(q);seg(l.p,p,e.pointerType==='pen'?q.pressure:0);l.p=p}};cv.onpointerup=cv.onpointercancel=e=>{if(l&&e.pointerId===l.id){l=null;keep()}};
 const ps=o.lite?PEN.slice(0,10).filter((_,i)=>[0,1,2,5,7,8,9].includes(i)):PEN;
 const pl=el(`<div class="pal" role="group" aria-label="Farger">${ps.map(k=>`<button style="--x:${k}" data-col="${k}" aria-pressed="${k===col}" aria-label="Farge"></button>`).join('')}</div>`);c.pad.append(pl);
 const tl=el(`<div class="tools">${o.fill?`<button data-t="fyll" aria-label="Fyll">${I.fyll}</button>`:''}<button data-t="pen" aria-label="Blyant">${I.pen}</button><button data-t="visk" aria-label="Viskelær">${I.visk}</button><button data-a="str" aria-label="Tykkelse">${I.str}</button><button data-a="undo" aria-label="Angre">${I.bak}</button><button data-a="bin" aria-label="Tøm arket">${I.bin}</button><button class="btn" data-a="ok">FERDIG</button></div>`);c.pad.append(tl);
 const mark=()=>{$$('[data-t]',tl).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===tool));$$('[data-col]',pl).forEach(b=>b.setAttribute('aria-pressed',b.dataset.col===col&&tool!=='visk'))};mark();
 pl.onclick=e=>{const b=e.target.closest('button');if(!b)return;col=b.dataset.col;if(tool==='visk')tool=o.fill?'fyll':'pen';mark();snd('tap')};
 const sz=o.sizes||[7,12,24,44];
 tl.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t){tool=b.dataset.t;mark()}const a=b.dataset.a;if(a==='str'){size=sz[(sz.indexOf(size)+1)%sz.length];if(tool==='fyll'){tool='pen';mark()}c.bubble(['TYNN STREK','VANLIG STREK','TYKK STREK','KJEMPETYKK STREK'][sz.indexOf(size)],'',1200)}else if(a==='undo'&&undo.length){x.putImageData(undo.pop(),0,0);keep()}else if(a==='bin'){snap();x.clearRect(0,0,Wd,Ht);keep()}else if(a==='ok'){if(!dirty)return c.bubble(o.empty||'TEGN LITT FØRST!','oi',2000);flush();c.done(undefined,o.ros||'SÅ FINT!')}}}
/* hvor hver bokstav starter: x, y i boksen rundt tegnet, og retning */
const ST={L:[0,0,0,1],I:[.5,0,0,1],T:[0,0,1,0],H:[0,0,0,1],E:[0,0,0,1],F:[0,0,0,1],O:[.5,0,-1,.25],C:[.95,.16,-.8,-.5],G:[.95,.16,-.8,-.5],S:[.92,.14,-.8,-.5],U:[0,0,0,1],J:[.85,0,0,1],D:[0,0,0,1],P:[0,0,0,1],B:[0,0,0,1],R:[0,0,0,1],A:[.5,0,-.4,1],V:[0,0,.4,1],M:[.08,0,0,1],N:[0,0,0,1],K:[0,0,0,1],Y:[0,0,.6,.9],W:[0,0,.3,1],X:[0,0,.7,.9],Z:[0,0,1,0],Q:[.5,0,-1,.25],'Æ':[.5,0,-.5,1],'Ø':[.5,.05,-1,.25],'Å':[.5,.3,-.4,1],1:[.05,.22,.8,-.6],2:[.05,.22,.6,-.8],3:[.05,.14,.8,-.5],4:[.6,0,-.5,1],5:[.15,0,0,1]};
function startAt(x,ch,left,base,fs){const a=ST[ch];if(!a)return;const m=x.measureText(ch),l=left-m.actualBoundingBoxLeft,w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,t=base-m.actualBoundingBoxAscent,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent,k=fs*.035,px=l+k*1.4+a[0]*(w-k*2.8),py=t+k*1.4+a[1]*h,n=Math.hypot(a[2],a[3]),dx=a[2]/n,dy=a[3]/n,q=fs*.2;x.strokeStyle=x.fillStyle='#35a04e';x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(px+dx*q,py+dy*q);x.stroke();x.beginPath();x.moveTo(px+dx*(q+15),py+dy*(q+15));x.lineTo(px+dx*q-dy*10,py+dy*q+dx*10);x.lineTo(px+dx*q+dy*10,py+dy*q-dx*10);x.fill();x.beginPath();x.arc(px,py,Math.max(9,fs*.045),0,7);x.fill()}
function pathOn(x,kind,W_,H_){x.strokeStyle='#2aa5d6';x.lineWidth=9;x.lineCap=x.lineJoin='round';x.setLineDash([2,22]);const rows=kind==='rett'?1:H_>W_*.8?2:1,L=70,Q=W_-70;for(let r=0;r<rows;r++){const y=H_*(r+.5)/rows,n=kind==='sikk'?6:4,d=(Q-L)/n,am=Math.min(90,H_/rows*.3);x.beginPath();if(kind==='pinner'){for(let i=0;i<6;i++){const X=L+(Q-L)*i/5;x.moveTo(X,y-am);x.lineTo(X,y+am)}}else{x.moveTo(L,y);if(kind==='rett')x.lineTo(Q,y);for(let i=0;i<n&&kind!=='rett';i++){const a=L+d*i,b=a+d;if(kind==='bolge')x.bezierCurveTo(a+d*.4,y+(i%2?am*1.3:-am*1.3),b-d*.4,y+(i%2?am*1.3:-am*1.3),b,y);else if(kind==='buer')x.bezierCurveTo(a+d*.05,y-am*1.6,b-d*.05,y-am*1.6,b,y);else x.lineTo(b-d/2,y-am),x.lineTo(b,y+(i===n-1?0:am*.5))}}x.stroke();x.setLineDash([]);x.fillStyle='#35a04e';x.beginPath();x.arc(L,kind==='pinner'?y-am:y,17,0,7);x.fill();x.setLineDash([2,22])}x.setLineDash([])}
T.draw=c=>ink(c,{h:c.it.h,ros:'FOR EN FIN TEGNING!'});
T.col=c=>ink(c,{fill:true,sq:true,lines:COL[c.it.c],sizes:[10,24,44,70],size:24,ros:'SÅ FINE FARGER!',empty:'FARGELEGG LITT FØRST!'});
T.trace=c=>{const it=c.it;const go=()=>ink(c,{lite:1,size:14,sizes:[8,14,22,30],h:it.h?(it.p?pic(it.p):'')+`<span>${it.h}</span>`:'',ros:'SÅ FINT DU SKRIVER!',empty:'SKRIV LITT FØRST!',under:(x,Wd,Ht)=>{const rows=Math.max(2,Math.min(3,Math.round(Ht/300))),rh=Ht/rows;if(it.path)return pathOn(x,it.path,Wd,Ht);
  for(let r=0;r<rows;r++){const base=rh*r+rh*.78,cap=rh*.56,low=cap*.74;x.strokeStyle='#2aa5d6';x.lineWidth=3;[base,base-cap].forEach(y=>{x.beginPath();x.moveTo(20,y);x.lineTo(Wd-20,y);x.stroke()});x.setLineDash([10,12]);x.strokeStyle='#9bd3ea';x.beginPath();x.moveTo(20,base-low);x.lineTo(Wd-20,base-low);x.stroke();x.setLineDash([]);
   if(it.t){const fs=Math.min(cap/.735,it.t.length>1?(Wd-70)/it.t.length/.78:1e4);x.font=`${fs}px Andika`;x.fillStyle='#cfcfdd';const w=x.measureText(it.t).width+fs*.28,n=r===0?Math.max(1,Math.floor((Wd-50)/w)):1;for(let i=0;i<n;i++)x.fillText(it.t,34+i*w,base);if(r<2||rows<3)startAt(x,it.t[0],34,base,fs)}}}});
 (document.fonts&&document.fonts.load?document.fonts.load('80px Andika',it.t||'a').catch(()=>{}):Promise.resolve()).then(()=>{if(c.root.isConnected)go()});c.pad.textContent=' '};

/* ---------- voksendel ---------- */
let open=false;
function gate(){const a=6+Math.random()*4|0,b=6+Math.random()*4|0,f=el(`<form class="fest teal"><h2>FOR VOKSNE</h2><p>Hva er ${a} × ${b}?</p><input type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Svar"><button class="btn">ÅPNE</button><button type="button" class="btn alt">AVBRYT</button></form>`);over.replaceChildren(f);$('input',f).focus();f.onsubmit=e=>{e.preventDefault();if(+$('input',f).value===a*b){open=true;over.innerHTML='';goTo('#/voksen')}else $('input',f).value=''};$('.alt',f).onclick=()=>over.innerHTML=''}
const strip=h=>h.replace(/<(?!\/?(svg|path|circle|ellipse|rect|g)\b)[^>]+>/g,' ');
function fas(it){switch(it.k){case'fill':return it.own||it.free?'Eget svar':it.pad==='shape'?it.a.map(x=>pic(x)).join(''):it.a.join(it.pad==='num'?', ':'');case'pick':return it.o[it.a].includes('class="objs')?'Gruppe '+(it.a+1):/class="(kl|siz)/.test(it.o[it.a])?'Nr. '+(it.a+1):strip(it.o[it.a]);case'prikk':return it.n;case'multi':return it.ps?it.ps.filter(x=>W[x][0]===it.t).map(x=>W[x]).join(', '):`${it.t} × ${[...it.l].filter(x=>x===it.t).length}`;case'match':return it.l.map((l,i)=>`${strip(l)} – ${strip(it.r[it.m[i]])}`).join(', ');case'order':return it.a+'.';case'ten':return it.n===null?'Eget svar':it.n+(it.m?' ruter':' prikker');case'hand':return'Viseren på '+it.n;
 case'sud':return`<span class="ms" style="grid-template-columns:repeat(${it.N},17px)">${[...it.s].map((x,i)=>`<i class="${it.p[i]!=='0'?'g':''}">${it.sh?pic('f'+x):x}</i>`).join('')}</span>`;case'nut':return`<b>? = ${it.d[3][3]}</b> (${it.d[0].map((s,i)=>pic(s)+' '+it.d[1][i]).join('  ')})`;case'cross':return it.w.map(x=>x[1]).join(', ');case'ws':return it.p.map(x=>`${W[x[0]]} (rad ${x[1]+1}, kolonne ${x[2]+1}${x[3]&&x[4]?', på skrå':x[3]?', nedover':''})`).join(', ');default:return'Egen tegning eller øving'}}
function adult(){if(!open)return goTo('#/');reset();document.title='For voksne';let fb=BOOKS[0].id;
 const dr=()=>{app.innerHTML=`<div class="teal"><header class="top"><button class="ico" data-go="#/" aria-label="Tilbake">${I.back}</button><div><h1>FOR VOKSNE</h1></div></header><div class="adult">
 <section><h2>Barna</h2>${S.kids.map(k=>`<div class="kid ${k.c}"><i></i><input type="text" maxlength="14" value="${esc(k.n)}" data-n="${k.id}" aria-label="Navn"><button class="btn alt sm" data-slett="${k.id}">Slett</button></div>`).join('')}<button class="btn sm" data-ny>Legg til barn</button></section>
 <section><h2>Framdrift</h2><table><tr><th>Hefte</th>${S.kids.map(k=>`<th>${esc(k.n)}</th>`).join('')}</tr>${BOOKS.map(b=>`<tr><td>${b.n}</td>${S.kids.map(k=>`<td>${stars(b,k)} / ${b.pages.length}</td>`).join('')}</tr>`).join('')}</table></section>
 <section><h2>Innstillinger</h2><label class="sw">Lyder ved riktig og feil svar<input type="checkbox" data-set="lyd" ${S.set.lyd?'checked':''}></label><label class="sw">Les oppgaven høyt automatisk<input type="checkbox" data-set="les" ${S.set.les?'checked':''}></label></section>
 <section><h2>Slik bruker dere appen</h2><ul><li>Korte økter på 10–15 minutter holder lærelysten oppe. La gjerne barnet velge side selv.</li><li>Det er ingen tidtaking. Feil svar gir bare «prøv igjen», og etter to forsøk kan barnet be Robo om hjelp.</li><li>I «Mini for de minste» (4–5 år) leser Robo oppgaven høyt av seg selv. Sitt gjerne sammen med barnet.</li><li>Den gule knappen midt på siden leser oppgaven høyt. Trykk en gang til for å stoppe. Trykk på et bilde med høyttaler for å høre ordet.</li><li>Blyanten øverst i matteheftene er en kladd til å tegne og regne på.</li><li>Ros innsatsen og strategien, ikke evnen: «så lurt at du prøvde en annen måte».</li><li>Svar, navn og tegninger lagres bare på denne enheten. iPad og iPhone deler ikke framdrift.</li></ul></section>
 <section><h2>Fasit</h2><select aria-label="Velg hefte">${BOOKS.filter(b=>b.ser!=='farge').map(b=>`<option value="${b.id}" ${b.id===fb?'selected':''}>${SERIES[b.ser][0]} – ${b.n}</option>`).join('')}</select><div class="fas">${(b=>b.pages.map((p,i)=>`<div class="p"><b>${i+1} · ${p.t}</b><br>${p.i.map(x=>(x.num?`<b>${x.num}:</b> `:'')+fas(x)).join(p.i[0].k==='sud'?' ':' · ')}</div>`).join(''))(BOOKS.find(b=>b.id===fb))}</div></section></div></div>`};dr();
 app.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.go){open=false;goTo(t.dataset.go)}else if('ny'in t.dataset){S.kids.push({id:'k'+Date.now().toString(36),n:'BARN '+(S.kids.length+1),c:COLORS[S.kids.length%6]});save();dr()}else if(t.dataset.slett){const k=S.kids.find(x=>x.id===t.dataset.slett);if(t.dataset.sure){S.kids=S.kids.filter(x=>x!==k);delete S.prog[k.id];delete S.last[k.id];pdel(k.id+'/');if(S.cur===k.id)S.cur=S.kids[0]&&S.kids[0].id;save();dr()}else{t.dataset.sure=1;t.textContent='Slett alt til '+k.n+'?'}}};
 app.onchange=e=>{const t=e.target;if(t.dataset.n){const k=S.kids.find(x=>x.id===t.dataset.n);k.n=t.value.trim()||k.n;save()}else if(t.dataset.set){S.set[t.dataset.set]=t.checked;save()}else if(t.matches('select')){fb=t.value;const y=scrollY;dr();scrollTo(0,y)}};scrollTo(0,0)}

/* ---------- navigering ---------- */
function route(){const [,a,b]=location.hash.split('/');app.onchange=null;if(!kid())return home();if(a==='voksen')return adult();const k=BOOKS.find(x=>x.id===a);if(!k){scrollTo(0,0);return home()}if(b==='diplom')return diploma(k);const n=parseInt(b,10);if(n>=1&&n<=k.pages.length)return play(k,n-1);book(k)}
addEventListener('hashchange',route);document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
window.__T={play,BOOKS,S,route};
route();
if('serviceWorker'in navigator&&/^https/.test(location.protocol)){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;const go=()=>{if(!location.hash.split('/')[1]&&!over.firstChild){removeEventListener('hashchange',go);location.reload()}};addEventListener('hashchange',go);go()});navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.ready.then(()=>setTimeout(hentAlle,1500)).catch(()=>{})}
})();
