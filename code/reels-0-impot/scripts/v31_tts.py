# v28: free offline voice (Supertonic) per part + word timings (offline ASR). python3 -I v28_tts.py <root> <llc|equiv> <part>...
import json, sys, re, difflib, unicodedata, numpy as np, soundfile as sf, sherpa_onnx as S
D="/tmp/tts/dl/x_sherpa-onnx-supertonic-3-tts-int8-2026-05-11/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/"
root,vid=sys.argv[1:3]; EN=True; OUT="yt10" if EN else "yt11"
A="/tmp/asr/sherpa-onnx-nemo-parakeet-tdt-0.6b-v%d-int8/"%(2 if EN else 3)
SC=json.load(open(f"{root}/src/v31/lines.json"))
SAY_EN=[("PDF","P.D.F."),("HK$50,000","fifty thousand Hong Kong dollars"),("HK$10,000","ten thousand Hong Kong dollars"),("HK","H.K."),("Marwan","Marwahn"),("luminoscorp.com","Loominos corp dot com"),("Luminos","Loominos"),("LLCs","L.L.C.s"),("LLC","L.L.C."),("LTD","L.T.D."),("$25,000","twenty-five thousand dollars"),("$60,000","sixty thousand dollars"),("$11,400","eleven thousand four hundred dollars"),("$4,950","four thousand nine hundred and fifty dollars"),("$400","four hundred dollars"),("8.25%","eight point two five percent"),("16.5%","sixteen point five percent"),("25%","twenty-five percent"),("19","nineteen"),("15 days","fifteen days"),("42 days","forty-two days"),("0%","zero percent"),("5472","fifty-four seventy-two"),("300","three hundred"),("18","eighteen"),("2025","twenty twenty-five"),("Mehdi","Meddi")]
SAY_FR=[("luminoscorp.com","Luminosse corpe point com"),("Luminos","Luminosse"),("EURL","euh-u-erre-elle"),("SARL","S.A.R.L."),("SASU","sassu"),("SAS","S.A.S."),("LLC","L.L.C."),("LTD","L.T.D."),("TVA","T.V.A."),("Kbis","kabisse"),("8,25%","huit virgule vingt-cinq pour cent"),("16,5%","seize virgule cinq pour cent"),("25%","vingt-cinq pour cent"),("15%","quinze pour cent"),("0%","zéro pour cent"),("25 000","vingt-cinq mille"),("35 000","trente-cinq mille"),("1500","mille cinq cents"),("5472","cinquante-quatre soixante-douze"),("400","quatre cents"),("2025","deux mille vingt-cinq"),("Mehdi","Médi"),("Yanis","Yanisse"),("Limited Liability Company","limitède layabiliti companie"),("Limited","limitède"),("Wyoming","Ouayoming")]
SAY=SAY_EN if EN else SAY_FR
SID,SPD=5,1.12
def sub(s):
    for a,b in SAY: s=re.sub(r"(?<![\w.,])"+re.escape(a)+r"(?![\w%])" if a[0].isalnum() else re.escape(a),b,s)
    return s.replace("..",".")
if __name__=="__main__":
    m=S.OfflineTtsSupertonicModelConfig(duration_predictor=D+"duration_predictor.int8.onnx",text_encoder=D+"text_encoder.int8.onnx",vector_estimator=D+"vector_estimator.int8.onnx",vocoder=D+"vocoder.int8.onnx",tts_json=D+"tts.json",unicode_indexer=D+"unicode_indexer.bin",voice_style=D+"voice.bin")
    tts=S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=m,num_threads=1)))
    asr=S.OfflineRecognizer.from_transducer(encoder=A+"encoder.int8.onnx",decoder=A+"decoder.int8.onnx",joiner=A+"joiner.int8.onnx",tokens=A+"tokens.txt",model_type="nemo_transducer",num_threads=1)
    def norm(x): return re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFD",x.lower()).encode("ascii","ignore").decode())
    VAR={"llc":[{},{"L.L.C.":"L L C"},{"L.L.C.":"el el see","L.T.D.":"el tee dee"},{"L.L.C.":"LLC","L.T.D.":"LTD"},{"L.L.C.":"ell-ell-see","L.T.D.":"L T D"}],
      "equiv":[{},{"L.L.C.":"elle elle cé","L.T.D.":"elle té dé","E.U.R.L.":"eu u erre elle","S.A.R.L.":"esse a erre elle","S.A.S.":"esse a esse"},{"L.L.C.":"LLC","L.T.D.":"LTD","E.U.R.L.":"EURL","S.A.R.L.":"SARL","S.A.S.":"SAS","sassu":"SASU"},{"L.L.C.":"L L C","L.T.D.":"L T D","E.U.R.L.":"E U R L","S.A.R.L.":"S A R L","sassu":"sasu"},{"L.L.C.":"èl-èl-cé","L.T.D.":"èl-té-dé","E.U.R.L.":"euh-u-èr-èl","S.A.R.L.":"èss-a-èr-èl","S.A.S.":"èss-a-èss"},{"L.L.C.":"elle-elle-cé","L.T.D.":"elle-té-dé","E.U.R.L.":"e, u, r, l"}]}["llc"]
    KEYS={"Comment":r"\bcomment\b","LLC":r"\bl\.?l\.?c\b","LTD":r"\bl\.?t\.?d\b","EURL":r"\be?u\.?r\.?l\b","SARL":r"\bsarl\b","SASU":r"\bsass?ue?\b","SAS":r"\bsas\b"}
    def score(text,heard):
        h=heard.lower(); tot=0; ok=0
        for k,r in KEYS.items():
            n=len(re.findall(r"(?<![A-Z])"+k+r"(?![A-Z])",text)); tot+=n; ok+=min(n,len(re.findall(r,h)))
        r=difflib.SequenceMatcher(None,norm(text),norm(heard),autojunk=False).ratio()
        return (ok/tot if tot else 1), r
    def gen(text,sid=SID):
        base=None; has=any(k in text for k in KEYS)
        for rnd in range(3 if has else 1):
            for v in (VAR if has else [{}]):
                c=gen1(text,sid,v); a,r=score(text,"".join(c[2].tokens)); sc=a+r
                if base is None or sc>base[0]+1e-6: base=(sc,c,a)
                if a==1 and r>.93: break
            else: continue
            break
        if base[2]<1: print("  !! acronym not clean:",text,"=>","".join(base[1][2].tokens),flush=True)
        return base[1]
    def gen1(text,sid,v):
        g=S.GenerationConfig(); g.sid,g.speed,g.num_steps,g.extra=sid,SPD,16,{"lang":"en" if EN else "fr"}
        say=sub(text)
        for a,b in v.items(): say=re.sub(re.escape(a)+r"(?=$|(.))",lambda m:b+("." if m.end()==len(say) and a.endswith(".") else ""),say)
        r=tts.generate(say,g); x=np.array(r.samples,dtype=np.float32); sr=r.sample_rate
        ix=np.where(np.abs(x)>0.01)[0]; x=x[max(0,ix[0]-int(.03*sr)):ix[-1]+int(.08*sr)]
        s=asr.create_stream(); s.accept_waveform(sr,x); asr.decode_stream(s); return x,sr,s.result
    if sys.argv[3]=="sids":
        import itertools
        for sid in range(10):
            x,sr,res=gen(SC["p1"][3] if not EN else SC["p1"][3],sid)
            a=x[:sr*4]; f=[]
            for k in range(0,len(a)-2048,1024):
                w=a[k:k+2048]; 
                if np.sqrt((w**2).mean())<.03: continue
                c=np.correlate(w,w,"full")[2047:]; lo,hi=int(sr/350),int(sr/70); f.append(sr/(lo+c[lo:hi].argmax()))
            sf.write(f"/tmp/sid{sid}.wav",x,sr); print(sid,round(np.median(f)),round(len(x)/sr,1),"".join(res.tokens))
        sys.exit()
    for pid in sys.argv[3:]:
        parts,lines,words,rep,t=[],[],[],[],0.0
        for text in SC[pid]:
            x,sr,res=gen(text); d=len(x)/sr; aw=[]
            for tok,ts in zip(res.tokens,res.timestamps):
                if tok.startswith(" ") or not aw: aw.append([ts,tok.strip()])
                else: aw[-1][1]+=tok
            sw=text.replace("25 000 ","25_000 ").replace("35 000 ","35_000 ").split(); st=[None]*len(sw)
            for b in difflib.SequenceMatcher(None,[norm(w) for w in sw],[norm(w) for _,w in aw],autojunk=False).get_matching_blocks():
                for k in range(b.size):
                    if norm(sw[b.a+k]): st[b.a+k]=float(aw[b.b+k][0])
            if st[0] is None: st[0]=0.03
            cl=np.cumsum([0]+[len(sub(w.replace("_"," ")))+1 for w in sw])
            for i in range(len(sw)):
                if st[i] is None:
                    p=max(j for j in range(i) if st[j] is not None); n=next((j for j in range(i+1,len(sw)) if st[j] is not None),None)
                    a1=st[n] if n is not None else d-.05; e1=cl[n] if n is not None else cl[-1]
                    st[i]=st[p]+(a1-st[p])*(cl[i]-cl[p])/(e1-cl[p])
            for i,w in enumerate(sw):
                e=st[i+1]-.03 if i+1<len(sw) else d-.05
                w=w.replace("_"," ")
                if w in ("?",":","!","»","«") and words: words[-1][2]+=" "+w; words[-1][1]=round(t+max(e,st[i]),2); continue
                words.append([round(t+st[i],2),round(t+max(e,st[i]+.06),2),w])
            lines.append([round(t,2),round(t+d,2)]); gap=.2 if text[-1] in ".?!" else .12
            parts+=[x,np.zeros(int(gap*sr),np.float32)]; t+=d+gap
            rep.append("".join(res.tokens).strip())
        sf.write(f"{root}/public/x26/k_{pid}.wav",np.concatenate(parts),sr)
        json.dump({"dur":round(t,2),"lines":lines,"words":words},open(f"{root}/src/v31/t_{pid}.json","w"),ensure_ascii=False)
        print(pid,round(t,1),"\n   "+"\n   ".join(rep),flush=True)
