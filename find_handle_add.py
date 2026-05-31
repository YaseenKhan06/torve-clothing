import re

c = open('product-minimal-tee.html', encoding='utf-8').read()
matches = [m.start() for m in re.finditer(r'handleAddToCart', c)]
for idx in matches:
    print(c[idx-100:idx+200].encode('ascii', 'ignore').decode())
    print("-" * 50)
