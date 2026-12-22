#!/usr/bin/env python3
"""Highlights v2: human stories (real reviews, team). Reuses highlights/build.py CSS. Render: render.cjs."""
import os, re, json
ROOT=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.dirname(ROOT)
OUT=os.path.join(ROOT,"html"); os.makedirs(OUT,exist_ok=True)
src=open(os.path.join(REPO,"highlights","build.py")).read()
CSS=re.search(r'CSS = """(.*?)"""',src,re.S).group(1).replace("REPO",REPO)
LOGO=open(os.path.join(REPO,"logo.svg")).read().replace("#0A0A0A","#0C1425")
P=lambda f:"file://"+os.path.join(REPO,"photos",f)
CSS2="""
.ph{position:absolute;left:0;right:0;top:0;height:1250px;background-size:cover}
.fade{position:absolute;left:0;right:0;top:0;height:1920px;background:linear-gradient(180deg,rgba(12,20,37,.55) 0%,rgba(12,20,37,0) 14%,rgba(12,20,37,0) 45%,rgba(12,20,37,.85) 62%,#0C1425 70%)}
.rc{position:absolute;left:70px;right:70px;bottom:250px;background:#fff;color:#14181F;border-radius:34px;padding:52px 56px;box-shadow:0 30px 90px rgba(0,0,0,.45)}
.who{display:flex;align-items:center;gap:26px}
.av{width:96px;height:96px;border-radius:50%;background:#E4F1D8;color:#14181F;display:grid;place-items:center;font-size:38px;font-weight:600}
.who b{font-size:42px;font-weight:600;display:block}.who span{font-size:28px;color:#6B7280}
.tp{display:flex;gap:8px;margin:38px 0 26px}.tp i{width:52px;height:52px;background:#00B67A;display:grid;place-items:center;color:#fff;font-style:normal;font-size:36px}
.rt{font-size:44px;font-weight:600;margin-bottom:16px}
.rx{font-size:40px;line-height:1.35}
.tr{font-size:30px;line-height:1.4;color:#6B7280;margin-top:20px;font-style:italic}
.meta{margin-top:30px;display:flex;gap:14px;flex-wrap:wrap}.meta span{font-size:24px;background:#F1F2F4;color:#374151;padding:8px 16px;border-radius:8px}
.lab{position:absolute;left:84px;top:1000px;display:inline-flex}
.pill{display:inline-flex;align-items:center;gap:12px;background:#fff;color:#14181F;font-weight:600;font-size:30px;padding:14px 26px;border-radius:16px}
.pill b{color:#00B67A}
.full{position:absolute;inset:0;background-size:cover}
"""
def doc(body):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{CSS2}</style></head><body>{body}</body></html>'
def top(tag): return f'<div class="top"><div class="logo">{LOGO}</div><div class="tagh">{tag}</div></div>'
def review(photo,pos,ini,name,where,title,text,tr,date):
    trh=f'<div class="tr">{tr}</div>' if tr else ''
    return doc(f'''<div class="bg"></div><div class="ph" style="background-image:url({P(photo)});background-position:{pos}"></div><div class="fade"></div>
{top("Client review")}
<div class="rc"><div class="who"><div class="av">{ini}</div><div><b>{name}</b><span>{where}</span></div></div>
<div class="tp">{"".join("<i>★</i>" for _ in range(5))}</div>
<div class="rt">{title}</div><div class="rx">“{text}”</div>{trh}
<div class="meta">{"<span>"+date+"</span>" if date else ""}<span>Verified on Trustpilot</span></div></div>''')
S={}
S["rev_0_intro"]=doc(f'''<div class="bg"></div><div class="full" style="background-image:url({P("luminos-client-reviews-company-documents.webp")});background-position:center 70%;top:430px;height:1300px;bottom:auto;background-size:cover"></div>
<div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(180deg,#0C1425 70%,rgba(12,20,37,0))"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:420px;background:linear-gradient(0deg,#0C1425 55%,rgba(12,20,37,0))"></div>
{top("Reviews")}
<div style="position:absolute;left:84px;right:84px;top:250px"><div class="eyebrow">Client feedback</div><h1 class="s" style="margin-top:22px">Real clients. <span class="hl">Real reviews.</span></h1></div>
<div style="position:absolute;left:84px;right:84px;bottom:240px"><div class="pill"><b>★★★★★</b> Unprompted reviews on Trustpilot</div></div>''')
S["rev_1_berrajah"]=review("coffret-retouche.jpeg","center 30%","B","Berrajah","Trustpilot review","Company opened in 5 days","Company opened in 5 days. Excellent follow-up.","Excerpt translated from French","")
S["rev_2_clem"]=review("luminos-bureaux-retouche.jpeg","center 20%","CL","Clem","1 review · AE","Good service","Good service, very happy to work with them, fast and honest team. Thank you",None,"Jul 31, 2026")
S["rev_3_anthony"]=review("au-bureau-retouche.jpeg","center 25%","AM","Anthony Mickael P.","4 reviews · FR","Expérience fluide","Expérience fluide, sérieux et pro ! Je recommande","“Smooth experience, serious and professional! I recommend.”","Sep 19, 2026")
S["rev_4_mohamed"]=review("certificat.jpeg","center 30%","ME","Mohamed El M.","1 review · SG","Bonne expérience","Bonne expérience, service rapide et sans problème. Je recommande à tous mes amis.","“Good experience, fast service, no problems. I recommend them to all my friends.”","Jul 24, 2026")
S["rev_9_more"]=doc(f'''<div class="bg"></div><div class="ph" style="background-image:url({P("accompagnement.jpeg")});background-position:center 25%"></div><div class="fade"></div>
{top("Reviews")}
<div style="position:absolute;left:84px;right:84px;bottom:250px"><div class="eyebrow">Your turn</div><h1 class="s" style="margin-top:22px">Every review is <span class="hl">public.</span></h1>
<p class="lead">Read them all on Trustpilot: Luminos Corp.<br>Then talk to the team on WhatsApp.</p>
<div style="margin-top:46px"><span class="btn">Message us on WhatsApp</span></div></div>''')
def meet(photo,pos,name,line,tag):
    return doc(f'''<div class="bg"></div><div class="ph" style="background-image:url({P(photo)});background-position:{pos};height:1350px"></div><div class="fade" style="background:linear-gradient(180deg,rgba(12,20,37,.55) 0%,rgba(12,20,37,0) 14%,rgba(12,20,37,0) 50%,rgba(12,20,37,.85) 66%,#0C1425 74%)"></div>
{top(tag)}
<div style="position:absolute;left:84px;right:84px;bottom:250px"><div class="eyebrow">Meet the team</div><h1 class="s" style="margin-top:22px">Say hi to <span class="hl">{name}.</span></h1><p class="lead">{line}</p></div>''')
S["team_lina"]=meet("luminos-bureaux-retouche.jpeg","center 15%","Lina","Real people, a real office, in Guangzhou.","Our team")
S["team_ailoun"]=meet("ailoun-office-portrait-polished.webp","center 20%","Ailoun","Part of the team at our Guangzhou office.","Our team")
for k,v in S.items(): open(os.path.join(OUT,k+".html"),"w").write(v)
json.dump(list(S),open(os.path.join(ROOT,"manifest.json"),"w"))
print(len(S))
