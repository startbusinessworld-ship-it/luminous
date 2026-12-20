#!/usr/bin/env python3
"""Luminos Instagram highlight covers + highlight stories (1080x1920). Rendered by render.cjs."""
import os, json
ROOT = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(ROOT)
OUT = os.path.join(ROOT, "html"); os.makedirs(OUT, exist_ok=True)
LOGO = open(os.path.join(REPO, "logo.svg")).read().replace("#0A0A0A", "#0C1425")
HK = '<span class="emo">🇭🇰</span>'; CN = '<span class="emo">🇨🇳</span>'

CSS = """
@font-face{font-family:"DM Sans";src:url("file://REPO/fonts/dm-sans-stripe.woff2") format("woff2");font-weight:100 1000;}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:"DM Sans",sans-serif;color:#fff;background:#0C1425;position:relative;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:
 radial-gradient(1000px 800px at 110% -5%, rgba(211,9,50,.55), transparent 60%),
 radial-gradient(800px 600px at 115% 8%, rgba(255,184,206,.16), transparent 60%),
 radial-gradient(900px 900px at -25% 105%, rgba(217,30,67,.22), transparent 60%),
 linear-gradient(180deg,#101827 0%,#0C1425 100%);}
.beam{position:absolute;width:1700px;height:3px;right:-420px;top:250px;transform:rotate(-32deg);background:linear-gradient(90deg,transparent,#D30932 40%,#FFB8CE 70%,transparent);filter:blur(1px);opacity:.7}
.beam.b2{top:340px;opacity:.32;height:2px}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:90px 90px;mask-image:linear-gradient(180deg,#000 0%,transparent 60%)}
.wrap{position:absolute;left:0;right:0;top:250px;bottom:330px;padding:0 84px;display:flex;flex-direction:column;justify-content:center}
.top{position:absolute;left:78px;right:84px;top:120px;display:flex;align-items:center;justify-content:space-between}
.top .logo svg{height:92px;width:auto;display:block}
.top .tagh{font-size:24px;letter-spacing:.16em;text-transform:uppercase;color:#C9D1DE;border:1px solid rgba(255,255,255,.18);padding:10px 20px;border-radius:100px;background:rgba(255,255,255,.05)}
.bottom{position:absolute;left:84px;right:84px;bottom:190px;display:flex;align-items:center;justify-content:space-between;font-size:26px;color:#8D98AB}
.prog{display:flex;gap:10px}.prog i{width:12px;height:12px;border-radius:6px;background:rgba(255,255,255,.22)}.prog i.on{width:34px;background:#D91E43}
.eyebrow{display:inline-flex;align-items:center;gap:14px;font-size:28px;letter-spacing:.14em;text-transform:uppercase;color:#C9D1DE;font-weight:500}
.eyebrow:before{content:"";width:13px;height:13px;border-radius:50%;background:#D91E43;box-shadow:0 0 18px #D91E43}
h1{font-weight:550;letter-spacing:-.035em;line-height:1.03;font-size:108px;margin-top:36px}
h1.m{font-size:92px} h1.s{font-size:76px}
.hl{background:linear-gradient(90deg,#FF5C7F,#FFB8CE);-webkit-background-clip:text;background-clip:text;color:transparent}
.red{color:#FF4D6D}
p.lead{font-size:40px;line-height:1.4;color:#B7C1D1;margin-top:38px;max-width:900px}
p.small{font-size:30px;line-height:1.4;color:#8D98AB;margin-top:28px}
.list{display:flex;flex-direction:column;gap:38px;margin-top:64px}
.row{display:flex;gap:28px;align-items:flex-start;font-size:44px;line-height:1.25;font-weight:450}
.row small{display:block;font-size:31px;color:#8D98AB;font-weight:400;margin-top:8px;line-height:1.35}
.chk{flex:none;width:58px;height:58px;border-radius:15px;background:rgba(217,30,67,.16);border:1px solid rgba(217,30,67,.55);display:grid;place-items:center;color:#FF4D6D;font-size:32px;font-weight:700;margin-top:-4px}
.n{font-size:30px}
.btn{display:inline-flex;align-items:center;gap:16px;background:#D91E43;color:#fff;border-radius:14px;padding:30px 46px;font-size:38px;font-weight:550;box-shadow:0 18px 50px rgba(217,30,67,.45)}
.card{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);border-radius:28px;padding:42px 46px}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:60px}
.tile{padding:38px 34px;border-radius:26px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.12)}
.tile svg{width:62px;height:62px;stroke:#FF4D6D}
.tile b{display:block;font-size:38px;font-weight:550;margin-top:22px;letter-spacing:-.01em;line-height:1.15}
.tile span{display:block;font-size:28px;color:#8D98AB;margin-top:10px;line-height:1.35}
.photo{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,20,37,.55) 0%,rgba(12,20,37,.05) 18%,rgba(12,20,37,.1) 42%,rgba(12,20,37,.9) 64%,#0C1425 100%)}
.qa{font-size:34px;letter-spacing:.12em;color:#FF4D6D;font-weight:600}
.quote{font-size:64px;line-height:1.15;letter-spacing:-.025em;font-weight:500}
.stars{color:#FFC24D;font-size:44px;letter-spacing:6px}
.spacer{flex:1}
.emo{font-family:"Noto Color Emoji";font-size:.85em;position:relative;top:-.04em}
/* cover */
.cov{position:absolute;inset:0;display:grid;place-items:center}
.ring{width:860px;height:860px;border-radius:50%;display:grid;place-items:center;position:relative;
 background:radial-gradient(circle at 50% 40%,rgba(217,30,67,.28),rgba(217,30,67,.06) 60%,transparent 72%);
 box-shadow:inset 0 0 0 5px rgba(255,92,127,.6), 0 0 120px rgba(217,30,67,.35)}
.ring svg{width:470px;height:470px;stroke:#fff;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 22px rgba(255,120,150,.45))}
.ring .dot{position:absolute;width:26px;height:26px;border-radius:50%;background:#D91E43;box-shadow:0 0 24px #D91E43;top:118px;right:150px}
"""

# lucide-style icons (24x24)
IC = {
 "start": '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
 "kit": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/><path d="M11 13v2h2v-2"/>',
 "banking": '<path d="M3 21h18"/><path d="M5 21V10"/><path d="M9.7 21V10"/><path d="M14.3 21V10"/><path d="M19 21V10"/><path d="M12 3 3 8.5h18z"/>',
 "china": '<path d="M8.00 4.30 L9.28 7.73 L12.95 7.89 L10.08 10.17 L11.06 13.71 L8.00 11.68 L4.94 13.71 L5.92 10.17 L3.05 7.89 L6.72 7.73Z"/><path d="M15.60 2.60 L15.99 3.66 L17.12 3.71 L16.24 4.41 L16.54 5.49 L15.60 4.87 L14.66 5.49 L14.96 4.41 L14.08 3.71 L15.21 3.66Z"/><path d="M18.60 6.00 L18.99 7.06 L20.12 7.11 L19.24 7.81 L19.54 8.89 L18.60 8.27 L17.66 8.89 L17.96 7.81 L17.08 7.11 L18.21 7.06Z"/><path d="M18.60 10.60 L18.99 11.66 L20.12 11.71 L19.24 12.41 L19.54 13.49 L18.60 12.87 L17.66 13.49 L17.96 12.41 L17.08 11.71 L18.21 11.66Z"/><path d="M15.60 14.00 L15.99 15.06 L17.12 15.11 L16.24 15.81 L16.54 16.89 L15.60 16.27 L14.66 16.89 L14.96 15.81 L14.08 15.11 L15.21 15.06Z"/>',
 "office": '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
 "reviews": '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>',
 "faq": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
 "doc": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
 "globe": '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>',
 "chat": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 "card": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
 "swap": '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
 "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 "pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
}
def icon(k): return f'<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{IC[k]}</svg>'

def doc(body, layers):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS.replace("REPO", REPO)}</style></head><body>{layers}{body}</body></html>'
STD = '<div class="bg"></div><div class="grid"></div><div class="beam"></div><div class="beam b2"></div>'

def story(body, hl, i, n, photo=None, pos="center"):
    layers = (f'<div class="photo" style="background-image:url(file://{REPO}/photos/{photo});background-position:{pos}"></div><div class="shade"></div>' if photo else STD)
    prog = '<div class="prog">' + "".join(f'<i class="{"on" if k==i else ""}"></i>' for k in range(n)) + '</div>'
    top = f'<div class="top"><div class="logo">{LOGO}</div><div class="tagh">{hl}</div></div>'
    bot = f'<div class="bottom"><span>luminoscorp.com</span>{prog}</div>'
    return doc(top + f'<div class="wrap">{body}</div>' + bot, layers)

def rows(items, mark="✓"):
    o = '<div class="list">'
    for k, it in enumerate(items):
        t, s = it if isinstance(it, tuple) else (it, None)
        m = f'<span class="n">0{k+1}</span>' if mark == "num" else mark
        o += f'<div class="row"><div class="chk">{m}</div><div>{t}{f"<small>{s}</small>" if s else ""}</div></div>'
    return o + '</div>'

def tiles(items):
    return '<div class="tiles">' + "".join(f'<div class="tile">{icon(i)}<b>{b}</b><span>{s}</span></div>' for i, b, s in items) + '</div>'

def cta(hl, i, n, title="Let's talk about <span class=\"hl\">your project.</span>"):
    return story(f'''<div class="eyebrow">Next step</div><div class="spacer"></div>
<h1 class="m">{title}</h1>
<p class="lead">Send us a message on WhatsApp: what you sell, who your clients are, where you work from. A real person replies.</p>
<div style="margin-top:64px"><div class="btn">Message us on WhatsApp ↗</div></div>
<p class="small">+852 6645 5426 · link in bio</p><div class="spacer"></div>''', hl, i, n)

H = {}
# ---------- START ----------
n = 5
H["start"] = [
 story(f'''<div class="eyebrow">Welcome to Luminos</div><div class="spacer"></div>
<h1>Your {HK} Hong Kong company, <span class="hl">set up from anywhere.</span></h1>
<p class="lead">We register your company, provide the registered address and company secretary, and help you apply for a business account.</p><div class="spacer"></div>''', "Start here", 0, n),
 story(f'''<div class="eyebrow">What we do</div>
<h1 class="s">One team for your company <span class="hl">and what comes next.</span></h1>
{tiles([("doc","Company formation","Incorporation documents and registration"),("pin","Address &amp; secretary","Registered office and company secretary"),("banking","Business account","Help choosing a provider and preparing the file"),("china","China support","Company setup and visa formalities")])}''', "Start here", 1, n),
 story(f'''<div class="eyebrow">How it works</div>
<h1 class="s">4 steps. <span class="hl">No flight needed.</span></h1>
{rows([("We define your project","Your activity, goals and banking needs."),("You prepare your documents","ID, proof of address, company details: we tell you exactly what."),("Incorporation begins","Your application is filed. Track it in your client portal."),("Your company takes shape","Company documents delivered, then banking assistance.")], "num")}''', "Start here", 2, n),
 story(f'''<div class="eyebrow">Who it is for</div>
<h1 class="s">Built for people who work <span class="hl">across borders.</span></h1>
{rows([("E-commerce sellers","Sell online in your company's name."),("Importers &amp; sourcing","Buy in Asia, invoice clients abroad."),("Freelancers &amp; consultants","Invoice international clients."),("Creators &amp; agencies","Sign brand deals as a company.")])}''', "Start here", 3, n),
 cta("Start here", 4, n),
]
# ---------- KIT ----------
n = 4
H["kit"] = [
 story(f'''<div class="spacer"></div><div class="eyebrow">Your company kit</div>
<h1 class="m">A real company. <span class="hl">Real documents.</span></h1>''', "Your kit", 0, n, photo="coffret-retouche.jpeg", pos="center 30%"),
 story(f'''<div class="eyebrow">Inside the kit</div>
<h1 class="s">What you receive <span class="hl">once registered.</span></h1>
{rows([("Certificate of Incorporation","Issued by the Companies Registry."),("Articles of Association","The rules governing how your company operates."),("Business Registration Certificate","Your company's registration with the tax authority."),("Company records","Available in your client portal.")])}''', "Your kit", 1, n),
 story(f'''<div class="spacer"></div><div class="eyebrow">Presented in our office</div>
<h1 class="m">The certificate <span class="hl">that makes it official.</span></h1>''', "Your kit", 2, n, photo="certificat.jpeg", pos="center 35%"),
 cta("Your kit", 3, n, "Ready for <span class=\"hl\">your own kit?</span>"),
]
# ---------- BANKING ----------
n = 4
H["banking"] = [
 story(f'''<div class="eyebrow">Business accounts</div><div class="spacer"></div>
<h1 class="m">Get paid <span class="hl">in your company's name.</span></h1>
<p class="lead">Receive euros, dollars or pounds. Pay suppliers in their currency. We help you pick the right provider and prepare the application.</p><div class="spacer"></div>''', "Banking", 0, n),
 story(f'''<div class="eyebrow">What a compatible account can do</div>
<h1 class="s">One company. <span class="hl">Several currencies.</span></h1>
{tiles([("globe","Receive transfers","EUR, USD, GBP from clients abroad"),("swap","Pay suppliers","In dollars or local currency"),("card","Card payments","With a payment service like Stripe"),("chat","Payment links","Send a link, get paid online")])}''', "Banking", 1, n),
 story(f'''<div class="eyebrow">What the provider looks at</div>
<h1 class="s">A clear file <span class="hl">gets a clear answer.</span></h1>
{rows([("Who your customers are","And which countries they pay from."),("Who you pay","Suppliers, platforms, freelancers."),("Your currencies and volumes","An honest estimate is enough."),("Company documents","We help you gather what is requested.")])}
<p class="small">Each provider reviews the application and makes its own decision.</p>''', "Banking", 2, n),
 cta("Banking", 3, n, "Which account <span class=\"hl\">fits your business?</span>"),
]
# ---------- CHINA ----------
n = 4
H["china"] = [
 story(f'''<div class="spacer"></div><div class="eyebrow">China Mainland {CN}</div>
<h1 class="m">From Hong Kong <span class="hl">to mainland China.</span></h1>''', "China", 0, n, photo="guangzhou.jpg", pos="45% center"),
 story(f'''<div class="eyebrow">Buy in China {CN}</div>
<h1 class="s">Pay your suppliers <span class="hl">from your company.</span></h1>
{rows([("Order from a factory in China","Your Hong Kong company signs and pays."),("Pay in dollars","From a compatible business account."),("Sell to clients abroad","Invoice in euros, dollars or pounds.")])}''', "China", 1, n),
 story(f'''<div class="eyebrow">Company &amp; visas {CN}</div>
<h1 class="s">Setting up <span class="hl">in China itself?</span></h1>
{tiles([("office","China company","We scope your registration: city, owners, business scope"),("doc","Business visa · M","Visiting suppliers or a trade fair"),("globe","Tourist visa · L","Entry formalities for your trip"),("user","Family visa · Q / S","Visiting family in China")])}''', "China", 2, n),
 cta("China", 3, n, "Tell us what brings you <span class=\"hl\">to China.</span>"),
]
# ---------- OFFICE ----------
n = 4
H["office"] = [
 story(f'''<div class="spacer"></div><div class="eyebrow">Our office</div>
<h1 class="m">Real people. <span class="hl">A real office.</span></h1>''', "Office", 0, n, photo="luminos-bureaux-retouche.jpeg", pos="center 25%"),
 story(f'''<div class="spacer"></div><div class="eyebrow">Behind every file</div>
<h1 class="m">A team that follows <span class="hl">your application.</span></h1>''', "Office", 1, n, photo="au-bureau-retouche.jpeg", pos="center 30%"),
 story(f'''<div class="spacer"></div><div class="eyebrow">Personal support</div>
<h1 class="m">One contact <span class="hl">at every step.</span></h1>''', "Office", 2, n, photo="accompagnement.jpeg", pos="center 30%"),
 cta("Office", 3, n, "Come and meet <span class=\"hl\">the team.</span>"),
]
# ---------- REVIEWS ----------
n = 4
H["reviews"] = [
 story(f'''<div class="eyebrow">Client feedback</div><div class="spacer"></div>
<div class="stars">★★★★★</div>
<p class="quote" style="margin-top:34px">“Company opened in 5 days. <span class="hl">Excellent follow-up.</span>”</p>
<p class="lead">Berrajah · review translated from French</p><div class="spacer"></div>
<p class="small">Individual experience. Timelines vary by application.</p>''', "Reviews", 0, n),
 story(f'''<div class="eyebrow">Client feedback</div><div class="spacer"></div>
<div class="stars">★★★★★</div>
<p class="quote" style="margin-top:34px">“Good service, very happy to work with them, <span class="hl">fast and honest team.</span>”</p>
<p class="lead">Clem · July 2026</p><div class="spacer"></div>''', "Reviews", 1, n),
 story(f'''<div class="eyebrow">Published on Trustpilot</div>
<h1 class="s">Read every review <span class="hl">at the source.</span></h1>
<img src="file://{REPO}/photos/luminos-three-customer-reviews.jpg" style="margin-top:50px;width:86%;align-self:center;border-radius:28px;border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.5)">''', "Reviews", 2, n),
 cta("Reviews", 3, n, "Your company <span class=\"hl\">could be next.</span>"),
]
# ---------- FAQ ----------
n = 5
def qa(q, a, i):
    return story(f'''<div class="qa">Q.</div><h1 class="s" style="margin-top:18px">{q}</h1>
<div class="card" style="margin-top:64px"><div class="qa">A.</div><p class="lead" style="margin-top:14px;color:#E6EAF1">{a}</p></div>''', "FAQ", i, n)
H["faq"] = [
 qa("Do I need to travel <span class=\"hl\">to Hong Kong?</span>", "No. The company formation can be completed remotely. For a business account, the provider may ask for a video call or an in-person meeting.", 0),
 qa("Can I be a director <span class=\"hl\">without living there?</span>", "Yes. You can be a director without living in Hong Kong. Luminos provides the local registered address and company secretary.", 1),
 qa("Do I pay <span class=\"hl\">0% tax?</span>", "Profits that come from outside Hong Kong can be exempt, if the offshore conditions are met. Otherwise profits tax is 8.25% on the first HKD 2M, then 16.5%.", 2),
 qa("Is a business account <span class=\"hl\">guaranteed?</span>", "No one can guarantee it. We help you choose a provider and prepare a clear application. The provider makes its own decision.", 3),
 cta("FAQ", 4, n, "Another question? <span class=\"hl\">Ask us.</span>"),
]

n = 6
H["hongkong"] = [
 story(f"""<div class="spacer"></div><div class="eyebrow">Why Hong Kong {HK}</div>
<h1 class="m">Asia's business hub, <span class="hl">open to the world.</span></h1>""", "Hong Kong", 0, n, photo="hong-kong.jpg", pos="center"),
 story(f"""<div class="eyebrow">Simple tax</div><div class="spacer"></div>
<h1 class="s">Tax only on profits <span class="hl">made in Hong Kong.</span></h1>
{rows([("Profits tax 8.25%, then 16.5%","8.25% on the first HKD 2 million of profits, 16.5% above."),("Offshore profits can be exempt","If the offshore conditions are met and accepted."),("No VAT, no tax on dividends","Filings are still required every year.")])}<div class="spacer"></div>""", "Hong Kong", 1, n),
 story(f"""<div class="eyebrow">Money moves freely</div><div class="spacer"></div>
<h1 class="s">No currency controls. <span class="hl">Many currencies.</span></h1>
{rows([("Free flow of capital","Send and receive money internationally."),("HKD pegged to the US dollar","A stable currency for your business."),("Multi-currency business accounts","USD, EUR, GBP, CNY and more, depending on the provider.")])}<div class="spacer"></div>""", "Hong Kong", 2, n),
 story(f"""<div class="eyebrow">Next to China {CN}</div><div class="spacer"></div>
<h1 class="s">Your door to <span class="hl">mainland China.</span></h1>
<p class="lead">Shenzhen is right across the border. Many importers and sourcing agents use a Hong Kong company to pay Chinese suppliers in USD or CNY.</p><div class="spacer"></div>""", "Hong Kong", 3, n),
 story(f"""<div class="eyebrow">Built for international business</div><div class="spacer"></div>
<h1 class="s">English, common law, <span class="hl">a global reputation.</span></h1>
{rows([("English is an official language","Your company documents are in English."),("Common law system","A legal framework clients and banks know."),("100% foreign ownership","No local partner or local director needed.")])}<div class="spacer"></div>""", "Hong Kong", 4, n),
 cta("Hong Kong", 5, n, "Your Hong Kong company, <span class=\"hl\">set up remotely.</span>"),
]

ORDER = ["start", "kit", "banking", "china", "office", "reviews", "faq"]
names = []
for k in ORDER:
    ring = f'<div class="cov"><div class="ring">{icon(k)}<i class="dot"></i></div></div>'
    open(os.path.join(OUT, f"cover_{k}.html"), "w").write(doc(ring, STD)); names.append(f"cover_{k}")
    for i, h in enumerate(H[k]):
        nm = f"{k}_{i+1:02d}"; open(os.path.join(OUT, nm + ".html"), "w").write(h); names.append(nm)
json.dump(names, open(os.path.join(ROOT, "manifest.json"), "w"))

# ---------- REEL COVERS (1080x1920, title kept inside the 3:4 grid crop y=240..1680) ----------
RC_CSS = """<style>.rc{position:absolute;left:84px;right:84px;top:240px;height:1440px;display:flex;flex-direction:column}
.rc .logo svg{height:96px;width:auto}.rc h1{font-size:112px;margin-top:26px}.rc .eyebrow{font-size:30px}
.shade2{position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,20,37,.7) 0%,rgba(12,20,37,.1) 26%,rgba(12,20,37,.15) 46%,rgba(12,20,37,.92) 72%,#0C1425 100%)}</style>"""
def reelcover(photo, pos, eyebrow, title):
    layers = f'<div class="photo" style="background-image:url(file://{REPO}/photos/{photo});background-position:{pos}"></div><div class="shade2"></div>'
    body = f'{RC_CSS}<div class="rc"><div class="logo">{LOGO}</div><div class="spacer"></div><div class="eyebrow">{eyebrow}</div><h1>{title}</h1><div style="height:70px"></div></div>'
    return doc(body, layers)
RC = {
 "green-box": ("coffret-retouche.jpeg","center 35%","Real client kit",'This box is a <span class="hl">Hong Kong company.</span>'),
 "journey": ("luminos-bureaux-retouche.jpeg","center 25%","The whole journey",'From 1 WhatsApp to <span class="hl">your company.</span>'),
 "five-checks": ("accompagnement.jpeg","center 30%","Before you pay anyone",'5 checks <span class="hl">before you sign.</span>'),
 "china-team": ("au-bureau-retouche.jpeg","center 30%","Our China team",'Your suppliers are in China <span class="emo">🇨🇳</span>. <span class="hl">So is our team.</span>'),
 "bank-file": ("hong-kong-business-account-card-app.webp","60% center","After your company",'What the bank <span class="hl">wants to see.</span>'),
}
for k,(p,pos,e,t) in RC.items():
    open(os.path.join(OUT, f"reelcover_{k}.html"), "w").write(reelcover(p,pos,e,t)); names.append(f"reelcover_{k}")
for i, h in enumerate(H["hongkong"]):
    nm = f"hongkong_{i+1:02d}"; open(os.path.join(OUT, nm + ".html"), "w").write(h); names.append(nm)
json.dump(names, open(os.path.join(ROOT, "manifest.json"), "w"))
print(len(names))
