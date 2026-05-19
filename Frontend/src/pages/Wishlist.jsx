const HedonsComponents = window.HedonsComponents;

function Wishlist({ ctx }){
  const { ProductCard, Empty } = HedonsComponents;
  const items = ctx.wishlist.map(id => ctx.products.find(product => product.id === id)).filter(Boolean);

  return <main className="py-12 lg:py-16">
    <div className="max-w-7xl mx-auto px-4 lg:px-8">
      <h1 className="font-serif text-4xl lg:text-5xl mb-2">Wishlist</h1>
      <p className="text-slate-600 mb-10">Save what you love. Come back when you're ready.</p>
      {items.length === 0 ? <Empty title="Nothing saved yet" /> : <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">{items.map(product => <ProductCard key={product.id} product={product} ctx={ctx} />)}</div>}
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Wishlist };
