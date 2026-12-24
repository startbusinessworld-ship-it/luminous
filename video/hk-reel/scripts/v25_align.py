# ASR word starts matched to the script inside each exact line window -> words.ts
import json,re,difflib
L=json.load(open('/tmp/w/lines2.json')); A=json.load(open('/tmp/w/v2.words.json'))
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower())
out=[]
for s,e,x in L:
    ws=x.split(); asr=[(t,n(w)) for t,w in A if s-.12<=t<e]
    st=[None]*len(ws)
    sm=difflib.SequenceMatcher(None,[n(w) for w in ws],[w for _,w in asr],autojunk=False)
    for b in sm.get_matching_blocks():
        for q in range(b.size): st[b.a+q]=max(s,asr[b.b+q][0])
    st[0]=s; wt=[len(w)+2+(4 if w[-1] in ',.?' else 0) for w in ws]
    i=0
    while i<len(ws):
        if st[i] is None:
            j=i
            while j<len(ws) and st[j] is None: j+=1
            a=st[i-1]; b=st[j] if j<len(ws) else e; W=wt[i-1:j]; c=a
            for q in range(i,j): c+=(b-a)*wt[q-1]/sum(W); st[q]=c
            i=j
        else: i+=1
    for q in range(1,len(st)): st[q]=max(st[q],st[q-1]+.05)
    for q,w in enumerate(ws):
        en=(st[q+1]-.02) if q+1<len(ws) else e
        out.append((round(st[q],2),round(en,2),w))
open('/home/user/luminous/video/hk-reel/src/v25/words.ts','w').write("export const WORDS25: [number, number, string][] = [\n"+"".join(f'[{a:.2f},{b:.2f},{json.dumps(w,ensure_ascii=False)}],\n' for a,b,w in out)+"];\n")
for i,x in enumerate(L): print(i,round(x[0],2),x[2])
