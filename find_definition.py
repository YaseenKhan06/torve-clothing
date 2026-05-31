import os

files = ['auth-client.js'] + [f for f in os.listdir('.') if f.endswith('.js') or f.endswith('.html')]
for f in files:
    try:
        content = open(f, 'r', encoding='utf-8').read()
    except:
        continue
    if 'handleAddToCart' in content:
        print(f"Contains handleAddToCart: {f}")
