import re

c = open('product-minimal-tee.html', encoding='utf-8').read()
for m in re.finditer(r'function\s+\w+|const\s+\w+\s*=\s*function|const\s+\w+\s*=\s*\([^)]*\)\s*=>|let\s+\w+\s*=\s*async|async\s*function\s*\w+', c):
    print(m.group(0).encode('ascii', 'ignore').decode())
