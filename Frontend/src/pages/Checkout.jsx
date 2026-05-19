const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Checkout({ ctx }){
  const { Input, Empty, Icon } = HedonsComponents;
  const { Link } = ReactRouterDOM;
  const { money } = HedonsAPI;
  const [submitting, setSubmitting] = React.useState(false);
  const [form, setForm] = React.useState({
    firstName: ctx.user?.name?.split(' ')[0] || '',
    lastName: '',
    email: ctx.user?.email || '',
    phone: '',
    address: '',
    city: '',
    zip: '',
    paymentMethod: 'cod',
    cardholder: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    bankReference: ''
  });

  function update(name, value){
    setForm(current => ({ ...current, [name]: value }));
  }

  function onlyDigits(value){
    return String(value || '').replace(/\D/g, '');
  }

  function formatCardNumber(value){
    return onlyDigits(value).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
  }

  function formatExpiry(value){
    const clean = onlyDigits(value).slice(0, 4);
    return clean.length <= 2 ? clean : `${clean.slice(0, 2)}/${clean.slice(2)}`;
  }

  function validExpiry(value){
    const match = /^(\d{2})\/(\d{2})$/.exec(value);
    if(!match) return false;
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if(month < 1 || month > 12) return false;
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);
    return endOfMonth >= new Date();
  }

  function validate(){
    const required = ['firstName','lastName','email','phone','address','city','zip'];
    if(required.some(field => !String(form[field]).trim())) return 'Please complete all delivery details.';
    if(!/^\S+@\S+\.\S+$/.test(form.email)) return 'Please enter a valid email address.';
    if(onlyDigits(form.phone).length < 10) return 'Please enter a valid phone number.';
    if(form.paymentMethod === 'card'){
      if(!form.cardholder.trim()) return 'Please enter the cardholder name.';
      if(onlyDigits(form.cardNumber).length < 13) return 'Please enter a valid card number.';
      if(!validExpiry(form.expiry)) return 'Please enter a valid card expiry date.';
      if(!/^\d{3,4}$/.test(form.cvv)) return 'Please enter a valid CVV.';
    }
    if(form.paymentMethod === 'bank' && form.bankReference.trim().length < 3) {
      return 'Please enter your bank transfer reference.';
    }
    return '';
  }

  async function placeOrder(event){
    event.preventDefault();
    if(!ctx.user?.token){
      ctx.notify('Please login before checkout', 'error');
      ctx.navigate('/login');
      return;
    }

    const error = validate();
    if(error){
      ctx.notify(error, 'error');
      return;
    }

    const paymentDetails = form.paymentMethod === 'card'
      ? {
          cardholder: form.cardholder.trim(),
          cardNumber: onlyDigits(form.cardNumber),
          expiry: form.expiry,
          cvv: form.cvv
        }
      : form.paymentMethod === 'bank'
        ? { bankReference: form.bankReference.trim() }
        : {};

    setSubmitting(true);
    try {
      const order = await ctx.api('/orders', {
        method:'POST',
        body:JSON.stringify({
          customer:{
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            address: form.address,
            city: form.city,
            zip: form.zip
          },
          paymentMethod: form.paymentMethod,
          paymentDetails
        })
      });
      localStorage.setItem(HedonsAPI.LAST_ORDER_KEY, JSON.stringify(order));
      await ctx.clearCart();
      ctx.navigate('/orders?confirmed=1');
    } catch (error) {
      ctx.notify(error.message || 'Could not place order', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  const total = ctx.subtotal + ctx.shipping;
  const paymentOptions = [
    ['cod', 'Cash on delivery', 'Pay when your order arrives.'],
    ['card', 'Debit / credit card', 'Enter card details before confirming.'],
    ['bank', 'Bank transfer', 'Add transfer reference for verification.']
  ];

  return <main className="py-12 lg:py-16">
    <div className="max-w-6xl mx-auto px-4 lg:px-8">
      <h1 className="font-serif text-4xl lg:text-5xl mb-4">Checkout</h1>
      <div className="flex items-center gap-3 text-sm text-slate-500 mb-8">
        <span className="step active"><span className="step-num">1</span> Bag</span>
        <span className="step-bar"></span>
        <span className="step active"><span className="step-num">2</span> Details</span>
        <span className="step-bar"></span>
        <span className="step active"><span className="step-num">3</span> Payment</span>
      </div>

      {ctx.cart.length === 0 ? <Empty title="Your cart is empty" /> : <div className="grid lg:grid-cols-[1fr_380px] gap-8">
        <form onSubmit={placeOrder} className="space-y-6">
          <section className="bg-white p-6 rounded-2xl border border-sky-100">
            <div className="flex items-center gap-2 mb-5">
              <Icon name="truck" style={{width:20,height:20,color:'#0284c7'}} />
              <h2 className="font-serif text-2xl">Delivery details</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="First name" value={form.firstName} onChange={value => update('firstName', value)} />
              <Input label="Last name" value={form.lastName} onChange={value => update('lastName', value)} />
              <Input label="Email" type="email" value={form.email} onChange={value => update('email', value)} />
              <Input label="Phone" value={form.phone} onChange={value => update('phone', value)} />
              <div className="sm:col-span-2"><Input label="Address" value={form.address} onChange={value => update('address', value)} /></div>
              <Input label="City" value={form.city} onChange={value => update('city', value)} />
              <Input label="Postal code" value={form.zip} onChange={value => update('zip', value)} />
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl border border-sky-100">
            <div className="flex items-center gap-2 mb-5">
              <Icon name="credit-card" style={{width:20,height:20,color:'#0284c7'}} />
              <h2 className="font-serif text-2xl">Payment</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 mb-5">
              {paymentOptions.map(option => <button
                key={option[0]}
                type="button"
                className={`payment-option ${form.paymentMethod === option[0] ? 'selected' : ''}`}
                onClick={() => update('paymentMethod', option[0])}
              >
                <span className="font-semibold">{option[1]}</span>
                <span className="text-xs text-slate-500 mt-1 block">{option[2]}</span>
              </button>)}
            </div>

            {form.paymentMethod === 'card' && <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Cardholder name" value={form.cardholder} onChange={value => update('cardholder', value)} />
              <label>
                <span className="field-label">Card number</span>
                <input required inputMode="numeric" autoComplete="cc-number" className="field" value={form.cardNumber} onChange={event => update('cardNumber', formatCardNumber(event.target.value))} placeholder="1234 5678 9012 3456" />
              </label>
              <label>
                <span className="field-label">Expiry</span>
                <input required inputMode="numeric" autoComplete="cc-exp" className="field" value={form.expiry} onChange={event => update('expiry', formatExpiry(event.target.value))} placeholder="MM/YY" />
              </label>
              <label>
                <span className="field-label">CVV</span>
                <input required inputMode="numeric" autoComplete="cc-csc" className="field" value={form.cvv} onChange={event => update('cvv', onlyDigits(event.target.value).slice(0, 4))} placeholder="123" />
              </label>
              <p className="sm:col-span-2 text-xs text-slate-500">Card number and CVV are validated for checkout only. The database stores just a safe card summary.</p>
            </div>}

            {form.paymentMethod === 'bank' && <label className="block">
              <span className="field-label">Bank transfer reference</span>
              <input required className="field" value={form.bankReference} onChange={event => update('bankReference', event.target.value)} placeholder="Transaction ID or reference number" />
            </label>}

            {form.paymentMethod === 'cod' && <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4 text-sm text-slate-600">
              You will pay the rider when the parcel is delivered. Please keep your phone active for order confirmation.
            </div>}
          </section>

          <button className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Placing order...' : `Place order - ${money(total)}`}
          </button>
        </form>

        <aside className="bg-white p-6 rounded-2xl border border-sky-100 self-start sticky top-28">
          <h2 className="font-serif text-2xl mb-5">Order Summary</h2>
          <div className="space-y-4 max-h-[360px] overflow-auto pr-1">
            {ctx.cart.map(item => <div key={item.itemId} className="flex gap-3">
              <Link to={`/product/${item.product.id}`} className="w-16 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-sky-50">
                <img src={item.product.images?.[0]} className="w-full h-full object-cover" alt={item.product.name} />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="font-serif leading-tight truncate">{item.product.name}</p>
                <p className="text-xs text-slate-500 mt-1">Qty {item.qty} | {item.size} | {item.color || '-'}</p>
                <p className="text-sm font-semibold mt-1">{money(item.product.price * item.qty)}</p>
              </div>
            </div>)}
          </div>
          <div className="divider my-5"></div>
          <p className="flex justify-between text-sm"><span>Subtotal</span><strong>{money(ctx.subtotal)}</strong></p>
          <p className="flex justify-between text-sm mt-3"><span>Shipping</span><strong>{ctx.shipping === 0 ? 'Free' : money(ctx.shipping)}</strong></p>
          <div className="divider my-5"></div>
          <p className="flex justify-between text-xl"><span>Total</span><strong>{money(total)}</strong></p>
        </aside>
      </div>}
    </div>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Checkout };
