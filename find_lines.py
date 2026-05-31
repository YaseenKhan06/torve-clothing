with open('product-shadow-tee.html', 'r', encoding='utf-8') as f:
    lines = f.read().splitlines()

for i, line in enumerate(lines):
    if '.size-select-btn' in line:
        print(f"{i+1}: {line.strip()}")
