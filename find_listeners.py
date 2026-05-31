import re

c = open('product-minimal-tee.html', encoding='utf-8').read()
matches = [m.start() for m in re.finditer(r'addEventListener', c)]
for idx in matches:
    print(c[idx:idx+60].encode('ascii', 'ignore').decode())
