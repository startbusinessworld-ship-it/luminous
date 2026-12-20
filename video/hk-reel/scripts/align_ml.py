# usage: align_ml.py root scripts.json audio_dir out.ts VARNAME model_dir [merges.json]
import sys, json, re, os, subprocess, difflib, unicodedata, sherpa_onnx, soundfile as sf
root,sj,ad,out_ts,var,m=sys.argv[1:7]
merges=json.load(open(sys.argv[7])) if len(sys.argv)>7 else []
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=m+"/encoder.int8.onnx",decoder=m+"/decoder.int8.onnx",joiner=m+"/joiner.int8.onnx",tokens=m+"/tokens.txt",model_type="nemo_transducer",num_threads=4)
scripts=json.load(open(sj))
def norm(x):
    x=unicodedata.normalize("NFKD",x.lower()); return re.sub(r"[^a-z0-9]","",x)
def prep(t):
    t=re.sub(r"\s+([:?!;»])",r"\1",t); t=re.sub(r"«\s+","«",t); return t
out={}; durs={}
os.makedirs("/tmp/work",exist_ok=True)
for id,text in scripts.items():
    mp3=f"{ad}/{id}.mp3"
    if not os.path.exists(mp3): continue
    wav=f"/tmp/work/ml_{id}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-i",mp3,"-ar","16000","-ac","1",wav],check=True)
    a,sr=sf.read(wav,dtype="float32"); dur=len(a)/sr; durs[id]=round(dur,2)
    # decode in chunks cut at silences (avoids language drift on long files)
    import numpy as np
    win=int(0.05*sr); en=np.array([np.sqrt(np.mean(a[i:i+win]**2)+1e-12) for i in range(0,len(a),win)])
    quiet=en<0.012
    cuts=[0]; run=0
    for i,q in enumerate(quiet):
        run=run+1 if q else 0
        t=i*0.05
        if run>=5 and t-cuts[-1]>=4.0: cuts.append(t-0.1); run=-1000
    cuts.append(dur)
    aw=[]
    for c0,c1 in zip(cuts[:-1],cuts[1:]):
        seg=a[int(c0*sr):int(c1*sr)]
        if len(seg)<sr*0.3: continue
        s=r.create_stream(); s.accept_waveform(sr,seg); r.decode_stream(s); res=s.result
        first=True
        for tok,t in zip(res.tokens,res.timestamps):
            if tok.startswith(" ") or first or not aw: aw.append([t+c0,tok.strip()]); first=False
            else: aw[-1][1]+=tok
    sw=[x for x in prep(text).split(" ") if x]
    A=[norm(w) for _,w in aw]; S=[norm(w) for w in sw]
    st=[None]*len(sw)
    for b in difflib.SequenceMatcher(None,S,A,autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a+k]=aw[b.b+k][0]
    miss=sum(1 for x in st if x is None)
    for i in range(len(st)):
        if st[i] is None:
            p=max([j for j in range(i) if st[j] is not None],default=None)
            n=min([j for j in range(i+1,len(st)) if st[j] is not None],default=None)
            a0=st[p] if p is not None else 0; a1=st[n] if n is not None else dur-0.5
            i0=p if p is not None else -1; i1=n if n is not None else len(st)
            st[i]=a0+(a1-a0)*(i-i0)/(i1-i0)
    words=[]
    for i,w in enumerate(sw):
        e=min(st[i+1]-0.04, st[i]+0.9) if i+1<len(sw) else min(dur-0.05, st[i]+0.8)
        words.append([round(st[i],2),round(max(e,st[i]+0.06),2),w])
    i=0; nw=[]
    while i<len(words):
        hit=False
        for seq,rep in merges:
            if [x[2].lower() for x in words[i:i+len(seq)]]==[q.lower() for q in seq]:
                nw.append([words[i][0],words[i+len(seq)-1][1],rep]); i+=len(seq); hit=True; break
        if not hit: nw.append(words[i]); i+=1
    out[id]=nw
    print(id,"dur",round(dur,2),"missing",miss,"/",len(sw), "| asr:", " ".join(w for _,w in aw)[:90])
out["_dur"]=durs
open(out_ts,"w").write(f"export const {var}: Record<string, [number, number, string][]> = "+json.dumps(out,ensure_ascii=False)+";\n")
