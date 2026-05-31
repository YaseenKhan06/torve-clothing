with open('product-minimal-tee.html', 'r', encoding='utf-8') as f:
    html = f.read()

import re
matches = [m.start() for m in re.finditer(r'<script', html)]
print(html[matches[3]:].encode('ascii', 'ignore').decode())
