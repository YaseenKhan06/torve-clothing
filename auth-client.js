/**
 * TORVÉ MAISON — Client-Side Auth Utilities
 * Handles JWT persistence, auth state, API calls, Cart & Wishlist sync
 */

const API_BASE = '/api/auth';
const CART_API = '/api/cart';
const WISHLIST_API = '/api/wishlist';

const TorveAuth = {
  // ==================== TOKEN MANAGEMENT ====================
  getToken() {
    return localStorage.getItem('torve_token');
  },

  setToken(token) {
    localStorage.setItem('torve_token', token);
  },

  removeToken() {
    localStorage.removeItem('torve_token');
    localStorage.removeItem('torve_user');
  },

  getUser() {
    const u = localStorage.getItem('torve_user');
    return u ? JSON.parse(u) : null;
  },

  setUser(user) {
    localStorage.setItem('torve_user', JSON.stringify(user));
  },

  isLoggedIn() {
    const token = this.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  },

  // ==================== API CALLS: AUTH ====================
  async signup(name, email, password) {
    const res = await fetch(`${API_BASE}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    return res.json();
  },

  async login(email, password) {
    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return res.json();
  },

  async forgotPassword(email) {
    const res = await fetch(`${API_BASE}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    return res.json();
  },

  async verifyOtp(email, otp) {
    const res = await fetch(`${API_BASE}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    return res.json();
  },

  async resetPassword(resetToken, newPassword) {
    const res = await fetch(`${API_BASE}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resetToken, newPassword })
    });
    return res.json();
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/profile`, {
      headers: { 'Authorization': `Bearer ${this.getToken()}` }
    });
    return res.json();
  },

  logout() {
    this.removeToken();
    localStorage.removeItem('torveCart'); // Clear guest cart
    localStorage.removeItem('torveWishlist'); // Clear guest wishlist
    window.location.href = 'tor.html';
  },

  // ==================== PENDING ACTION ====================
  setPendingAction(action) {
    sessionStorage.setItem('torve_pending_action', JSON.stringify(action));
  },

  getPendingAction() {
    const a = sessionStorage.getItem('torve_pending_action');
    return a ? JSON.parse(a) : null;
  },

  clearPendingAction() {
    sessionStorage.removeItem('torve_pending_action');
  },

  requireAuth(action) {
    if (this.isLoggedIn()) return true;
    if (action) {
      // Always return the user to the page where the action started.
      // This prevents "Buy Now" and cart actions from bouncing to the homepage after login.
      if (typeof action === 'object' && action !== null && !action.returnUrl) {
        try { action.returnUrl = window.location.href; } catch {}
      }
      this.setPendingAction(action);
    }
    window.location.href = 'auth.html';
    return false;
  },

  // ==================== API CALLS: CART & WISHLIST ====================
  
  async getCart() {
      if (!this.isLoggedIn()) return [];
      const res = await fetch(CART_API, {
          headers: { 'Authorization': `Bearer ${this.getToken()}` }
      });
      return res.ok ? res.json() : [];
  },

  async addToCart(productId, size, quantity = 1) {
      if (!this.isLoggedIn()) return [];
      const res = await fetch(CART_API, {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${this.getToken()}`
          },
          body: JSON.stringify({ productId, size, quantity })
      });
      return res.ok ? res.json() : [];
  },
  
  async updateCartQuantity(itemId, quantity) {
      if (!this.isLoggedIn()) return [];
      const res = await fetch(`${CART_API}/${itemId}`, {
          method: 'PUT',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${this.getToken()}`
          },
          body: JSON.stringify({ quantity })
      });
      return res.ok ? res.json() : [];
  },

  async removeFromCart(itemId) {
      if (!this.isLoggedIn()) return [];
      const res = await fetch(`${CART_API}/${itemId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${this.getToken()}` }
      });
      return res.ok ? res.json() : [];
  },

  async getWishlist() {
      if (!this.isLoggedIn()) return [];
      const res = await fetch(WISHLIST_API, {
          headers: { 'Authorization': `Bearer ${this.getToken()}` }
      });
      return res.ok ? res.json() : [];
  },

  async toggleWishlist(productId) {
      if (!this.isLoggedIn()) return [];
      const wl = await this.getWishlist();
      const exists = wl.find(item => item.productId === productId);
      
      if (exists) {
          const res = await fetch(`${WISHLIST_API}/${productId}`, {
              method: 'DELETE',
              headers: { 'Authorization': `Bearer ${this.getToken()}` }
          });
          return res.ok ? res.json() : [];
      } else {
          const res = await fetch(WISHLIST_API, {
              method: 'POST',
              headers: { 
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${this.getToken()}`
              },
              body: JSON.stringify({ productId })
          });
          return res.ok ? res.json() : [];
      }
  },

  // ==================== UI HELPERS ====================
  updateNavbarUI() {
    const userBtn = document.getElementById('userAccountBtn');
    if (!userBtn) return;

    if (this.isLoggedIn()) {
      const user = this.getUser();
      const initial = user && user.name ? user.name.charAt(0).toUpperCase() : 'U';
      userBtn.innerHTML = `
        <div class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-br from-amber-700 to-yellow-600 flex items-center justify-center text-[9px] sm:text-[10px] font-medium text-black tracking-wider shadow-lg">${initial}</div>
      `;
      userBtn.onclick = (e) => { 
        e.stopPropagation();
        const existing = document.getElementById('accountDropdownMenu');
        if (existing) {
            existing.classList.toggle('opacity-0');
            existing.classList.toggle('pointer-events-none');
            existing.classList.toggle('-translate-y-2');
        }
      };

      // Create dropdown if not exists
      if (!document.getElementById('accountDropdownMenu')) {
          const dropdown = document.createElement('div');
          dropdown.id = 'accountDropdownMenu';
          dropdown.className = 'absolute top-full right-0 mt-3 md:mt-4 w-48 md:w-56 bg-[#0a0a0a] border border-white/10 rounded-md shadow-2xl opacity-0 pointer-events-none -translate-y-2 transition-all duration-300 z-50 overflow-hidden';
          dropdown.innerHTML = `
            <div class="px-4 py-4 border-b border-white/5 bg-zinc-900/50">
                <p class="text-[9px] tracking-[0.2em] text-zinc-500 uppercase mb-1">Welcome</p>
                <p class="text-sm tracking-widest text-white truncate font-light">${user.name}</p>
            </div>
            <div class="flex flex-col py-2">
                <a href="account.html#profile" class="flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-zinc-400 hover:text-white hover:bg-white/5 transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    MY PROFILE
                </a>
                <a href="account.html#orders" class="flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-zinc-400 hover:text-white hover:bg-white/5 transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 10h20"/></svg>
                    ORDERS
                </a>
                <a href="account.html#wishlist" class="flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-zinc-400 hover:text-white hover:bg-white/5 transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                    WISHLIST
                </a>
                <a href="account.html#addresses" class="flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-zinc-400 hover:text-white hover:bg-white/5 transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    SAVED ADDRESSES
                </a>
                <a href="account.html#notifications" class="flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-zinc-400 hover:text-white hover:bg-white/5 transition">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    NOTIFICATIONS
                </a>
            </div>
            <div class="border-t border-white/5 py-2">
                <button onclick="TorveAuth.logout()" class="w-full flex items-center gap-3 px-4 py-2.5 text-[10px] md:text-xs tracking-[0.15em] text-red-500 hover:bg-red-500/10 transition text-left">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                    LOGOUT
                </button>
            </div>
          `;
          
          const parent = userBtn.parentElement;
          if (parent) {
              parent.classList.add('relative');
              parent.appendChild(dropdown);
          }
      }
      
      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
          const dropdown = document.getElementById('accountDropdownMenu');
          if (dropdown && !dropdown.contains(e.target) && !userBtn.contains(e.target)) {
              dropdown.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2');
          }
      });
      
    } else {
      userBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      `;
      userBtn.onclick = () => { window.location.href = 'auth.html'; };
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  TorveAuth.updateNavbarUI();
});



// ==================== CENTRALIZED PRODUCT DATA ====================
window.TORVE_PRODUCTS = [
    { id: 'noir-drop', name: 'NOIR DROP', price: 899, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png', url: '#' },
    { id: 'noir-graphic-tee', name: 'NOIR GRAPHIC TEE', price: 999, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png', url: 'product-noir-graphic-tee.html' },
    { id: 'silent-monogram-tee', name: 'SILENT MONOGRAM TEE', price: 1199, image: 'ChatGPT Image May 25, 2026, 09_49_19 PM.png', url: 'product-silent-monogram-tee.html' }
];

// ==================== GLOBAL SEARCH ====================
function initSearch(inputId, dropdownParentId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const searchResults = document.createElement('div');
    
    if (inputId === 'searchInput') {
        searchResults.className = 'absolute top-full left-0 right-0 mt-2 bg-[#0a0a0a] border border-white/10 rounded shadow-2xl opacity-0 pointer-events-none transition-opacity duration-300 z-50 max-h-[300px] overflow-y-auto hide-scrollbar';
        const parent = input.parentElement;
        parent.style.position = 'relative';
        parent.appendChild(searchResults);
    } else {
        searchResults.className = 'w-full bg-[#0a0a0a] border-t border-white/10 overflow-y-auto hide-scrollbar mt-2 max-h-[250px] hidden';
        const parent = document.getElementById(dropdownParentId);
        if (parent) {
            parent.appendChild(searchResults);
        }
    }

    let timeout = null;

    input.addEventListener('input', (e) => {
        const val = e.target.value.trim().toLowerCase();
        
        // Homepage product filtering (so user sees instant feedback on homepage cards too)
        if (window.location.pathname.includes('tor.html') || window.location.pathname.endsWith('/')) {
            document.querySelectorAll('.product-card').forEach(card => {
                const nameEl = card.querySelector('h3');
                if (nameEl) {
                    const name = nameEl.textContent.toLowerCase();
                    card.style.display = name.includes(val) ? '' : 'none';
                }
            });
        }
        
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            if (!val) {
                if (inputId === 'searchInput') {
                    searchResults.classList.add('opacity-0', 'pointer-events-none');
                } else {
                    searchResults.classList.add('hidden');
                }
                return;
            }

            // Search ignores case and supports partial
            const filtered = window.TORVE_PRODUCTS.filter(p => p.name.toLowerCase().includes(val) || p.id.includes(val));

            if (filtered.length === 0) {
                searchResults.innerHTML = '<div class="p-4 text-[10px] text-zinc-500 text-center tracking-widest uppercase">NO MATCHES FOUND</div>';
            } else {
                searchResults.innerHTML = filtered.map(p => `
                    <a href="${p.url}" class="flex items-center gap-3 p-3 border-b border-white/5 hover:bg-white/5 transition group cursor-pointer" style="text-decoration: none;">
                        <div class="w-10 h-12 bg-zinc-900 rounded overflow-hidden shrink-0 flex items-center justify-center text-[10px] font-bold text-zinc-700 bg-gradient-to-b from-zinc-800 to-black">
                            TV
                        </div>
                        <div>
                            <p class="text-[9px] sm:text-[10px] text-white tracking-widest uppercase mb-1">${p.name}</p>
                            <p class="text-[8px] sm:text-[9px] text-yellow-600 tracking-wider">₹${p.price}</p>
                        </div>
                    </a>
                `).join('');
            }
            
            if (inputId === 'searchInput') {
                searchResults.classList.remove('opacity-0', 'pointer-events-none');
            } else {
                searchResults.classList.remove('hidden');
                const parent = document.getElementById(dropdownParentId);
                if (parent) {
                    parent.style.maxHeight = '350px';
                }
            }
        }, 100); // reduced delay for instant feel
    });

    if (inputId === 'searchInput') {
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !searchResults.contains(e.target)) {
                searchResults.classList.add('opacity-0', 'pointer-events-none');
            }
        });
        input.addEventListener('focus', () => {
            if (input.value.trim()) {
                searchResults.classList.remove('opacity-0', 'pointer-events-none');
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initSearch('searchInput');
    initSearch('mobileSearchInputSlim', 'mobileSearchDropdown');
});

 // Use capture to intercept early
