"""Pages a generator must leave alone (see "Locked pages" in CLAUDE.md)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCKED = {(ROOT / (address.lstrip('/') + '.html')).resolve()
          for address in json.loads((ROOT / 'scripts/locked-pages.json').read_text(encoding='utf-8'))['pages']}


def is_locked(path):
    return Path(path).resolve() in LOCKED


def write_page(path, text):
    """Write a page, unless it is locked."""
    if is_locked(path):
        print(f'locked, left as it is: {path}')
    else:
        Path(path).write_text(text, encoding='utf-8')
