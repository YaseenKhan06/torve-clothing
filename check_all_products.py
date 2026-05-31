import re

for f in ['product-shadow-tee.html', 'product-minimal-tee.html', 'product-eternal-tee.html']:
    c = open(f, encoding='utf-8').read()
    print(f"--- {f} ---")
    print("handleAddToCart definition:", "async function handleAddToCart" in c)
    print("handleAddToCart count:", c.count('handleAddToCart'))
    print("size-select-btn listener count:", c.count('size-select-btn'))
