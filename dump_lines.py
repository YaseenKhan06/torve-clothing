with open('product-minimal-tee.html', 'r', encoding='utf-8') as f:
    lines = f.read().splitlines()

for i in range(1090, min(len(lines), 1130)):
    print(f'{i+1}: {lines[i].encode("ascii", "ignore").decode()}')
