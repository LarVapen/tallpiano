"""Spiller inn alt Robo leser høyt: ett mp3-klipp per tekst i lyd/, og lista lyd.js.
   pip install piper-tts sherpa-onnx ; ffmpeg
   Stemme:       github.com/k2-fsa/sherpa-onnx/releases → tts-models/vits-piper-no_NO-talesyntese-medium.tar.bz2 (datasett fra Språkbanken, CC0)
   Talegjenkjenner (kontroll): samme sted → asr-models/sherpa-onnx-whisper-turbo.tar.bz2
   python3 verktoy/tekster.py <adresse> /tmp/alle.json && python3 verktoy/lag_lyd.py /tmp/alle.json <mappe med modellene> [--alt]
   Uten --alt lages bare klipp som mangler. Øk V i sw.js etterpå."""
import sys,json,re,os,hashlib,subprocess,glob
import numpy as np, sherpa_onnx
from piper import PiperVoice,SynthesisConfig
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.join(H,'verktoy'))
from uttale import U
TEMPO,PAUSE=1.6,.85      # 1.0 er stemmens egen fart (ca. 220 ord/min). 1.6 og god pause mellom setningene er rolig nok for barn.
M=sys.argv[2]; V=PiperVoice.load(glob.glob(M+'/**/no_NO-talesyntese-medium.onnx',recursive=True)[0]); SR=V.config.sample_rate
d=os.path.dirname(glob.glob(M+'/**/turbo-encoder.int8.onnx',recursive=True)[0])+'/turbo-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='no',task='transcribe',num_threads=2)
TALL='null én to tre fire fem seks sju åtte ni ti elleve tolv tretten fjorten femten seksten sytten atten nitten tjue'.split()
U.update(bø='bˈœ',belyden='bˈeːˌlyːdən',ess='ˈɛsː',robo='rˈuːbʊ')
def tale(t):
    """skjermtekst -> det Robo sier"""
    t=re.sub(r'\(kl, st, br\)','',t); t=t.replace('(også på skrå!)','. også på skrå!').replace('bbb','bø, bø, bø').replace('b-lyden','belyden').replace('bokstaven s.','bokstaven ess.').replace('pluss- og','pluss, og')
    t=re.sub(r'hvert tall 1–(\d)',lambda m:f'hvert tall fra én til {TALL[int(m[1])]},',t).replace('×',' ganger ').replace(' – ',', ').replace(': ',', ').replace('…','')
    t=re.sub(r'\d+',lambda m:TALL[int(m[0])],t); return re.sub(r'\s+([,.!?])',r'\1',re.sub(r'\s+',' ',t)).replace(',,',',').strip()
def fon(s):
    p=''
    for k in re.findall(r'[a-zæøåé]+|[,.!?]|\s+|.',s):
        if k.isspace():p+=' '
        elif k in ',.!?':p+=k
        elif k.isalpha():p+=U.get(k) or ''.join(sum(V.phonemize(k),[])).strip()
        else:raise SystemExit(f'ukjent tegn {k!r} i {s!r}')
    return p if p[-1] in '.!?' else p+'.'
def ren(a,foran=.07,bak=.16):
    k=np.flatnonzero(np.abs(a)>.006); a=a[max(0,k[0]-int(SR*foran)):k[-1]+int(SR*bak)].copy(); n=int(SR*.012); a[:n]*=np.linspace(0,1,n); m=int(SR*.05); a[-m:]*=np.linspace(1,0,m); return a
def syn(p,ls):
    a=V.phoneme_ids_to_audio(V.phonemes_to_ids(list(p)),SynthesisConfig(length_scale=ls,noise_scale=.6,noise_w_scale=.65)); return np.asarray(a[0] if isinstance(a,tuple) else a,np.float32)
def setning(t):
    o=[]
    for s in re.findall(r'[^.!?]+[.!?]*',t):
        if s.strip():
            if o:o.append(np.zeros(int(SR*(PAUSE-.23)),np.float32))
            o.append(ren(syn(fon(s.strip()),TEMPO)))
    return np.concatenate(o)
def ord_(w,i):
    """Enkeltord blir utydelige alene. De sies etter en innledning, som klippes bort ved pausen."""
    if i%3==2:return ren(syn(fon(w),1.5))
    a=syn('ˈɔrda ˌɛːr, '+fon(w),1.5); n=int(SR*.02); e=np.array([np.sqrt(np.mean(a[j:j+n]**2)) for j in range(0,len(a)-n,n)]); still=e<.012; best=(0,0);j=0
    while j<len(still):
        if still[j]:
            k=j
            while k<len(still) and still[k]:k+=1
            if j>15 and k<len(still)-4 and k-j>=4 and not best[1]:best=(j,k)   # første pause etter innledningen, ikke lukkelyden inne i ordet
            j=k
        else:j+=1
    return ren(a[max(0,best[1]-3)*n:]) if best[1]-best[0]>=4 else None
INN=ren(syn('dˈeːta ˈɔrda ˌɛːr.',1.4))
def hor(a):
    z=np.zeros(SR//2,np.float32);s=R.create_stream();s.set_option('max_tokens_per_second','8');s.accept_waveform(SR,np.concatenate([z,a,z]));R.decode_stream(s);return s.result.text.strip()
def rens(s):return [TALL[int(w)].replace('é','e') if w.isdigit() and int(w)<21 else w for w in re.sub(r'[^a-zæøå0-9 ]',' ',s.lower().replace('é','e').replace('epple','eple')).split()]
def feil(a,b):
    a,b=rens(a),rens(b);b=b[:len(a)+1];D=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=D[:];D[0]=i
        for j,y in enumerate(b,1):D[j]=min(p[j]+1,D[j-1]+1,p[j-1]+(x!=y))
    return D[-1]
def niva(a):
    v=a[np.abs(a)>.01]; return np.clip(a*min(.18/np.sqrt(np.mean(v**2)),.92/np.abs(a).max()),-1,1)
def main():
    T=json.load(open(sys.argv[1])); L=os.path.join(H,'lyd'); os.makedirs(L,exist_ok=True); lj=os.path.join(H,'lyd.js')
    try:har=json.loads(open(lj).read().split('=',1)[1].rstrip(';\n'))
    except Exception:har={}
    if '--alt' in sys.argv:har={}
    ut={};tid=n=0
    for t in T:
        if t in har and os.path.exists(f'{L}/{har[t]}.mp3'):ut[t]=har[t];continue
        s=tale(t);ett=len(s.split())==1;best=None
        for i in range(12 if ett else int(os.environ.get('FORSOK',4))):
            a=ord_(s,i) if ett else setning(s)
            if a is None:continue
            h=hor(np.concatenate([INN,np.zeros(int(SR*.3),np.float32),a]) if ett else a); f=(0 if rens(h)[-1:]==rens(s) else 1) if ett else feil(s,h)
            if best is None or f<best[0]:best=(f,a,h)
            if f==0:break
        f,a,h=best;w=f'/tmp/lydklipp.wav';a=niva(a);subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','48k','-map_metadata','-1','/tmp/lydklipp.mp3'],input=a.astype(np.float32).tobytes(),check=True)
        b=open('/tmp/lydklipp.mp3','rb').read();navn=hashlib.sha1(b).hexdigest()[:10];open(f'{L}/{navn}.mp3','wb').write(b);ut[t]=navn;tid+=len(a)/SR;n+=len(s.split())
        print(f'{f} {len(a)/SR:.2f}s | {s} | {h}',flush=True)
        open(lj,'w').write('window.LYD='+json.dumps(ut,ensure_ascii=False,separators=(',',':'))+';\n')
    open(lj,'w').write('window.LYD='+json.dumps(ut,ensure_ascii=False,separators=(',',':'))+';\n')
    for x in os.listdir(L):
        if x[:-4] not in set(ut.values()):os.remove(f'{L}/{x}')
    print(f'{len(ut)} klipp, {tid:.0f} s nytt, {n/max(tid,1)*60:.0f} ord/min, {sum(os.path.getsize(f"{L}/{x}") for x in os.listdir(L))/1e6:.1f} MB')
main()
