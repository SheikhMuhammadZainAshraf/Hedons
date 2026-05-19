const { useEffect, useMemo, useState } = React;

const API = 'http://127.0.0.1:5000/api';
const AUTH_KEY = 'hedons_user';
const LAST_ORDER_KEY = 'hedons_last_order';
const fallbackData = window.HEDONS_DATA || { CATEGORIES: [], PRODUCTS: [], REVIEWS: [] };

function money(value){ return 'Rs. ' + Number(value || 0).toLocaleString('en-PK'); }
function icon(name, style){ return <i data-lucide={name} style={style || {width:18,height:18}}></i>; }
function readUser(){ try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch { return null; } }
function normalizeProduct(product){
  return {
    ...product,
    id: product.legacyId || product.id || product._id,
    backendId: product._id || product.backendId,
    isNew: Boolean(product.isNewArrival || product.isNew)
  };
}
function currentPage(){
  const file = location.pathname.split('/').pop() || 'index.html';
  if(file === '' || file === 'index.html') return 'home';
  return file.replace('.html', '');
}
function qs(name){ return new URLSearchParams(location.search).get(name); }
function orderNumber(order){ return 'HD-' + String(order?._id || order?.id || '').slice(-6).toUpperCase(); }

function App(){
  const [page, setPage] = useState(currentPage());
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(readUser());
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onPop = () => setPage(currentPage());
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', handleLinkClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', handleLinkClick);
    };
  }, []);

  function handleLinkClick(event){
    const link = event.target.closest('a');
    if(!link) return;
    const href = link.getAttribute('href') || '';
    if(href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto:')) return;
    if(!href.endsWith('.html') && !href.includes('.html?')) return;
    event.preventDefault();
    history.pushState(null, '', href);
    setPage(currentPage());
    window.scrollTo({ top:0, behavior:'smooth' });
  }

  useEffect(() => {
    if(window.lucide) lucide.createIcons();
  });

  async function api(path, options = {}){
    const activeUser = readUser();
    const headers = { 'Content-Type':'application/json', ...(options.headers || {}) };
    if(activeUser?.token) headers.Authorization = `Bearer ${activeUser.token}`;
    const response = await fetch(API + path, { ...options, headers });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if(!response.ok) throw new Error(data?.message || 'Request failed');
    return data;
  }

  function notify(message, type='success'){
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  }

  function mapCart(cartData){
    return (cartData?.items || []).map(item => {
      const product = normalizeProduct(item.product);
      return { itemId:item._id, product, id:product.id, qty:item.qty, size:item.size, color:item.color };
    });
  }

  async function refreshUserData(){
    if(!readUser()?.token){
      setCart([]);
      setWishlist([]);
      return;
    }
    const [cartData, wishlistData] = await Promise.all([api('/cart'), api('/wishlist')]);
    setCart(mapCart(cartData));
    setWishlist((wishlistData.products || []).map(product => normalizeProduct(product).id));
  }

  async function load(){
    setLoading(true);
    try {
      const data = await api('/products');
      setProducts(data.map(normalizeProduct));
    } catch (error) {
      setProducts(fallbackData.PRODUCTS.map(normalizeProduct));
      notify('Backend unavailable. Showing fallback products.', 'error');
    }
    try { await refreshUserData(); } catch {}
    setLoading(false);
  }

  useEffect(() => { load(); }, [user]);

  function saveUser(nextUser){
    localStorage.setItem(AUTH_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout(){
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
    setCart([]);
    setWishlist([]);
    notify('Signed out');
    history.pushState(null, '', 'index.html');
    setPage('home');
  }

  async function addToCart(product, qty=1, size='M', color=''){
    if(!user?.token){
      notify('Please login before adding to cart', 'error');
      history.pushState(null, '', 'login.html');
      setPage('login');
      return;
    }
    const updated = await api('/cart', {
      method:'POST',
      body:JSON.stringify({ product:product.backendId, qty, size, color })
    });
    setCart(mapCart(updated));
    notify('Added to cart');
  }

  async function updateCartItem(item, qty){
    const updated = await api(`/cart/${item.itemId}`, {
      method:'PUT',
      body:JSON.stringify({ qty:Math.max(1, qty) })
    });
    setCart(mapCart(updated));
  }

  async function removeCartItem(item){
    const updated = await api(`/cart/${item.itemId}`, { method:'DELETE' });
    setCart(mapCart(updated));
    notify('Removed from cart');
  }

  async function clearCart(){
    await api('/cart', { method:'DELETE' });
    setCart([]);
  }

  async function toggleWishlist(product){
    if(!user?.token){
      notify('Please login to save wishlist', 'error');
      history.pushState(null, '', 'login.html');
      setPage('login');
      return;
    }
    const saved = wishlist.includes(product.id);
    const data = await api(`/wishlist/${product.backendId}`, { method:saved ? 'DELETE' : 'POST' });
    setWishlist((data.products || []).map(item => normalizeProduct(item).id));
    notify(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 250;
  const ctx = { api, products, cart, wishlist, user, saveUser, logout, addToCart, updateCartItem, removeCartItem, clearCart, toggleWishlist, notify, subtotal, shipping, refreshUserData, setPage };

  let screen = <Home ctx={ctx} />;
  if(page === 'shop') screen = <Shop ctx={ctx} />;
  if(page === 'product') screen = <ProductDetail ctx={ctx} />;
  if(page === 'cart') screen = <Cart ctx={ctx} />;
  if(page === 'checkout') screen = <Checkout ctx={ctx} />;
  if(page === 'login') screen = <Auth ctx={ctx} mode="login" />;
  if(page === 'signup') screen = <Auth ctx={ctx} mode="signup" />;
  if(page === 'profile') screen = <Profile ctx={ctx} />;
  if(page === 'orders') screen = <Orders ctx={ctx} />;
  if(page === 'wishlist') screen = <Wishlist ctx={ctx} />;
  if(page === 'contact') screen = <Contact ctx={ctx} />;
  if(page === '404') screen = <NotFound />;

  return <>
    <Header ctx={ctx} />
    {toast && <div id="toast-zone"><div className={`toast ${toast.type}`}>{icon(toast.type === 'error' ? 'alert-circle' : 'check-circle')}<span>{toast.message}</span></div></div>}
    {loading ? <Loading /> : screen}
    <Footer />
  </>;
}

function Header({ ctx }){
  const [open, setOpen] = useState(false);
  const count = ctx.cart.reduce((sum, item) => sum + item.qty, 0);
  const links = [
    ['index.html','Home'], ['shop.html','Shop'], ['shop.html?cat=shirts','Shirts'],
    ['shop.html?cat=t-shirts','T-Shirts'], ['shop.html?cat=accessories','Accessories'], ['contact.html','Contact']
  ];
  return <header id="site-header">
    <div className="site-header">
      <div className="hidden sm:block bg-sky-600 text-white text-xs text-center py-2 tracking-wide">Free shipping on orders over Rs. 5,000 | Easy 14-day returns</div>
      <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center justify-between h-16 lg:h-20">
        <button className="lg:hidden icon-btn" onClick={() => setOpen(true)}>{icon('menu')}</button>
        <a href="index.html" className="flex items-center"><span className="brand-wordmark font-serif tracking-tight"><span className="brand-h">h</span>edons</span></a>
        <nav className="hidden lg:flex items-center gap-8">{links.map(([href,label]) => <a key={href} href={href} className="nav-link">{label}</a>)}</nav>
        <div className="flex items-center gap-1">
          <a href={ctx.user ? 'profile.html' : 'login.html'} className="icon-btn" aria-label="Account">{icon('user')}</a>
          <a href="wishlist.html" className="icon-btn" aria-label="Wishlist">{icon('heart')}</a>
          <a href="cart.html" className="icon-btn" aria-label="Cart">{icon('shopping-bag')}{count > 0 && <span className="cart-badge">{count}</span>}</a>
        </div>
      </div>
    </div>
    <div className={`mobile-menu ${open ? 'open' : ''}`}>
      <div className="flex justify-between items-center mb-4"><span className="font-serif text-xl">Menu</span><button className="icon-btn" onClick={() => setOpen(false)}>{icon('x')}</button></div>
      {links.map(([href,label]) => <a key={href} href={href} className="text-lg py-2 border-b border-sky-100">{label}</a>)}
      {ctx.user ? <button className="text-lg py-2 text-rose-600 text-left" onClick={ctx.logout}>Sign out</button> : <><a href="login.html" className="text-lg py-2 border-b border-sky-100">Sign In</a><a href="signup.html" className="text-lg py-2 border-b border-sky-100">Create Account</a></>}
    </div>
  </header>;
}

function Footer(){
  return <footer className="site-footer mt-24">
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 grid grid-cols-2 lg:grid-cols-5 gap-10">
      <div className="col-span-2"><div className="flex items-center gap-2 mb-4"><span className="w-9 h-9 rounded-full bg-sky-500 text-white inline-flex items-center justify-center font-serif font-bold">h</span><span className="font-serif text-2xl text-white">hedons</span></div><p className="text-sm text-slate-300 leading-relaxed max-w-sm">Considered menswear, designed in Karachi. Soft cottons, easy linens, and a quiet line of tailoring.</p></div>
      <FooterList title="Shop" items={[['shop.html?cat=shirts','Shirts'],['shop.html?cat=formal-shirts','Formal Shirts'],['shop.html?cat=t-shirts','T-Shirts'],['shop.html?cat=pants','Pants'],['shop.html?cat=trousers','Trousers'],['shop.html?cat=accessories','Accessories']]} />
      <FooterList title="Help" items={[['contact.html','Contact us'],['contact.html#shipping','Shipping'],['contact.html#returns','Returns'],['contact.html#size','Size guide']]} />
      <FooterList title="Account" items={[['login.html','Sign in'],['signup.html','Create account'],['orders.html','Track order'],['wishlist.html','Wishlist']]} />
    </div>
  </footer>;
}

function FooterList({ title, items }){
  return <div><p className="foot-title">{title}</p><ul className="space-y-2 text-sm">{items.map(([href,label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul></div>;
}

function Loading(){
  return <main className="min-h-[55vh] flex items-center justify-center"><div className="text-center"><h1 className="font-serif text-4xl">Loading hedons</h1><p className="text-slate-500 mt-2">Fetching products from MongoDB.</p></div></main>;
}

function ProductCard({ product, ctx }){
  const saved = ctx.wishlist.includes(product.id);
  return <div className="product-card" data-testid={`product-card-${product.id}`}>
    <a href={`product.html?id=${product.id}`} className="block"><div className="thumb"><img src={product.images?.[0]} alt={product.name} loading="lazy" />{product.isNew ? <span className="product-tag tag-new">New</span> : (product.originalPrice > product.price || product.isSale) ? <span className="product-tag tag-sale">Sale</span> : null}</div></a>
    <button className={`wish-btn ${saved ? 'active' : ''}`} onClick={() => ctx.toggleWishlist(product)}>{icon('heart')}</button>
    <div className="quick-add"><button className="btn btn-dark w-full" onClick={() => ctx.addToCart(product, 1, product.sizes?.[0] || 'M', product.colors?.[0]?.name || '')}>{icon('shopping-bag')} Quick add</button></div>
    <div className="p-4"><p className="text-xs uppercase tracking-wider text-slate-500">{product.category?.replace('-', ' ')}</p><a href={`product.html?id=${product.id}`} className="block mt-1"><h3 className="font-serif text-lg leading-snug hover:text-sky-700 transition-colors">{product.name}</h3></a><div className="mt-2 flex items-baseline gap-2"><span className="font-semibold">{money(product.price)}</span>{product.originalPrice > product.price && <span className="text-xs text-slate-400 line-through">{money(product.originalPrice)}</span>}</div></div>
  </div>;
}

function Home({ ctx }){
  const best = ctx.products.filter(p => p.isBestseller).slice(0,4);
  const news = ctx.products.filter(p => p.isNew).slice(0,8);
  const sale = ctx.products.filter(p => p.originalPrice > p.price).slice(0,4);
  return <main>
    <section className="hero" data-testid="hero"><div className="hero-grid-bg"></div><div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center relative">
      <div className="fade-up"><span className="section-eyebrow">Summer 2026</span><h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight mt-5 text-ink">Cut clean.<br/><span className="text-sky-600">Wear easy.</span></h1><p className="text-lg text-slate-600 mt-6 max-w-md leading-relaxed">A wardrobe that breathes. Linens, soft cottons and a quiet line of sky-tone tailoring, made for the way you actually live.</p><div className="mt-8 flex flex-wrap gap-3"><a href="shop.html" className="btn btn-primary">Shop the edit {icon('arrow-right')}</a><a href="#categories" className="btn btn-outline">Explore categories</a></div></div>
      <div className="relative"><div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-sky-200/60"><img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1000&auto=format&fit=crop&q=80" className="w-full h-full object-cover" /></div></div>
    </div></section>
    <section id="categories" className="py-20 lg:py-28"><div className="max-w-7xl mx-auto px-4 lg:px-8"><div className="flex items-end justify-between flex-wrap gap-4 mb-10"><div><span className="section-eyebrow">Shop by category</span><h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3">Find your fit.</h2></div><a href="shop.html" className="text-sky-700 font-semibold inline-flex items-center gap-1">View everything {icon('arrow-right')}</a></div><div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">{fallbackData.CATEGORIES.map(c => <a key={c.slug} href={`shop.html?cat=${c.slug}`} className="cat-chip"><img src={c.image} /><div className="lbl"><span>{c.name}</span>{icon('arrow-up-right',{width:18,height:18,color:'#fff'})}</div></a>)}</div></div></section>
    <ProductSection title="Bestsellers" products={best} ctx={ctx} />
    <ProductSection title="New Arrivals" products={news} ctx={ctx} />
    <ProductSection title="Sale" products={sale} ctx={ctx} />
  </main>;
}

function ProductSection({ title, products, ctx }){
  return <section className="py-12 lg:py-20"><div className="max-w-7xl mx-auto px-4 lg:px-8"><div className="flex items-end justify-between mb-8"><div><span className="section-eyebrow">{title}</span><h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3">{title === 'Bestsellers' ? 'Loved by everyone.' : title}</h2></div><a href="shop.html" className="text-sky-700 font-semibold hidden sm:inline-flex items-center gap-1">All products {icon('arrow-right')}</a></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">{products.map(product => <ProductCard key={product.id} product={product} ctx={ctx} />)}</div></div></section>;
}

function Shop({ ctx }){
  const [cat, setCat] = useState(qs('cat') || 'all');
  const [sort, setSort] = useState('featured');
  const [search, setSearch] = useState(qs('q') || '');
  const [maxPrice, setMaxPrice] = useState(25000);
  const filtered = useMemo(() => {
    const list = ctx.products.filter(p => (cat === 'all' || p.category === cat) && (!search || p.name.toLowerCase().includes(search.toLowerCase())) && p.price <= maxPrice);
    return [...list].sort((a,b) => sort === 'price-asc' ? a.price-b.price : sort === 'price-desc' ? b.price-a.price : sort === 'rating' ? b.rating-a.rating : Number(b.isBestseller)-Number(a.isBestseller));
  }, [ctx.products, cat, sort, search, maxPrice]);
  const activeCat = fallbackData.CATEGORIES.find(c => c.slug === cat);
  return <main><section className="bg-gradient-to-b from-sky-50 to-white py-7 lg:py-9 border-b border-sky-100"><div className="max-w-7xl mx-auto px-4 lg:px-8"><nav className="text-xs text-slate-500 mb-4 flex items-center gap-2"><a href="index.html">Home</a><span>/</span><span>Shop</span></nav><h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl">{activeCat?.name || 'Shop All'}</h1><p className="text-slate-600 mt-2 max-w-xl">{activeCat?.tagline || 'Every piece in the hedons line.'}</p></div></section><section className="py-10"><div className="max-w-7xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[280px_1fr] gap-8"><aside className="hidden lg:flex flex-col bg-white p-6 rounded-2xl border border-sky-100 self-start sticky top-24"><h3 className="font-serif text-xl mb-4">Filters</h3><div className="filter-block"><p className="filter-title">Category</p><button className={`size-pill mb-2 ${cat === 'all' ? 'selected' : ''}`} onClick={() => setCat('all')}>All</button>{fallbackData.CATEGORIES.map(c => <button key={c.slug} className={`size-pill mb-2 mr-2 ${cat === c.slug ? 'selected' : ''}`} onClick={() => setCat(c.slug)}>{c.name}</button>)}</div><div className="filter-block"><p className="filter-title">Price (max)</p><input type="range" min="1500" max="25000" step="100" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))} className="w-full accent-sky-600" /><div className="flex justify-between text-xs text-slate-500 mt-2"><span>Rs. 1,500</span><span>{money(maxPrice)}</span></div></div></aside><div><div className="flex items-center justify-between flex-wrap gap-3 mb-6"><p className="text-sm text-slate-600">{filtered.length} products</p><div className="flex items-center gap-2"><input className="field !py-2 max-w-[180px]" placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} /><select value={sort} onChange={e => setSort(e.target.value)} className="field !py-2 !w-auto"><option value="featured">Featured</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="rating">Top rated</option></select></div></div><div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">{filtered.map(product => <ProductCard key={product.id} product={product} ctx={ctx} />)}</div></div></div></section></main>;
}

function ProductDetail({ ctx }){
  const product = ctx.products.find(p => p.id === qs('id') || p.backendId === qs('id')) || ctx.products[0];
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(product?.sizes?.[0] || 'M');
  const [color, setColor] = useState(product?.colors?.[0]?.name || '');
  const [qty, setQty] = useState(1);
  useEffect(() => { if(product){ setSize(product.sizes?.[0] || 'M'); setColor(product.colors?.[0]?.name || ''); setImg(0); } }, [product?.id]);
  if(!product) return <NotFound />;
  const related = ctx.products.filter(p => p.category === product.category && p.id !== product.id).slice(0,4);
  return <main><section className="py-10 lg:py-14"><div className="max-w-7xl mx-auto px-4 lg:px-8"><nav className="text-xs text-slate-500 mb-6 flex items-center gap-2"><a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span><span>{product.name}</span></nav><div className="grid lg:grid-cols-2 gap-10"><div><div className="gallery-main"><img src={product.images?.[img]} /></div><div className="grid grid-cols-4 gap-3 mt-4">{product.images?.map((src,i) => <button key={src} className={`gallery-thumb ${i === img ? 'active' : ''}`} onClick={() => setImg(i)}><img src={src} /></button>)}</div></div><div><p className="section-eyebrow">{product.category}</p><h1 className="font-serif text-4xl lg:text-6xl mt-4">{product.name}</h1><div className="flex items-center gap-2 mt-5"><span className="text-2xl font-semibold">{money(product.price)}</span>{product.originalPrice > product.price && <span className="text-slate-400 line-through">{money(product.originalPrice)}</span>}</div><p className="text-slate-600 mt-5 leading-relaxed">{product.description}</p><p className="font-semibold mt-7 mb-2">Color: <span className="text-slate-500">{color}</span></p><div className="flex gap-2">{product.colors?.map(c => <button key={c.name} className={`color-dot ${color === c.name ? 'selected' : ''}`} style={{background:c.hex}} onClick={() => setColor(c.name)}></button>)}</div><p className="font-semibold mt-7 mb-2">Size</p><div className="flex gap-2 flex-wrap">{product.sizes?.map(s => <button key={s} className={`size-pill ${size === s ? 'selected' : ''}`} onClick={() => setSize(s)}>{s}</button>)}</div><div className="flex items-center gap-3 mt-8"><button className="size-pill" onClick={() => setQty(Math.max(1, qty-1))}>-</button><span className="font-semibold">{qty}</span><button className="size-pill" onClick={() => setQty(qty+1)}>+</button></div><div className="flex gap-3 mt-8"><button className="btn btn-primary flex-1" onClick={() => ctx.addToCart(product, qty, size, color)}>Add to cart</button><button className={`btn btn-outline ${ctx.wishlist.includes(product.id) ? 'active' : ''}`} onClick={() => ctx.toggleWishlist(product)}>{icon('heart')} Wishlist</button></div><ul className="grid sm:grid-cols-2 gap-3 mt-8">{product.features?.map(feature => <li key={feature} className="flex gap-2 text-sm">{icon('check',{width:16,height:16,color:'#0284c7'})}<span>{feature}</span></li>)}</ul></div></div></div></section><ProductSection title="Related Products" products={related} ctx={ctx} /></main>;
}

function Cart({ ctx }){
  return <main className="py-12 lg:py-16"><div className="max-w-6xl mx-auto px-4 lg:px-8"><h1 className="font-serif text-4xl lg:text-5xl mb-8">Shopping Bag</h1>{ctx.cart.length === 0 ? <Empty title="Your bag is empty" /> : <div className="grid lg:grid-cols-[1fr_360px] gap-8"><div className="space-y-4">{ctx.cart.map(item => <CartRow key={item.itemId} item={item} ctx={ctx} />)}</div><Summary ctx={ctx} /></div>}</div></main>;
}

function CartRow({ item, ctx }){
  return <div className="flex gap-4 p-4 bg-white rounded-2xl border border-sky-100"><a href={`product.html?id=${item.product.id}`} className="w-24 h-28 sm:w-28 sm:h-36 flex-shrink-0 rounded-xl overflow-hidden bg-sky-50"><img src={item.product.images?.[0]} className="w-full h-full object-cover" /></a><div className="flex-1 min-w-0"><div className="flex justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-slate-500">{item.product.category}</p><a href={`product.html?id=${item.product.id}`} className="font-serif text-lg hover:text-sky-700 block">{item.product.name}</a><p className="text-xs text-slate-500 mt-1">Size: <strong>{item.size}</strong> | Color: <strong>{item.color || '-'}</strong></p></div><button className="icon-btn" onClick={() => ctx.removeCartItem(item)}>{icon('trash-2')}</button></div><div className="flex items-center justify-between mt-3"><div className="flex items-center border border-sky-200 rounded-full"><button className="px-3 py-1.5" onClick={() => ctx.updateCartItem(item, item.qty-1)}>-</button><span className="px-4 py-1.5 font-medium">{item.qty}</span><button className="px-3 py-1.5" onClick={() => ctx.updateCartItem(item, item.qty+1)}>+</button></div><p className="font-semibold">{money(item.product.price * item.qty)}</p></div></div></div>;
}

function Summary({ ctx }){
  return <aside className="bg-white p-6 rounded-2xl border border-sky-100 self-start sticky top-28"><h2 className="font-serif text-2xl mb-5">Order Summary</h2><p className="flex justify-between text-sm"><span>Subtotal</span><strong>{money(ctx.subtotal)}</strong></p><p className="flex justify-between text-sm mt-3"><span>Shipping</span><strong>{ctx.shipping === 0 ? 'Free' : money(ctx.shipping)}</strong></p><div className="divider my-5"></div><p className="flex justify-between text-xl"><span>Total</span><strong>{money(ctx.subtotal + ctx.shipping)}</strong></p><a href="checkout.html" className="btn btn-primary w-full mt-6">Proceed to checkout</a></aside>;
}

function Checkout({ ctx }){
  const [form, setForm] = useState({ firstName:ctx.user?.name?.split(' ')[0] || '', lastName:'', email:ctx.user?.email || '', phone:'', address:'', city:'', zip:'', paymentMethod:'cod' });
  async function placeOrder(event){
    event.preventDefault();
    if(!ctx.user?.token){ ctx.notify('Please login before checkout', 'error'); history.pushState(null, '', 'login.html'); ctx.setPage('login'); return; }
    const order = await ctx.api('/orders', { method:'POST', body:JSON.stringify({ customer:form, paymentMethod:form.paymentMethod }) });
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
    await ctx.clearCart();
    history.pushState(null, '', 'orders.html?confirmed=1');
    ctx.setPage('orders');
  }
  return <main className="py-12 lg:py-16"><div className="max-w-6xl mx-auto px-4 lg:px-8"><h1 className="font-serif text-4xl lg:text-5xl mb-8">Checkout</h1>{ctx.cart.length === 0 ? <Empty title="Your cart is empty" /> : <div className="grid lg:grid-cols-[1fr_360px] gap-8"><form onSubmit={placeOrder} className="bg-white p-6 rounded-2xl border border-sky-100 grid sm:grid-cols-2 gap-4"><Input label="First name" value={form.firstName} onChange={v => setForm({...form, firstName:v})} /><Input label="Last name" value={form.lastName} onChange={v => setForm({...form, lastName:v})} /><Input label="Email" type="email" value={form.email} onChange={v => setForm({...form, email:v})} /><Input label="Phone" value={form.phone} onChange={v => setForm({...form, phone:v})} /><div className="sm:col-span-2"><Input label="Address" value={form.address} onChange={v => setForm({...form, address:v})} /></div><Input label="City" value={form.city} onChange={v => setForm({...form, city:v})} /><Input label="Postal code" value={form.zip} onChange={v => setForm({...form, zip:v})} /><select className="field sm:col-span-2" value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod:e.target.value})}><option value="cod">Cash on delivery</option><option value="card">Card</option><option value="bank">Bank transfer</option></select><button className="btn btn-primary sm:col-span-2">Place order</button></form><Summary ctx={ctx} /></div>}</div></main>;
}

function Input({ label, value, onChange, type='text' }){
  return <label><span className="field-label">{label}</span><input required type={type} className="field" value={value} onChange={e => onChange(e.target.value)} /></label>;
}

function Auth({ ctx, mode }){
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'' });
  async function submit(event){
    event.preventDefault();
    const path = mode === 'login' ? '/auth/login' : '/auth/signup';
    const user = await ctx.api(path, { method:'POST', body:JSON.stringify(form) });
    ctx.saveUser({ ...user, createdAt:user.createdAt || new Date().toISOString() });
    ctx.notify(mode === 'login' ? 'Welcome back' : 'Welcome to hedons');
    history.pushState(null, '', 'profile.html');
    ctx.setPage('profile');
  }
  return <main className="py-16"><div className="max-w-5xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 bg-white rounded-3xl overflow-hidden border border-sky-100"><form onSubmit={submit} className="p-8 lg:p-12"><span className="section-eyebrow">{mode === 'login' ? 'Welcome back' : 'Join hedons'}</span><h1 className="font-serif text-4xl lg:text-5xl mt-4">{mode === 'login' ? 'Sign in' : 'Create account'}</h1><div className="mt-8 space-y-4">{mode === 'signup' && <><Input label="Full name" value={form.name} onChange={v => setForm({...form, name:v})} /><Input label="Phone" value={form.phone} onChange={v => setForm({...form, phone:v})} /></>}<Input label="Email" type="email" value={form.email} onChange={v => setForm({...form, email:v})} /><Input label="Password" type="password" value={form.password} onChange={v => setForm({...form, password:v})} />{mode === 'signup' && <Input label="Confirm password" type="password" value={form.confirm} onChange={v => setForm({...form, confirm:v})} />}<button className="btn btn-primary w-full">{mode === 'login' ? 'Sign in' : 'Create account'}</button></div><p className="text-sm text-slate-600 mt-7 text-center">{mode === 'login' ? 'No account?' : 'Already a member?'} <a href={mode === 'login' ? 'signup.html' : 'login.html'} className="text-sky-700 font-semibold">{mode === 'login' ? 'Create one' : 'Sign in'}</a></p></form><div className="hidden lg:block"><img src="https://images.unsplash.com/photo-1617137968427-85924c800a22?w=900&auto=format&fit=crop&q=80" className="w-full h-full object-cover" /></div></div></main>;
}

function Profile({ ctx }){
  const [orders, setOrders] = useState([]);
  useEffect(() => { if(ctx.user?.token) ctx.api('/orders/my-orders').then(setOrders).catch(() => {}); }, [ctx.user]);
  if(!ctx.user?.token) return <Auth ctx={ctx} mode="login" />;
  return <main className="py-12 lg:py-16"><div className="max-w-6xl mx-auto px-4 lg:px-8"><div className="bg-white rounded-3xl border border-sky-100 p-8 flex flex-wrap justify-between gap-5"><div><span className="section-eyebrow">My account</span><h1 className="font-serif text-4xl mt-3">{ctx.user.name}</h1><p className="text-slate-500 mt-1">{ctx.user.email}</p></div><button className="btn btn-outline self-start" onClick={ctx.logout}>Sign out</button></div><div className="grid sm:grid-cols-3 gap-4 mt-6"><Stat label="Orders" value={orders.length} /><Stat label="Wishlist" value={ctx.wishlist.length} /><Stat label="Cart items" value={ctx.cart.length} /></div><h2 className="font-serif text-3xl mt-10 mb-5">Orders</h2>{orders.length === 0 ? <Empty title="No orders yet" /> : orders.map(order => <div key={order._id} className="bg-white rounded-2xl border border-sky-100 p-5 mb-4 flex justify-between"><div><p className="text-xs uppercase tracking-wider text-slate-500">Order #{orderNumber(order)}</p><p>{new Date(order.createdAt).toLocaleDateString('en-PK')}</p></div><div className="text-right"><span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{order.status}</span><p className="text-lg font-semibold mt-1">{money(order.total)}</p></div></div>)}</div></main>;
}

function Stat({ label, value }){
  return <div className="bg-white rounded-2xl border border-sky-100 p-5"><p className="text-xs uppercase tracking-wider text-slate-500">{label}</p><p className="font-serif text-3xl mt-2">{value}</p></div>;
}

function Orders({ ctx }){
  const [orders, setOrders] = useState([]);
  const last = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || 'null');
  useEffect(() => { if(ctx.user?.token) ctx.api('/orders/my-orders').then(setOrders).catch(() => {}); }, [ctx.user]);
  return <main className="py-12 lg:py-20"><div className="max-w-3xl mx-auto px-4 lg:px-8">{qs('confirmed') === '1' && last && <div className="bg-white border border-sky-100 rounded-3xl p-8 lg:p-12 text-center fade-up mb-8"><div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">{icon('check-check',{width:40,height:40})}</div><span className="section-eyebrow mt-6 inline-flex">Order confirmed</span><h1 className="font-serif text-4xl lg:text-5xl mt-4">Thank you<span className="text-sky-600">.</span></h1><p className="text-slate-600 mt-3">Your order #{orderNumber(last)} has been received.</p><p className="font-serif text-xl mt-4">{money(last.total)}</p></div>}<div className="bg-white border border-sky-100 rounded-3xl p-8"><h2 className="font-serif text-2xl mb-5">Order history</h2>{orders.length === 0 ? <Empty title="No orders yet" /> : orders.map(order => <div key={order._id} className="border-b border-sky-100 py-5 flex flex-wrap justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-slate-500">Order #{orderNumber(order)}</p><p className="font-serif text-lg">{new Date(order.createdAt).toLocaleDateString('en-PK')}</p><p className="text-xs text-slate-500">{order.items.length} items | {order.paymentMethod.toUpperCase()}</p></div><div className="text-right"><span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{order.status}</span><p className="text-lg font-semibold mt-1">{money(order.total)}</p></div></div>)}</div></div></main>;
}

function Wishlist({ ctx }){
  const items = ctx.wishlist.map(id => ctx.products.find(product => product.id === id)).filter(Boolean);
  return <main className="py-12 lg:py-16"><div className="max-w-7xl mx-auto px-4 lg:px-8"><h1 className="font-serif text-4xl lg:text-5xl mb-2">Wishlist</h1><p className="text-slate-600 mb-10">Save what you love. Come back when you're ready.</p>{items.length === 0 ? <Empty title="Nothing saved yet" /> : <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">{items.map(product => <ProductCard key={product.id} product={product} ctx={ctx} />)}</div>}</div></main>;
}

function Contact({ ctx }){
  const [form, setForm] = useState({ name:'', email:'', subject:'Order question', message:'' });
  async function send(event){
    event.preventDefault();
    await ctx.api('/contact', { method:'POST', body:JSON.stringify(form) });
    ctx.notify('Thanks. We will be in touch within 24 hours.');
    setForm({ name:'', email:'', subject:'Order question', message:'' });
  }
  return <main className="py-12 lg:py-16"><div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[1fr_360px] gap-10"><form onSubmit={send} className="bg-white p-8 rounded-3xl border border-sky-100"><span className="section-eyebrow">Contact</span><h1 className="font-serif text-4xl lg:text-5xl mt-4 mb-6">How can we help?</h1><div className="space-y-4"><Input label="Name" value={form.name} onChange={v => setForm({...form, name:v})} /><Input label="Email" type="email" value={form.email} onChange={v => setForm({...form, email:v})} /><Input label="Subject" value={form.subject} onChange={v => setForm({...form, subject:v})} /><label><span className="field-label">Message</span><textarea required rows="6" className="field" value={form.message} onChange={e => setForm({...form, message:e.target.value})}></textarea></label><button className="btn btn-primary">Send message</button></div></form><aside className="bg-sky-50 p-8 rounded-3xl border border-sky-100 self-start"><h2 className="font-serif text-2xl mb-4">Store support</h2><p className="text-slate-600">Email: hello@hedons.pk</p><p className="text-slate-600 mt-2">Phone: +92 300 0000000</p><p className="text-slate-600 mt-2">Karachi, Pakistan</p></aside></div></main>;
}

function Empty({ title }){
  return <div className="text-center py-16 bg-white rounded-2xl border border-sky-100"><p className="font-serif text-2xl">{title}</p><a href="shop.html" className="btn btn-primary mt-5">Browse the shop</a></div>;
}

function NotFound(){
  return <main className="py-20"><div className="max-w-xl mx-auto px-4 text-center"><h1 className="font-serif text-6xl">404</h1><p className="text-slate-600 mt-4">We could not find that page.</p><a href="index.html" className="btn btn-primary mt-8">Back home</a></div></main>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
