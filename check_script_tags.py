import os

for f in ['product-shadow-tee.html', 'product-minimal-tee.html', 'product-eternal-tee.html']:
    c = open(f, encoding='utf-8').read()
    print(f"--- {f} ---")
    # Let's count how many times `<script src="auth-client.js"></script>` appears
    print("auth-client.js count:", c.count('auth-client.js'))
    # Let's count how many `<script>` tags exist in the file
    print("script tag count:", c.count('<script>'))
