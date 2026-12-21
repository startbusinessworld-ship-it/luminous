import sys, json, re, subprocess, difflib, sherpa_onnx, soundfile as sf
m="/tmp/asr/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=m+"encoder.int8.onnx",decoder=m+"decoder.int8.onnx",joiner=m+"joiner.int8.onnx",tokens=m+"tokens.txt",model_type="nemo_transducer",num_threads=4)
root=sys.argv[1]; scripts=json.load(open(root+"/src/v15/scripts_yt5.json"))
norm=lambda x: re.sub(r"[^a-z0-9]","",x.lower())
out={}
import os
for id,text in scripts.items():
    if not os.path.exists(f"{root}/public/yt5/{id}.mp3"): continue
    mp3=f"{root}/public/yt5/{id}.mp3"; wav=f"/tmp/work/{id}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-i",mp3,"-ar","16000","-ac","1",wav],check=True)
    a,sr=sf.read(wav,dtype="float32"); dur=len(a)/sr
    s=r.create_stream(); s.accept_waveform(sr,a); r.decode_stream(s); res=s.result
    aw=[]
    for tok,t in zip(res.tokens,res.timestamps):
        if tok.startswith(" ") or not aw: aw.append([t,tok.strip()])
        else: aw[-1][1]+=tok
    sw=[x for x in text.split(" ") if x]
    A=[norm(w) for _,w in aw]; S=[norm(w) for w in sw]
    st=[None]*len(sw)
    for b in difflib.SequenceMatcher(None,S,A,autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a+k]=aw[b.b+k][0]
    # special: luminoscorp.com -> first asr token starting with lumin after previous
    for i,w in enumerate(sw):
        if st[i] is None and w.lower().startswith("luminoscorp"):
            prev=max([x for x in st[:i] if x is not None],default=0)
            c=[t for t,x in aw if t>prev and norm(x).startswith("lumin")]
            if c: st[i]=c[0]
    miss=sum(1 for x in st if x is None)
    # interpolate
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

    # display merges
    M=[(["zero","percent"],"0%"),(["three","hundred","seventy-five","thousand","dirhams"],"AED 375,000"),(["nine","percent."],"9%."),(["five","percent."],"5%."),(["nineteen","percent"],"19%"),(["twenty-five","percent"],"25%"),(["two","hundred","fifty","thousand","pounds."],"£250,000."),(["twenty","percent"],"20%"),(["seventeen","percent,"],"17%,"),(["nine","percent."],"9%."),(["zero","percent,"],"0%,"),(["eight","point","two","five","percent"],"8.25%"),(["sixteen","point","five","percent."],"16.5%."),(["eight","point","two","five","percent"],"8.25%"),(["sixteen","point","five","percent."],"16.5%."),(["zero","percent"],"0%"),(["zero","percent,"],"0%,"),(["\"zero","percent"],"\"0%"),(["two","million"],"2 million"),(["luminoscorp","dot","com,"],"luminoscorp.com,"),(["luminoscorp","dot","com."],"luminoscorp.com.")]
    i=0; nw=[]
    while i<len(words):
        hit=False
        for seq,rep in M:
            if [x[2].lower() for x in words[i:i+len(seq)]]==[q.lower() for q in seq]:
                nw.append([words[i][0],words[i+len(seq)-1][1],rep]); i+=len(seq); hit=True; break
        if not hit: nw.append(words[i]); i+=1
    words=nw
    out[id]=words
    print(id, "dur",round(dur,2),"missing",miss, "words",len(sw))
open(root+"/src/v15/words_yt5.ts","w").write("export const WORDS_YT5: Record<string, [number, number, string][]> = "+json.dumps(out,ensure_ascii=False)+";\n")
