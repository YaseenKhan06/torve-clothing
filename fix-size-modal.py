"""
Removes the redundant size selection modal from all product pages.
Wires Add to Bag / Buy Now directly to the on-page size selector.
"""

import os
import re

# ─── new button listeners (replaces the modal JS block) ───────────────────────
NEW_BTN_LOGIC = '''
    // ==================== ADD TO BAG / BUY NOW (no modal) ====================
    document.querySelectorAll('.size-select-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const selectedBtn = document.querySelector('.prod-size-btn.selected');
        const size = selectedBtn ? selectedBtn.textContent.trim() : null;

        if (!size) {
          showToast('Please select a size');
          return;
        }

        const name   = btn.getAttribute('data-product-name');
        const price  = btn.getAttribute('data-product-price');
        const action = btn.getAttribute('data-action') || 'add_to_cart';
        const qty    = parseInt(document.getElementById('qtyInput')?.value || '1');

        if (!TorveAuth.isLoggedIn()) {
          TorveAuth.requireAuth({ action, product: { name, price }, size, qty });
          return;
        }

        if (action === 'buy_now') {
          await handleAddToCart(name, price, size, qty);
          openCart();
          document.getElementById('cartView').style.display = 'none';
          document.getElementById('checkoutView').classList.add('active');
          showCheckoutStep(1);
        } else {
          await handleAddToCart(name, price, size, qty);
          showToast('Added to Bag ✓');
        }
      });
    });
'''

FILES = [
    'product-shadow-tee.html',
    'product-minimal-tee.html',
    'product-eternal-tee.html',
]

def process(path):
    with open(path, 'r', encoding='utf-8') as f:
        html = f.read()

    original = html  # keep for reporting

    # ── 1. Remove size-modal CSS block ────────────────────────────────────────
    # Pattern: from "/* Size Selection Modal */" through the last ".size-option.selected" block
    html = re.sub(
        r'\s*/\* Size Selection Modal \*/.*?\.size-option\.selected\s*\{[^}]*\}',
        '',
        html,
        flags=re.DOTALL
    )

    # Also remove the stray mobile override for .size-options inside @media block
    html = re.sub(
        r'\s*\.size-options\s*\{\s*grid-template-columns:[^}]+\}',
        '',
        html
    )

    # ── 2. Remove size-modal @keyframes scaleIn ───────────────────────────────
    html = re.sub(
        r'\s*@keyframes scaleIn\s*\{[^}]*\{[^}]*\}[^}]*\}',
        '',
        html,
        flags=re.DOTALL
    )

    # ── 3. Remove modal HTML (<div id="sizeModal">…</div>) ───────────────────
    html = re.sub(
        r'\s*<!--\s*Size Selection Modal\s*-->\s*<div id="sizeModal"[^>]*>.*?</div>\s*(?=<!--)',
        '\n\n  ',
        html,
        flags=re.DOTALL
    )

    # ── 4. Remove modal JS variables and event listeners ──────────────────────
    # Remove: selectedSize / currentProduct declarations
    html = re.sub(r'\s*let selectedSize\s*=\s*null;\s*\n', '\n', html)
    html = re.sub(r'\s*let currentProduct\s*=\s*null;\s*\n', '\n', html)

    # Remove allProducts array
    html = re.sub(
        r'\s*const allProducts\s*=\s*\[.*?\];\s*\n',
        '\n',
        html,
        flags=re.DOTALL
    )

    # Remove the entire "SIZE SELECTION MODAL" JS block
    html = re.sub(
        r'\s*//\s*={3,}\s*SIZE SELECTION MODAL\s*={3,}.*?(?=\s*//\s*={3,}\s*TOAST)',
        '\n\n    ',
        html,
        flags=re.DOTALL
    )

    # ── 5. Remove the old V2 override that re-adds size-select-btn listeners ──
    html = re.sub(
        r'\s*//\s*Hook into size select buttons to determine intent.*?intentAction\s*=.*?};\s*\n',
        '\n',
        html,
        flags=re.DOTALL
    )
    html = re.sub(r'\s*let intentAction\s*=\s*[\'"]add_to_cart[\'"];\s*\n', '\n', html)
    # Remove the old override block that calls handleAddToCart based on intentAction
    html = re.sub(
        r'\s*//\s*Override original addToCart to handle intent.*?//\s*Wishlist Logic',
        '\n\n    // Wishlist Logic',
        html,
        flags=re.DOTALL
    )
    html = re.sub(r'\s*const originalAddToCart\s*=\s*addToCart;\s*\n', '\n', html)

    # ── 6. Inject new direct button logic BEFORE the Wishlist Logic comment ───
    if NEW_BTN_LOGIC.strip() not in html:
        html = html.replace(
            '    // Wishlist Logic',
            NEW_BTN_LOGIC + '\n    // Wishlist Logic'
        )

    # ── 7. Prevent duplicate auth-client.js script tags ───────────────────────
    # Keep only ONE occurrence at the very end (before </body>)
    count = html.count('<script src="auth-client.js"></script>')
    if count > 1:
        # Remove all inline occurrences, put one back before </body>
        html = html.replace('<script src="auth-client.js"></script>', '')
        html = html.replace('</body>', '<script src="auth-client.js"></script>\n</body>', 1)

    with open(path, 'w', encoding='utf-8') as f:
        f.write(html)

    changed = html != original
    print(('FIXED' if changed else 'unchanged') + ': ' + path)

for fname in FILES:
    fpath = os.path.join(os.getcwd(), fname)
    if os.path.exists(fpath):
        process(fpath)
    else:
        print(f'  MISSING: {fname}')

print('\nDone.')
