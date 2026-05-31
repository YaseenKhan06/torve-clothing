import glob
import re

for f in ['tor.html', 'index.html']:
    try:
        with open(f, 'r', encoding='utf-8') as file:
            content = file.read()
    except FileNotFoundError:
        continue
    
    # Replace DOMContentLoaded map
    pattern1 = re.compile(r'const serverCart = await TorveAuth\.getCart\(\);\s*cart = serverCart\.map\(item => \(\{\s*id:.*?\n\s*\}\)\);', re.DOTALL)
    new_content = pattern1.sub('const serverCart = await TorveAuth.getCart();\n        cart = serverCart;', content)
    
    # Replace addToCart map
    pattern2 = re.compile(r'const serverCart = await TorveAuth\.addToCart\(productId, size, qty\);\s*cart = serverCart\.map\(item => \(\{\s*id:.*?\n\s*\}\)\);', re.DOTALL)
    new_content = pattern2.sub('const serverCart = await TorveAuth.addToCart(productId, size, qty);\n      cart = serverCart;', new_content)
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f"Removed manual map in {f}")
    else:
        print(f"No match found in {f}")
