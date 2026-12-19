/* Innholdet i heftene. Hver side: t tittel, g merkelapp, c farge, s Robos beskjed, x eksempel (SLIK), i oppgaver. */
(function(){
'use strict';
const A=window.ART,D=window.DATA,W=Object.assign({},D.W,{stol:'STOL',sno:'SNØ',klokke:'KLOKKE',frosk:'FROSK',glass:'GLASS',ballong:'BALLONG',rodball:'BALL'});
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i));
/* ---------- byggeklosser ---------- */
const pic=(n,c='')=>`<svg class="pic ${c}" viewBox="${A[n][0]}" aria-hidden="true">${A[n][1]}</svg>`;
const sayPic=(n,c='')=>`<button class="saypic ${c}" data-say="${(W[n]||n).toLowerCase()}" aria-label="Hør ordet">${pic(n)}</button>`;
const objs=(n,k,tap)=>`<div class="objs ${k>10?'many':''}" style="--n:${k>10?7:Math.min(k,5)}">${R(k,()=>`<span class="ob${tap?' tap':''}">${pic(n)}</span>`).join('')}</div>`;
const PIP={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
const dice=n=>`<svg class="dice" viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="12" fill="#fff" stroke="#2c2c46" stroke-width="3"/>${PIP[n].map(p=>`<circle cx="${15+p[0]*15}" cy="${15+p[1]*15}" r="5.6" fill="#2c2c46"/>`).join('')}</svg>`;
const ten=(a,b=0,ca='#ff6f5e',cb='#13a89b')=>`<svg class="ten" viewBox="-2 -2 204 84"><rect width="200" height="80" rx="8" fill="#fff" stroke="#2c2c46" stroke-width="3"/><path d="M40 0v80M80 0v80M120 0v80M160 0v80M0 40h200" stroke="#2c2c46" stroke-width="2"/>${R(a+b,i=>`<circle cx="${20+i%5*40}" cy="${20+(i/5|0)*40}" r="14" fill="${i<a?ca:cb}" stroke="#2c2c46" stroke-width="2"/>`).join('')}</svg>`;
const dots=(a,b)=>`<svg class="dots" viewBox="0 0 ${(a+b)*22} 22">${R(a+b,i=>`<circle cx="${11+i*22}" cy="11" r="8.6" fill="${i<a?'#13a89b':'#ff6f5e'}" stroke="#2c2c46" stroke-width="1.6"/>`).join('')}</svg>`;
const dbl=n=>`<svg class="dots" style="max-width:${n*44}px" viewBox="0 0 ${n*24} 48">${R(n,i=>`<circle cx="${12+i*24}" cy="12" r="9.6" fill="#13a89b" stroke="#2c2c46" stroke-width="1.6"/><circle cx="${12+i*24}" cy="36" r="9.6" fill="#ff6f5e" stroke="#2c2c46" stroke-width="1.6"/>`).join('')}</svg>`;
const pairs=n=>`<svg class="pairs" viewBox="0 0 ${Math.ceil(n/2)*40} 80">${R(Math.ceil(n/2),i=>`<rect x="${i*40+3}" y="3" width="34" height="74" rx="17" fill="none" stroke="${i*2+1<n?'#4fbc67':'#ff6f5e'}" stroke-width="2.4" ${i*2+1<n?'':'stroke-dasharray="5 5"'}/>`).join('')}${R(n,i=>`<circle cx="${20+(i/2|0)*40}" cy="${22+i%2*36}" r="12" fill="#46beea" stroke="#2c2c46" stroke-width="2"/>`).join('')}</svg>`;
const eq=s=>`<div class="eq">${s.split(' ').map(t=>/^\{/.test(t)?t:`<span>${t}</span>`).join('')}</div>`;
const row=(...h)=>`<div class="row">${h.map(x=>x.length<4&&!/[<{]/.test(x)?`<span class="op">${x}</span>`:x).join('')}</div>`;
const bond=(t,a,b)=>`<div class="bond"><svg viewBox="0 0 200 160"><path d="M100 40L48 118M100 40L152 118" stroke="#8c7be6" stroke-width="4"/></svg>${[t,a,b].map((v,i)=>`<b class="b${i}">${v}</b>`).join('')}</div>`;
const nline=(from,to,miss)=>{let k=0;return`<div class="nline" style="--n:${to-from+1}">${R(to-from+1,i=>{const v=from+i;return`<span>${miss.includes(v)?`{${k++}}`:v}</span>`}).join('')}</div>`};
const hopline=(max,start,hops,min=0)=>`<svg class="hop" data-start="${start}" viewBox="${min*30-14} -46 ${(max-min)*30+28} 84"><path d="M${min*30-10} 0H${max*30+10}" stroke="#2c2c46" stroke-width="3"/><g class="arcs">${hops||''}</g>${R(max-min+1,j=>{const i=j+min;return`<path d="M${i*30} -7V7" stroke="#2c2c46" stroke-width="2.4"/><text x="${i*30}" y="27">${i}</text>`}).join('')}<circle cx="${start*30}" cy="0" r="9" fill="#fff" stroke="#ff6f5e" stroke-width="4"/>${R(max-min+1,j=>{const i=j+min;return`<rect class="hit" data-n="${i}" x="${i*30-15}" y="-44" width="30" height="80" fill="transparent"/>`}).join('')}</svg>`;
const arcs=(a,b,st=1)=>{let h='';const d=b>a?1:-1;for(let x=a;d>0?x<b:x>b;x+=d*st)h+=`<path d="M${x*30} -4Q${(x+d*st/2)*30} ${-24-st*8} ${(x+d*st)*30} -4" fill="none" stroke="#ff6f5e" stroke-width="3" stroke-linecap="round"/>`;return h};
window.ARCS=arcs;
const blocks=(t,e)=>`<svg class="blocks" viewBox="0 0 ${t*20+(e?Math.min(e,5)*20+14:4)} 124">${R(t,i=>`<g transform="translate(${i*20+2} 2)"><rect width="15" height="120" rx="3" fill="#13a89b" stroke="#2c2c46" stroke-width="2"/><path d="${R(9,j=>`M0 ${12*(j+1)}h15`).join('')}" stroke="#2c2c46" stroke-width="1"/></g>`).join('')}${R(e,i=>`<rect x="${t*20+10+i%5*20}" y="${2+(i/5|0)*20}" width="15" height="15" rx="3" fill="#ffc02e" stroke="#2c2c46" stroke-width="2"/>`).join('')}</svg>`;
const chain=(a)=>{let k=0;return`<div class="chain">${a.map(v=>v===null?`{${k++}}`:`<b>${v}</b>`).join('<i>›</i>')}</div>`};
const clock=h=>`<svg class="clock" viewBox="-60 -60 120 120"><circle r="56" fill="#fff" stroke="#46beea" stroke-width="5"/>${R(12,i=>{const a=(i+1)*Math.PI/6;return`<text x="${Math.sin(a)*43}" y="${-Math.cos(a)*43+5}">${i+1}</text>`}).join('')}<path d="M0 0V-34" stroke="#2c2c46" stroke-width="4" stroke-linecap="round"/><path class="hh" d="M0 0V-23" stroke="#ff6f5e" stroke-width="7" stroke-linecap="round" ${h===null?'style="opacity:.25"':`transform="rotate(${h*30})"`}/><circle r="4.5" fill="#2c2c46"/></svg>`;
const clip=`<svg viewBox="0 0 40 18"><path d="M8 13h22a5 5 0 000-9H9a3.4 3.4 0 000 7h19" fill="none" stroke="#8c7be6" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const THING={slange:n=>`<path d="M4 20${R(n*2,i=>`q10 ${i%2?14:-14} 20 0`).join('')}" fill="none" stroke="#2c2c46" stroke-width="15" stroke-linecap="round"/><path d="M4 20${R(n*2,i=>`q10 ${i%2?14:-14} 20 0`).join('')}" fill="none" stroke="#4fbc67" stroke-width="11" stroke-linecap="round"/><circle cx="${n*40-4}" cy="17" r="2.4" fill="#2c2c46"/>`,
 blyant:n=>`<path d="M2 8h${n*40-24}l20 12-20 12H2z" fill="#ffc02e" stroke="#2c2c46" stroke-width="2.4" stroke-linejoin="round"/><path d="M2 8h12v24H2z" fill="#ff93a6" stroke="#2c2c46" stroke-width="2.4"/><path d="M${n*40-10} 16l8 4-8 4z" fill="#2c2c46"/>`,
 fisk:n=>`<path d="M${n*40-26} 20l24-15v30z" fill="#46beea" stroke="#2c2c46" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="${n*20-12}" cy="20" rx="${n*20-14}" ry="17" fill="#46beea" stroke="#2c2c46" stroke-width="2.4"/><circle cx="18" cy="15" r="3" fill="#2c2c46"/>`,
 robot:n=>`<rect x="2" y="6" width="${n*40-4}" height="28" rx="10" fill="#13a89b" stroke="#2c2c46" stroke-width="2.4"/>`};
const measure=(th,n)=>`<div class="measure" style="--n:${n}"><svg viewBox="-5 0 ${n*40+10} 40">${THING[th](n)}</svg><div>${R(n,()=>clip).join('')}</div></div>`;
const story=t=>`<p class="story">${t}</p>`;
const bx=w=>[...w].map(c=>`<b class="lb">${c}</b>`).join('');
const slots=(n,o=0)=>R(n,i=>`{${i+o}}`).join('');
/* ---------- oppgavetyper ---------- */
const F=(h,a,o)=>Object.assign({k:'fill',h,a:[].concat(a).map(String),pad:'num'},o);
const E=(s,a,o)=>F(eq(s),a,o);
const P=(h,o,a,x)=>Object.assign({k:'pick',h,o,a},x);
const L=(h,a,o)=>F(h,[...a],Object.assign({pad:'abc'},o));
const draw=(h,o)=>Object.assign({k:'draw',h},o),trace=(t,o)=>Object.assign({k:'trace',t},o);
const pg=(t,g,c,s,i,x,o)=>Object.assign({t,g,c,s,i,x},o);
const PAL=['coral','teal','sky','green','orange','purple'];
const TRUE=['SANT','USANT'];

/* ================= TALLREISEN 1 ================= */
const t1=[
pg('HVOR MANGE?','TALLFORSTÅELSE','teal','SE PÅ PRIKKENE OG SKRIV TALLET. PRØV Å SE ANTALLET UTEN Å TELLE!',[2,6,5,3].map(n=>F(row(dice(n),'=','{0}'),n)).concat([7,9].map(n=>F(row(ten(n),'=','{0}'),n))),row(dice(4),'=','<b class="ans">4</b>')+'FIRE PRIKKER – DET SER DU MED EN GANG!'),
pg('TELL OG SKRIV','TALLFORSTÅELSE','coral','TELL HVOR MANGE DET ER. SKRIV TALLET I RUTA.',[['eple1',6],['fisk1',8],['stjerne',11],['ballong',14],['blomst1',13]].map(([p,n])=>F(objs(p,n,1)+row('{0}'),n))),
pg('FLERE ELLER FÆRRE?','TALLFORSTÅELSE','orange','TRYKK PÅ GRUPPEN MED FLEST. SKRIV HVOR MANGE DET ER I HVER.',[['eple1',5,'eple1',7],['stjerne',8,'stjerne',4],['fisk1',6,'ballong',9]].flatMap(([p,a,q,b])=>[P('<p class="q">HVILKEN GRUPPE HAR FLEST?</p>',[objs(p,a),objs(q,b)],a>b?0:1,{big:1}),F(`<div class="two"><div>${objs(p,a,1)}{0}</div><div>${objs(q,b,1)}{1}</div></div>`,[a,b])]).concat([[7,4],[3,8],[6,9],[10,5]].map(([a,b])=>P(`<p class="q">STREKK: KROKODILLEN SPISER ALLTID DET STØRSTE TALLET.</p>`+eq(`${a} □ ${b}`),['&gt;','&lt;'],a>b?0:1)))),
pg('PARTALL OG ODDETALL','TALLFORSTÅELSE','purple','SE PÅ PARENE. GÅR DET OPP? DA ER DET PARTALL!',[4,7,8,9,10,5].map(n=>P(`<div class="bign">${n}</div>`+pairs(n),['PARTALL','ODDETALL'],n%2)),`<div class="row">${pairs(6)}<span>6 GÅR OPP I PAR → PARTALL</span></div><div class="row">${pairs(5)}<span>5 BLIR ÉN TIL OVERS → ODDETALL</span></div>`),
pg('TALLINJA','TALLFORSTÅELSE','sky','HVILKE TALL MANGLER? SKRIV DEM I DE TOMME RUTENE.',[[0,10,[2,5,8]],[0,10,[1,4,7,9]],[5,15,[6,9,12]],[10,20,[11,14,17,19]]].map(([a,b,m])=>F(nline(a,b,m),m))),
pg('TIERAMMA','TIERVENNER','teal','TIERAMMA HAR 10 RUTER. HVOR MANGE PRIKKER ER DET?',[6,8,9,10].map(n=>F(row(ten(n),'=','{0}'),n)).concat([4,7].map(n=>({k:'ten',n})))),
pg('VENNER TIL 10','TIERVENNER','coral','HVOR MANGE MANGLER FOR Å FYLLE TIERAMMA TIL 10? SKRIV TALLET.',[7,6,8,4,9,5].map(n=>F(ten(n,0,'#13a89b')+eq(`${n} + {0} = 10`),10-n)),ten(7,0,'#13a89b')+'7 OG 3 ER VENNER TIL 10<br>7 + 3 = 10'),
pg('TALLVENNER','DEL OG HEL','purple','TALL KAN DELES I TO. FYLL INN TALLVENNEN SOM MANGLER.',[[5,3,0],[7,0,2],[8,5,0],[9,0,6],[10,7,0],[6,0,4],[4,0,1],[8,2,0],[10,0,5]].map(([t,a,b])=>F(bond(t,a||'{0}',b||'{0}'),t-a-b)),bond(6,4,2)+'6 ER DELT I 4 OG 2.<br>4 OG 2 ER TALLVENNER!'),
pg('PLUSS MED TIERAMME','PLUSS','green','TELL ALLE PRIKKENE TIL SAMMEN. SKRIV SVARET.',[[4,3],[5,2],[6,3],[2,7],[5,4],[8,2]].map(([a,b])=>F(ten(a,b,'#13a89b','#ff6f5e')+eq(`${a} + ${b} = {0}`),a+b)),ten(3,2,'#13a89b','#ff6f5e')+'3 + 2 = 5'),
pg('PLUSS PÅ TALLINJA','PLUSS','sky','START PÅ FØRSTE TALL OG HOPP FRAMOVER. HVOR LANDER DU?',[[5,4,0],[8,3,4],[11,5,8],[9,6,6]].map(([a,b,m])=>F(eq(`${a} + ${b} = {0}`)+hopline(m+11,a,'',m)+'<p class="tip">TRYKK PÅ TALLINJA FOR Å HOPPE</p>',a+b)),hopline(12,6,arcs(6,9))+'6 + 3 = 9'),
pg('MINUS – STRYK UT','MINUS','coral','STRYK UT SÅ MANGE SOM SKAL VEKK. HVOR MANGE ER IGJEN?',[['eple1',7,3],['fisk1',9,4],['stjerne',8,5],['ballong',10,6]].map(([p,a,b])=>F(objs(p,a,1)+eq(`${a} − ${b} = {0}`)+'<p class="tip">TRYKK PÅ DEM DU VIL STRYKE UT</p>',a-b)),`<div class="objs" style="--n:6">${R(6,i=>`<span class="ob${i>3?' x':''}">${pic('eple1')}</span>`).join('')}</div>6 − 2 = 4`),
pg('BYTTE OM','PLUSS','purple','BYTT OM PÅ TALLENE. SVARET BLIR AKKURAT LIKT! REGN BEGGE.',[[3,5],[6,2],[4,5],[7,2]].map(([a,b])=>F(dots(a,b)+eq(`${a} + ${b} = {0}`)+dots(b,a)+eq(`${b} + ${a} = {1}`),[a+b,a+b]))),
pg('PLUSS OG MINUS','FAMILIE','teal','TRE TALL ER EN FAMILIE. DE LAGER TO PLUSS- OG TO MINUSSTYKKER.',[[10,6,4],[9,7,2]].map(([t,a,b])=>F(`<div class="fam">${bond(t,a,b)}<div class="eqs">${eq(`${a} + ${b} = {0}`)}${eq(`${b} + ${a} = {1}`)}${eq(`${t} − ${a} = {2}`)}${eq(`${t} − ${b} = {3}`)}</div></div>`,[t,t,b,a])),`<div class="fam">${bond(8,5,3)}<div>5 + 3 = 8<br>3 + 5 = 8<br>8 − 5 = 3<br>8 − 3 = 5</div></div>`),
pg('MATTEHISTORIER','PROBLEM','orange','LES HISTORIEN. TEGN ELLER REGN I KLADDEN. SKRIV SVARET.',[['DU HAR 4 BALLONGER. DU FÅR 3 TIL. HVOR MANGE BALLONGER HAR DU NÅ?','ballong',7,7],['DET SVØMMER 8 FISKER. 2 SVØMMER VEKK. HVOR MANGE FISKER ER IGJEN?','fisk1',8,6],['DU PLUKKER 5 EPLER, OG 5 EPLER TIL. HVOR MANGE EPLER HAR DU DA?','eple1',10,10]].map(([t,p,n,a])=>F(story(t)+objs(p,n,1)+row('SVAR','{0}'),a,{say:t}))),
pg('MØNSTER','UTFORSK','green','HVA KOMMER ETTERPÅ? VELG DE TO SOM MANGLER I MØNSTERET.',[['sirkel firkant sirkel firkant sirkel firkant','sirkel firkant'],['trekant trekant sirkel trekant trekant sirkel','trekant trekant'],['stjerne hjerte hjerte stjerne hjerte hjerte','stjerne hjerte'],['firkant sirkel trekant firkant sirkel trekant','firkant sirkel']].map(([s,a])=>F(`<div class="pat">${s.split(' ').map(n=>pic(n)).join('')}{0}{1}</div>`,a.split(' '),{pad:'shape'})).concat(F(`<p class="q">LAG DITT EGET MØNSTER:</p><div class="pat">${slots(8)}</div>`,R(8,()=>''),{pad:'shape',free:1}))),
pg('TELL I HOPP','UTFORSK','sky','TELL I HOPP OG FYLL INN TALLENE SOM MANGLER.',[[2,[2,4,0,8,0,12,0,16],[6,10,14]],[5,[5,10,0,20,0,30,0,40],[15,25,35]],[10,[10,20,0,0,50,0,70,0],[30,40,60,80]]].map(([n,c,a])=>F(`<p class="q">HOPP MED ${n}:</p>`+chain(c.map(v=>v||null)),a)).concat(F('<p class="q">HOPP MED 2 VIDERE:</p>'+hopline(10,0,arcs(0,4,2))+chain([0,2,4,null,null,null]),[6,8,10]))),
pg('TIERE OG ENERE','STREKK','green','TELL TIERNE OG ENERNE. SKRIV HVOR MANGE, OG HELE TALLET.',[[2,3],[3,4],[1,7],[4,2]].map(([t,e])=>F(blocks(t,e)+`<div class="te"><label>TIERE {0}</label><label>ENERE {1}</label><label>TALLET {2}</label></div>`,[t,e,t*10+e])),blocks(1,4)+'1 TIER OG 4 ENERE = 14'),
pg('STORE PLUSSTYKKER','STREKK','purple','LEGG SAMMEN TIERE FOR SEG OG ENERE FOR SEG. BRUK KLOSSENE.',[[20,30],[23,4],[31,5],[42,6]].map(([a,b])=>F(row(blocks(a/10|0,a%10),'+',blocks(b/10|0,b%10))+eq(`${a} + ${b} = {0}`),a+b)),row(blocks(2,3),'+',blocks(0,4))+'23 + 4 = 27<br>2 TIERE OG 7 ENERE'),
pg('MÅL MED BINDERS','STREKK','teal','HVOR MANGE BINDERS LANG ER HVER TING? TELL OG SKRIV.',[['slange',6],['blyant',4],['fisk',3]].map(([t,n])=>F(measure(t,n)+row('=','{0}','<span>BINDERS</span>'),n)),measure('robot',5)+'= 5 BINDERS'),
pg('KLOKKA – HELE TIMER','STREKK','sky','DEN LILLE VISEREN VISER TIMEN. HVA ER KLOKKA?',[3,7,9,12].map(h=>F(clock(h)+row('KL.','{0}'),h)).concat([5,8,2,11].map(h=>({k:'hand',n:h})))),
pg('LAG DIN EGEN OPPGAVE','UTFORSK','coral','NÅ ER DET DIN TUR Å LAGE MATTE! DET FINNES INGEN FEIL HER.',[{k:'ten',n:null},F('<p class="q">LAG ET PLUSSTYKKE OG REGN DET UT:</p>'+eq('{0} + {1} = {2}'),['','',''],{own:'+'}),F(`<p class="q">LAG DITT EGET MØNSTER:</p><div class="pat">${slots(8)}</div>`,R(8,()=>''),{pad:'shape',free:1}),draw('TEGN NOE DU LIKER – OG TELL DELENE')])];

/* ================= TALLREISEN 2 ================= */
const ES=(a,o)=>a.map(([s,v])=>E(s,v,o));
const t2=[
pg('PLUSS OG MINUS TIL 10','OPPVARMING','teal','REGN UT. BRUK TIERAMMA ELLER FINGRENE HVIS DU TRENGER DET.',ES([['3 + 5 = {0}',8],['2 + 6 = {0}',8],['4 + 5 = {0}',9],['7 + 3 = {0}',10],['9 − 2 = {0}',7],['8 − 6 = {0}',2],['10 − 4 = {0}',6],['6 − 1 = {0}',5]]),ten(6,3,'#13a89b','#ff6f5e')+'6 + 3 = 9<br>TELL ALLE PRIKKENE'),
pg('DOBLER','STRATEGI','coral','EN DOBBEL ER TO LIKE TALL. DOBLER ER LETTE Å HUSKE!',[1,2,4,5,6].map(n=>F(dbl(n)+eq(`${n} + ${n} = {0}`),2*n)),dbl(3)+'3 + 3 = 6'),
pg('NESTEN DOBLER','STRATEGI','purple','ER TALLENE NESTEN LIKE? BRUK DOBBELEN OG LEGG TIL ÉN!',[[3,4],[5,6],[2,3],[6,7],[7,8],[8,9]].map(([a,b])=>F(eq(`${a} + ${b} = {0}`)+`<p class="tip">TENK: ${a} + ${a} = ${2*a}</p>`,a+b)),'4 + 5<br>4 + 4 = 8, ÉN MER → 9<br>SÅ: 4 + 5 = 9'),
pg('TELL VIDERE','STRATEGI','sky','START PÅ DET STØRSTE TALLET OG TELL VIDERE. HVOR LANDER DU?',[[8,2],[6,3],[9,3]].map(([a,b])=>F(eq(`${a} + ${b} = {0}`)+hopline(12,a)+'<p class="tip">TRYKK PÅ TALLINJA FOR Å HOPPE</p>',a+b)).concat([[8,1],[5,2],[10,2]].map(([a,b])=>F('<p class="q">I HODET:</p>'+eq(`${a} + ${b} = {0}`),a+b))),hopline(12,7,arcs(7,9))+'7 + 2 = 9'),
pg('TELL TILBAKE','STRATEGI','orange','VED MINUS TELLER DU BAKOVER. HOPP TILBAKE PÅ TALLINJA.',[[9,2],[11,3],[8,3]].map(([a,b])=>F(eq(`${a} − ${b} = {0}`)+hopline(12,a)+'<p class="tip">TRYKK PÅ TALLINJA FOR Å HOPPE</p>',a-b)).concat([[7,1],[10,2],[6,3]].map(([a,b])=>F('<p class="q">I HODET:</p>'+eq(`${a} − ${b} = {0}`),a-b))),hopline(12,9,arcs(9,7))+'9 − 2 = 7'),
pg('LAG TI','STRATEGI','green','FYLL FØRST TIERAMMA TIL 10. DEL OPP DET ANDRE TALLET.',[[9,4],[7,5],[8,6],[9,3]].map(([a,b])=>F(`<div class="fam">${ten(a)}${bond(b,10-a,'{0}')}</div>`+eq(`${a} + ${b} = {1}`),[b-10+a,a+b])),`<div class="fam">${ten(8,2,'#13a89b','#ff6f5e')}${bond(5,2,3)}</div>8 + 5: FØRST 8 + 2 = 10, SÅ 10 + 3 = 13`),
pg('MINUS – LAG TI','STRATEGI','sky','REGN DEG FØRST NED TIL 10. DEL OPP TALLET DU TREKKER FRA.',[[13,5],[16,7],[14,6],[12,5]].map(([a,b],i)=>F(bond(b,a-10,'{0}')+eq(`${a} − ${b} = {1}`),[b-a+10,a-b])),bond(5,3,2)+'13 − 5: FØRST 13 − 3 = 10, SÅ 10 − 2 = 8'),
pg('HVA MANGLER?','TALLVENNER','coral','HVILKET TALL MANGLER I RUTA? TENK PÅ TALLVENNENE DINE.',ES([['6 + {0} = 10',4],['{0} + 2 = 9',7],['8 + {0} = 12',4],['5 + {0} = 11',6],['13 − {0} = 10',3],['{0} − 2 = 6',8]]),ten(7)+'7 + 3 = 10<br>7 OG 3 ER VENNER'),
pg('TRE TALL','STRATEGI','purple','FINN TO TALL SOM BLIR 10 FØRST. SÅ ER RESTEN LETT!',ES([['2 + 8 + 5 = {0}',15],['6 + 4 + 3 = {0}',13],['1 + 9 + 6 = {0}',16],['4 + 5 + 5 = {0}',14],['7 + 3 + 8 = {0}',18],['5 + 5 + 9 = {0}',19]]),'3 + 7 + 4<br>3 + 7 = 10, SÅ 10 + 4 = 14'),
pg('PLUSS OG MINUS TIL 20','REGNEFLYT','teal','NÅ KAN DU TRIKSENE! REGN UT. VELG DEN MÅTEN DU LIKER BEST.',ES([['8 + 5 = {0}',13],['7 + 6 = {0}',13],['9 + 8 = {0}',17],['6 + 9 = {0}',15],['14 − 5 = {0}',9],['13 − 6 = {0}',7],['16 − 7 = {0}',9],['11 + 5 = {0}',16],['10 + 10 = {0}',20],['20 − 10 = {0}',10]])),
pg('REGNEFORTELLINGER','PROBLEM','orange','LES FORTELLINGEN. REGN I KLADDEN. SKRIV SVARET.',[['DU HAR 7 KLINKEKULER. DU FÅR 6 TIL. HVOR MANGE KLINKEKULER HAR DU NÅ?','klinkekule',7,13],['DET SVØMMER 15 FISKER. 8 SVØMMER VEKK. HVOR MANGE FISKER ER IGJEN?','fisk1',15,7],['ROBO HAR 9 STJERNER. HAN FINNER 5 TIL. HVOR MANGE STJERNER HAR ROBO?','stjerne',9,14]].map(([t,p,n,a])=>F(story(t)+objs(p,n,1)+row('SVAR','{0}'),a,{say:t}))),
pg('SANT ELLER USANT?','UTFORSK','green','ER REGNESTYKKET RIKTIG? REGN UT OG TRYKK PÅ SVARET.',[['6 + 2 = 9',1],['10 − 4 = 6',0],['4 + 5 = 8',1],['7 = 3 + 4',0],['9 − 2 = 6',1],['8 + 4 = 12',0],['11 − 5 = 5',1],['6 + 6 = 12',0]].map(([s,a])=>P(eq(s),TRUE,a)),'5 + 3 = 8 → SANT, FOR 5 + 3 ER 8'),
pg('REGNERUTER','UTFORSK','sky','FYLL INN SUMMENE: TALLET TIL VENSTRE PLUSS TALLET OVER.',[(()=>{let k=0,a=[];const h='<table class="gridt"><tr><th>+</th>'+R(6,i=>`<th>${i+1}</th>`).join('')+'</tr>'+R(3,r=>`<tr><th>${r+1}</th>`+R(6,c=>{if(r===0&&c<2)return`<td class="g">${c+2}</td>`;a.push(r+c+2);return`<td>{${k++}}</td>`}).join('')+'</tr>').join('')+'</table>';return F(h,a)})()].concat(ES([['2 + 5 = {0}',7],['3 + 4 = {0}',7],['1 + 6 = {0}',7]])),'RAD 1 OG KOLONNE 2 → 1 + 2 = 3'),
pg('TALLREKKER','UTFORSK','coral','FINN REGELEN OG FYLL INN TALLENE SOM MANGLER.',[['+ 2',[1,3,5,null,9,null,13],[7,11]],['+ 3',[2,5,null,11,null,17],[8,14]],['− 2',[16,14,null,10,null,6],[12,8]],['+ 5',[0,5,null,15,null,25],[10,20]]].map(([r,c,a])=>F(`<p class="rule">${r}</p>`+chain(c),a))),
pg('STORE TALL','STREKK','purple','REGN MED STØRRE TALL. TENK PÅ TIERE OG ENERE HVER FOR SEG.',ES([['30 + 20 = {0}',50],['50 − 20 = {0}',30],['24 + 5 = {0}',29],['47 − 4 = {0}',43],['60 + 30 = {0}',90],['80 − 40 = {0}',40],['25 + 10 = {0}',35],['56 − 10 = {0}',46]]),row(blocks(3,0),'+',blocks(2,0))+'30 + 20 = 50<br>5 TIERE = 50'),
pg('REGNEPYRAMIDER','STREKK','teal','HVER STEIN ER SUMMEN AV DE TO UNDER. FYLL DEG OPPOVER!',[F('<div class="pyr"><div>{2}</div><div>{0}{1}</div><div><b>4</b><b>2</b><b>5</b></div></div>',[6,7,13]),F('<div class="pyr"><div>{5}</div><div>{3}{4}</div><div>{0}{1}{2}</div><div><b>1</b><b>3</b><b>2</b><b>4</b></div></div>',[4,5,6,9,11,20])],'<div class="pyr"><div><b>12</b></div><div><b>5</b><b>7</b></div><div><b>2</b><b>3</b><b>4</b></div></div>5 = 2 + 3'),
pg('LAG DINE EGNE','UTFORSK','coral','NÅ ER DET DIN TUR Å LAGE REGNESTYKKER! INGEN FEIL HER.',[F('<p class="q">LAG ET PLUSSTYKKE:</p>'+eq('{0} + {1} = {2}'),['','',''],{own:'+'}),F('<p class="q">LAG ET MINUSSTYKKE:</p>'+eq('{0} − {1} = {2}'),['','',''],{own:'-'}),F('<p class="q">LAG EN DOBBEL (SAMME TALL TO GANGER):</p>'+eq('{0} + {1} = {2}'),['','',''],{own:'d'}),draw('TEGN DIN EGEN REGNEFORTELLING')])];

/* ================= SUDOKU ================= */
const SMSG=N=>`HVERT TALL 1–${N} ÉN GANG I HVER RAD, KOLONNE OG FIRKANT.`;
function sudPages(list,per,first){const out=[];let i=0,n=0;while(i<list.length){const N=list[i][0],sh=list[i][3],k=per[N],g=[];
 while(g.length<k&&i<list.length&&list[i][0]===N&&list[i][3]===sh){const [,p,s]=list[i];g.push({k:'sud',N,p,s,sh,num:++i})}
 const new9=first&&N===9&&!out.some(x=>x.i[0].N===9);
 out.push(pg(sh?'FIGUR-SUDOKU':`SUDOKU ${N}×${N}`,'TENK',PAL[(n+1)%6],sh?'HVER FIGUR ÉN GANG I HVER RAD, KOLONNE OG FIRKANT.':(new9?'NYTT: NÅ ER DET 9×9! FIRKANTENE ER 3×3 RUTER. ':'')+SMSG(N),g));n++}
 return out}
/* ================= MATTENØTTER ================= */
const nutPages=(list,msg)=>R(list.length/4,p=>pg('MATTENØTTER','TENK',PAL[(p+1)%6],msg(p+1),list.slice(p*4,p*4+4).map((n,j)=>({k:'nut',d:n,num:p*4+j+1}))));
const nutEx=`<div class="nutx">${[['sol','+','sol',2,'sol','= 1'],['sol','+','fisk',3,'fisk','= 2'],['eple','+','fisk',6,'eple','= 4']].map(r=>`<div>${pic(r[0])}${r[1]}${pic(r[2])}= ${r[3]}<i>→</i>${pic(r[4])}${r[5]}</div>`).join('')}<div>${pic('eple')}+${pic('sol')}= ?<i>→</i>4 + 1 = 5</div></div>`;

/* ================= BOKSTAVREISEN 1 ================= */
const match=(l,r,m)=>({k:'match',l,r,m});
const wcard=n=>pic(n)+`<span>${W[n]}</span>`;
const words=(list,o)=>list.map(n=>L(sayPic(n)+`<div class="word">${slots(W[n].length)}</div>`,W[n],Object.assign({ghost:W[n][0]},o)));
const miss=(n,s,a,o)=>L(sayPic(n)+`<div class="word">${[...s].map(c=>c==='_'?'{}':`<b class="lb">${c}</b>`).join('').replace(/\{\}/g,(()=>{let k=0;return()=>`{${k++}}`})())}</div>`,a,o);
const b1=[
pg('RIM','LYTT','teal','HVILKE ORD RIMER? TEGN STREK MELLOM DEM SOM RIMER.',[match(['katt','mus','is'].map(wcard),['hus','gris','hatt'].map(wcard),[2,0,1])],'SOL RIMER MED STOL – DE SLUTTER LIKT (-OL).'),
pg('STAVELSER','LYTT','coral','KLAPP ORDET I STAVELSER. TRYKK PÅ TALLET SOM PASSER.',[['sol',1],['eple',2],['katt',1],['maane',2],['bil',1],['kake',2]].map(([n,a])=>P(sayPic(n)+`<p class="wd">${W[n]}</p>`,['1','2','3'],a-1)),pic('eple')+'EP–LE = KLAPP 2 GANGER.'),
pg('FØRSTELYD','LYTT','purple','HVILKEN LYD HØRER DU FØRST I ORDET? TRYKK PÅ RIKTIG BOKSTAV.',[['sol','SMO'],['mus','NMB'],['tre','TDP'],['fisk','VFS'],['dor','BDO'],['baat','PBD']].map(([n,o])=>P(sayPic(n),[...o],[...o].indexOf(W[n][0]))),pic('sol')+'SOL BEGYNNER MED S.'),
pg('BOKSTAVLYDER','LYDER','sky','TRYKK PÅ HVERT KORT. SI LYDEN. BILDET STARTER MED SAMME LYD.',[{k:'listen',c:'sol mus hus ball tre fisk kake dor nokkel is eple ost'.split(' ').map(n=>[`<b>${W[n][0]}</b>${pic(n)}<span>${W[n]}</span>`,W[n].toLowerCase()])}]),
pg('FINN BOKSTAVEN','LES','orange','TRYKK PÅ ALLE BOKSTAVENE SOM ER LIKE DEN I RUTA.',[['S','MSASOSESRSTS'],['A','AMAEOASATABA'],['M','NMAMSMEMUMOM']].map(([t,l])=>({k:'multi',t,l}))),
pg('STORE OG SMÅ','LES','green','TEGN STREK FRA STOR BOKSTAV TIL RIKTIG LITEN BOKSTAV.',[match([...'ABMSRT'],[...'starbm'],[2,4,5,0,3,1])],'A HØRER SAMMEN MED a.'),
pg('TREKK LYDENE SAMMEN','LES','teal','SI HVER LYD. DRA DEM SAMMEN TIL ET ORD. TRYKK PÅ RIKTIG BILDE.',[['SOL','sol','tre',0],['BÅT','bil','baat',1],['MUS','mus','hus',0],['HUS','hus','mus',0]].map(([w,a,b,i])=>P(`<div class="word">${bx(w)}</div>`,[pic(a),pic(b)],i,{big:1}))),
pg('LES ORDET','LES','coral','LES ORDET OG TEGN STREK TIL RIKTIG BILDE.',[match(['SOL','KATT','FISK','BLOMST','IS','BÅT'],['baat','blomst','sol','is','katt','fisk'].map(n=>pic(n)),[2,4,5,1,3,0])]),
pg('HVILKEN BOKSTAV MANGLER?','SKRIV','purple','SE PÅ BILDET. SKRIV BOKSTAVEN SOM MANGLER I ORDET.',[['sol','SO_','L'],['mus','M_S','U'],['hus','_US','H'],['bil','BI_','L'],['katt','KAT_','T'],['tre','TR_','E']].map(a=>miss(...a))),
pg('SKRIV BOKSTAVENE','SKRIV','sky','SPOR DE GRÅ BOKSTAVENE. SKRIV SELV PÅ RESTEN AV LINJA.',[...'SOLMAT'].map(t=>trace(t))),
pg('SKRIV ORDET','SKRIV','green','HVA ER DETTE? SKRIV ORDET I RUTENE – ÉN BOKSTAV I HVER.',words(['sol','bil','mus','baat','fisk'])),
pg('LES OG TEGN','LES','orange','LES ORDA. TEGN DET DU LESER.',['EN SOL','EN KATT','ET RØDT EPLE','EN STOR FISK'].map(t=>draw(t))),
pg('FINN ORDET','LES','teal','SE PÅ BILDET. LES ORDA OG TRYKK PÅ DET SOM PASSER.',[['katt','KATT KAKE HATT',0],['sol','SAL SOL STOL',1],['hus','HUS MUS HALL',0],['fisk','FIN FISK FILT',1]].map(([n,o,a])=>P(pic(n,'xl'),o.split(' '),a))),
pg('MIN FØRSTE SETNING','LES','coral','LES SETNINGEN. SE PÅ BILDET. SKRIV ORDET SOM MANGLER.',[['sol','EN'],['katt','EN'],['hus','ET']].map(([n,e])=>L(pic(n,'xl')+`<div class="sent"><span>JEG</span><span>SER</span><span>${e}</span><span class="word">${slots(W[n].length)}.</span></div>`,W[n])),'JEG SER EN SOL.'),
pg('SMÅ BOKSTAVER','STREKK','purple','NÅ KAN DU PRØVE SMÅ BOKSTAVER! SPOR OG SKRIV.',[...'solmat'].map(t=>trace(t))),
pg('LAG DITT EGET','UTFORSK','teal','NÅ ER DET DIN TUR! TEGN, SKRIV OG LAG SELV.',[draw('TEGN NOE DU LIKER – OG SKRIV ORDET'),trace('',{h:'SKRIV NAVNET DITT'}),draw('TEGN FAVORITTBOKSTAVEN DIN STOR')])];

/* ================= BOKSTAVREISEN 2 ================= */
const lo=n=>({sol:'sol',hus:'hus',katt:'katt',fisk:'fisk',mus:'mus',baat:'båt',stol:'stol',sno:'snø',fly:'fly',klokke:'klokke',brod:'brød',frosk:'frosk'}[n]);
const mm=(l,r,hi)=>match(l.map(n=>hi?`<span class="lw"><i>${lo(n).slice(0,2)}</i>${lo(n).slice(2)}</span>`:`<span class="lw">${lo(n)}</span>`),r.map(n=>pic(n)),l.map(n=>r.indexOf(n)));
const b2=[
pg('LES SMÅ BOKSTAVER','LES','teal','NÅ MED SMÅ BOKSTAVER! LES ORDET OG TEGN STREK TIL BILDET.',[mm(['sol','hus','katt','fisk','mus','baat'],['baat','katt','sol','mus','fisk','hus'])]),
pg('VOKALER','LYTT','coral','HVERT ORD HAR EN VOKAL. TRYKK PÅ VOKALEN I HVERT ORD.',[['katt','a'],['tre','e'],['bil','i'],['sol','o'],['hus','u'],['baat','å']].map(([n,v])=>({k:'multi',t:v,l:n==='tre'||n==='bil'?W[n].toLowerCase():lo(n),h:sayPic(n),vok:1})),'VOKALENE: <b>a e i o u y æ ø å</b><br>I ORDET sol ER <b>o</b> VOKALEN.'),
pg('TO LYDER FØRST','LES','purple','NOEN ORD BEGYNNER MED TO LYDER (kl, st, br). LES OG TEGN STREK.',[mm(['stol','sno','fly','klokke','brod','frosk'],['frosk','stol','brod','sno','klokke','fly'],1)]),
pg('TREKK SAMMEN','LES','sky','SI HVER LYD OG DRA SAMMEN TIL ET LANGT ORD. TRYKK PÅ RIKTIG BILDE.',[['STOL','bil','stol',1],['GLASS','glass','kopp',0],['BRØD','brod','kake',0],['KLOKKE','frosk','klokke',1]].map(([w,a,b,i])=>P(`<div class="word">${bx(w)}</div>`,[pic(a),pic(b)],i,{big:1}))),
pg('DOBBEL KONSONANT','SKRIV','green','NOEN ORD HAR DOBBEL KONSONANT. SKRIV DEN DOBLE BOKSTAVEN.',[['katt','KA__','TT'],['hatt','HA__','TT'],['ball','BA__','LL'],['glass','GLA__','SS'],['kopp','KO__','PP'],['nokkel','NØ__EL','KK']].map(a=>miss(...a))),
pg('ORDFAMILIER','LES','orange','SAMME SLUTT, NY START! SKRIV BOKSTAVEN SOM MANGLER FORAN.',[['hus','_us','h'],['mus','_us','m'],['katt','_att','k'],['hatt','_att','h'],['sol','_ol','s'],['stol','__ol','st']].map(a=>miss(...a,{pad:'abc2'})),'h + us = HUS, m + us = MUS'),
pg('LES SETNINGEN','LES','teal','LES HELE SETNINGEN. TRYKK PÅ BILDET SOM PASSER.',[['Det er en gul sol.','sol','maane',0],['Frosken er grønn.','frosk','fisk',0],['Jeg har en rød kopp.','kopp','glass',0],['Det er et stort fly.','fly','bil',0]].map(([t,a,b,i],n)=>n%2?P(`<p class="st">${t}</p>`,[pic(b),pic(a)],1-i,{big:1}):P(`<p class="st">${t}</p>`,[pic(a),pic(b)],i,{big:1}))),
pg('SANT ELLER USANT?','LES','coral','SE PÅ BILDET. LES SETNINGEN. ER DEN SANN?',[['sol','Det er en sol.',0],['katt','Det er en hund.',1],['fisk','Fisken kan svømme.',0],['fly','Det er en bil.',1],['frosk','Frosken er grønn.',0],['kopp','Det er et glass.',1]].map(([n,t,a])=>P(pic(n,'xl')+`<p class="st">${t}</p>`,TRUE,a))),
pg('BYGG EN SETNING','SKRIV','purple','ORDA STÅR I FEIL REKKEFØLGE. TRYKK PÅ DEM SÅ SETNINGEN BLIR RIKTIG.',[['sol','sol en Jeg ser','Jeg ser en sol'],['frosk','grønn er Frosken','Frosken er grønn'],['kopp','kopp en Det er','Det er en kopp']].map(([p,w,a])=>({k:'order',p,w:w.split(' '),a})),'sol / en / Jeg / ser → Jeg ser en sol.'),
pg('STOR BOKSTAV OG PUNKTUM','LES','green','STOR BOKSTAV FØRST, PUNKTUM SIST. TRYKK PÅ DEN SOM ER SKREVET RIKTIG.',[['Jeg ser en sol.','jeg ser en sol',0],['katten er svart','Katten er svart.',1],['Det er en frosk.','det er en frosk',0],['vi har en bil','Vi har en bil.',1]].map(([a,b,i])=>P('<p class="q">HVILKEN ER RIKTIG?</p>',[a,b],i,{big:1,txt:1}))),
pg('ORD JEG KAN','LES','orange','DISSE SMÅORDA MØTER DU OFTE. LES DEM – OG FINN ORDET SOM PASSER.',[{k:'listen',c:'jeg er og en et på det har kan ser'.split(' ').map(w=>[`<span class="lw">${w}</span>`,w])},P('<p class="st"><u></u> ser en sol.</p>',['Jeg','Er','Og','Et'],0,{txt:1}),P('<p class="st">Katten <u></u> svart.</p>',['på','er','jeg','en'],1,{txt:1}),P('<p class="st">Jeg <u></u> en kopp.</p>',['og','et','har','på'],2,{txt:1})]),
pg('LES OG SVAR','LES','teal','LES DEN LILLE TEKSTEN. TRYKK PÅ DET RIKTIGE SVARET.',[P(pic('rodball','xl')+'<p class="st">Per har en rød ball. Han spiller med ballen.</p><p class="q2">Hvilken farge har ballen?</p>',['rød','blå','grønn'],0,{txt:1}),P(pic('frosk','xl')+'<p class="st">Det er en frosk i dammen. Frosken hopper høyt.</p><p class="q2">Hva gjør frosken?</p>',['sover','hopper','svømmer'],1,{txt:1})]),
pg('SKRIV ORDET','SKRIV','coral','HVA ER DETTE? SKRIV ORDET I RUTENE. FØRSTE BOKSTAV ER HINT.',words(['stol','sno','frosk','glass','klokke'])),
pg('LES OG TEGN','LES','purple','LES SETNINGEN. TEGN DET DU LESER.',['En gul sol og et grønt tre.','En katt på en rød stol.','Tre fisker i vannet.','En frosk og en blomst.'].map(t=>draw(t))),
pg('SKRIV EN SETNING','SKRIV','sky','SE PÅ BILDET. FULLFØR SETNINGEN. HUSK STOR BOKSTAV OG PUNKTUM.',[['sol','Jeg ser en …'],['katt','Katten er …'],['frosk','Frosken kan …']].map(([p,h])=>trace('',{p,h})).concat(trace('',{h:'SKRIV EN SETNING DU FINNER PÅ HELT SELV'}))),
pg('LAG DITT EGET','UTFORSK','teal','NÅ ER DET DIN TUR! TEGN, OG SKRIV EN SETNING OM DET.',[draw('TEGN NOE DU LIKER'),trace('',{h:'SKRIV EN SETNING OM TEGNINGEN DIN'}),trace('',{h:'SKRIV TRE ORD DU KAN LESE'})])];

/* ================= KRYSSORD ================= */
const CMSG='SE PÅ BILDET. SKRIV ORDET INN I RUTENE.';
const cw=(c,i,l)=>pg(c[0],'KRYSSORD',l,CMSG,[{k:'cross',w:c[1]}]);
const ws=(w,l)=>pg(w[0],'ORDSØK',l,'FINN ORDA I RUTENETTET. DRA FINGEREN OVER DEM'+(w[0].endsWith('4')?' (OGSÅ PÅ SKRÅ!)':'')+'.',[{k:'ws',w:w[1],g:w[2],p:w[3]}]);
const K=D.k1,S=D.ws;
const code=(p,a)=>L(`<div class="code">${p.map((n,i)=>`<div>${sayPic(n)}{${i}}</div>`).join('')}</div>`,a);
const k1=[pg('SLIK GJØR DU','SKRIV','coral','SE PÅ BILDET. SKRIV ORDET – ÉN BOKSTAV I HVER RUTE.',words(['sol','katt','hus'],{ghost:''})),
 cw(K[0],0,'coral'),ws(S[0],'teal'),cw(K[1],0,'sky'),cw(K[2],0,'green'),ws(S[1],'orange'),cw(K[3],0,'purple'),cw(K[4],0,'teal'),ws(S[2],'coral'),cw(K[5],0,'orange'),
 pg('KODEKRYSS','TENK','purple','SKRIV FØRSTE BOKSTAV I HVERT BILDE. HVILKET ORD BLIR DET?',[code(['hus','eple','sol','tre'],'HEST'),code(['mus','is','sol'],'MIS')]),
 cw(K[6],0,'sky'),
 pg('LES OG SKRIV','LES','green','LES SPORET. HVILKET ORD ER DET? SKRIV DET I RUTENE.',[['DEN SIER MJAU.','KATT'],['DEN LYSER OM DAGEN.','SOL'],['DU BOR I DET.','HUS'],['DEN SVØMMER I VANNET.','FISK'],['DEN HAR FIRE HJUL.','BIL']].map(([t,w])=>L(story(t)+`<div class="word">${slots(w.length)}</div>`,w))),
 ws(S[3],'purple'),cw(K[7],0,'coral')];
const k2=D.k2.map((c,i)=>cw(c,i,PAL[i%6]));

/* ================= FARGEREISEN ================= */
const COL=window.COL;
const colPg=(c,i)=>pg(c[1],'FARGELEGG',PAL[(i+5)%6],'FARGELEGG BILDET AKKURAT SOM DU VIL!',[{k:'col',c:COL.indexOf(c)}]);
const f1=COL.filter(c=>c[2]===1).map(colPg),f2=COL.filter(c=>c[2]===2).map(colPg);
const f3=['TEGN DEG SELV','TEGN FAMILIEN DIN','TEGN FAVORITTDYRET DITT','TEGN NOE SOM FLYR','TEGN EN DRØM','TEGN HVA DU VIL'].map((t,i)=>pg(t,'TEGN',PAL[(i+5)%6],'HER BESTEMMER DU ALT SELV!',[draw(t)]));


/* ================= MINI (4–5 ÅR) – Robo leser oppgaven høyt ================= */
const re=(n,a,b)=>[A[n][0],A[n][1].split(a).join(b)];
A.bsirkel=re('sirkel','#ff6f5e','#46beea');A.gfirkant=re('firkant','#46beea','#4fbc67');A.gtrekant=re('trekant','#ffc02e','#4fbc67');A.lstjerne=re('stjerne','#ffc02e','#8c7be6');A.rektangel=['-22 -22 44 44','<rect x="-19" y="-11" width="38" height="22" rx="1.5" fill="#8c7be6" stroke="#2c2c46" stroke-width="2"/>'];
Object.assign(W,{sirkel:'SIRKEL',firkant:'FIRKANT',trekant:'TREKANT',rektangel:'REKTANGEL'});
const siz=(n,s)=>`<span class="siz" style="--z:${s}">${pic(n)}</span>`;
const prow=l=>`<div class="pat">${l.map(n=>pic(n)).join('')}<b class="sporsmal">?</b></div>`;
const cnt=(n,k,o)=>P(objs(n,k,1),o.map(String),o.indexOf(k));
const bsp=n=>[`${pic(n)}<span>${W[n]}</span>`,W[n].toLowerCase()];
const scene='<svg class="scene" viewBox="0 0 300 190"><rect width="300" height="190" rx="14" fill="#def3e2"/><g fill="#fff" stroke="#2c2c46" stroke-width="3" stroke-linejoin="round"><circle cx="42" cy="40" r="22"/><rect x="92" y="84" width="84" height="84"/><path d="M84 84L134 30L184 84z"/><rect x="119" y="110" width="30" height="30"/><path d="M222 100L194 168H250z"/><path d="M266 112L242 168H290z"/><circle cx="232" cy="48" r="20"/></g></svg>';
const tm=[
pg('TELL TIL 3','TELL','teal','TELL TINGENE. FARGELEGG EN RUTE FOR HVER TING.',[['eple1',1],['stjerne',2],['ball',3]].map(([p,n])=>({k:'ten',n,m:5,h:objs(p,n)}))),
pg('TALLENE 1 TIL 5','TALL','coral','DETTE ER TALLENE. TRYKK PÅ DEM OG TELL PRIKKENE.',[{k:'listen',big:1,c:['én','to','tre','fire','fem'].map((w,i)=>[`<b>${i+1}</b>${dice(i+1)}`,w])}]),
pg('TELL TIL 5','TELL','sky','TELL TINGENE. TRYKK PÅ TALLET SOM PASSER.',[cnt('eple1',4,[3,4,5]),cnt('fisk1',2,[1,2,3]),cnt('stjerne',5,[4,5,6]),cnt('blomst1',3,[2,3,4])]),
pg('HVOR MANGE PRIKKER?','SE','purple','SE PÅ TERNINGEN. HVOR MANGE PRIKKER? TRYKK PÅ TALLET.',[[2,[1,2,3]],[5,[4,5,6]],[3,[2,3,4]],[4,[3,4,5]]].map(([n,o])=>P(dice(n),o.map(String),o.indexOf(n)))),
pg('FLEST','SE','orange','TRYKK PÅ GRUPPEN MED FLEST TING.',[['eple1',2,4],['stjerne',5,3],['ball',3,4]].map(([p,a,b])=>P('',[objs(p,a),objs(p,b)],a>b?0:1,{big:1}))),
pg('LIKE MANGE','SE','green','TEGN STREK MELLOM GRUPPENE MED LIKE MANGE.',[match([['eple1',2],['stjerne',4],['ball',3]].map(x=>objs(...x)),[['blomst1',3],['fisk1',2],['ballong',4]].map(x=>objs(...x)),[1,2,0])]),
pg('HVA MANGLER?','TALL','teal','HVILKET TALL MANGLER? SI DET OG SKRIV DET.',[F(chain([1,2,3,null,5]),4),F(chain([null,2,3,4]),1),F(chain([2,3,4,null]),5)]),
pg('TELL TIL 10','TELL','coral','TELL TINGENE OPP TIL 10. TRYKK PÅ TALLET SOM PASSER.',[cnt('eple1',7,[6,7,8]),cnt('stjerne',10,[9,10,8]),cnt('ball',8,[7,8,9])]),
pg('PRIKK TIL PRIKK','TEGN','sky','TRYKK PÅ PRIKKENE FRA 1 TIL 10. HVA BLIR DET?',[{k:'prikk',p:R(10,i=>{const a=Math.PI/2-i*Math.PI/5,r=i%2?42:100;return[Math.round(120+r*Math.cos(a)),Math.round(120-r*Math.sin(a))]}),n:'EN STJERNE!'}]),
pg('SPOR TALLENE','SKRIV','purple','KJØR FINGEREN OVER TALLENE. START PÅ DEN GRØNNE PRIKKEN.',[...'12345'].map(t=>trace(t))),
pg('FORMER','SE','orange','DETTE ER FORMENE. TRYKK PÅ DEM OG SI NAVNET.',[{k:'listen',big:1,c:['sirkel','firkant','trekant','rektangel'].map(bsp)}]),
pg('TELL FORMENE','TELL','green','HVOR MANGE AV HVER FORM? TELL OG SKRIV TALLET.',[F(scene+`<div class="te">${['sirkel','firkant','trekant'].map((n,i)=>`<label>${pic(n)}{${i}}</label>`).join('')}</div>`,[2,2,3])]),
pg('MØNSTER','SE','teal','HVA KOMMER ETTER? TRYKK PÅ DEN SOM MANGLER.',[[['sirkel','firkant'],0],[['gtrekant','stjerne'],0],[['lstjerne','hjerte'],0]].map(([[a,b],i])=>P(prow([a,b,a,b]),[pic(b),pic(a)],1))),
pg('STOR OG LITEN','SE','coral','TRYKK PÅ DEN STØRSTE TINGEN.',[['stjerne',[16,30,22]],['sirkel',[34,20,26]],['hjerte',[22,30,16]]].map(([n,z])=>P('',z.map(v=>siz(n,v)),z.indexOf(Math.max(...z)),{big:1}))),
pg('TEGN OG TELL','TEGN','sky','TEGN SÅ MANGE PRIKKER SOM TALLET VISER.',[3,5,2,4].map(n=>({k:'ten',n}))),
pg('LAG DITT EGET','TEGN','purple','NÅ BESTEMMER DU! TEGN TING OG TELL DEM SAMMEN.',[draw('TEGN TING DU LIKER – OG TELL HVOR MANGE'),trace('',{h:'SKRIV TALLENE DU KAN'})])];

const ph=n=>`<span class="mini2">${pic(n)}</span>`;
const bm=[
pg('PAR SOM PASSER','SE','teal','TEGN STREK MELLOM BILDENE SOM ER LIKE.',[match(['sol','katt','fisk'].map(n=>pic(n)),['katt','fisk','sol'].map(n=>pic(n)),[2,0,1])]),
pg('SPOR STREKEN','SPOR','sky','KJØR FINGEREN LANGS PRIKKENE. START PÅ DEN GRØNNE.',[['mus','ost','rett'],['fisk','baat','bolge'],['bil','tre','sikk']].map(([a,b,w])=>trace('',{path:w,h:ph(a)+'→'+ph(b),say:`Hjelp ${{mus:'musa',fisk:'fisken',bil:'bilen'}[a]} fram til ${{ost:'osten',baat:'båten',tre:'treet'}[b]}. Kjør fingeren langs prikkene.`}))),
pg('HVA KOMMER ETTER?','SE','purple','HVA KOMMER ETTER? TRYKK PÅ DEN SOM MANGLER.',[['sirkel','bsirkel'],['gfirkant','trekant'],['lstjerne','hjerte']].map(([a,b],i)=>i%2?P(prow([a,b,a,b]),[pic(b),pic(a)],1):P(prow([a,b,a,b]),[pic(a),pic(b)],0))),
pg('HVA PASSER IKKE?','SE','orange','TRYKK PÅ DET SOM IKKE PASSER.',[[['sol','sol','maane','sol'],2],[['fisk','fisk','fisk','baat'],3],[['eple','ball','eple','eple'],1]].map(([l,a])=>P('',l.map(n=>pic(n)),a,{big:1}))),
pg('HVA RIMER?','LYTT','teal','HVILKE BILDER RIMER? TEGN STREK MELLOM DEM.',[match(['katt','mus','is'].map(wcard),['hus','gris','hatt'].map(wcard),[2,0,1])],'KATT OG HATT RIMER – DE SLUTTER LIKT.'),
pg('KLAPP ORDET','LYTT','coral','KLAPP ORDET. HVOR MANGE KLAPP BLE DET?',[['sol',1],['kake',2],['bil',1],['eple',2],['maane',2],['ball',1]].map(([n,a])=>P(sayPic(n)+`<p class="wd">${W[n]}</p>`,['<span class="kl"><i></i></span>','<span class="kl"><i></i><i></i></span>'],a-1,{say:`${W[n].toLowerCase()}. Klapp ordet. Hvor mange klapp ble det?`})),pic('kake')+'KA–KE = 2 KLAPP = 2 PRIKKER.'),
pg('SPOR MØNSTER','SPOR','sky','KJØR FINGEREN OVER MØNSTERET.',['pinner','bolge','sikk','buer'].map(w=>trace('',{path:w}))),
pg('STARTER LIKT?','LYTT','purple','HVA STARTER PÅ SAMME LYD? TRYKK PÅ DET RIKTIGE.',[['mus',['sol','maane','katt']],['bil',['hus','baat','eple']],['kake',['tre','katt','is']]].map(([n,o])=>P(sayPic(n),o.map(x=>pic(x)),1,{say:`Hva starter likt som ${W[n].toLowerCase()}? Er det ${o.map(x=>W[x].toLowerCase()).join(', ')}?`})),'MUS OG MÅNE STARTER LIKT – MMM.'),
pg('STARTER PÅ B','LYTT','coral','SI BBB. TRYKK PÅ ALT SOM STARTER PÅ B-LYDEN.',[{k:'multi',t:'B',ps:['bil','sol','baat','katt','ball','eple']}]),
pg('FINN ALLE S','SE','teal','FINN BOKSTAVEN S. TRYKK PÅ ALLE DU SER!',[{k:'multi',t:'S',l:'SAMSOTSEASOSRSIESAOSSOMST'}]),
pg('LIKE BOKSTAVER','SE','orange','TEGN STREK MELLOM BOKSTAVENE SOM ER LIKE.',[match([...'AMSO'],[...'SOAM'],[2,3,0,1])]),
pg('SPOR BOKSTAVER','SPOR','purple','KJØR FINGEREN OVER BOKSTAVENE. START PÅ PRIKKEN.',[...'LOIS'].map(t=>trace(t))),
pg('NAVNET DITT','TEGN','coral','HVILKEN BOKSTAV STARTER NAVNET DITT MED? TEGN DEN STOR!',[draw('TEGN BOKSTAVEN DIN STOR')]),
pg('BILDE OG BOKSTAV','LYTT','teal','SI ORDET. HVILKEN BOKSTAV STARTER DET PÅ? TEGN STREK.',[match(['sol','maane','ball','fisk'].map(wcard),[...'FSMB'],[1,2,3,0])]),
pg('TEGN OG KLAPP','TEGN','purple','TEGN NOE DU LIKER. SI ORDET OG KLAPP DET!',[draw('TEGN NOE DU LIKER')]),
pg('LAG DITT EGET','TEGN','coral','NÅ BESTEMMER DU! TEGN AKKURAT DET DU VIL.',[draw('TEGN HVA DU VIL'),trace('',{h:'SKRIV NAVNET DITT'})])];

const FAM=[['RETTE STREKER','LIT'],['FLERE RETTE STREKER','HEF'],['RUNDE BOKSTAVER','OCGS'],['BUER','UJ'],['STREK OG BUE','DPBR'],['SKRÅSTREKER','AVM'],['FLERE SKRÅSTREKER','NKY'],['DE VANSKELIGE','WXZQ'],['DE NORSKE','ÆØÅ']];
const bn=FAM.map(([t,l],i)=>pg(t,'SKRIV',PAL[i%6],'START PÅ DEN GRØNNE PRIKKEN OG FØLG PILEN. SKRIV SÅ SELV!',[...l].map(x=>trace(x)))).concat([
 pg('SKRIV ORD','SKRIV','orange','SPOR ORDET. SKRIV DET SÅ SELV.',['SOL','IS','MUS'].map(w=>trace(w,{h:ph({SOL:'sol',IS:'is',MUS:'mus'}[w])}))),
 pg('NAVNET MITT','SKRIV','purple','NÅ KAN DU SKRIVE NAVNET DITT!',[trace('',{h:'SKRIV NAVNET DITT'}),draw('TEGN DEG SELV')])]);

window.BOOKS=[
{id:'t1',ser:'tall',n:'TALLREISEN',s:'TALL TIL 10 OG LITT TIL',ic:['5','3','9'],pages:t1,dip:'SOM HAR FULLFØRT HELE TALLREISEN'},
{id:'t2',ser:'tall',n:'PLUSS OG MINUS',s:'HEFTE 2',ic:['+','−','='],pages:t2,dip:'SOM KAN MANGE LURE REGNETRIKS'},
{id:'s1',ser:'tall',n:'SUDOKU 1',s:'FIGURER, 4×4 OG 6×6',ic:['1','2','3'],pages:sudPages(D.s1,{4:2,6:1}),dip:'SOM HAR LØST 24 SUDOKU MED LOGIKK'},
{id:'s2',ser:'tall',n:'SUDOKU 2',s:'4×4 OG 6×6',ic:['4','5','6'],pages:sudPages(D.s2,{4:4,6:2}),dip:'SOM HAR LØST 40 SUDOKU MED GOD LOGIKK'},
{id:'s3',ser:'tall',n:'SUDOKU 3',s:'6×6 OG 9×9',ic:['7','8','9'],pages:sudPages(D.s3,{6:2,9:1},1),dip:'SOM HAR LØST STORE SUDOKU MED GOD LOGIKK'},
{id:'s4',ser:'tall',n:'SUDOKU 4',s:'9×9',ic:['9','×','9'],pages:sudPages(D.s4,{9:1}),dip:'SOM HAR LØST 16 STORE SUDOKU'},
{id:'m1',ser:'tall',n:'MATTENØTTER 1',s:'PLUSS TIL 10',ic:['@sol','+','@fisk'],pages:nutPages(D.m1,()=>'LIKE BILDER ER VERDT DET SAMME. START MED DE TO LIKE BILDENE!'),dip:'SOM HAR KNEKT 64 MATTENØTTER'},
{id:'m2',ser:'tall',n:'MATTENØTTER 2',s:'PLUSS TIL 20',ic:['@katt','+','@ball'],pages:nutPages(D.m2,p=>p<=4?'LIKE BILDER ER VERDT DET SAMME. START MED DE TO LIKE BILDENE!':'FINN FØRST RADEN MED TO LIKE BILDER – DEN KAN STÅ HVOR SOM HELST!'),dip:'SOM HAR KNEKT 64 STORE MATTENØTTER'},
{id:'m3',ser:'tall',n:'MATTENØTTER 3',s:'PLUSS OG MINUS',ic:['@gris','−','@sopp'],pages:nutPages(D.m3,p=>p<=4?'NOEN RADER ER MINUS. SE GODT PÅ TEGNET!':'FINN RADEN MED TO LIKE BILDER. SE GODT PÅ PLUSS OG MINUS!'),dip:'SOM HAR KNEKT 64 MATTENØTTER MED MINUS'},
{id:'b1',ser:'bok',n:'BOKSTAVREISEN',s:'LESING OG SKRIVING',ic:['A','b','S'],pages:b1,dip:'SOM KAN LYTTE, LESE OG SKRIVE BOKSTAVER OG ORD'},
{id:'b2',ser:'bok',n:'ORD OG SETNINGER',s:'HEFTE 2',ic:['or','d','.'],pages:b2,dip:'SOM KAN LESE OG SKRIVE ORD OG HELE SETNINGER'},
{id:'k1',ser:'bok',n:'KRYSSORD OG ORDLEK',s:'BILDEKRYSSORD OG ORDSØK',ic:['K','R','Y'],pages:k1,dip:'SOM HAR LØST KRYSSORD, ORDSØK OG ORDGÅTER'},
{id:'k2',ser:'bok',n:'STORE KRYSSORD',s:'7–9 ORD I HVERT',ic:['@hund','S','@fly'],pages:k2,dip:'SOM HAR LØST 16 STORE KRYSSORD'},
{id:'tm',ser:'mini',n:'TELLE OG TALL',s:'TALLREISEN MINI',ic:['1','2','3'],pages:tm,les:1,dip:'SOM KAN TELLE, SE MENGDER OG KJENNE TALLENE'},
{id:'bm',ser:'mini',n:'LYDER OG BOKSTAVER',s:'BOKSTAVREISEN MINI',ic:['@sol','S','@mus'],pages:bm,les:1,dip:'SOM HAR LEKT MED LYDER OG MØTT SINE FØRSTE BOKSTAVER'},
{id:'bn',ser:'mini',n:'SKRIVE BOKSTAVENE',s:'BOKSTAVREISEN MINI 2',ic:['L','O','Å'],pages:bn,les:1,dip:'SOM KAN SKRIVE BOKSTAVENE FRA A TIL Å'},
{id:'f1',ser:'farge',n:'FARGEREISEN 1',s:'FEM BILDER',ic:['@sommer'],pages:f1,dip:'SOM HAR FARGELAGT ALLE BILDENE'},
{id:'f2',ser:'farge',n:'FARGEREISEN 2',s:'ATTEN BILDER',ic:['@katt'],pages:f2,dip:'SOM HAR FARGELAGT 18 BILDER'},
{id:'f3',ser:'farge',n:'TEGN FRITT',s:'SEKS BLANKE ARK',ic:['@robo'],pages:f3,dip:'SOM HAR TEGNET SEKS EGNE BILDER'}];
BOOKS.forEach(b=>{if(b.id[0]==='m')b.pages.forEach((p,i)=>{p.x=nutEx;p.xc=i>0})});
window.SERIES={tall:['TALLREISEN','teal'],bok:['BOKSTAVREISEN','coral'],mini:['MINI FOR DE MINSTE','orange'],farge:['FARGEREISEN','purple']};
window.H={pic,ten,clock,W,R,sayPic};
})();
