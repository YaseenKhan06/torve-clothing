import re

c = open('product-minimal-tee.html', encoding='utf-8').read()
for s in ['addToCart', 'add-to-cart', 'addToBag', 'add-to-bag', 'handleAddToCart']:
    print(f"{s}: {len(re.findall(re.escape(s), c))}")
