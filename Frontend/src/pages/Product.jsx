const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function ProductDetail({ ctx }){
  const { Icon, ProductSection, NotFound } = HedonsComponents;
  const { Link, useParams } = ReactRouterDOM;
  const { qs, money } = HedonsAPI;
  const params = useParams();
  const id = params.id || qs('id');
  const product = ctx.products.find(item => item.id === id || item.backendId === id) || ctx.products[0];
  const [img, setImg] = React.useState(0);
  const [size, setSize] = React.useState(product?.sizes?.[0] || 'M');
  const [color, setColor] = React.useState(product?.colors?.[0]?.name || '');
  const [qty, setQty] = React.useState(1);

  React.useEffect(() => {
    if(product){
      setSize(product.sizes?.[0] || 'M');
      setColor(product.colors?.[0]?.name || '');
      setImg(0);
    }
  }, [product?.id]);

  if(!product) return <NotFound />;
  const related = ctx.products.filter(item => item.category === product.category && item.id !== product.id).slice(0,4);

  return <main>
    <section className="py-10 lg:py-14">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <nav className="text-xs text-slate-500 mb-6 flex items-center gap-2"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.name}</span></nav>
        <div className="grid lg:grid-cols-2 gap-10">
          <div>
            <div className="gallery-main"><img src={product.images?.[img]} /></div>
            <div className="grid grid-cols-4 gap-3 mt-4">{product.images?.map((src,i) => <button key={src} className={`gallery-thumb ${i === img ? 'active' : ''}`} onClick={() => setImg(i)}><img src={src} /></button>)}</div>
          </div>
          <div>
            <p className="section-eyebrow">{product.category}</p>
            <h1 className="font-serif text-4xl lg:text-6xl mt-4">{product.name}</h1>
            <div className="flex items-center gap-2 mt-5"><span className="text-2xl font-semibold">{money(product.price)}</span>{product.originalPrice > product.price && <span className="text-slate-400 line-through">{money(product.originalPrice)}</span>}</div>
            <p className="text-slate-600 mt-5 leading-relaxed">{product.description}</p>
            <p className="font-semibold mt-7 mb-2">Color: <span className="text-slate-500">{color}</span></p>
            <div className="flex gap-2">{product.colors?.map(item => <button key={item.name} className={`color-dot ${color === item.name ? 'selected' : ''}`} style={{background:item.hex}} onClick={() => setColor(item.name)}></button>)}</div>
            <p className="font-semibold mt-7 mb-2">Size</p>
            <div className="flex gap-2 flex-wrap">{product.sizes?.map(item => <button key={item} className={`size-pill ${size === item ? 'selected' : ''}`} onClick={() => setSize(item)}>{item}</button>)}</div>
            <div className="flex items-center gap-3 mt-8"><button className="size-pill" onClick={() => setQty(Math.max(1, qty-1))}>-</button><span className="font-semibold">{qty}</span><button className="size-pill" onClick={() => setQty(qty+1)}>+</button></div>
            <div className="flex gap-3 mt-8"><button className="btn btn-primary flex-1" onClick={() => ctx.addToCart(product, qty, size, color)}>Add to cart</button><button className="btn btn-outline" onClick={() => ctx.toggleWishlist(product)}><Icon name="heart" /> Wishlist</button></div>
            <ul className="grid sm:grid-cols-2 gap-3 mt-8">{product.features?.map(feature => <li key={feature} className="flex gap-2 text-sm"><Icon name="check" style={{width:16,height:16,color:'#0284c7'}} /><span>{feature}</span></li>)}</ul>
          </div>
        </div>
      </div>
    </section>
    <ProductSection title="Related Products" products={related} ctx={ctx} />
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), ProductDetail };
