"""Copies the list of locked articles (scripts/locked-pages.json) into /floating-actions.js. Run it after locking or unlocking an article."""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
pages = sorted(json.loads((ROOT / 'scripts/locked-pages.json').read_text())['pages'])
js = ROOT / 'floating-actions.js'
text, n = re.subn(r'const LOCKED = \[.*?\];', lambda m: 'const LOCKED = ' + json.dumps(pages, ensure_ascii=False) + ';', js.read_text(), flags=re.S)
assert n == 1
js.write_text(text)
print(len(pages), 'locked articles left without the buttons')
