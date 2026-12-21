import json, subprocess, re, sys
clips = {
 "r81": ("/mnt/user-data/uploads/24b8edc4-81.MP4", -30, 16.67),
 "r85": ("/mnt/user-data/uploads/ce0758b2-85.MP4", -22, 20.96),
 "r169": ("/mnt/user-data/uploads/192d4448-169_raw.MP4", -30, 18.66),
}
PADL, PADR = 0.10, 0.14
allmap = {}
for k,(src,th,dur) in clips.items():
    o = subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af",f"silencedetect=noise={th}dB:d=0.3","-vn","-f","null","-"],capture_output=True,text=True).stderr
    ss=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",o)]
    se=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",o)]
    if len(se)<len(ss): se.append(dur)
    # speech segments = complements
    segs=[]; cur=0.0
    for a,b in zip(ss,se):
        if a>cur: segs.append([cur,a])
        cur=b
    if cur<dur: segs.append([cur,dur])
    segs=[[max(0,a-PADL),min(dur,b+PADR)] for a,b in segs if b-a>0.12]
    # merge overlaps
    m=[]
    for s in segs:
        if m and s[0]<=m[-1][1]+0.25: m[-1][1]=max(m[-1][1],s[1])
        else: m.append(s)
    # snap to frames
    m=[[round(a*30)/30, round(b*30)/30] for a,b in m]
    allmap[k]=m
    fc=""; n=len(m)
    for i,(a,b) in enumerate(m):
        fc+=f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,fps=30[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.03}:d=0.03[a{i}];"
    fc+="".join(f"[v{i}][a{i}]" for i in range(n))+f"concat=n={n}:v=1:a=1[v][ac];[ac]highpass=f=80,afftdn=nf=-30,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5:LRA=7[a]"
    subprocess.run(["ffmpeg","-v","error","-y","-i",src,"-filter_complex",fc,"-map","[v]","-map","[a]","-c:v","libx264","-crf","16","-preset","medium","-pix_fmt","yuv420p","-g","15","-c:a","aac","-b:a","192k","-ar","48000",f"/tmp/edit/{k}.mp4"],check=True)
    tot=sum(b-a for a,b in m)
    print(k, m, round(tot,2))
json.dump(allmap,open("/tmp/edit/segments.json","w"))
