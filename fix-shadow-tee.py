"""Fix product-shadow-tee.html - remove size modal, wire buttons directly."""

with open('product-shadow-tee.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Diagnostics first
print('File length:', len(html))
print('sizeModal CSS present:', '.size-modal-overlay' in html)
print('sizeModal HTML present:', 'id="sizeModal"' in html)
print('sizeSelectBtns present:', 'sizeSelectBtns' in html)
print('intentAction present:', 'intentAction' in html)
print('originalAddToCart present:', 'originalAddToCart' in html)
print('New logic present:', 'ADD TO BAG / BUY NOW (direct' in html)

print()

# ── 1. Remove size modal CSS ──────────────────────────────────────────────────
CSS_START = '    /* Size Selection Modal */'
CSS_END   = '    .size-option.selected {'

if CSS_START in html:
    idx_start = html.index(CSS_START)
    idx_end   = html.index(CSS_END, idx_start)
    # find the closing } of .size-option.selected block
    idx_close = html.index('}', idx_end)
    html = html[:idx_start] + html[idx_close+1:]
    print('CSS block removed')
else:
    print('CSS block NOT found')

# ── 2. Remove @keyframes scaleIn (left over from modal) ─────────────────────
KF = '@keyframes scaleIn {'
if KF in html:
    idx_s = html.index(KF)
    # find closing }} (two levels)
    depth = 0
    idx_e = idx_s
    for i in range(idx_s, len(html)):
        if html[i] == '{': depth += 1
        elif html[i] == '}':
            depth -= 1
            if depth == 0:
                idx_e = i
                break
    html = html[:idx_s] + html[idx_e+1:]
    print('scaleIn keyframes removed')

# ── 3. Remove .size-options mobile override in @media block ─────────────────
MOBILE_SO = '.size-options {'
if MOBILE_SO in html:
    idx_s = html.index(MOBILE_SO)
    idx_e = html.index('}', idx_s)
    html = html[:idx_s] + html[idx_e+1:]
    print('Mobile .size-options override removed')

# ── 4. Remove modal HTML ─────────────────────────────────────────────────────
MOD_START = '<!-- Size Selection Modal -->'
if MOD_START in html:
    idx_s = html.index(MOD_START)
    # The modal ends at </div> followed by the Cart Overlay comment
    CART_COMMENT = '<!-- Cart Overlay -->'
    idx_e = html.index(CART_COMMENT, idx_s)
    html = html[:idx_s] + '\n\n  ' + html[idx_e:]
    print('Modal HTML removed')
else:
    print('Modal HTML NOT found')

# ── 5. Replace SIZE SELECTION MODAL JS block with direct button logic ────────
MODAL_JS_START = '    // ==================== CART STATE ===================='
MODAL_JS_TOAST  = '    // ==================== TOAST NOTIFICATION ===================='

NEW_CART_INIT = '''    // ==================== CART STATE ====================
    let cart = JSON.parse(localStorage.getItem('torveCart')) || [];
    let currentCheckoutStep = 1;

    const DELIVERY_CHARGE = 60;

    // ==================== ADD TO BAG / BUY NOW (direct, no modal) ====================
    document.querySelectorAll('.size-select-btn').forEach(function(btn) {
      btn.addEventListener('click', async function(e) {
        e.preventDefault();
        e.stopPropagation();

        var selectedBtn = document.querySelector('.prod-size-btn.selected');
        var size = selectedBtn ? selectedBtn.textContent.trim() : null;

        if (!size) {
          showToast('Please select a size');
          return;
        }

        var name   = btn.getAttribute('data-product-name');
        var price  = btn.getAttribute('data-product-price');
        var action = btn.getAttribute('data-action') || 'add_to_cart';
        var qty    = parseInt((document.getElementById('qtyInput') || {value:'1'}).value || '1');

        if (!TorveAuth.isLoggedIn()) {
          TorveAuth.requireAuth({ action: action, product: { name: name, price: price }, size: size, qty: qty });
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
          showToast('Added to Bag');
        }
      });
    });

'''

if MODAL_JS_START in html and MODAL_JS_TOAST in html:
    idx_s = html.index(MODAL_JS_START)
    idx_e = html.index(MODAL_JS_TOAST, idx_s)
    html = html[:idx_s] + NEW_CART_INIT + html[idx_e:]
    print('Modal JS block replaced with direct button logic')
else:
    print('Modal JS block NOT found (start or toast marker missing)')

# ── 6. Remove intentAction + V2 addToCart override ──────────────────────────
INTENT_LINE = "    let intentAction = 'add_to_cart';"
HOOK_START  = '    // Hook into size select buttons to determine intent'
HOOK_END_MARKER = '    }, true);'

if INTENT_LINE in html:
    html = html.replace(INTENT_LINE + '\n', '')
    print('intentAction var removed')

if HOOK_START in html:
    idx_s = html.index(HOOK_START)
    idx_e = html.index(HOOK_END_MARKER, idx_s) + len(HOOK_END_MARKER)
    html = html[:idx_s] + html[idx_e:]
    print('Hook listener removed')

# Remove "Override original addToCart" block
ORIG_OVERRIDE = '    // Override original addToCart to handle intent'
AFTER_OVERRIDE = '    // Wishlist Logic'

if ORIG_OVERRIDE in html and AFTER_OVERRIDE in html:
    idx_s = html.index(ORIG_OVERRIDE)
    idx_e = html.index(AFTER_OVERRIDE, idx_s)
    html = html[:idx_s] + html[idx_e:]
    print('addToCart override block removed')
else:
    print('addToCart override block not found')

# ── 7. Remove duplicate auth-client.js script tag ───────────────────────────
COUNT = html.count('<script src="auth-client.js"></script>')
if COUNT > 1:
    html = html.replace('<script src="auth-client.js"></script>', '')
    html = html.replace('</body>', '<script src="auth-client.js"></script>\n</body>', 1)
    print(f'Deduplicated auth-client.js ({COUNT} -> 1)')

# ── Write ────────────────────────────────────────────────────────────────────
with open('product-shadow-tee.html', 'w', encoding='utf-8') as f:
    f.write(html)

print()
print('DONE. Verifying...')
print('sizeModal CSS left:', '.size-modal-overlay' in html)
print('sizeModal HTML left:', 'id="sizeModal"' in html)
print('sizeSelectBtns old listener left:', 'sizeSelectBtns' in html)
print('New direct logic present:', 'ADD TO BAG / BUY NOW (direct' in html)
