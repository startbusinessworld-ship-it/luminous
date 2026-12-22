#!/usr/bin/env python3
"""Icon covers in red + white, styled like the HK / China flag covers (flag-shaped red card, white icon)."""
import os, re, json
R=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.dirname(R)
src=open(os.path.join(R,"build.py")).read()
CSS=re.search(r'CSS = """(.*?)"""',src,re.S).group(1).replace("REPO",REPO)
ns={}; exec(re.search(r'(IC = \{.*?\n\})',src,re.S).group(1),ns); IC=ns["IC"]
STD='<div class="bg"></div><div class="grid"></div><div class="beam"></div><div class="beam b2"></div>'
EXTRA=""".flag{width:600px;height:400px;border-radius:26px;overflow:hidden;position:relative;background:#E21B2B;display:grid;place-items:center;
 box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 3px rgba(255,255,255,.14)}
.flag svg{width:290px;height:290px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:none}
.flag:after{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,0) 40%,rgba(0,0,0,.12))}"""
names=[]
VAR={"red":("#E21B2B","#fff",True),"white":("#FFFFFF","#E21B2B",True),"line":("transparent","#FF2E3F",False)}
for v,(bgc,stc,card) in VAR.items():
  for k in ["start","kit","banking","office","reviews","faq"]:
    svg=f'<svg viewBox="0 0 24 24">{IC[k]}</svg>'
    ex=EXTRA.replace("#E21B2B",bgc).replace("stroke:#fff",f"stroke:{stc}")
    if not card: ex+=".flag{box-shadow:none}.flag:after{display:none}.flag svg{width:420px;height:420px;stroke-width:1.6}"
    body=f'<div class="cov"><div class="ring"><div class="flag">{svg}</div><i class="dot"></i></div></div>'
    open(os.path.join(R,"html",f"cover_{k}_{v}.html"),"w").write(f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{ex} html,body{{height:1080px}}</style></head><body>{STD}{body}</body></html>')
    names.append(f"cover_{k}_{v}")
json.dump(names,open("/tmp/r/redcovers.json","w"));print(names)
