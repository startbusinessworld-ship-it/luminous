# python3 -I v28_mix.py <root> <llc|equiv> <out.wav> [music=0.02]: voice + effects + music, one fixed gain to -14.5 LUFS (music never lifts in pauses)
import json,subprocess,sys,re,numpy as np
root,k,out=sys.argv[1:4]; mv=float(sys.argv[4]) if len(sys.argv)>4 else .02; SR=48000
P=json.loads(subprocess.run(["node","scripts/v28_plan.mjs",k],cwd=root,capture_output=True,text=True,check=True).stdout)
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f"{root}/public/{p}","-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
N=int(P["frames"]/30*SR); x=np.zeros((N,2),np.float32); C={}
for f,t,v in P["ev"]:
    a=C.setdefault(f,load(f) if f not in C else None); i=int(t*SR); a=a[:N-i]; x[i:i+len(a)]+=a*v
voice=x.copy(); m=load("yt9/music4.mp3"); m=np.tile(m,(N//len(m)+1,1))[:N]; t=np.arange(N)/SR; T=P["total"]
g=np.interp(t,[0,.4,T-1.2,T],[0,1,1,0])*np.interp(t,[T-5.2,T-4.7],[1,2.2])*mv
mus=m*g[:,None].astype(np.float32); x+=mus
rms=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9)
act=np.abs(voice).max(1)>.02; print(k,"voice",round(rms(voice[act]),1),"music",round(rms(mus[SR:-6*SR]),1),"dB")
r=subprocess.run(["ffmpeg","-f","f32le","-ac","2","-ar",str(SR),"-i","-","-af","ebur128","-f","null","-"],input=x.tobytes(),capture_output=True).stderr.decode()
I=float(re.findall(r"I:\s+(-[\d.]+) LUFS",r)[-1]); print("LUFS",I)
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ac","2","-ar",str(SR),"-i","-","-af",f"volume={-14.5-I:.2f}dB,alimiter=limit=0.84:level=0:attack=3:release=60","-c:a","pcm_s16le",out],input=x.tobytes(),check=True)
