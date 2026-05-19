const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;

function Profile({ ctx }){
  const { Empty } = HedonsComponents;
  const { money, orderNumber } = HedonsAPI;
  const [orders, setOrders] = React.useState([]);

  React.useEffect(() => {
    if(ctx.user?.token) ctx.api('/orders/my-orders').then(setOrders).catch(() => {});
  }, [ctx.user]);

  if(!ctx.user?.token) return <Login ctx={ctx} />;

  return <main className="py-12 lg:py-16">
    <div className="max-w-6xl mx-auto px-4 lg:px-8">
      <div className="bg-white rounded-3xl border border-sky-100 p-8 flex flex-wrap justify-between gap-5">
        <div>
          <span className="section-eyebrow">My account</span>
          <h1 className="font-serif text-4xl mt-3">{ctx.user.name}</h1>
          <p className="text-slate-500 mt-1">{ctx.user.email}</p>
        </div>
        <button className="btn btn-outline self-start" onClick={ctx.logout}>Sign out</button>
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mt-6">
        <Stat label="Orders" value={orders.length} />
        <Stat label="Wishlist" value={ctx.wishlist.length} />
        <Stat label="Cart items" value={ctx.cart.length} />
      </div>
      <h2 className="font-serif text-3xl mt-10 mb-5">Orders</h2>
      {orders.length === 0 ? <Empty title="No orders yet" /> : orders.map(order => <div key={order._id} className="bg-white rounded-2xl border border-sky-100 p-5 mb-4 flex justify-between">
        <div><p className="text-xs uppercase tracking-wider text-slate-500">Order #{orderNumber(order)}</p><p>{new Date(order.createdAt).toLocaleDateString('en-PK')}</p></div>
        <div className="text-right"><span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{order.status}</span><p className="text-lg font-semibold mt-1">{money(order.total)}</p></div>
      </div>)}
    </div>
  </main>;
}

function Stat({ label, value }){
  return <div className="bg-white rounded-2xl border border-sky-100 p-5">
    <p className="text-xs uppercase tracking-wider text-slate-500">{label}</p>
    <p className="font-serif text-3xl mt-2">{value}</p>
  </div>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Profile };
