"""Convert 'word start end|...' into src/v13/<name>.ts (Wd[] export)."""
import sys, json
src, name, var = sys.argv[1:4]
out = []
for x in open(src).read().strip().split('|'):
    w, a, b = x.strip().rsplit(' ', 2)
    out.append(f'[{a}, {b}, {json.dumps(w)}]')
open(f'src/v13/{name}.ts', 'w').write(f'import {{ Wd }} from "./mix";\nexport const {var}: Wd[] = [\n  ' + ', '.join(out) + ',\n];\n')
