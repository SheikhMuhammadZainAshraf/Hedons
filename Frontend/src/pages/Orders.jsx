const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Orders({ ctx }){
  const { Empty, Icon } = HedonsComponents;
  const { money, orderNumber, qs } = HedonsAPI;
  const { useSearchParams } = ReactRouterDOM;
  const [orders, setOrders] = React.useState([]);
  const [searchParams] = useSearchParams();
  const last = JSON.parse(localStorage.getItem(HedonsAPI.LAST_ORDER_KEY) || 'null');

  React.useEffect(() => {
    if(ctx.user?.token) ctx.api('/orders/my-orders').then(setOrders).catch(() => {});
  }, [ctx.user]);

  function paymentLabel(order){
    if(order.paymentMethod === 'card' && order.paymentDetails?.last4) {
      return `${order.paymentDetails.brand || 'Card'} ending ${order.paymentDetails.last4}`;
    }
    if(order.paymentMethod === 'bank') return 'Bank transfer';
    return 'Cash on delivery';
  }

  return <main className="py-12 lg:py-20">
    <div className="max-w-3xl mx-auto px-4 lg:px-8">
      {(searchParams.get('confirmed') === '1' || qs('confirmed') === '1') && last && <div className="bg-white border border-sky-100 rounded-3xl p-8 lg:p-12 text-center fade-up mb-8">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center"><Icon name="check-check" style={{width:40,height:40}} /></div>
        <span className="section-eyebrow mt-6 inline-flex">Order confirmed</span>
        <h1 className="font-serif text-4xl lg:text-5xl mt-4">Thank you<span className="text-sky-600">.</span></h1>
        <p className="text-slate-600 mt-3">Your order #{orderNumber(last)} has been received.</p>
        <p className="font-serif text-xl mt-4">{money(last.total)}</p>
      </div>}
      <div className="bg-white border border-sky-100 rounded-3xl p-8">
        <h2 className="font-serif text-2xl mb-5">Order history</h2>
        {orders.length === 0 ? <Empty title="No orders yet" /> : orders.map(order => <div key={order._id} className="border-b border-sky-100 py-5 flex flex-wrap justify-between gap-3">
          <div><p className="text-xs uppercase tracking-wider text-slate-500">Order #{orderNumber(order)}</p><p className="font-serif text-lg">{new Date(order.createdAt).toLocaleDateString('en-PK')}</p><p className="text-xs text-slate-500">{order.items.length} items | {paymentLabel(order)}</p></div>
          <div className="text-right"><span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">{order.status}</span><p className="text-lg font-semibold mt-1">{money(order.total)}</p></div>
        </div>)}
      </div>
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Orders };
