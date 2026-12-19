// Uavhengig kontroll: regner ut alle regnestykker på nytt fra teksten, ikke fra fasiten.
const path=require('path').resolve(__dirname,'..');global.window=global;for(const f of['data','art','books'])require(path+'/'+f+'.js');
const fs=require('fs');let eqs=0,bad=[],oth={};const strip=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/−/g,'-').replace(/\s+/g,' ');
const ev=s=>Function('return '+s)();
for(const b of BOOKS)b.pages.forEach((p,pi)=>p.i.forEach((it,ii)=>{const id=`${b.id} ${pi+1}.${ii+1}`;
 if(it.k==='fill'&&it.pad==='num'&&!it.own&&!it.free){let t=strip(it.h).replace(/\{(\d+)\}/g,(_,i)=>it.a[i]);const m=t.match(/\d+(?: [+-] \d+)+ = \d+/g)||[];m.forEach(e=>{eqs++;const[l,r]=e.split(' = ');if(ev(l)!==+r)bad.push([id,e])});
  const row=t.match(/^ ?(?:HOPP MED \d+( VIDERE)?: |\+ \d+ |- \d+ )?((?:\d+ › )+\d+)/);if(row){const a=row[2].split(' › ').map(Number),d=a[1]-a[0];eqs++;if(a.some((x,i)=>i&&x-a[i-1]!==d))bad.push([id,a])}
  const n=(it.h.match(/class="ob /g)||[]).length;if(n&&it.a.length===1&&!m.length&&!it.say){eqs++;if(n!=it.a[0])bad.push([id,'telling',n,it.a])}
  if(/class="bond"/.test(it.h)){const B=[...it.h.matchAll(/class="b\d">(.*?)<\/b>/g)].map(x=>+x[1].replace(/\{(\d+)\}/,(_,i)=>it.a[i]));eqs++;if(B[0]!==B[1]+B[2])bad.push([id,B])}
  if(/class="nline"/.test(it.h)){const N=t.trim().split(' ').map(Number);eqs++;if(N.some((x,i)=>i&&x!==N[i-1]+1))bad.push([id,N])}
  if(/class="pyr"/.test(it.h)){const R=it.h.match(/<div>(?:(?:<b>\d+<\/b>)|\{\d+\})+<\/div>/g).map(r=>[...r.matchAll(/<b>(\d+)<\/b>|\{(\d+)\}/g)].map(x=>+(x[1]||it.a[x[2]])));eqs++;for(let i=0;i<R.length-1;i++)R[i].forEach((v,j)=>{if(v!==R[i+1][j]+R[i+1][j+1])bad.push([id,'pyramide',R])})}}
 else if(it.k==='pick'&&it.o[0]==='SANT'&&/\d/.test(strip(it.h))){eqs++;const[l,r]=strip(it.h).trim().split(' = ');if((ev(l)===ev(r))!==(it.a===0))bad.push([id,it.h])}
 else if(it.k==='pick'&&/□/.test(it.h)){eqs++;const[x,y]=strip(it.h).match(/(\d+) □ (\d+)/).slice(1).map(Number);if((x>y)!==(it.a===0))bad.push([id])}
 else if(it.k==='pick'&&it.o[0]==='PARTALL'){eqs++;if(+strip(it.h).match(/\d+/)[0]%2!==it.a)bad.push([id])}
 else if(it.k==='nut'){const[s,v,r,q]=it.d;eqs++;[...r,q].forEach(([x,o,y,z])=>{if(v[x]+o*v[y]!==z)bad.push([id])})}
 else if(it.k==='sud'){eqs++;const N=it.N,[R,C]={4:[2,2],6:[2,3],9:[3,3]}[N],U={};[...it.s].forEach((x,i)=>{const r=i/N|0,c=i%N;for(const k of['r'+r,'c'+c,'b'+(r/R|0)+(c/C|0)])(U[k]=U[k]||new Set()).add(x)});if(Object.values(U).some(u=>u.size!==N))bad.push([id])}
 else if(it.k==='match'&&b.id==='b2'){}
 }));
console.log('kontrollert',eqs,'· feil:',bad.length?JSON.stringify(bad):'ingen');
