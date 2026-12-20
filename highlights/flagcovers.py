#!/usr/bin/env python3
"""Highlight covers with real flags (China red/yellow, Hong Kong) in the Luminos ring style."""
import os, re, json
R = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(R)
src = open(os.path.join(R, "build.py")).read()
CSS = re.search(r'CSS = """(.*?)"""', src, re.S).group(1).replace("REPO", REPO)
STD = '<div class="bg"></div><div class="grid"></div><div class="beam"></div><div class="beam b2"></div>'
hk = open(os.path.join(REPO, "flags/svg/hk-4x3.svg")).read().replace('viewBox="0 0 640 480"', 'viewBox="0 26.67 640 426.67" preserveAspectRatio="xMidYMid slice"')
cn = open(os.path.join(REPO, "flags/svg/cn.svg")).read().replace('width="900" height="600"', 'viewBox="0 0 900 600"')
EXTRA = """.flag{width:600px;height:400px;border-radius:26px;overflow:hidden;position:relative;
 box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 0 3px rgba(255,255,255,.14)}
.flag svg{width:100%;height:100%;display:block}
.flag:after{content:"";position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.18),rgba(255,255,255,0) 40%,rgba(0,0,0,.12))}"""
for k, svg in [("china_flag", cn), ("start_hk", hk)]:
    body = f'<div class="cov"><div class="ring"><div class="flag">{svg}</div><i class="dot"></i></div></div>'
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{EXTRA} html,body{{height:1080px}}</style></head><body>{STD}{body}</body></html>'
    open(os.path.join(R, "html", f"cover_{k}.html"), "w").write(html)
print("ok")
