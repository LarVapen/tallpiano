"""Spiller inn tekstene Robo leser høyt: ett mp3-klipp per tekst i lyd/, og lista lyd.js. Bare tekster som mangler klipp blir spilt inn.

   pip install torch==2.9.1 voxcpm==2.0.3 sherpa-onnx soundfile   (eget miljø), ffmpeg
   Talegjenkjenner: github.com/k2-fsa/sherpa-onnx/releases → asr-models/sherpa-onnx-whisper-turbo.tar.bz2
   python3 verktoy/tekster.py <adresse> /tmp/alle.json
   python3 verktoy/lag_lyd.py /tmp/alle.json <mappa til sherpa-onnx-whisper-turbo>
   Øk V i sw.js etterpå.

Stemmen er laget med VoxCPM2 (Apache 2.0) ut fra en beskrivelse, ikke et opptak av en ekte person. stemme/robo.flac er
referansen: alle klipp lages fra den, så nye tekster får samme stemme og tempo. Trenger 8 GB minne og ca. 30 s per klipp uten GPU."""
import sys,os,re,json,glob,time,hashlib,subprocess
import numpy as np, soundfile as sf
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ARB=os.environ.get('ARBEID','/tmp/robolyd'); REFLYD=ARB+'/ref.wav'
REF='Hei! Nå skal vi gjøre en oppgave sammen. Se nøye på bildet, og tenk deg om. Du har god tid.'
OPPTAK,PAUSE,MAKS=3,.62,4.75   # forsøk per tekst, sekunder mellom setninger, stavelser per sekund før et klipp gjøres roligere
TALL='null én to tre fire fem seks sju åtte ni ti elleve tolv tretten fjorten femten seksten sytten atten nitten tjue'.split()

def tale(t):
    """skjermtekst -> det Robo sier"""
    t=re.sub(r'\(kl, st, br\)','',t).replace(' (også på skrå!).','. også på skrå!').replace('si bbb.','si lyden bø, bø, bø.').replace('bokstaven s.','bokstaven S.').replace('pluss- og to minusstykker','plusstykker, og to minusstykker').replace('nytt: ','nytt! ')
    t=re.sub(r'hvert tall 1–(\d)',lambda m:f'hvert tall fra én til {TALL[int(m[1])]},',t).replace('×',' ganger ').replace(' – ',', ').replace(': ',', ')
    t=re.sub(r'\d+',lambda m:TALL[int(m[0])],t); t=re.sub(r'\s+([,.!?…])',r'\1',re.sub(r'\s+',' ',t)).replace(',,',',').strip()
    t=re.sub(r'(^|[.!?]\s+)([a-zæøåé])',lambda m:m[1]+m[2].upper(),t).replace('robo','Robo')
    return t if t[-1] in '.!?…' else t+'.'

# ---------- 1: opptak ----------
def modell():
    """Laster VoxCPM2 på 8 GB: vektene går rett fra fila inn i modellen, uten mellomlagring i dobbel størrelse."""
    import torch; from safetensors import safe_open; import voxcpm.model.voxcpm2 as m2; from voxcpm import VoxCPM
    def last(cls,path,optimize=True,training=False,device=None,lora_config=None):
        cfg=m2.VoxCPMConfig.model_validate_json(open(path+'/config.json',encoding='utf-8').read()); cfg.max_length=2048
        vae=m2.AudioVAEV2(config=cfg.audio_vae_config); ck=torch.load(path+'/audiovae.pth',map_location='cpu',weights_only=True); vae.load_state_dict(ck.get('state_dict',ck)); del ck
        L,E=torch.nn.Linear.reset_parameters,torch.nn.Embedding.reset_parameters; torch.nn.Linear.reset_parameters=torch.nn.Embedding.reset_parameters=lambda s:None
        try:M=cls(cfg,m2.LlamaTokenizerFast.from_pretrained(path),vae,lora_config,device=device)
        finally:torch.nn.Linear.reset_parameters,torch.nn.Embedding.reset_parameters=L,E
        with safe_open(path+'/model.safetensors','pt') as f:
            for k in f.keys():
                m=M;*vei,siste=k.split('.')
                for x in vei:m=getattr(m,x)
                t=f.get_tensor(k).clone();g=getattr(m,siste);assert g.shape==t.shape,k;setattr(m,siste,torch.nn.Parameter(t,requires_grad=False) if isinstance(g,torch.nn.Parameter) else t)
        for x,y in M.named_children():
            if x!='audio_vae':y.to(m2.get_dtype(cfg.dtype))
        return M.eval()
    m2.VoxCPM2Model.from_local=classmethod(last)
    m2.VoxCPM2Model._encode_wav=lambda self,w,padding_mode='right',trim_silence_vad=False:torch.load(w+'.pt',weights_only=True)[padding_mode]
    return VoxCPM.from_pretrained('openbmb/VoxCPM2',load_denoiser=False,optimize=False,device='cpu')
def kod():
    """Koder referansen i et eget steg, så modellen og koderen ikke trenger minne samtidig."""
    import torch,types; import voxcpm.model.voxcpm2 as m2; from huggingface_hub import snapshot_download
    p=snapshot_download('openbmb/VoxCPM2');cfg=m2.VoxCPMConfig.model_validate_json(open(p+'/config.json').read());v=m2.AudioVAEV2(config=cfg.audio_vae_config);ck=torch.load(p+'/audiovae.pth',map_location='cpu',weights_only=True);v.load_state_dict(ck.get('state_dict',ck));v.eval()
    g=types.SimpleNamespace(audio_vae=v,_encode_sample_rate=v.sample_rate,patch_size=cfg.patch_size,chunk_size=v.chunk_size,device='cpu')
    with torch.inference_mode():torch.save({m:m2.VoxCPM2Model._encode_wav(g,REFLYD,padding_mode=m) for m in('left','right')},REFLYD+'.pt')
def les():
    import torch,gc,ctypes; M=modell()
    for t,k,f in json.load(open(ARB+'/ko.json')):
        if os.path.exists(f):continue
        torch.manual_seed(600+k*37);a=np.asarray(M.generate(text=tale(t),prompt_wav_path=REFLYD,prompt_text=REF,reference_wav_path=REFLYD,cfg_value=2.0,inference_timesteps=10),np.float32);sf.write(f+'.tmp.wav',a,48000);os.rename(f+'.tmp.wav',f);print('  tatt opp',k,tale(t),flush=True)
        gc.collect();ctypes.CDLL('libc.so.6').malloc_trim(0)   # ellers går minnet tomt etter noen lange klipp

# ---------- 2: klipping og valg ----------
def setn(s):return len(re.findall(r'[.!?…]+',s))
def stav(s):return len(re.findall(r'ei|øy|au|[aeiouyæøåé]',s.lower()))
def fart(s,a,sr):return stav(s)/max(.2,len(a)/sr-.19-PAUSE*(setn(s)-1))
def klipp(a,sr,s):
    """Fjerner stillhet foran og bak, gir lik pause mellom setningene og jevner lydstyrken."""
    a=a-np.mean(a);n=int(sr*.02);m=len(a)//n;e=np.sqrt(np.mean(a[:m*n].reshape(m,n)**2,1));t=e>max(np.percentile(e,97)*.035,.0018);t[1:-1]&=t[:-2]|t[2:];k=np.flatnonzero(t)
    if not len(k):return None
    i0,i1=k[0],k[-1]+1;hull=[];j=i0
    while j<i1:
        if t[j]:j+=1;continue
        q=j
        while q<i1 and not t[q]:q+=1
        hull.append((q-j,j,q));j=q
    hull=sorted(sorted([x for x in hull if x[0]>=7],reverse=True)[:setn(s)-1],key=lambda x:x[1]);o=[];p=max(0,i0*n-int(.05*sr))
    for l,x,y in hull:
        mgl=int(PAUSE*sr)-l*n;c=(x+y)//2*n
        if mgl>0:f=int(.01*sr);b=a[p:c].copy();b[-f:]*=np.linspace(1,0,f);o+=[b,np.zeros(mgl,a.dtype),a[c:c+f]*np.linspace(0,1,f)];p=c+f
        elif l*n>sr:o.append(a[p:x*n+int(.35*sr)]);p=y*n-int(.35*sr)
    o.append(a[p:i1*n+int(.14*sr)]);r=np.concatenate(o).astype(np.float32);f=int(.012*sr);r[:f]*=np.linspace(0,1,f);f=int(.06*sr);r[-f:]*=np.linspace(1,0,f)
    v=r[np.abs(r)>.01];return (r*min(.17/np.sqrt(np.mean(v**2)),.93/np.abs(r).max())).astype(np.float32)
def ff(a,sr,*ut):return subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-',*ut,'-'],input=a.tobytes(),capture_output=True,check=True).stdout
def velg(ny):
    import sherpa_onnx
    d=glob.glob(sys.argv[2]+'/**/turbo-encoder.int8.onnx',recursive=True)[0].replace('encoder.int8.onnx','')
    R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',language='no',task='transcribe',num_threads=2)
    def hor(a,sr):z=np.zeros(sr//2,np.float32);s=R.create_stream();s.set_option('max_tokens_per_second','8');s.accept_waveform(sr,np.concatenate([z,a,z]));R.decode_stream(s);return s.result.text.strip()
    def ord_(s):return [TALL[int(w)].replace('é','e') if w.isdigit() and int(w)<21 else {'epple':'eple','syv':'sju'}.get(w,w) for w in re.sub(r'[^a-zæøå0-9 ]',' ',s.lower().replace('é','e')).split()]
    def feil(a,b):
        b=b[:len(a)+2];D=list(range(len(b)+1))
        for i,x in enumerate(a,1):
            p=D[:];D[0]=i
            for j,y in enumerate(b,1):D[j]=min(p[j]+1,D[j-1]+1,p[j-1]+(x!=y))
        return D[-1]
    ref,rsr=sf.read(REFLYD,dtype='float32');inn=ref[:int(.95*rsr)]   # «Hei!» foran enkeltord, ellers gjetter gjenkjenneren
    ut={}
    for t in ny:
        s=tale(t);best=None
        for f in sorted(glob.glob(f'{ARB}/{hashlib.sha1(t.encode()).hexdigest()[:8]}_*.wav')):
            a,sr=sf.read(f,dtype='float32');r=klipp(a,sr,s)
            if r is None:continue
            ett=len(s.split())==1;h=hor(np.concatenate([inn,r]) if ett else r,sr);x=ord_(h);x=x[1:] if ett and x[:1]==['hei'] else x;v=(feil(ord_(s),x),abs(np.log(fart(s,r,sr)/4.5)))
            if best is None or v<best[0]:best=(v,r,h,sr)
        v,r,h,sr=best
        if len(s.split())>3 and fart(s,r,sr)>MAKS:r=klipp(np.frombuffer(ff(r,sr,'-af',f'rubberband=tempo={max(.86,4.65/fart(s,r,sr)):.3f}:pitchq=quality:transients=smooth','-f','f32le'),np.float32).copy(),sr,s)
        b=ff(r,sr,'-c:a','libmp3lame','-b:a','64k','-map_metadata','-1','-f','mp3');n=hashlib.sha1(b).hexdigest()[:10];open(f'{H}/lyd/{n}.mp3','wb').write(b);ut[t]=n;print(f'{"SJEKK" if v[0] else "ok   "} {len(r)/sr:.1f}s | {s} | hørt: {h}',flush=True)
    return ut

if __name__=='__main__':
    os.makedirs(ARB,exist_ok=True)
    if sys.argv[1]=='kod':kod()
    elif sys.argv[1]=='les':les()
    else:
        T=json.load(open(sys.argv[1]));lj=H+'/lyd.js';har=json.loads(open(lj,encoding='utf-8').read().split('=',1)[1].rstrip(';\n'));ny=[t for t in T if t not in har or not os.path.exists(f'{H}/lyd/{har[t]}.mp3')];print(len(ny),'tekster å spille inn')
        if ny:
            json.dump([[t,k,f'{ARB}/{hashlib.sha1(t.encode()).hexdigest()[:8]}_{k}.wav'] for t in ny for k in range(OPPTAK)],open(ARB+'/ko.json','w'))
            if not os.path.exists(REFLYD+'.pt'):subprocess.run(['ffmpeg','-y','-loglevel','error','-i',H+'/verktoy/stemme/robo.flac',REFLYD],check=True);subprocess.run([sys.executable,__file__,'kod'],check=True)
            subprocess.run([sys.executable,__file__,'les'],check=True,env=dict(os.environ,MALLOC_ARENA_MAX='1',MALLOC_MMAP_THRESHOLD_='1000000',ONEDNN_PRIMITIVE_CACHE_CAPACITY='128'))
            har.update(velg(ny))
        ut={t:har[t] for t in T};open(lj,'w',encoding='utf-8').write('window.LYD='+json.dumps(ut,ensure_ascii=False,separators=(',',':'))+';\n')
        for x in os.listdir(H+'/lyd'):
            if x[:-4] not in ut.values():os.remove(f'{H}/lyd/{x}')
        print(len(ut),'klipp i lyd/')
