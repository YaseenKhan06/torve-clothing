const fs = require('fs');
const path = require('path');

const torHtml = fs.readFileSync('tor.html', 'utf8');

const headerEndIndex = torHtml.indexOf('</header>') + '</header>'.length;
const footerStartIndex = torHtml.indexOf('<footer');

const headerContent = torHtml.substring(0, headerEndIndex);
const footerContent = torHtml.substring(footerStartIndex);

function createProductHTML(id, name, price, description, image) {
    const slug = id;
    const bodyContent = `
  <!-- PRODUCT SECTION -->
  <main class="w-full min-h-screen bg-black text-white pt-4 pb-20 px-4 md:px-8">
    <div class="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-16">
      
      <!-- Left: Product Image -->
      <div class="w-full md:w-1/2">
        <div class="relative aspect-[4/5] bg-zinc-900 border border-white/5 rounded-lg overflow-hidden group">
          <img id="mainProductImage" src="${image}" alt="${name}" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <button class="torve-wishlist-btn absolute top-4 right-4 p-3 bg-black/40 backdrop-blur rounded-full text-zinc-400 border border-white/20 transition-all duration-300 hover:scale-105 z-10" aria-label="Add to Wishlist">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
      </div>

      <!-- Right: Product Details -->
      <div class="w-full md:w-1/2 flex flex-col pt-4 md:pt-10">
        <h1 class="text-2xl md:text-4xl font-light tracking-[0.15em] uppercase break-words">${name}</h1>
        <p class="text-xl md:text-2xl font-light tracking-widest text-zinc-300 mt-4">₹${price}</p>
        
        <div class="h-px w-full bg-white/10 my-8"></div>
        
        <p class="text-sm text-zinc-400 tracking-wide leading-relaxed mb-8">${description}</p>
        
        <!-- Size Selection -->
        <div class="mb-8">
          <div class="flex justify-between items-center mb-4">
            <span class="text-xs tracking-[0.2em] uppercase text-zinc-400">Select Size</span>
            <button class="text-[10px] tracking-widest text-zinc-500 hover:text-white underline">Size Guide</button>
          </div>
          <div class="grid grid-cols-4 gap-3">
            <button class="prod-size-btn border border-white/20 py-3 rounded text-sm tracking-widest hover:border-white transition uppercase">S</button>
            <button class="prod-size-btn border border-white/20 py-3 rounded text-sm tracking-widest hover:border-white transition uppercase">M</button>
            <button class="prod-size-btn border border-white/20 py-3 rounded text-sm tracking-widest hover:border-white transition uppercase">L</button>
            <button class="prod-size-btn border border-white/20 py-3 rounded text-sm tracking-widest hover:border-white transition uppercase">XL</button>
          </div>
        </div>
        
        <!-- Quantity -->
        <div class="mb-8 flex items-center gap-4">
          <span class="text-xs tracking-[0.2em] uppercase text-zinc-400">Quantity</span>
          <div class="flex items-center border border-white/20 rounded">
            <button id="qtyMinus" class="px-4 py-2 text-zinc-400 hover:text-white transition">−</button>
            <input id="qtyInput" type="number" value="1" min="1" max="10" class="w-12 bg-transparent text-center text-sm outline-none" readonly />
            <button id="qtyPlus" class="px-4 py-2 text-zinc-400 hover:text-white transition">+</button>
          </div>
        </div>
        
        <!-- Action Buttons -->
        <div class="flex flex-col gap-4">
          <button class="size-select-btn w-full bg-black border border-white text-white py-4 rounded text-xs tracking-[0.2em] font-medium hover:bg-white hover:text-black transition" data-product-name="${name}" data-product-price="${price}" data-action="add_to_cart">
            ADD TO BAG
          </button>
          <button class="size-select-btn w-full bg-white text-black py-4 rounded text-xs tracking-[0.2em] font-medium hover:bg-zinc-200 transition" data-product-name="${name}" data-product-price="${price}" data-action="buy_now">
            BUY IT NOW
          </button>
        </div>
        
      </div>
    </div>
  </main>
`;

    const cartUIStartIndex = torHtml.indexOf('<!-- Cart Overlay -->');
    const cartUIEndIndex = torHtml.indexOf('</script>', torHtml.indexOf('// ==================== SLIM MOBILE SEARCH ====================')) + '</script>'.length;
    
    // This includes the full Cart Overlay, Sidebar, Checkout View, AND the script containing updateCartDisplay, openCart, closeCart, etc.
    const cartAndScripts = torHtml.substring(cartUIStartIndex, cartUIEndIndex);

    // Now adding the product-specific script logic, without redefining the global UI helpers
    const productScript = `
  <script src="auth-client.js"></script>
  <script>
    // ==================== PRODUCT PAGE ACTIONS ====================
    // Qty
    const qtyInput = document.getElementById('qtyInput');
    const qtyMinus = document.getElementById('qtyMinus');
    const qtyPlus = document.getElementById('qtyPlus');
    if(qtyInput) {
      qtyMinus.addEventListener('click', () => {
        let val = parseInt(qtyInput.value);
        if(val > 1) qtyInput.value = val - 1;
      });
      qtyPlus.addEventListener('click', () => {
        let val = parseInt(qtyInput.value);
        if(val < 10) qtyInput.value = val + 1;
      });
    }

    // Size Selection
    document.querySelectorAll('.prod-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.prod-size-btn').forEach(b => b.classList.remove('selected', 'border-white', 'bg-white/10'));
        btn.classList.add('selected', 'border-white', 'bg-white/10');
      });
    });

    // ==================== CART + WISHLIST ====================
    const PAGE_PRODUCT_ID = '${slug}';

    async function handleAddToCart(pName, pPrice, pSize, pQty) {
      try {
        const pId = pName.toLowerCase().replace(/\\s+/g, '-');
        
        if (TorveAuth.isLoggedIn()) {
          const updatedCart = await TorveAuth.addToCart(pId, pSize, pQty || 1);
          if (Array.isArray(updatedCart)) {
            cart = updatedCart.map(item => ({
              id: item._id || item.id,
              name: item.name || item.productId,
              price: item.price,
              size: item.size,
              quantity: item.quantity
            }));
          }
        } else {
          // Local storage cart (fallback)
          const existing = cart.find(item => item.name === pName && item.size === pSize);
          if (existing) {
             existing.quantity += pQty;
          } else {
             cart.push({
               id: Date.now().toString(),
               name: pName,
               price: parseInt(pPrice),
               size: pSize,
               quantity: pQty || 1
             });
          }
        }
        localStorage.setItem('torveCart', JSON.stringify(cart));
        updateBagBadge();
        updateCartDisplay();
      } catch (err) {
        console.error('handleAddToCart error:', err);
        showToast('Failed to add to cart');
      }
    }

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
          TorveAuth.requireAuth({ action, product: { name, price }, size, qty, returnUrl: window.location.href });
          return;
        }

        await handleAddToCart(name, price, size, qty);

        if (action === 'buy_now') {
          // Proceed directly to checkout step (step 2) inside the cart overlay
          openCart();
          document.getElementById('cartView').style.display = 'none';
          document.getElementById('checkoutView').classList.add('active');
          if (typeof showCheckoutStep === 'function') {
            showCheckoutStep(1); // the user fills details, or 2 for order summary
          }
          showToast('Added to Bag ✓');
        } else {
          showToast('Added to Bag ✓');
        }
      });
    });

    // If user was redirected to login mid-action, resume the action here.
    (async () => {
      const pending = TorveAuth.getPendingAction?.();
      if (!pending || !TorveAuth.isLoggedIn()) return;
      if (!pending.action || pending.action === 'wishlist') return;
      if (!pending.product || !pending.size) return;

      try {
        TorveAuth.clearPendingAction?.();
        await handleAddToCart(pending.product.name, pending.product.price, pending.size, pending.qty || 1);
        if (pending.action === 'buy_now') {
          openCart();
          document.getElementById('cartView').style.display = 'none';
          document.getElementById('checkoutView').classList.add('active');
          if (typeof showCheckoutStep === 'function') showCheckoutStep(1);
        }
      } catch (e) {
        console.warn('Pending action resume failed:', e);
      }
    })();

    const _wlBtn = document.querySelector('.torve-wishlist-btn');
    function setWishlistUI(btn, inWishlist) {
      const svg = btn.querySelector('svg');
      if (inWishlist) {
        btn.classList.add('text-red-600');
        btn.classList.remove('text-zinc-400');
        btn.style.borderColor = 'rgba(220, 38, 38, 0.5)';
        if (svg) svg.setAttribute('fill', 'currentColor');
      } else {
        btn.classList.remove('text-red-600');
        btn.classList.add('text-zinc-400');
        btn.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        if (svg) svg.setAttribute('fill', 'none');
      }
    }

    if (_wlBtn) {
      (async () => {
        if (TorveAuth.isLoggedIn()) {
          const wl = await TorveAuth.getWishlist();
          const inWl = wl.some(item => item.productId === PAGE_PRODUCT_ID);
          setWishlistUI(_wlBtn, inWl);
        }
      })();

      _wlBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!TorveAuth.isLoggedIn()) {
          showToast('Please login to add to wishlist');
          TorveAuth.requireAuth();
          return;
        }
        const currentlyIn = _wlBtn.classList.contains('text-red-600');
        setWishlistUI(_wlBtn, !currentlyIn);
        try {
          const result = await TorveAuth.toggleWishlist(PAGE_PRODUCT_ID);
          const nowIn = Array.isArray(result) ? result.some(item => item.productId === PAGE_PRODUCT_ID) : !currentlyIn;
          setWishlistUI(_wlBtn, nowIn);
          showToast(nowIn ? 'Added to Wishlist ♥' : 'Removed from Wishlist');
        } catch (err) {
          console.error('Wishlist error:', err);
          setWishlistUI(_wlBtn, currentlyIn);
          showToast('Error updating wishlist');
        }
      });
    }

    (async () => {
      if (TorveAuth.isLoggedIn()) {
        try {
          const serverCart = await TorveAuth.getCart();
          if (Array.isArray(serverCart) && serverCart.length > 0) {
            cart = serverCart.map(item => ({
              id: item._id || item.id,
              name: item.name || item.productId,
              price: item.price,
              size: item.size,
              quantity: item.quantity
            }));
            localStorage.setItem('torveCart', JSON.stringify(cart));
            updateBagBadge();
          }
        } catch (err) {
          console.warn('Cart sync error:', err);
        }
      }
    })();
  </script>
</body>
</html>
`;

    // Only keep up to the closing footer tag
    const endFooterIdx = footerContent.indexOf('</footer>') + '</footer>'.length;
    let newFooter = footerContent.substring(0, endFooterIdx) + cartAndScripts + productScript;

    fs.writeFileSync('product-' + slug + '.html', headerContent + bodyContent + newFooter);
}

// NOIR GRAPHIC TEE
createProductHTML(
    'noir-graphic-tee', 
    'NOIR GRAPHIC TEE', 
    999, 
    'Luxury oversized black graphic streetwear tee. Designed for maximum visual impact and premium comfort.', 
    'ChatGPT Image May 25, 2026, 09_49_19 PM.png'
);

// SILENT MONOGRAM TEE
createProductHTML(
    'silent-monogram-tee', 
    'SILENT MONOGRAM TEE', 
    1199, 
    'Minimal premium monochrome luxury tee. Subtle monogram detailing on an ultra-soft silhouette.', 
    'ChatGPT Image May 25, 2026, 09_49_19 PM.png'
);

console.log("Created products.");
