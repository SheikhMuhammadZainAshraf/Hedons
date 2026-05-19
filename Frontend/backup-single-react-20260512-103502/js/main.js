// hedons - shared API, UI utilities, header/footer, cart, auth, toast

const HEDONS = {
  apiBase: 'http://127.0.0.1:5000/api',
  cartKey: 'hedons_cart',
  wishKey: 'hedons_wishlist',
  authKey: 'hedons_user',
  lastOrderKey: 'hedons_last_order',
  cartCache: [],
  wishCache: [],
  dataLoaded: false,

  money(n){ return 'Rs. ' + Number(n || 0).toLocaleString('en-PK'); },
  qs(name){ return new URLSearchParams(location.search).get(name); },

  normalizeProduct(p){
    return {
      ...p,
      backendId: p._id || p.backendId || p.id,
      id: p.legacyId || p.id || p._id,
      isNew: Boolean(p.isNewArrival || p.isNew)
    };
  },

  async api(path, options = {}){
    const user = this.getUser();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if(user?.token) headers.Authorization = `Bearer ${user.token}`;

    const res = await fetch(this.apiBase + path, { ...options, headers });
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if(!res.ok){
      throw new Error(data?.message || 'API request failed');
    }

    return data;
  },

  async loadData(){
    if(this.dataLoaded) return window.HEDONS_DATA;

    window.HEDONS_DATA = window.HEDONS_DATA || {};
    try {
      const products = await this.api('/products');
      window.HEDONS_DATA.PRODUCTS = products.map((p) => this.normalizeProduct(p));
      this.dataLoaded = true;
    } catch (error) {
      console.warn('Using fallback product data:', error.message);
      window.HEDONS_DATA.PRODUCTS = (window.HEDONS_DATA.PRODUCTS || []).map((p) => this.normalizeProduct(p));
      this.toast('Backend products unavailable. Showing saved demo data.', 'error');
    }

    await this.loadUserState();
    return window.HEDONS_DATA;
  },

  async loadUserState(){
    if(this.getUser()?.token){
      await Promise.allSettled([this.loadCart(), this.loadWish()]);
    } else {
      this.cartCache = this.getLocalCart();
      this.wishCache = this.getLocalWish();
    }
  },

  getLocalCart(){ try{ return JSON.parse(localStorage.getItem(this.cartKey)) || []; }catch(e){ return []; } },
  setLocalCart(c){ localStorage.setItem(this.cartKey, JSON.stringify(c)); },
  getCart(){ return this.cartCache.length ? this.cartCache : this.getLocalCart(); },
  setCart(c){ this.cartCache = c; this.setLocalCart(c); this.updateCartBadge(); },
  cartCount(){ return this.getCart().reduce((a,i)=>a + Number(i.qty || 0), 0); },
  cartTotal(){
    return this.getCart().reduce((sum, item) => {
      const p = item.product || this.findProduct(item.id);
      return sum + (p ? Number(p.price) * Number(item.qty || 0) : 0);
    }, 0);
  },
  findProduct(id){
    return (window.HEDONS_DATA?.PRODUCTS || []).find((p) =>
      p.id === id || p.backendId === id || p._id === id || p.legacyId === id
    );
  },
  cartFromApi(cart){
    return (cart?.items || []).map((item) => {
      const product = this.normalizeProduct(item.product);
      return {
        itemId: item._id,
        id: product.id,
        product,
        qty: item.qty,
        size: item.size,
        color: item.color
      };
    });
  },
  async loadCart(){
    const cart = await this.api('/cart');
    this.cartCache = this.cartFromApi(cart);
    this.updateCartBadge();
    return this.cartCache;
  },
  async addToCart(id, qty=1, size='M', color=''){
    const p = this.findProduct(id);
    if(this.getUser()?.token && p?.backendId){
      const cart = await this.api('/cart', {
        method: 'POST',
        body: JSON.stringify({ product: p.backendId, qty, size, color })
      });
      this.cartCache = this.cartFromApi(cart);
    } else {
      const cart = this.getLocalCart();
      const key = `${id}|${size}|${color}`;
      const existing = cart.find((x) => `${x.id}|${x.size}|${x.color}` === key);
      if(existing) existing.qty += qty;
      else cart.push({ id, qty, size, color });
      this.setCart(cart);
    }
    this.updateCartBadge();
    this.toast('Added to cart', 'success');
  },
  async updateQty(idx, qty){
    const cart = this.getCart();
    if(!cart[idx]) return;
    const nextQty = Math.max(1, qty);

    if(this.getUser()?.token && cart[idx].itemId){
      const updated = await this.api(`/cart/${cart[idx].itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ qty: nextQty })
      });
      this.cartCache = this.cartFromApi(updated);
    } else {
      cart[idx].qty = nextQty;
      this.setCart(cart);
    }
    this.updateCartBadge();
  },
  async removeFromCart(idx){
    const cart = this.getCart();
    if(!cart[idx]) return;

    if(this.getUser()?.token && cart[idx].itemId){
      const updated = await this.api(`/cart/${cart[idx].itemId}`, { method: 'DELETE' });
      this.cartCache = this.cartFromApi(updated);
    } else {
      cart.splice(idx, 1);
      this.setCart(cart);
    }
    this.updateCartBadge();
    this.toast('Removed from cart', 'success');
  },
  async clearCart(){
    if(this.getUser()?.token){
      await this.api('/cart', { method: 'DELETE' });
    }
    this.cartCache = [];
    this.setLocalCart([]);
    this.updateCartBadge();
  },

  getLocalWish(){ try{ return JSON.parse(localStorage.getItem(this.wishKey)) || []; }catch(e){ return []; } },
  setLocalWish(w){ localStorage.setItem(this.wishKey, JSON.stringify(w)); },
  getWish(){ return this.wishCache.length ? this.wishCache : this.getLocalWish(); },
  setWish(w){ this.wishCache = w; this.setLocalWish(w); },
  inWish(id){ return this.getWish().includes(id); },
  async loadWish(){
    const wishlist = await this.api('/wishlist');
    this.wishCache = (wishlist?.products || []).map((p) => this.normalizeProduct(p).id);
    return this.wishCache;
  },
  async toggleWish(id){
    const p = this.findProduct(id);
    const saved = this.inWish(id);

    if(this.getUser()?.token && p?.backendId){
      const wishlist = await this.api(`/wishlist/${p.backendId}`, { method: saved ? 'DELETE' : 'POST' });
      this.wishCache = (wishlist?.products || []).map((x) => this.normalizeProduct(x).id);
    } else {
      const w = this.getLocalWish();
      const i = w.indexOf(id);
      if(i >= 0) w.splice(i, 1);
      else w.push(id);
      this.setWish(w);
    }

    this.toast(saved ? 'Removed from wishlist' : 'Saved to wishlist', saved ? 'info' : 'success');
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((b) => b.classList.toggle('active', this.inWish(id)));
  },

  getUser(){ try{ return JSON.parse(localStorage.getItem(this.authKey)); }catch(e){ return null; } },
  setUser(u){ localStorage.setItem(this.authKey, JSON.stringify(u)); this.updateAuthUI(); },
  logout(){
    localStorage.removeItem(this.authKey);
    this.cartCache = [];
    this.wishCache = [];
    this.toast('Signed out');
    setTimeout(()=>location.href='index.html', 600);
  },

  toast(msg, type='info'){
    let zone = document.getElementById('toast-zone');
    if(!zone){
      zone = document.createElement('div');
      zone.id = 'toast-zone';
      document.body.appendChild(zone);
    }
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-circle' : 'info');
    el.innerHTML = `<i data-lucide="${icon}" style="width:18px;height:18px;color:var(--sky-600);flex-shrink:0;margin-top:2px"></i><span>${msg}</span>`;
    zone.appendChild(el);
    if(window.lucide) lucide.createIcons();
    setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateX(20px)'; setTimeout(()=>el.remove(), 350); }, 2600);
  },

  renderHeader(active=''){
    const links = [
      { href:'index.html', label:'Home', key:'home' },
      { href:'shop.html', label:'Shop', key:'shop' },
      { href:'shop.html?cat=shirts', label:'Shirts', key:'shirts' },
      { href:'shop.html?cat=t-shirts', label:'T-Shirts', key:'tshirts' },
      { href:'shop.html?cat=accessories', label:'Accessories', key:'accessories' },
      { href:'contact.html', label:'Contact', key:'contact' }
    ];
    const cartCount = this.cartCount();
    const user = this.getUser();
    return `
    <div class="site-header" data-testid="site-header">
      <div class="hidden sm:block bg-sky-600 text-white text-xs text-center py-2 tracking-wide">
        Free shipping on orders over Rs. 5,000 &nbsp;|&nbsp; Easy 14-day returns
      </div>
      <div class="max-w-7xl mx-auto px-4 lg:px-8 flex items-center justify-between h-16 lg:h-20">
        <button class="lg:hidden icon-btn" id="mobile-menu-btn" data-testid="mobile-menu-btn" aria-label="Menu"><i data-lucide="menu"></i></button>
        <a href="index.html" class="flex items-center" data-testid="logo-link"><span class="brand-wordmark font-serif tracking-tight"><span class="brand-h">h</span>edons</span></a>
        <nav class="hidden lg:flex items-center gap-8" data-testid="primary-nav">
          ${links.map(l => `<a href="${l.href}" class="nav-link ${active===l.key?'active':''}" data-testid="nav-${l.key}">${l.label}</a>`).join('')}
        </nav>
        <div class="flex items-center gap-1">
          <button class="icon-btn" id="search-btn" data-testid="search-btn" aria-label="Search"><i data-lucide="search"></i></button>
          <a href="${user?'profile.html':'login.html'}" class="icon-btn" data-testid="account-btn" aria-label="Account"><i data-lucide="user"></i></a>
          <a href="wishlist.html" class="icon-btn" data-testid="wishlist-btn" aria-label="Wishlist"><i data-lucide="heart"></i></a>
          <a href="cart.html" class="icon-btn" data-testid="cart-btn" aria-label="Cart">
            <i data-lucide="shopping-bag"></i>
            ${cartCount>0?`<span class="cart-badge" data-testid="cart-count">${cartCount}</span>`:''}
          </a>
        </div>
      </div>
    </div>
    <div class="mobile-menu" id="mobile-menu" data-testid="mobile-menu">
      <div class="flex justify-between items-center mb-4">
        <span class="font-serif text-xl">Menu</span>
        <button class="icon-btn" id="mobile-menu-close" aria-label="Close"><i data-lucide="x"></i></button>
      </div>
      ${links.map(l=>`<a href="${l.href}" class="text-lg py-2 border-b border-sky-100">${l.label}</a>`).join('')}
      ${user ? `<a href="profile.html" class="text-lg py-2 border-b border-sky-100">My Account</a>
        <button class="text-lg py-2 text-rose-600 text-left" onclick="HEDONS.logout()">Sign out</button>`
      : `<a href="login.html" class="text-lg py-2 border-b border-sky-100">Sign In</a>
         <a href="signup.html" class="text-lg py-2 border-b border-sky-100">Create Account</a>`}
    </div>
    <div class="modal-backdrop" id="search-modal" data-testid="search-modal">
      <div class="modal" style="max-width:560px">
        <div class="flex items-center gap-2 border-b border-sky-100 pb-3 mb-4">
          <i data-lucide="search" style="color:#0284c7"></i>
          <input id="search-input" data-testid="search-input" class="flex-1 outline-none text-lg" placeholder="Search products, categories..." />
          <button class="icon-btn" id="search-close" aria-label="Close"><i data-lucide="x"></i></button>
        </div>
        <div id="search-results" class="space-y-2 max-h-80 overflow-y-auto"></div>
      </div>
    </div>`;
  },

  renderFooter(){
    return `
    <footer class="site-footer mt-24" data-testid="site-footer">
      <div class="max-w-7xl mx-auto px-4 lg:px-8 py-16 grid grid-cols-2 lg:grid-cols-5 gap-10">
        <div class="col-span-2">
          <div class="flex items-center gap-2 mb-4">
            <span class="w-9 h-9 rounded-full bg-sky-500 text-white inline-flex items-center justify-center font-serif font-bold">h</span>
            <span class="font-serif text-2xl text-white">hedons</span>
          </div>
          <p class="text-sm text-slate-300 leading-relaxed max-w-sm">Considered menswear, designed in Karachi. Soft cottons, easy linens, and a quiet line of tailoring.</p>
          <form class="mt-6 flex gap-2 max-w-sm" id="newsletter-form" onsubmit="event.preventDefault(); HEDONS.toast('Subscribed - welcome to hedons','success'); this.reset();">
            <input type="email" required class="field" placeholder="Your email" style="background:#0f1f2e;border-color:#1e3147;color:#fff" />
            <button type="submit" class="btn btn-primary">Subscribe</button>
          </form>
        </div>
        <div><p class="foot-title">Shop</p><ul class="space-y-2 text-sm">
          <li><a href="shop.html?cat=shirts">Shirts</a></li><li><a href="shop.html?cat=formal-shirts">Formal Shirts</a></li>
          <li><a href="shop.html?cat=t-shirts">T-Shirts</a></li><li><a href="shop.html?cat=pants">Pants</a></li>
          <li><a href="shop.html?cat=trousers">Trousers</a></li><li><a href="shop.html?cat=accessories">Accessories</a></li>
        </ul></div>
        <div><p class="foot-title">Help</p><ul class="space-y-2 text-sm">
          <li><a href="contact.html">Contact us</a></li><li><a href="contact.html#shipping">Shipping</a></li>
          <li><a href="contact.html#returns">Returns</a></li><li><a href="contact.html#size">Size guide</a></li>
        </ul></div>
        <div><p class="foot-title">Account</p><ul class="space-y-2 text-sm">
          <li><a href="login.html">Sign in</a></li><li><a href="signup.html">Create account</a></li>
          <li><a href="orders.html">Track order</a></li><li><a href="wishlist.html">Wishlist</a></li>
        </ul></div>
      </div>
      <div class="border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 py-5 flex flex-col sm:flex-row justify-between gap-3 text-xs text-slate-400">
          <p>Copyright ${new Date().getFullYear()} hedons. Designed in Karachi. All rights reserved.</p>
          <div class="flex gap-4"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></div>
        </div>
      </div>
    </footer>`;
  },

  updateCartBadge(){
    const c = this.cartCount();
    document.querySelectorAll('[data-testid="cart-count"]').forEach(b=>{ b.textContent = c; b.style.display = c>0?'inline-flex':'none'; });
    const cartBtn = document.querySelector('[data-testid="cart-btn"]');
    if(cartBtn && !cartBtn.querySelector('[data-testid="cart-count"]') && c>0){
      const span = document.createElement('span');
      span.className = 'cart-badge';
      span.dataset.testid = 'cart-count';
      span.textContent = c;
      cartBtn.appendChild(span);
    }
  },
  updateAuthUI(){
    const u = this.getUser();
    const ab = document.querySelector('[data-testid="account-btn"]');
    if(ab) ab.href = u ? 'profile.html' : 'login.html';
  },
  bindHeaderEvents(){
    const mb = document.getElementById('mobile-menu-btn');
    const mm = document.getElementById('mobile-menu');
    const mc = document.getElementById('mobile-menu-close');
    if(mb && mm) mb.addEventListener('click', ()=>mm.classList.add('open'));
    if(mc && mm) mc.addEventListener('click', ()=>mm.classList.remove('open'));

    const sb = document.getElementById('search-btn');
    const sm = document.getElementById('search-modal');
    const sc = document.getElementById('search-close');
    const si = document.getElementById('search-input');
    const sr = document.getElementById('search-results');
    if(sb && sm) sb.addEventListener('click', ()=>{ sm.classList.add('open'); si?.focus(); });
    if(sc && sm) sc.addEventListener('click', ()=>sm.classList.remove('open'));
    if(sm) sm.addEventListener('click', e=>{ if(e.target===sm) sm.classList.remove('open'); });
    if(si){
      si.addEventListener('input', e=>{
        const q = e.target.value.trim().toLowerCase();
        const items = (window.HEDONS_DATA?.PRODUCTS || []).filter(p =>
          !q || p.name.toLowerCase().includes(q) || p.category.includes(q)
        ).slice(0, 8);
        sr.innerHTML = items.length === 0
          ? `<p class="text-sm text-slate-500 py-6 text-center">No results for "${q}"</p>`
          : items.map(p=>`
            <a href="product.html?id=${p.id}" class="flex items-center gap-3 p-2 rounded-lg hover:bg-sky-50">
              <img src="${p.images[0]}" class="w-12 h-12 object-cover rounded-lg" />
              <div class="flex-1"><p class="text-sm font-medium">${p.name}</p><p class="text-xs text-slate-500">${p.category} | ${HEDONS.money(p.price)}</p></div>
            </a>`).join('');
      });
      si.dispatchEvent(new Event('input'));
    }
  },

  productCard(p){
    const inWish = this.inWish(p.id);
    const tag = p.isNew ? '<span class="product-tag tag-new">New</span>' :
                (p.isSale || p.originalPrice>p.price ? '<span class="product-tag tag-sale">Sale</span>' : '');
    const off = p.originalPrice>p.price ? Math.round((1 - p.price/p.originalPrice)*100) : 0;
    return `
    <div class="product-card" data-testid="product-card-${p.id}">
      <a href="product.html?id=${p.id}" class="block">
        <div class="thumb"><img src="${p.images[0]}" alt="${p.name}" loading="lazy" />${tag}</div>
      </a>
      <button class="wish-btn ${inWish?'active':''}" data-wish="${p.id}" data-testid="wish-btn-${p.id}"
        onclick="event.preventDefault(); HEDONS.toggleWish('${p.id}')" aria-label="Save to wishlist">
        <i data-lucide="heart" style="width:18px;height:18px"></i>
      </button>
      <div class="quick-add">
        <button class="btn btn-dark w-full" data-testid="quick-add-${p.id}"
          onclick="event.preventDefault(); HEDONS.addToCart('${p.id}', 1, '${(p.sizes&&p.sizes[0])||'M'}', '${(p.colors&&p.colors[0]?.name)||''}')">
          <i data-lucide="shopping-bag" style="width:16px;height:16px"></i> Quick add
        </button>
      </div>
      <div class="p-4">
        <p class="text-xs uppercase tracking-wider text-slate-500">${p.category.replace('-',' ')}</p>
        <a href="product.html?id=${p.id}" class="block mt-1"><h3 class="font-serif text-lg leading-snug hover:text-sky-700 transition-colors">${p.name}</h3></a>
        <div class="mt-2 flex items-baseline gap-2">
          <span class="font-semibold">${this.money(p.price)}</span>
          ${p.originalPrice>p.price ? `<span class="text-xs text-slate-400 line-through">${this.money(p.originalPrice)}</span><span class="text-xs font-semibold text-rose-600">-${off}%</span>` : ''}
        </div>
      </div>
    </div>`;
  },

  async init(active){
    await this.loadData();
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if(h) h.innerHTML = this.renderHeader(active);
    if(f) f.innerHTML = this.renderFooter();
    if(window.lucide) lucide.createIcons();
    this.updateCartBadge();
    this.updateAuthUI();
    this.bindHeaderEvents();
  }
};

window.HEDONS = HEDONS;
