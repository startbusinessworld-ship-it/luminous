#!/usr/bin/env python3
"""Generate Luminos static posts (1080x1350) as HTML slides. Rendered by render.mjs."""
import json, os, html

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(ROOT)
OUT = os.path.join(ROOT, "html")
os.makedirs(OUT, exist_ok=True)

LOGO = open(os.path.join(REPO, "logo.svg")).read().replace("#0A0A0A", "#0C1425")
FLAG_CN = '<span class="emo">🇨🇳</span>'
FLAG_HK = '<span class="emo">🇭🇰</span>'

CSS = """
@font-face{font-family:"DM Sans";src:url("file://REPO/fonts/dm-sans-stripe.woff2") format("woff2");font-weight:100 1000;}
@font-face{font-family:"Luminos Han";src:url("file://REPO/fonts/luminos-han.woff2") format("woff2");}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:"DM Sans",sans-serif;color:#fff;background:#0C1425;position:relative;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:
 radial-gradient(900px 600px at 105% -5%, rgba(211,9,50,.55), transparent 60%),
 radial-gradient(700px 500px at 110% 10%, rgba(255,184,206,.18), transparent 60%),
 radial-gradient(800px 700px at -20% 110%, rgba(217,30,67,.20), transparent 60%),
 linear-gradient(180deg,#101827 0%,#0C1425 100%);}
.beam{position:absolute;width:1400px;height:3px;right:-300px;top:180px;transform:rotate(-32deg);background:linear-gradient(90deg,transparent,#D30932 40%,#FFB8CE 70%,transparent);filter:blur(1px);opacity:.75}
.beam.b2{top:260px;opacity:.35;height:2px}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:90px 90px;mask-image:linear-gradient(180deg,#000 0%,transparent 70%)}
.wrap{position:absolute;inset:0;padding:96px 88px 170px;display:flex;flex-direction:column;justify-content:center}
.eyebrow{display:inline-flex;align-items:center;gap:14px;font-size:26px;letter-spacing:.14em;text-transform:uppercase;color:#C9D1DE;font-weight:500}
.eyebrow:before{content:"";width:12px;height:12px;border-radius:50%;background:#D91E43;box-shadow:0 0 18px #D91E43}
h1{font-weight:550;letter-spacing:-.035em;line-height:1.02;font-size:104px;margin-top:34px}
h1.m{font-size:86px} h1.s{font-size:70px}
h2{font-weight:550;letter-spacing:-.03em;line-height:1.08;font-size:64px;margin-top:28px}
.hl{background:linear-gradient(90deg,#FF5C7F,#FFB8CE);-webkit-background-clip:text;background-clip:text;color:transparent}
.red{color:#FF4D6D}
p.lead{font-size:36px;line-height:1.38;color:#B7C1D1;margin-top:34px;font-weight:400;max-width:860px}
p.small{font-size:28px;line-height:1.4;color:#8D98AB;margin-top:24px}
.foot{position:absolute;left:70px;right:88px;bottom:46px;display:flex;align-items:center;justify-content:space-between}
.foot .logo svg{height:84px;width:auto;display:block}
.foot .url{font-size:26px;color:#8D98AB;letter-spacing:.02em}
.dots{display:flex;gap:10px}.dots i{width:12px;height:12px;border-radius:6px;background:rgba(255,255,255,.22)}.dots i.on{width:34px;background:#D91E43}
.swipe{font-size:26px;color:#C9D1DE;display:flex;align-items:center;gap:12px}
.card{background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);border-radius:26px;padding:40px 44px;backdrop-filter:blur(8px)}
.list{display:flex;flex-direction:column;gap:34px;margin-top:56px}
.row{display:flex;gap:26px;align-items:flex-start;font-size:42px;line-height:1.25;font-weight:450}
.row small{display:block;font-size:30px;color:#8D98AB;font-weight:400;margin-top:8px;line-height:1.35}
.chk{flex:none;width:52px;height:52px;border-radius:14px;background:rgba(217,30,67,.16);border:1px solid rgba(217,30,67,.55);display:grid;place-items:center;color:#FF4D6D;font-size:30px;font-weight:700;margin-top:-4px}
.x{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.18);color:#8D98AB}
.num{font-size:200px;font-weight:550;letter-spacing:-.06em;line-height:.8;color:transparent;-webkit-text-stroke:2px rgba(255,92,127,.85)}
.btn{display:inline-flex;align-items:center;gap:16px;background:#D91E43;color:#fff;border-radius:12px;padding:26px 40px;font-size:34px;font-weight:550;box-shadow:0 18px 50px rgba(217,30,67,.45)}
.pill{display:inline-flex;align-items:center;gap:12px;border:1px solid rgba(255,255,255,.18);border-radius:100px;padding:12px 24px;font-size:26px;color:#C9D1DE;background:rgba(255,255,255,.05)}
.emo{font-family:"Noto Color Emoji";font-size:.9em;position:relative;top:-.04em}
.flag{display:inline-block;vertical-align:middle;width:1.15em;height:.77em;border-radius:.1em;overflow:hidden;margin:0 .1em;position:relative;top:-.06em;box-shadow:0 0 0 1px rgba(255,255,255,.2)}
.flag svg{width:100%;height:100%;display:block}
.photo{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,20,37,.15) 0%,rgba(12,20,37,.2) 35%,rgba(12,20,37,.88) 62%,#0C1425 100%)}
.shade.top{background:linear-gradient(0deg,rgba(12,20,37,.1) 30%,rgba(12,20,37,.92) 75%)}
.vs{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:44px}
.vs .card{padding:34px 34px}
.vs h3{font-size:30px;font-weight:550;letter-spacing:.06em;text-transform:uppercase;margin-bottom:22px}
.vs .it{font-size:34px;line-height:1.3;padding:16px 0;border-top:1px solid rgba(255,255,255,.08);display:flex;gap:14px}
.vs .bad h3{color:#8D98AB}.vs .good{border-color:rgba(217,30,67,.6);background:linear-gradient(180deg,rgba(217,30,67,.16),rgba(217,30,67,.04))}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:50px}
.tile{padding:34px 32px;border-radius:24px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12)}
.tile .ic{font-size:50px;font-family:"Noto Color Emoji"}.tile b{display:block;font-size:36px;font-weight:550;margin-top:18px;letter-spacing:-.01em}.tile span.emo{display:inline;font-size:1em;color:inherit;margin:0}
.tile span{display:block;font-size:26px;color:#8D98AB;margin-top:8px;line-height:1.35}
.tag{display:inline-block;font-size:24px;font-weight:600;letter-spacing:.14em;padding:8px 16px;border-radius:8px}
.tag.myth{background:rgba(255,255,255,.1);color:#C9D1DE}.tag.fact{background:#D91E43;color:#fff}
.strike{text-decoration:line-through;text-decoration-color:#D91E43;text-decoration-thickness:6px;color:#8D98AB}
.spacer{flex:1}
"""

def dots(i, n):
    return '<div class="dots">' + "".join(f'<i class="{"on" if k==i else ""}"></i>' for k in range(n)) + "</div>"

def page(body, i=0, n=1, bg="std", photo=None, pos="center", shade="", swipe=False):
    layers = ""
    if photo:
        layers = f'<div class="photo" style="background-image:url(file://{REPO}/photos/{photo});background-position:{pos}"></div><div class="shade {shade}"></div>'
    else:
        layers = '<div class="bg"></div><div class="grid"></div><div class="beam"></div><div class="beam b2"></div>'
    right = ""
    if n > 1:
        right = dots(i, n) if not (swipe and i == 0) else '<div class="swipe">Swipe <span class="red">→</span></div>'
    else:
        right = '<div class="url">luminoscorp.com</div>'
    foot = f'<div class="foot"><div class="logo">{LOGO}</div>{right}</div>'
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("REPO", REPO)}</style></head><body>{layers}<div class="wrap">{body}</div>{foot}</body></html>'

def rows(items, mark="✓", cls=""):
    out = '<div class="list">'
    for it in items:
        t, s = (it if isinstance(it, tuple) else (it, None))
        out += f'<div class="row"><div class="chk {cls}">{mark}</div><div>{t}{f"<small>{s}</small>" if s else ""}</div></div>'
    return out + "</div>"

CTA = lambda i, n, title="Ready to start?": page(f'''
<div class="eyebrow">Luminos · Hong Kong company formation</div>
<div class="spacer"></div>
<h1 class="m">{title}</h1>
<p class="lead">Tell us about your business on WhatsApp. We reply with the next step.</p>
<div style="margin-top:56px;display:flex;gap:20px;flex-wrap:wrap"><div class="btn">Message us on WhatsApp ↗</div></div>
<p class="small">+852 6645 5426 · luminoscorp.com · link in bio</p>
<div class="spacer"></div>''', i, n)

POSTS = {}

# S01 carousel: 4 steps from home
n = 6
POSTS["S01_four-steps"] = [
 page(f'''<div class="eyebrow">How it works</div><div class="spacer"></div>
<h1>Your {FLAG_HK} Hong Kong company, <span class="hl">without leaving home.</span></h1>
<p class="lead">4 steps. No flight. Here is the whole journey.</p><div class="spacer"></div>''', 0, n, swipe=True),
 *[page(f'''<div class="eyebrow">Step {k+1} of 4</div><div class="spacer"></div><div class="num">0{k+1}</div>
<h2>{t}</h2><p class="lead">{d}</p><div class="spacer"></div>''', k+1, n) for k,(t,d) in enumerate([
  ("You tell us about your business.", "One WhatsApp message: what you sell, who your clients are, where you work from."),
  ("You send your documents online.", "Passport and proof of address for each shareholder and director. Photos or scans are fine to start."),
  ("We check the name and prepare the forms.", "Company name, shareholders, directors, registered address and company secretary: we prepare the file and you sign online."),
  ("Hong Kong issues your certificates.", "Certificate of Incorporation and Business Registration Certificate. Your company kit is prepared, and you never had to fly."),
 ])],
 CTA(5, n),
]

# S02 single: 0% tax truth
POSTS["S02_zero-tax"] = [page(f'''<div class="eyebrow">Hong Kong tax, honestly</div>
<h1 class="m" style="margin-top:40px">“0% tax in {FLAG_HK} Hong Kong.”</h1>
<h2 style="font-size:56px;color:#B7C1D1">True? <span class="hl">Only in one case.</span></h2>
<div class="card" style="margin-top:56px">
 <div class="row"><div class="chk">✓</div><div>Profits earned <b>outside</b> Hong Kong<small>Can be exempt, if the offshore conditions are met and accepted.</small></div></div>
 <div class="row" style="margin-top:30px"><div class="chk x">%</div><div>Profits earned <b>in</b> Hong Kong<small>8.25% on the first HKD 2 million, then 16.5%.</small></div></div>
</div>
<p class="small">Filings are still required every year, and your home country has its own rules. Get advice for your situation.</p>''')]

# S03 carousel: company kit with real photo
n = 5
POSTS["S03_company-kit"] = [
 page(f'''<div class="spacer"></div><div class="eyebrow">Real Luminos client kit</div>
<h1 class="m">What a Hong Kong company <span class="hl">looks like in real life.</span></h1>''', 0, n, photo="coffret-retouche.jpeg", pos="center 30%", swipe=True),
 page(f'''<div class="eyebrow">Inside the box · 1/3</div><h2>Proof that your company exists.</h2>
{rows([("Certificate of Incorporation","Issued by the Companies Registry. Your company is born."),("Business Registration Certificate","Shows your company is registered to do business."),("Articles of Association","The rules of your company.")])}''', 1, n),
 page(f'''<div class="eyebrow">Inside the box · 2/3</div><h2>The tools you use every day.</h2>
{rows([("Company seal and stamps","For contracts, bank forms and official papers."),("Share certificates","Who owns what, on paper."),("Company registers and minutes","The records your company must keep.")])}''', 2, n),
 page(f'''<div class="spacer"></div><div class="eyebrow">Inside the box · 3/3</div>
<h2>Everything prepared by our team. <span class="hl">Nothing to collect in person.</span></h2>''', 3, n, photo="certificat.jpeg", pos="center 35%"),
 CTA(4, n, "Want your own <span class='hl'>green box?</span>"),
]

# S04 carousel: personal vs company account
n = 4
POSTS["S04_personal-vs-company"] = [
 page(f'''<div class="eyebrow">Getting paid by clients</div><div class="spacer"></div>
<h1 class="m">Still getting paid on your <span class="strike">personal account?</span></h1>
<p class="lead">It works... until the bank asks questions.</p><div class="spacer"></div>''', 0, n, swipe=True),
 page(f'''<div class="eyebrow">Side by side</div><h2>Personal account vs company account</h2>
<div class="vs"><div class="card bad"><h3>Personal</h3>
<div class="it">✕ Client money mixed with your rent</div><div class="it">✕ Bank flags “unusual activity”</div><div class="it">✕ Invoices in your own name</div><div class="it">✕ Hard to prove what is business</div></div>
<div class="card good"><h3 class="red">Company</h3>
<div class="it"><span class="red">✓</span> Business money kept apart</div><div class="it"><span class="red">✓</span> Built for client payments</div><div class="it"><span class="red">✓</span> Invoices in your company's name</div><div class="it"><span class="red">✓</span> Clear records for every payment</div></div></div>''', 1, n),
 page(f'''<div class="eyebrow">Good to know</div><div class="spacer"></div>
<h2>A company comes first. <span class="hl">The business account is a separate step.</span></h2>
<p class="lead">The bank decides. We help you prepare a clear file: what you sell, who pays you, and where the money comes from.</p><div class="spacer"></div>''', 2, n),
 CTA(3, n, "Make your business <span class='hl'>official.</span>"),
]

# S05 single: quote over HK skyline
POSTS["S05_real-business"] = [page(f'''<div class="spacer"></div><div class="eyebrow">{FLAG_HK} Hong Kong</div>
<h1 class="m">Your business is real.<br><span class="hl">Give it a real company.</span></h1>
<p class="lead">Set up remotely, with a team that answers on WhatsApp.</p>''', photo="hong-kong.jpg", pos="center", shade="")]

# S06 carousel: 5 checks before choosing an agent
n = 7
checks = [
 ("A real office you can visit.", "Ours is in Guangzhou. Come and say hello."),
 ("A real team you can talk to.", "People who answer your questions, not only a chatbot."),
 ("Official documents in your hands.", "Your certificates and company kit, not just a PDF."),
 ("They tell you the truth about tax.", "0% only applies to offshore profits, if the conditions are met."),
 ("They are still there next year.", "Annual return, renewal, company secretary: a company lives every year."),
]
CHECK_PHOTOS={0:("luminos-bureaux-retouche.jpeg","center 20%"),1:("au-bureau-retouche.jpeg","center 25%"),2:("accompagnement.jpeg","center 30%")}
POSTS["S06_five-checks"] = [
 page(f'''<div class="eyebrow">Before you pay anyone</div><div class="spacer"></div>
<h1 class="m">5 checks before choosing your <span class="hl">Hong Kong formation agent.</span></h1>
<p class="lead">Save this post for later.</p><div class="spacer"></div>''', 0, n, swipe=True),
 *[(page(f'''<div class="spacer"></div><div class="eyebrow">Check {k+1} of 5</div>
<h2>{t}</h2><p class="lead" style="color:#D5DCE6">{d}</p>''', k+1, n, photo=CHECK_PHOTOS[k][0], pos=CHECK_PHOTOS[k][1]) if k in CHECK_PHOTOS else
    page(f'''<div class="eyebrow">Check {k+1} of 5</div><div class="spacer"></div><div class="num">{k+1}</div>
<h2>{t}</h2><p class="lead">{d}</p><div class="spacer"></div>''', k+1, n)) for k,(t,d) in enumerate(checks)],
 CTA(6, n, "Luminos ticks <span class='hl'>all five.</span>"),
]

# S07 single: what you need to start
POSTS["S07_what-you-need"] = [page(f'''<div class="eyebrow">Checklist · save it</div>
<h1 class="s" style="margin-top:36px">What you need to open a <span class="hl">Hong Kong company</span></h1>
{rows([("Passport","For each shareholder and director."),("Proof of address","A recent utility bill or bank statement."),("2 or 3 company name ideas","In English, and in Chinese if you want one."),("A short description of your business","What you sell, to whom, and from where.")])}
<p class="small" style="margin-top:40px">No trip to Hong Kong. No local director needed.</p>''')]

# S08 carousel: myths vs facts
n = 6
myths = [
 ("You must live in Hong Kong.", "Non-residents can own and direct a Hong Kong company."),
 ("You must fly to Hong Kong.", "The company can be set up 100% remotely. You sign online."),
 ("A Hong Kong company means no tax.", "Only offshore profits can be exempt, if the conditions are met. Your home country has its own rules."),
 ("The bank account comes with the company.", "It is a separate application. The bank decides, so a well-prepared file matters."),
]
POSTS["S08_myths"] = [
 page(f'''<div class="eyebrow">Myth vs fact</div><div class="spacer"></div>
<h1 class="m">4 things people get wrong about {FLAG_HK} <span class="hl">Hong Kong companies.</span></h1><div class="spacer"></div>''', 0, n, swipe=True),
 *[page(f'''<div class="eyebrow">{k+1} of 4</div><div class="spacer"></div>
<div><span class="tag myth">MYTH</span></div><h2 class="strike" style="font-size:58px">{m}</h2>
<div style="margin-top:60px"><span class="tag fact">FACT</span></div><h2>{f}</h2><div class="spacer"></div>''', k+1, n) for k,(m,f) in enumerate(myths)],
 CTA(5, n, "Questions? <span class='hl'>Ask a real person.</span>"),
]

# S09 single: who is it for
POSTS["S09_who-for"] = [page(f'''<div class="eyebrow">Who opens a Hong Kong company?</div>
<h1 class="s" style="margin-top:34px">Probably <span class="hl">someone like you.</span></h1>
<div class="tiles">
<div class="tile"><div class="ic">🛒</div><b>E-commerce sellers</b><span>Shopify, Amazon, dropshipping</span></div>
<div class="tile"><div class="ic">💼</div><b>Freelancers</b><span>Invoice clients worldwide</span></div>
<div class="tile"><div class="ic">📦</div><b>Importers</b><span>Suppliers in China {FLAG_CN}</span></div>
<div class="tile"><div class="ic">📈</div><b>Agencies</b><span>Marketing, design, dev</span></div>
<div class="tile"><div class="ic">💻</div><b>SaaS founders</b><span>Users in many countries</span></div>
<div class="tile"><div class="ic">🎓</div><b>Coaches & creators</b><span>Courses, brand deals</span></div>
</div>''')]

# S10 single: China team
POSTS["S10_china-team"] = [page(f'''<div class="spacer"></div><div class="eyebrow">{FLAG_CN} Our office in Guangzhou</div>
<h1 class="m">Your suppliers are in China. <span class="hl">So is our team.</span></h1>
<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:40px"><span class="pill">{FLAG_HK} Hong Kong company</span><span class="pill">{FLAG_CN} China company</span><span class="pill">{FLAG_CN} Business visa</span></div>''', photo="guangzhou.jpg", pos="center")]

if __name__ == "__main__":
    manifest = []
    for pid, slides in POSTS.items():
        for k, h in enumerate(slides):
            name = f"{pid}_{k+1:02d}" if len(slides) > 1 else pid
            open(os.path.join(OUT, name + ".html"), "w").write(h)
            manifest.append(name)
    json.dump(manifest, open(os.path.join(ROOT, "manifest.json"), "w"), indent=1)
    print(len(POSTS), "posts,", len(manifest), "slides")
