"""Prices of the Hong Kong offers. They live in lib/plans.js, which is what Stripe charges: change them there, then run build_offers.py."""
import re
from pathlib import Path
PRICES = {plan: int(cents) // 100 for plan, cents in re.findall(r"'(formation-\w+)': \{name: '[^']+', amount: (\d+)", (Path(__file__).resolve().parents[1] / 'lib/plans.js').read_text())}
assert list(PRICES) == ['formation-1', 'formation-complete', 'formation-growth'], PRICES
