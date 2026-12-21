import subprocess, sys
U='/mnt/user-data/uploads/'
S225=U+'01e4938a-225_raw.mov'; S227=U+'115511b6-227_raw.mov'
A=U+'9273dfd5-copy_B7FF53F2-DB4C-4B52-A5E1-0DEB302A0EDC.mp4'; B=U+'525d4945-copy_B65579B1-0765-45F7-AAE5-A3038E2D6A39.mp4'
OUT='/home/user/luminous/video/hk-reel/public/r24/'
def boxblur(x,y,w,h,s=30):
    # blur a region (coords in 1080x1920 output space)
    return f"split[m][b];[b]crop={w}:{h}:{x}:{y},gblur=sigma={s}[bb];[m][bb]overlay={x}:{y}"
def seg(src,t0,t1,blur=None,full=None):
    f="scale=1080:1920:flags=lanczos,setsar=1,fps=30"
    if full: f+=f",gblur=sigma={full}"
    for b in (blur or []): f+=","+boxblur(*b)
    return (src,t0,t1,f)
def vo(name):
    a=f'/tmp/w/{name}.wav'; o=f'/tmp/r225/build/{name}_vo.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=7','-ar','48000','-ac','2',o],check=True); return o
def build(name,segs,dur):
    parts=[]
    for i,(src,t0,t1,f) in enumerate(segs):
        p=f'/tmp/r225/build/{name}_{i}.mp4'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t0),'-t',f'{t1-t0:.3f}','-i',src,'-an','-vf',f,'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',p],check=True); parts.append(p)
    lst=f'/tmp/r225/build/{name}.txt'; open(lst,'w').write(''.join(f"file '{p}'\n" for p in parts))
    v=vo(name)
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-i',v,'-map','0:v','-map','1:a','-af',f'apad','-t',str(dur),'-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',OUT+name+'.mp4'],check=True)
    print(name, subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',OUT+name+'.mp4']).decode().strip())
WALL=(0,0,170,950)          # client photo wall, office talking heads (1080 space)
WALL_A=(0,0,130,1430)       # photo wall in 720p presenter shots, scaled
which=sys.argv[1:] or ['a','b','c']
if 'a' in which: build('a',[seg(S225,0.3,18.7,[WALL])],18.4)
if 'b' in which: build('b',[seg(S227,0.0,23.2,[WALL])],23.1)
if 'c' in which: build('c',[
    seg(A,12.0,13.2,[WALL_A]), seg(B,5.3,7.7), seg(B,11.0,12.6),
    seg(A,4.0,5.7,[(250,840,830,1080)]), seg(B,14.6,16.6,[(240,700,560,560)]), seg(B,18.4,19.6,[(0,500,1080,800,12)]),
    seg(B,21.4,23.6,[(0,420,620,1150)]), seg(A,29.0,30.7,[WALL_A]), seg(B,25.0,26.2,[(0,800,1080,1120)]),
    seg(B,39.0,40.6,full=16), seg(A,61.6,63.2), seg(A,65.0,66.4,[WALL_A]), seg(A,68.2,70.2,[WALL_A])],21.8)
