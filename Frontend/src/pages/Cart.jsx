const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Cart({ ctx }){
  const { Summary, Empty, Icon } = HedonsComponents;
  const { Link } = ReactRouterDOM;
  const { money } = HedonsAPI;
  return <main className="py-12 lg:py-16">
    <div className="max-w-6xl mx-auto px-4 lg:px-8">
      <h1 className="font-serif text-4xl lg:text-5xl mb-8">Shopping Bag</h1>
      {ctx.cart.length === 0 ? <Empty title="Your bag is empty" /> : <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-4">
          {ctx.cart.map(item => <div key={item.itemId} className="flex gap-4 p-4 bg-white rounded-2xl border border-sky-100">
            <Link to={`/product/${item.product.id}`} className="w-24 h-28 sm:w-28 sm:h-36 flex-shrink-0 rounded-xl overflow-hidden bg-sky-50"><img src={item.product.images?.[0]} className="w-full h-full object-cover" /></Link>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between gap-3">
                <div><p className="text-xs uppercase tracking-wider text-slate-500">{item.product.category}</p><Link to={`/product/${item.product.id}`} className="font-serif text-lg hover:text-sky-700 block">{item.product.name}</Link><p className="text-xs text-slate-500 mt-1">Size: <strong>{item.size}</strong> | Color: <strong>{item.color || '-'}</strong></p></div>
                <button className="icon-btn" onClick={() => ctx.removeCartItem(item)}><Icon name="trash-2" /></button>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center border border-sky-200 rounded-full"><button className="px-3 py-1.5" onClick={() => ctx.updateCartItem(item, item.qty-1)}>-</button><span className="px-4 py-1.5 font-medium">{item.qty}</span><button className="px-3 py-1.5" onClick={() => ctx.updateCartItem(item, item.qty+1)}>+</button></div>
                <p className="font-semibold">{money(item.product.price * item.qty)}</p>
              </div>
            </div>
          </div>)}
        </div>
        <Summary ctx={ctx} />
      </div>}
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Cart };
