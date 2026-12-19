#!/usr/bin/env python3
"""Luminos daily Instagram stories (1080x1920).
- M*: motion-design slides in the carousel/highlight style (rendered to PNG by render.cjs).
- R*: real photos/videos with light, Instagram-native caption stickers.
  Photos are composed in HTML; videos get a transparent overlay PNG composited by make_videos.py.
Real media lives in stories/media/ (gitignored, user footage stays off GitHub)."""
import os, json
ROOT = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(ROOT)
OUT = os.path.join(ROOT, "html"); os.makedirs(OUT, exist_ok=True)
MEDIA = os.path.join(ROOT, "media")
# reuse the highlight design system (CSS, logo, icons, helpers)
src = open(os.path.join(REPO, "highlights", "build.py")).read().split("\nH = {}")[0]
g = {"__file__": os.path.join(REPO, "highlights", "build.py")}; exec(src, g)
CSS, LOGO, STD, rows, tiles, icon, HK, CN = g["CSS"], g["LOGO"], g["STD"], g["rows"], g["tiles"], g["icon"], g["HK"], g["CN"]
CSS = CSS.replace("REPO", REPO)

EXTRA = """
.big{font-size:150px;font-weight:600;letter-spacing:-.05em;line-height:.95}
.verdict{align-self:flex-start;display:inline-flex;align-items:center;gap:18px;font-size:44px;font-weight:600;padding:16px 34px;border-radius:100px;background:#D91E43;box-shadow:0 14px 40px rgba(217,30,67,.45)}
.verdict.ok{background:#1E9E6A;box-shadow:0 14px 40px rgba(30,158,106,.4)}
.choices{display:flex;flex-direction:column;gap:24px;margin-top:60px}
.choice{display:flex;align-items:center;gap:30px;font-size:46px;font-weight:500;padding:30px 36px;border-radius:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}
.choice b{flex:none;width:76px;height:76px;border-radius:50%;display:grid;place-items:center;background:#D91E43;font-size:40px}
.next{font-size:32px;color:#C9D1DE;margin-top:70px;display:flex;align-items:center;gap:14px}
.reply{position:absolute;left:84px;right:84px;bottom:300px;text-align:center;font-size:32px;color:#C9D1DE}
.thumb{width:100%;height:560px;border-radius:30px;background-size:cover;background-position:center;margin-top:56px;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.45)}
"""
def page(body, layers, transparent=False):
    bg = "html,body{background:transparent!important}" if transparent else ""
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA}{STICK}{bg}</style></head><body>{layers}{body}</body></html>'

def slide(body, tag="Daily", reply=None):
    top = f'<div class="top"><div class="logo">{LOGO}</div><div class="tagh">{tag}</div></div>'
    bot = '<div class="bottom"><span>luminoscorp.com</span><span>WhatsApp +852 6645 5426</span></div>'
    rp = f'<div class="reply">{reply}</div>' if reply else ""
    return page(top + f'<div class="wrap">{body}</div>' + rp + bot, STD)

# ---------- Instagram-native caption stickers for real media ----------
STICK = """
.cap{position:absolute;left:70px;right:70px;text-align:center;font-family:"DM Sans",sans-serif}
.cap .l{display:inline;background:#fff;color:#0C1425;font-weight:600;font-size:58px;line-height:1.42;letter-spacing:-.015em;padding:8px 24px;border-radius:16px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.cap.dark .l{background:#0C1425;color:#fff}
.cap.red .l{background:#D91E43;color:#fff}
.loc{position:absolute;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:12px;background:#fff;color:#D91E43;font-weight:700;font-size:38px;letter-spacing:.04em;text-transform:uppercase;padding:16px 30px;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.25);white-space:nowrap}
.loc svg{width:40px;height:40px;stroke:#D91E43}
.note{position:absolute;left:90px;right:90px;bottom:250px;text-align:center;font-size:27px;color:#fff;opacity:.92;text-shadow:0 2px 8px rgba(0,0,0,.8)}
.handle{position:absolute;left:50%;transform:translateX(-50%);bottom:330px;font-size:30px;font-weight:600;color:#fff;background:rgba(12,20,37,.55);padding:10px 22px;border-radius:100px}
.media{position:absolute;inset:0;background-size:cover;background-position:center}
.fitbg{position:absolute;inset:-60px;background-size:cover;background-position:center;filter:blur(40px) brightness(.6)}
.fit{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);width:100%}
"""
PIN = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
def stickers(cap, y=1230, loc=None, locy=300, style="", note=None):
    o = ""
    if loc: o += f'<div class="loc" style="top:{locy}px">{PIN}{loc}</div>'
    if cap: o += f'<div class="cap {style}" style="top:{y}px">' + "<br>".join(f'<span class="l">{l}</span>' for l in cap) + "</div>"
    if note: o += f'<div class="note">{note}</div>'
    return o
def real_photo(photo, cap, pos="center", fit=False, **kw):
    url = f"file://{MEDIA}/{photo}"
    if fit: layers = f'<div class="fitbg" style="background-image:url({url})"></div><img class="fit" src="{url}">'
    else: layers = f'<div class="media" style="background-image:url({url});background-position:{pos}"></div>'
    return page(stickers(cap, **kw), layers)
def overlay(cap, **kw): return page(stickers(cap, **kw), "", transparent=True)

TAX = "0% profits tax only applies if the offshore conditions are met."
S = {}  # name -> html
V = {}  # video stories: name -> (source, [(start,end),...], fit, volume)

# ================= REAL VIDEOS =================
GROO = "Salle de réunion moderne et lumineuse - GROO9755.MP4"
SNHX = "Organisation des documents et gestion de la documentation - 2026-05-09 - SNHX8424.MP4"
QIWD = "Visite de bureaux - 2026-05-17 - QIWD6098.MP4"
def vid(name, src, cuts, cap, fit=False, vol=1.0, **kw):
    V[name] = dict(src=src, cuts=cuts, fit=fit, vol=vol); S[name] = overlay(cap, **kw)
vid("R01_office-door", GROO, [(0.0, 6.5)], ["Good morning from", "the office ☀️"], loc="Guangzhou, China", locy=1440, y=1560, vol=.6)
vid("R02_lounge", GROO, [(7.0, 12.0)], ["Where we sit down", "with our clients"], y=1250, vol=.6)
vid("R03_wall-pan", GROO, [(12.5, 22.5)], ["Every service we offer,", "on one wall 👇"], y=1250, vol=.6)
vid("R04_desk", GROO, [(24.0, 27.3)], ["Every file starts", "at this desk"], y=1250, vol=.6)
vid("R05_view", GROO, [(28.1, 31.0)], ["Office view today 🌿"], loc="Guangzhou", y=1300, vol=.6)
vid("R06_wall-talk-1", "IMG_0486.MOV", [(0.0, 13.0)], ["Our team walks you", "through what we do"], y=1330)
vid("R07_wall-talk-2", "IMG_0486.MOV", [(15.0, 29.0)], ["Bank accounts, visas,", "tax audit 📌"], y=1330)
vid("R08_client-visit", QIWD, [(5.0, 19.0)], ["Client visits =", "our favourite days 🤝"], y=1330, vol=.6)
vid("R09_statutory-book", SNHX, [(61.0, 73.0)], ["Inside a company kit:", "the statutory book 📗"], fit=True, y=1380, vol=.5)
vid("R10_company-chop", SNHX, [(80.0, 95.0)], ["…and the company", "chop + seal 🔴"], fit=True, y=1380, vol=.5)
vid("R11_kit-box", "IMG_0478.MOV", [(0.0, 10.17)], ["Another company kit,", "ready to go 📦"], y=1380)
vid("R12_team-message", "HRYD7514.MOV", [(0.0, 12.4)], ["A quick message", "from our team 👋"], y=1380, note=TAX)
vid("R13_ask-us", "IMG_0480.MOV", [(0.0, 8.8)], ["Questions?", "Ask us, we reply 💬"], y=1380)
vid("R14_here-to-help", "IMG_0485.MOV", [(0.0, 5.0)], ["We're here to help 🙌"], y=1400)
vid("R15_lets-talk", "IMG_0484.MOV", [(0.0, 5.8)], ["Hong Kong company?", "Let's talk 💬"], y=1380)
vid("R16_green-folder", "IMG_0477.MOV", [(0.0, 3.8)], ["Your documents,", "all in one folder 📂"], y=1380, note=TAX)

# ================= REAL PHOTOS =================
S["R17_hong-kong"] = real_photo("skyline.jpg", ["Where your company", "is registered 🇭🇰"], pos="center", loc="Hong Kong", y=1250)
S["R18_hsbc"] = real_photo("hsbc.jpg", ["Bank file day 🏦", "we help you prepare it"], pos="35% center", loc="Hong Kong", y=1300)
S["R19_staff-desk"] = real_photo("staff-desk.jpg", ["Files in progress 💻"], pos="center", y=1330)
S["R20_staff-smile"] = real_photo("staff-smile.jpg", ["Say hi to the team 👋"], pos="center", y=1360)
S["R21_visitors-sign"] = real_photo("visitors-sign.jpg", ["Visitors at our", "Guangzhou office 🤝"], pos="center", y=1340)
S["R22_office-desk"] = real_photo("office-desk.jpg", ["Ready for", "today's files ☕"], pos="center", y=1330)
S["R23_calligraphy"] = real_photo("calligraphy.jpg", ["財源廣進", "“May wealth flow in", "from every side” 🧧"], pos="center 30%", y=1180)
S["R24_certificate"] = real_photo("certificate.jpg", ["This is what a", "Certificate of Incorporation", "looks like 📄"], pos="center", y=270, style="dark")
S["R25_office-sign"] = real_photo("office-sign.jpg", ["Our door is open,", "come and visit"], pos="center", loc="Guangzhou, China", y=1300)
S["R26_two-staff"] = real_photo("two-staff.jpg", ["Two desks,", "dozens of files 📂"], pos="center", y=1330)

# ================= MOTION SLIDES =================
def myth(q, i):
    return slide(f'''<div class="eyebrow">Myth or fact?</div><div class="spacer"></div>
<h1 class="m">{q}</h1>
<div class="next">Tap for the answer →</div><div class="spacer"></div>''', "Myth or fact")
def answer(kind, title, text):
    v = '<div class="verdict">✕ Myth</div>' if kind == "myth" else '<div class="verdict ok">✓ Fact</div>'
    return slide(f'''<div class="spacer"></div>{v}<h1 class="s" style="margin-top:44px">{title}</h1>
<p class="lead">{text}</p><div class="spacer"></div>''', "Myth or fact")
S["M01_myth-live-q"] = myth(f'You must live in Hong Kong {HK} to own <span class="hl">a Hong Kong company.</span>', 0)
S["M02_myth-live-a"] = answer("myth", 'You can own and direct it <span class="hl">from anywhere.</span>', "Luminos provides the registered address and the company secretary in Hong Kong. Formation is done remotely.")
S["M03_myth-tax-q"] = myth('A Hong Kong company <span class="hl">always pays 0% tax.</span>', 0)
S["M04_myth-tax-a"] = answer("myth", '0% is possible, <span class="hl">not automatic.</span>', "Profits from outside Hong Kong can be exempt if the offshore conditions are met. Otherwise profits tax is 8.25% on the first HKD 2M, then 16.5%.")
S["M05_myth-name-q"] = myth('A Hong Kong company can have <span class="hl">an English name.</span>', 0)
S["M06_myth-name-a"] = answer("fact", 'English, Chinese, <span class="hl">or both.</span>', "You choose the name. We check it is available before filing.")
S["M07_didyouknow-vat"] = slide(f'''<div class="eyebrow">Did you know?</div><div class="spacer"></div>
<div class="big">No VAT.</div><h1 class="m" style="margin-top:18px"><span class="hl">No sales tax.</span></h1>
<p class="lead">Hong Kong {HK} charges no VAT or GST on sales.</p><div class="spacer"></div>''', "Did you know")
S["M08_didyouknow-dividends"] = slide(f'''<div class="eyebrow">Did you know?</div><div class="spacer"></div>
<h1 class="m">Hong Kong has no tax on <span class="hl">dividends or capital gains.</span></h1>
<p class="lead">Your personal tax still depends on where you live.</p><div class="spacer"></div>''', "Did you know")
S["M09_didyouknow-minimum"] = slide(f'''<div class="eyebrow">Did you know?</div>
<h1 class="s">The minimum for <span class="hl">a Hong Kong company.</span></h1>
{rows([("1 director","Any nationality. Can be you."),("1 shareholder","Can be the same person."),("A company secretary","Provided by Luminos."),("A registered address","In Hong Kong, provided by Luminos.")])}''', "Did you know")
S["M10_tip-separate"] = slide(f'''<div class="eyebrow">Quick tip</div><div class="spacer"></div>
<h1 class="m">Keep business money <span class="hl">and personal money apart.</span></h1>
<p class="lead">Clients pay the company. The company pays suppliers. Your bank file and your accounts stay clean.</p><div class="spacer"></div>''', "Quick tip")
S["M11_tip-documents"] = slide(f'''<div class="eyebrow">Quick tip</div>
<h1 class="s">To start, <span class="hl">have these ready.</span></h1>
{rows([("Passport","A clear scan of the photo page."),("Proof of address","A recent bill or bank statement."),("Your project in a few lines","What you sell, to whom, from where.")])}''', "Quick tip")
S["M12_poll-clients"] = slide(f'''<div class="eyebrow">Quick question</div>
<h1 class="s">Where are <span class="hl">your clients?</span></h1>
<div class="choices"><div class="choice"><b>1</b>Europe</div><div class="choice"><b>2</b>USA &amp; Canada</div><div class="choice"><b>3</b>Asia</div><div class="choice"><b>4</b>Africa &amp; Middle East</div></div>''', "Your turn", reply="Reply with 1, 2, 3 or 4 👇")
S["M13_this-week"] = slide(f'''<div class="eyebrow">This week at Luminos</div>
<div class="thumb" style="background-image:url(file://{MEDIA}/staff-desk.jpg)"></div>
{rows([("Company files in progress",None),("Bank applications prepared",None),("Client visits in Guangzhou",None)])}''', "Behind the scenes")
S["M14_2027"] = slide(f'''<div class="eyebrow">New year, new structure</div><div class="spacer"></div>
<div class="big">2027</div><h1 class="m" style="margin-top:18px">Start it with <span class="hl">your own company.</span></h1>
<p class="lead">Tell us about your project on WhatsApp. A real person replies.</p><div class="spacer"></div>''', "New year")
S["M15_reply-hk"] = slide(f'''<div class="eyebrow">Next step</div><div class="spacer"></div>
<h1 class="m">Reply <span class="hl">“HK”</span> to this story.</h1>
<p class="lead">We'll message you back and explain the steps for your project.</p>
<div style="margin-top:64px"><div class="btn">Or WhatsApp us ↗</div></div><div class="spacer"></div>''', "Your turn")

names = sorted(S)
for n in names: open(os.path.join(OUT, n + ".html"), "w").write(S[n])
json.dump({"pages": names, "videos": V}, open(os.path.join(ROOT, "manifest.json"), "w"), ensure_ascii=False, indent=1)
print(len(names), "pages,", len(V), "videos")
