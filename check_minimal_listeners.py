import re

with open('product-minimal-tee.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's count how many click listeners are registered in product-minimal-tee.html
lines = html.splitlines()
for i, line in enumerate(lines):
    if 'addEventListener' in line and 'click' in line:
        print(f"{i+1}: {line.strip()}")

print("\n--- DOMContentLoaded ---")
for i, line in enumerate(lines):
    if 'DOMContentLoaded' in line:
        print(f"{i+1}: {line.strip()}")
