import json,re,sys,numpy as np,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from kokoro_onnx import Kokoro
k=Kokoro("/tmp/tts/kokoro-v1.0.onnx","/tmp/tts/voices-v1.0.bin")
L=json.load(open(sys.argv[1]))["r25"]
SAY=[("FATCA","Fat-ka"),("Marwan","Marwahn"),("Guangzhou","Gwahng-joe"),("VAT","V.A.T."),("luminoscorp.com","Loominos corp dot com"),("Alipay","Ali-pay")]
out=[];t=0;words=[];lines=[]
for i,x in enumerate(L):
    s=x
    for a,b in SAY: s=s.replace(a,b)
    a,sr=k.create(s,voice="am_michael",speed=1.22,lang="en-us")
    ix=np.where(np.abs(a)>0.012)[0]; a=a[max(0,ix[0]-int(.03*sr)):ix[-1]+int(.06*sr)]
    out.append(a); gap=.24 if x[-1] in '.?' else .1
    lines.append([round(t,3),round(t+len(a)/sr,3),x]); out.append(np.zeros(int(gap*sr),dtype=a.dtype)); t+=len(a)/sr+gap
sf.write("/tmp/w/vo.wav",np.concatenate(out),sr); json.dump(lines,open("/tmp/w/lines.json","w")); print(t)
