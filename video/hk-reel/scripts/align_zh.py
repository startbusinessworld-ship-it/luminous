# usage: align_zh.py scripts.json audio_dir out.ts VAR model_dir
import sys, json, re, os, subprocess, difflib, sherpa_onnx, soundfile as sf
sj,ad,out_ts,var,m=sys.argv[1:6]
r=sherpa_onnx.OfflineRecognizer.from_sense_voice(model=m+"/model.int8.onnx",tokens=m+"/tokens.txt",language="zh",use_itn=False,num_threads=4)
scripts=json.load(open(sj)); out={}; durs={}
PUN="，。？！：；、“”"
def units(text):
    # phrases split after punctuation, max 9 chars each
    parts=re.findall(r"[^，。？！：；、]+[，。？！：；、]?",text)
    res=[]
    for p in parts:
        if len(p)>16:
            n=-(-len(p)//14); L=-(-len(p)//n)
            while len(p)>L:
                cut=L
                while cut<len(p) and re.match(r"[A-Za-z.]",p[cut]): cut+=1
                res.append(p[:cut]); p=p[cut:]
        res.append(p)
    out=[]
    for x in res:
        if not x: continue
        if out and not any(c.strip() and c not in PUN and c not in ".," for c in x): out[-1]+=x
        else: out.append(x)
    return out
key=lambda c: c.lower()
for id,text in scripts.items():
    mp3=f"{ad}/{id}.mp3"; wav=f"/tmp/work/zh_{id}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-i",mp3,"-ar","16000","-ac","1",wav],check=True)
    a,sr=sf.read(wav,dtype="float32"); dur=len(a)/sr; durs[id]=round(dur,2)
    s=r.create_stream(); s.accept_waveform(sr,a); r.decode_stream(s); res=s.result
    ac=[]  # (time, char)
    for tok,t in zip(res.tokens,res.timestamps):
        for c in tok.replace("▁",""):
            if c.strip() and c not in PUN: ac.append((t,c))
    U=units(text)
    sc=[]; owner=[]
    for ui,u in enumerate(U):
        for c in u:
            if c.strip() and c not in PUN and c not in ".,": sc.append(c); owner.append(ui)
    st=[None]*len(sc)
    for b in difflib.SequenceMatcher(None,[key(c) for c in sc],[key(c) for _,c in ac],autojunk=False).get_matching_blocks():
        for k in range(b.size): st[b.a+k]=ac[b.b+k][0]
    miss=sum(x is None for x in st)
    for i in range(len(st)):
        if st[i] is None:
            p=max([j for j in range(i) if st[j] is not None],default=None); n=min([j for j in range(i+1,len(st)) if st[j] is not None],default=None)
            a0=st[p] if p is not None else 0; a1=st[n] if n is not None else dur-0.4
            i0=p if p is not None else -1; i1=n if n is not None else len(st)
            st[i]=a0+(a1-a0)*(i-i0)/(i1-i0)
    us=[min(st[k] for k in range(len(sc)) if owner[k]==ui) for ui in range(len(U))]
    words=[]
    for i,u in enumerate(U):
        e=min(us[i+1]-0.04, us[i]+3) if i+1<len(U) else min(dur-0.05,us[i]+2)
        words.append([round(us[i],2),round(max(e,us[i]+0.1),2),u])
    out[id]=words
    print(id,"dur",round(dur,2),"miss",miss,"/",len(sc),"|",res.text[:60])
out["_dur"]=durs
open(out_ts,"w").write(f"export const {var}: Record<string, [number, number, string][]> = "+json.dumps(out,ensure_ascii=False)+";\n")
