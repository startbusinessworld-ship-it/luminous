# voice A (Higgsfield Mark): split each continuous take by sentence, tighten pauses, write wav + timings. align.py <fr|en> ids...
import sys,json,re,difflib,unicodedata,numpy as np,soundfile as sf,sherpa_onnx as S
sys.path.insert(0,"/home/user/voix")
L=sys.argv[1]; FR=L=="fr"
A="/tmp/asr3/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/"
R="/home/user/vid/video/hk-reel" if FR else "/home/user/v30/video/hk-reel"
SC=json.load(open(R+("/src/v27fr/script.json" if FR else "/src/v31/lines.json")))
CAP,INN=(.46,.34) if FR else (.24,.2)
a=S.OfflineRecognizer.from_transducer(encoder=A+"encoder.int8.onnx",decoder=A+"decoder.int8.onnx",joiner=A+"joiner.int8.onnx",tokens=A+"tokens.txt",model_type="nemo_transducer",num_threads=4)
norm=lambda x:re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFD",x.lower()).encode("ascii","ignore").decode())
SP=[("18_mois","dix-huit mois"),("1_200","mille deux cents"),("10_000","dix mille"),("8,25%","huit virgule vingt-cinq pour cent"),("16,5%","seize virgule cinq pour cent"),("0%","zéro pour cent")] if FR else [("HK$10,000","ten thousand Hong Kong dollars"),("0%","zero percent"),("18","eighteen")]
def sub(s):
    for x,y in SP: s=s.replace(x,y)
    return s
def hear(x,sr):
    s=a.create_stream(); s.accept_waveform(sr,x); a.decode_stream(s); aw=[]
    for t,ts in zip(s.result.tokens,s.result.timestamps):
        if t.startswith(" ") or not aw: aw.append([ts,t.strip()])
        else: aw[-1][1]+=t
    return aw,s.result.text
def env(x,sr):
    n=int(.01*sr); m=len(x)//n; return np.sqrt((x[:m*n].reshape(m,n)**2).mean(1))
for pid in sys.argv[2:]:
    x,sr=sf.read(f"/home/user/va/{pid}.wav",dtype="float32"); aw,full=hear(x,sr)
    e=env(x,sr); th=max(.004,.05*np.percentile(e,90)); q=e<th
    runs=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            runs.append((i/100,j/100)); i=j
        else: i+=1
    first,sw=[],[]
    for t in SC[pid]: first.append(len(sw)); sw+=t.split()
    sp=[None]*len(sw)
    for b in difflib.SequenceMatcher(None,[norm(w) for w in sw],[norm(w) for _,w in aw],autojunk=False).get_matching_blocks():
        for k in range(b.size):
            if norm(sw[b.a+k]): sp[b.a+k]=aw[b.b+k][0]
    cl=np.cumsum([0]+[len(sub(w))+1 for w in sw]); D=len(x)/sr
    cuts=[runs[0][1] if runs and runs[0][0]<.05 else 0]
    for f in first[1:]:
        if sp[f] is not None: est,w=sp[f],.35
        else:
            p=max([j for j in range(f) if sp[j] is not None]); n=next(j for j in range(f,len(sw)) if sp[j] is not None)
            est,w=sp[p]+(sp[n]-sp[p])*(cl[f]-cl[p])/(cl[n]-cl[p]),.9
        c=[r for r in runs if r[1]>est-w and r[0]<est+w*.6 and r[1]-r[0]>=.06 and r[0]>(cuts[-1][1] if isinstance(cuts[-1],tuple) else cuts[-1])+.2]
        if not c: print("  ?? no pause before",sw[f:f+4],est); cuts.append(max(0,est-.05)); continue
        r=max(c,key=lambda r:r[1]-r[0]); cuts.append(r)
    segs=[]
    for i in range(len(cuts)):
        s0=cuts[i][1] if isinstance(cuts[i],tuple) else cuts[i]
        if i+1<len(cuts): n=cuts[i+1]; e1,pz=(n[0],n[1]-n[0]) if isinstance(n,tuple) else (n,0)
        else: e1=runs[-1][0] if runs[-1][1]>D-.06 else D; pz=CAP
        segs.append((s0,e1,min(pz,CAP) if pz else 0))
    out,lines,words,t=[],[],[],0.0
    for (s0,e1,pz),text in zip(segs,SC[pid]):
        s0=max(0,s0-.03); e1=min(D,e1+.06); y=x[int(s0*sr):int(e1*sr)]; pz=max(.02,pz-.09)
        # tighten inner pauses
        q2=env(y,sr)<th; i=0; keep=[]; last=0
        while i<len(q2):
            if q2[i]:
                j=i
                while j<len(q2) and q2[j]: j+=1
                if (j-i)/100>INN and i>5 and j<len(q2)-5:
                    m=int((i/100+INN/2)*sr); m2=int((j/100-INN/2)*sr); keep.append(y[last:m]); last=m2
                i=j
            else: i+=1
        keep.append(y[last:]); y=np.concatenate(keep).copy(); k=int(.008*sr); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k)
        d=len(y)/sr; bw,h=hear(np.concatenate([y,np.zeros(int(.3*sr),np.float32)]),sr)
        w=text.split(); st=[None]*len(w)
        for b in difflib.SequenceMatcher(None,[norm(v) for v in w],[norm(v) for _,v in bw],autojunk=False).get_matching_blocks():
            for k in range(b.size):
                if norm(w[b.a+k]): st[b.a+k]=float(bw[b.b+k][0])
        if st[0] is None: st[0]=.03
        c2=np.cumsum([0]+[len(sub(v))+1 for v in w])
        for i in range(len(w)):
            if st[i] is None:
                p=max(j for j in range(i) if st[j] is not None); n=next((j for j in range(i+1,len(w)) if st[j] is not None),None)
                a1=st[n] if n is not None else d-.05; e2=c2[n] if n is not None else c2[-1]
                st[i]=st[p]+(a1-st[p])*(c2[i]-c2[p])/(e2-c2[p])
        for i,v in enumerate(w):
            en=st[i+1]-.03 if i+1<len(w) else d-.05; v=v.replace("_","\u00a0")
            if v in ("?",":","!","»","«") and words: words[-1][2]+=" "+v; words[-1][1]=round(t+max(en,st[i]),2); continue
            words.append([round(t+st[i],2),round(t+max(en,st[i]+.06),2),v])
        lines.append([round(t,2),round(t+d,2)])
        r=difflib.SequenceMatcher(None,norm(sub(text)),norm(h),autojunk=False).ratio()
        print(f"  {pid} {t:5.1f} {d:4.1f} {r:.2f} {h}" if r<.985 or "umin" in h else f"  {pid} {t:5.1f} {d:4.1f} ok",flush=True)
        out+=[y,np.zeros(int(pz*sr),np.float32)]; t+=d+int(pz*sr)/sr
    if not FR: out.append(np.zeros(int(.1*sr),np.float32)); t+=.1
    z=np.concatenate(out)
    sf.write(f"/home/user/va/out_{pid}.wav",z,sr)
    json.dump({"dur":round(t,2),"lines":lines,"words":words},open(f"/home/user/va/t_{pid}.json","w"),ensure_ascii=False)
    print(pid,"raw",round(D,1),"->",round(t,1),flush=True)
