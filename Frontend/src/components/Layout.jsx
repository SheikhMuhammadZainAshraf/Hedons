const React = window.React;
const HedonsAPI = window.HedonsAPI;
const ReactRouterDOM = window.ReactRouterDOM;

const { money } = HedonsAPI;
const { Link, NavLink, useLocation } = ReactRouterDOM;

const ICON_NODES = {
  'alert-circle': [['circle', { cx:12, cy:12, r:10 }], ['line', { x1:12, x2:12, y1:8, y2:12 }], ['line', { x1:12, x2:12.01, y1:16, y2:16 }]],
  'arrow-right': [['path', { d:'M5 12h14' }], ['path', { d:'m12 5 7 7-7 7' }]],
  'arrow-up-right': [['path', { d:'M7 7h10v10' }], ['path', { d:'M7 17 17 7' }]],
  'bar-chart-3': [['path', { d:'M3 3v18h18' }], ['path', { d:'M18 17V9' }], ['path', { d:'M13 17V5' }], ['path', { d:'M8 17v-3' }]],
  bell: [['path', { d:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9' }], ['path', { d:'M13.73 21a2 2 0 0 1-3.46 0' }]],
  box: [['path', { d:'m21 8-9-5-9 5 9 5 9-5Z' }], ['path', { d:'M3 8v8l9 5 9-5V8' }], ['path', { d:'M12 13v8' }]],
  check: [['path', { d:'m20 6-11 11-5-5' }]],
  'check-check': [['path', { d:'m18 6-7 7-3-3' }], ['path', { d:'m22 10-7.5 7.5L13 16' }], ['path', { d:'m2 12 5 5L17 7' }]],
  'check-circle': [['path', { d:'M22 11.08V12a10 10 0 1 1-5.93-9.14' }], ['path', { d:'m9 11 3 3L22 4' }]],
  'credit-card': [['rect', { width:20, height:14, x:2, y:5, rx:2 }], ['line', { x1:2, x2:22, y1:10, y2:10 }]],
  crown: [['path', { d:'m2 4 5 12h10l5-12-6 7-4-7-4 7-6-7Z' }], ['path', { d:'M7 20h10' }]],
  'edit-3': [['path', { d:'M12 20h9' }], ['path', { d:'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z' }]],
  eye: [['path', { d:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z' }], ['circle', { cx:12, cy:12, r:3 }]],
  filter: [['path', { d:'M22 3H2l8 9v7l4 2v-9l8-9Z' }]],
  heart: [['path', { d:'M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6a5 5 0 0 1 7.5 6.6Z' }]],
  image: [['rect', { x:3, y:3, width:18, height:18, rx:2 }], ['circle', { cx:8.5, cy:8.5, r:1.5 }], ['path', { d:'m21 15-5-5L5 21' }]],
  'layout-dashboard': [['rect', { x:3, y:3, width:7, height:9, rx:1 }], ['rect', { x:14, y:3, width:7, height:5, rx:1 }], ['rect', { x:14, y:12, width:7, height:9, rx:1 }], ['rect', { x:3, y:16, width:7, height:5, rx:1 }]],
  'log-out': [['path', { d:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' }], ['path', { d:'M16 17l5-5-5-5' }], ['path', { d:'M21 12H9' }]],
  mail: [['rect', { x:2, y:4, width:20, height:16, rx:2 }], ['path', { d:'m22 7-10 6L2 7' }]],
  menu: [['line', { x1:4, x2:20, y1:12, y2:12 }], ['line', { x1:4, x2:20, y1:6, y2:6 }], ['line', { x1:4, x2:20, y1:18, y2:18 }]],
  package: [['path', { d:'m16.5 9.4-9-5.2' }], ['path', { d:'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z' }], ['path', { d:'m3.3 7 8.7 5 8.7-5' }], ['path', { d:'M12 22V12' }]],
  plus: [['path', { d:'M5 12h14' }], ['path', { d:'M12 5v14' }]],
  save: [['path', { d:'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z' }], ['path', { d:'M17 21v-8H7v8' }], ['path', { d:'M7 3v5h8' }]],
  search: [['circle', { cx:11, cy:11, r:8 }], ['path', { d:'m21 21-4.3-4.3' }]],
  settings: [['circle', { cx:12, cy:12, r:3 }], ['path', { d:'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 .6 1.65 1.65 0 0 0-.4 1v.2a2 2 0 1 1-4 0V21a1.65 1.65 0 0 0-.4-1 1.65 1.65 0 0 0-1-.6 1.65 1.65 0 0 0-1.82-.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-.6-1 1.65 1.65 0 0 0-1-.4H2.8a2 2 0 1 1 0-4H3a1.65 1.65 0 0 0 1-.4 1.65 1.65 0 0 0 .6-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6c.36 0 .7-.12 1-.34A1.65 1.65 0 0 0 10.6 3v-.2a2 2 0 1 1 4 0V3c0 .4.14.75.4 1 .3.22.64.34 1 .34.67 0 1.27-.4 1.56-.99l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c0 .36.12.7.34 1 .25.25.6.4 1 .4h.2a2 2 0 1 1 0 4h-.2c-.4 0-.75.14-1 .4-.22.3-.34.64-.34 1Z' }]],
  shield: [['path', { d:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z' }]],
  'shopping-bag': [['path', { d:'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z' }], ['path', { d:'M3 6h18' }], ['path', { d:'M16 10a4 4 0 0 1-8 0' }]],
  'sliders-horizontal': [['line', { x1:21, x2:14, y1:4, y2:4 }], ['line', { x1:10, x2:3, y1:4, y2:4 }], ['line', { x1:21, x2:12, y1:12, y2:12 }], ['line', { x1:8, x2:3, y1:12, y2:12 }], ['line', { x1:21, x2:16, y1:20, y2:20 }], ['line', { x1:12, x2:3, y1:20, y2:20 }], ['line', { x1:14, x2:14, y1:2, y2:6 }], ['line', { x1:8, x2:8, y1:10, y2:14 }], ['line', { x1:16, x2:16, y1:18, y2:22 }]],
  'store': [['path', { d:'m2 7 2-4h16l2 4' }], ['path', { d:'M4 7v14h16V7' }], ['path', { d:'M9 21v-8h6v8' }], ['path', { d:'M2 7h20' }]],
  tag: [['path', { d:'M12 2H2v10l10 10 10-10L12 2Z' }], ['circle', { cx:7, cy:7, r:1.5 }]],
  'trash-2': [['path', { d:'M3 6h18' }], ['path', { d:'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }], ['path', { d:'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6' }], ['line', { x1:10, x2:10, y1:11, y2:17 }], ['line', { x1:14, x2:14, y1:11, y2:17 }]],
  truck: [['path', { d:'M10 17h4V5H2v12h3' }], ['path', { d:'M14 17h1' }], ['path', { d:'M19 17h3v-5l-3-5h-5' }], ['circle', { cx:7.5, cy:17.5, r:2.5 }], ['circle', { cx:17.5, cy:17.5, r:2.5 }]],
  upload: [['path', { d:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }], ['path', { d:'m17 8-5-5-5 5' }], ['path', { d:'M12 3v12' }]],
  user: [['path', { d:'M19 21a7 7 0 0 0-14 0' }], ['circle', { cx:12, cy:7, r:4 }]],
  'user-check': [['path', { d:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx:9, cy:7, r:4 }], ['path', { d:'m16 11 2 2 4-4' }]],
  users: [['path', { d:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }], ['circle', { cx:9, cy:7, r:4 }], ['path', { d:'M22 21v-2a4 4 0 0 0-3-3.87' }], ['path', { d:'M16 3.13a4 4 0 0 1 0 7.75' }]],
  x: [['path', { d:'M18 6 6 18' }], ['path', { d:'m6 6 12 12' }]]
};

function Icon({ name, style }){
  const nodes = ICON_NODES[name] || ICON_NODES.heart;
  return <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    style={style || { width:18, height:18 }}
    className="icon-svg"
  >
    {nodes.map(([tag, attrs], index) => React.createElement(tag, { ...attrs, key:index }))}
  </svg>;
}

function Header({ ctx }){
  const [open, setOpen] = React.useState(false);
  const location = useLocation();
  const count = ctx.cart.reduce((sum, item) => sum + item.qty, 0);
  const closeMenu = () => setOpen(false);
  const categoryLinks = (ctx.categories || [])
    .filter(category => category.showInNav !== false && category.isActive !== false)
    .map(category => [`/shop?cat=${category.slug}`, category.name, category.slug]);
  const links = [
    ['/','Home','home'],
    ['/shop','Shop','shop'],
    ...categoryLinks,
    ['/contact','Contact','contact']
  ];
  const activeCategory = new URLSearchParams(location.search).get('cat');

  function linkClass(to, key){
    const isActive = key === 'home'
      ? location.pathname === '/'
      : key === 'shop'
        ? location.pathname === '/shop' && !activeCategory
        : key === 'contact'
          ? location.pathname.startsWith('/contact')
          : location.pathname === '/shop' && activeCategory === key;
    return `nav-link${isActive ? ' active' : ''}`;
  }

  return <header id="site-header">
    <div className="site-header">
      <div className="hidden sm:block bg-sky-600 text-white text-xs text-center py-2 tracking-wide">
        Free shipping on orders over Rs. 5,000 | Easy 14-day returns
      </div>
      <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center justify-between h-16 lg:h-20">
        <button className="icon-btn mobile-nav-toggle" aria-label="Open menu" onClick={() => setOpen(true)}><Icon name="menu" /></button>
        <Link to="/" className="flex items-center">
          <span className="brand-wordmark font-serif tracking-tight"><span className="brand-h">h</span>edons</span>
        </Link>
        <nav className="desktop-nav items-center gap-4 xl:gap-8">
          {links.map(([to, label, key]) => <Link key={to} to={to} className={linkClass(to, key)}>{label}</Link>)}
        </nav>
        <div className="flex items-center gap-1">
          <Link to={ctx.user ? (ctx.user.role === 'admin' ? '/admin' : '/profile') : '/login'} className="icon-btn" aria-label="Account"><Icon name={ctx.user?.role === 'admin' ? 'shield' : 'user'} /></Link>
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist"><Icon name="heart" /></Link>
          <Link to="/cart" className="icon-btn" aria-label="Cart">
            <Icon name="shopping-bag" />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>
        </div>
      </div>
    </div>
    <div className={`mobile-menu ${open ? 'open' : ''}`}>
      <div className="flex justify-between items-center mb-4">
        <span className="font-serif text-xl">Menu</span>
        <button className="icon-btn" onClick={() => setOpen(false)}><Icon name="x" /></button>
      </div>
      {links.map(([to, label]) => <Link key={to} to={to} className="text-lg py-2 border-b border-sky-100" onClick={closeMenu}>{label}</Link>)}
      {ctx.user
        ? <button className="text-lg py-2 text-rose-600 text-left" onClick={() => { closeMenu(); ctx.logout(); }}>Sign out</button>
        : <>
            <Link to="/login" className="text-lg py-2 border-b border-sky-100" onClick={closeMenu}>Sign In</Link>
            <Link to="/signup" className="text-lg py-2 border-b border-sky-100" onClick={closeMenu}>Create Account</Link>
          </>}
      {ctx.user?.role === 'admin' && <Link to="/admin" className="text-lg py-2 border-b border-sky-100" onClick={closeMenu}>Admin Dashboard</Link>}
    </div>
  </header>;
}

function Footer({ ctx }){
  const categoryItems = (ctx?.categories || [])
    .filter(category => category.isActive !== false)
    .map(category => [`/shop?cat=${category.slug}`, category.name]);
  return <footer className="site-footer mt-24">
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-16 grid grid-cols-2 lg:grid-cols-5 gap-10">
      <div className="col-span-2">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-9 h-9 rounded-full bg-sky-500 text-white inline-flex items-center justify-center font-serif font-bold">h</span>
          <span className="font-serif text-2xl text-white">hedons</span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed max-w-sm">Considered menswear, designed in Karachi. Soft cottons, easy linens, and a quiet line of tailoring.</p>
      </div>
      <FooterList title="Shop" items={categoryItems.length ? categoryItems : [['/shop','All products']]} />
      <FooterList title="Help" items={[['/contact','Contact us'],['/contact#shipping','Shipping'],['/contact#returns','Returns'],['/contact#size','Size guide']]} />
      <FooterList title="Account" items={[['/login','Sign in'],['/signup','Create account'],['/orders','Track order'],['/wishlist','Wishlist']]} />
    </div>
  </footer>;
}

function FooterList({ title, items }){
  return <div>
    <p className="foot-title">{title}</p>
    <ul className="space-y-2 text-sm">
      {items.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
    </ul>
  </div>;
}

function ProductCard({ product, ctx, priority=false }){
  const saved = ctx.wishlist.includes(product.id);
  return <div className="product-card" data-testid={`product-card-${product.id}`}>
    <div className="thumb">
      <Link to={`/product/${product.id}`} className="block h-full">
        <img src={product.images?.[0]} alt={product.name} loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : 'auto'} decoding="async" />
      </Link>
      {product.isNew ? <span className="product-tag tag-new">New</span> : (product.originalPrice > product.price || product.isSale) ? <span className="product-tag tag-sale">Sale</span> : null}
      <div className="quick-add">
        <button className="btn btn-dark w-full" onClick={() => ctx.addToCart(product, 1, product.sizes?.[0] || 'M', product.colors?.[0]?.name || '')}>
          <Icon name="shopping-bag" /> Quick add
        </button>
      </div>
    </div>
    <button className={`wish-btn ${saved ? 'active' : ''}`} onClick={() => ctx.toggleWishlist(product)}><Icon name="heart" /></button>
    <div className="p-4">
      <p className="text-xs uppercase tracking-wider text-slate-500">{product.category?.replace('-', ' ')}</p>
      <Link to={`/product/${product.id}`} className="block mt-1">
        <h3 className="font-serif text-lg leading-snug hover:text-sky-700 transition-colors">{product.name}</h3>
      </Link>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-semibold">{money(product.price)}</span>
        {product.originalPrice > product.price && <span className="text-xs text-slate-400 line-through">{money(product.originalPrice)}</span>}
      </div>
    </div>
  </div>;
}

function ProductSection({ title, heading, products, ctx, bgClass='', linkLabel='All products' }){
  return <section className={`py-12 lg:py-20 ${bgClass}`}>
    <div className="max-w-7xl mx-auto px-4 lg:px-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <span className="section-eyebrow">{title}</span>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3">{heading || title}</h2>
        </div>
        {linkLabel && <Link to="/shop" className="text-sky-700 font-semibold hidden sm:inline-flex items-center gap-1">{linkLabel} <Icon name="arrow-right" /></Link>}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {products.map((product, index) => <ProductCard key={product.id} product={product} ctx={ctx} priority={index < 4} />)}
      </div>
    </div>
  </section>;
}

function Input({ label, value, onChange, type='text' }){
  return <label>
    <span className="field-label">{label}</span>
    <input required type={type} className="field" value={value} onChange={event => onChange(event.target.value)} />
  </label>;
}

function Summary({ ctx }){
  return <aside className="bg-white p-6 rounded-2xl border border-sky-100 self-start sticky top-28">
    <h2 className="font-serif text-2xl mb-5">Order Summary</h2>
    <p className="flex justify-between text-sm"><span>Subtotal</span><strong>{money(ctx.subtotal)}</strong></p>
    <p className="flex justify-between text-sm mt-3"><span>Shipping</span><strong>{ctx.shipping === 0 ? 'Free' : money(ctx.shipping)}</strong></p>
    <div className="divider my-5"></div>
    <p className="flex justify-between text-xl"><span>Total</span><strong>{money(ctx.subtotal + ctx.shipping)}</strong></p>
    <Link to="/checkout" className="btn btn-primary w-full mt-6">Proceed to checkout</Link>
  </aside>;
}

function Empty({ title }){
  return <div className="text-center py-16 bg-white rounded-2xl border border-sky-100">
    <p className="font-serif text-2xl">{title}</p>
    <Link to="/shop" className="btn btn-primary mt-5">Browse the shop</Link>
  </div>;
}

function Loading(){
  return <main className="min-h-[55vh] flex items-center justify-center">
    <div className="text-center">
      <h1 className="font-serif text-4xl">Loading hedons</h1>
      <p className="text-slate-500 mt-2">Fetching products from MongoDB.</p>
    </div>
  </main>;
}

function NotFound(){
  return <main className="py-20">
    <div className="max-w-xl mx-auto px-4 text-center">
      <h1 className="font-serif text-6xl">404</h1>
      <p className="text-slate-600 mt-4">We could not find that page.</p>
      <Link to="/" className="btn btn-primary mt-8">Back home</Link>
    </div>
  </main>;
}

window.HedonsComponents = { Icon, Header, Footer, ProductCard, ProductSection, Input, Summary, Empty, Loading, NotFound };
