import os,json
R=os.path.dirname(os.path.abspath(__file__));REPO=os.path.dirname(R)
P=f"file://{R}/png";S="file:///mnt/project-files/statics"
LOGO=open(os.path.join(REPO,"logo.svg")).read().replace("#0A0A0A","#0C1425")
hl=[("start","Start here"),("kit","Your kit"),("banking","Banking"),("china","China"),("office","Office"),("reviews","Reviews"),("faq","FAQ")]
grid=[(P+"/reelcover_green-box.png","r"),(S+"/S01_four-steps_01.jpg","c"),(P+"/reelcover_journey.png","r"),
      (S+"/S04_personal-vs-company_01.jpg","c"),(P+"/reelcover_five-checks.png","r"),(S+"/S02_zero-tax.jpg","p"),
      (P+"/reelcover_china-team.png","r"),(S+"/S08_myths_01.jpg","c"),(P+"/reelcover_bank-file.png","r")]
ic={"r":'<svg viewBox="0 0 24 24" width="40" height="40" fill="white"><path d="M8 5v14l11-7z"/></svg>',"c":'<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="white" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4H5a2 2 0 0 0-2 2v11"/></svg>',"p":""}
bio="""<b>Luminos · HK Company Formation</b><br><span class=cat>Business service</span><br>
🇭🇰 Hong Kong company formation, fully remote<br>
📄 Address · Secretary · Bank account support<br>
🇨🇳 China company &amp; visas<br>
💬 WhatsApp our team 👇<br>
<a>🔗 luminoscorp.com and 1 more</a>"""
html=f"""<!doctype html><html><head><meta charset=utf-8><style>
@font-face{{font-family:"DM Sans";src:url("file://{REPO}/fonts/dm-sans-stripe.woff2");font-weight:100 1000}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{width:1080px;background:#000;color:#F5F5F5;font-family:-apple-system,"DM Sans",sans-serif}}

.bar{{padding:40px 36px 20px;font-size:44px;font-weight:700;display:flex;justify-content:space-between}}
.head{{display:flex;align-items:center;gap:60px;padding:20px 36px}}
.av{{width:250px;height:250px;border-radius:50%;padding:8px;background:conic-gradient(#D91E43,#FFB8CE,#D91E43)}}
.av div{{width:100%;height:100%;border-radius:50%;background:#0C1425;border:6px solid #000;display:grid;place-items:center}}
.av svg{{width:170px;height:auto}}
.stats{{display:flex;gap:70px;font-size:34px;text-align:center}}.stats b{{display:block;font-size:42px}}
.bio{{padding:24px 36px;font-size:33px;line-height:1.42;font-family:"DM Sans","Noto Color Emoji"}}.bio .cat{{color:#A8A8A8}}.bio a{{color:#E0F1FF;font-weight:600}}
.btns{{display:flex;gap:14px;padding:10px 36px 30px}}.btns div{{flex:1;background:#262626;border-radius:16px;text-align:center;padding:20px;font-size:31px;font-weight:600}}
.btns .wa{{background:#D91E43}}
.hls{{display:flex;gap:30px;padding:16px 36px 24px;overflow:hidden}}
.hl{{text-align:center;font-size:27px;width:150px;flex:none}}
.hl img{{width:150px;height:150px;border-radius:50%;object-fit:cover;object-position:center 50%;border:3px solid #333;padding:5px;background:#000;display:block;margin-bottom:12px}}
.tabs{{display:flex;border-top:1px solid #262626}}.tabs div{{flex:1;height:90px;border-bottom:3px solid transparent}}.tabs div:first-child{{border-color:#fff}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}}
.t{{aspect-ratio:3/4;background-size:cover;background-position:center;position:relative}}.t svg{{position:absolute;top:14px;right:14px}}
</style></head><body>
<div class=bar><span>luminoscorp ✓</span><span>☰</span></div>
<div class=head><div class=av><div style="background:url(file:///mnt/project-files/instagram-profile/photo-de-profil.jpg) center/cover"></div></div><div class=stats><div><b>—</b>posts</div><div><b>12.6K</b>followers</div><div><b>5</b>following</div></div></div>
<div class=bio>{bio}</div>
<div class=btns><div>Follow</div><div class=wa>WhatsApp</div><div>Message</div></div>
<div class=hls>{''.join(f'<div class=hl><img src="{P}/cover_{k}.png">{l}</div>' for k,l in hl)}</div>
<div class=tabs><div></div><div></div><div></div></div>
<div class=grid>{''.join(f'<div class=t style="background-image:url({u})">{ic[k]}</div>' for u,k in grid)}</div>
</body></html>"""
open(os.path.join(R,"html","profile_mockup.html"),"w").write(html)
