"""Removes arrow glyphs (↗ → ↓ ←) at the start/end of link text: the site shows links without arrows (user rule, Dec 2026)."""
import re,glob,sys
AR='↗→↓←↘'
A=re.compile(r'(<a\b[^>]*>)(.*?)(</a>)',re.S)
SPAN=re.compile(r'\s*<(span|i|b|em)\b[^>]*>\s*['+AR+r']\s*</\1>')
BARE_END=re.compile(r'[ \u00a0]*['+AR+r'](?=\s*(?:</(?:span|b|strong|em)>\s*)*$)')
BARE_START=re.compile(r'^(\s*(?:<[^>]+>\s*)*)['+AR+r'][ \u00a0]*')
def clean_inner(inner):
    inner=SPAN.sub('',inner)
    # arrows at end of a text run inside nested tags, e.g. "Lire le guide ↗</b>"
    inner=re.sub(r'[ \u00a0]*['+AR+r'](\s*</(?:b|span|strong|em)>)',r'\1',inner)
    inner=BARE_END.sub('',inner)
    inner=BARE_START.sub(r'\1',inner)
    return inner
def clean(s):
    return A.sub(lambda m:m.group(1)+clean_inner(m.group(2))+m.group(3),s)
if __name__=='__main__':
    n=0
    for f in sys.argv[1:]:
        s=open(f,encoding='utf-8').read(); t=clean(s)
        if t!=s: open(f,'w',encoding='utf-8').write(t); n+=1
    print('changed',n)
