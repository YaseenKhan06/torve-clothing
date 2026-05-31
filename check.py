files = ['product-minimal-tee.html','product-eternal-tee.html']
for f in files:
    with open(f, encoding='utf-8') as fh:
        c = fh.read()
    found_new = 'ADD TO BAG / BUY NOW' in c
    found_old_js = 'querySelectorAll' in c and 'size-select-btn' in c and 'sizeModal' not in c
    print(f)
    print('  New direct button logic:', found_new)
    print('  querySelectorAll + size-select-btn:', found_old_js)
    print()
