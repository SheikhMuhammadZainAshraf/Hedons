// hedons — checkout (delivery form) page

(function(){
  // Render the checkout side summary from the current cart.
  function renderSummary(){
    const cart = HEDONS.getCart();
    const itemsEl = document.getElementById('co-items');
    if(cart.length===0){
      document.getElementById('co-empty').style.display='block';
      document.getElementById('co-form-wrap').style.display='none';
      return;
    }
    itemsEl.innerHTML = cart.map(it=>{
      const p = it.product || HEDONS.findProduct(it.id);
      if(!p) return '';
      return `
      <div class="flex gap-3 py-3">
        <div class="relative w-16 h-20 rounded-lg overflow-hidden bg-sky-50">
          <img src="${p.images[0]}" class="w-full h-full object-cover" />
          <span class="absolute -top-1 -right-1 bg-sky-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">${it.qty}</span>
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium truncate">${p.name}</p>
          <p class="text-xs text-slate-500">${it.size} · ${it.color}</p>
          <p class="text-sm font-semibold mt-1">${HEDONS.money(p.price * it.qty)}</p>
        </div>
      </div>`;
    }).join('');

    const subtotal = HEDONS.cartTotal();
    const shipping = subtotal >= 5000 ? 0 : 250;
    const total = subtotal + shipping;
    document.getElementById('co-subtotal').textContent = HEDONS.money(subtotal);
    document.getElementById('co-shipping').textContent = shipping===0 ? 'Free' : HEDONS.money(shipping);
    document.getElementById('co-total').textContent = HEDONS.money(total);
  }

  // Show or clear a validation message for one checkout field.
  function setError(field, msg){
    const input = document.getElementById(field);
    const err = document.getElementById('err-' + field);
    if(msg){ input.classList.add('error'); err.textContent = msg; err.classList.add('show'); }
    else { input.classList.remove('error'); err.classList.remove('show'); }
  }
  // Read and normalize checkout input values.
  function val(id){ return document.getElementById(id).value.trim(); }

  // Validate delivery and payment details before an order is saved.
  function validate(){
    let ok = true;
    const required = ['firstName','lastName','email','phone','address','city','zip'];
    required.forEach(f=>{
      if(!val(f)){ setError(f, 'Required'); ok=false; } else setError(f, '');
    });
    if(val('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))){
      setError('email','Enter a valid email'); ok=false;
    }
    if(val('phone') && !/^[0-9 +\-]{8,}$/.test(val('phone'))){
      setError('phone','Enter a valid phone'); ok=false;
    }
    if(val('zip') && !/^[0-9]{4,6}$/.test(val('zip'))){
      setError('zip','Enter a valid postal code'); ok=false;
    }
    const pay = document.querySelector('input[name="payment"]:checked').value;
    if(pay==='card'){
      const card = val('card');
      const exp = val('exp');
      const cvv = val('cvv');
      if(!/^\d{12,19}$/.test(card.replace(/\s/g,''))){ setError('card','Enter a valid card number'); ok=false; } else setError('card','');
      if(!/^\d{2}\/\d{2}$/.test(exp)){ setError('exp','MM/YY format'); ok=false; } else setError('exp','');
      if(!/^\d{3,4}$/.test(cvv)){ setError('cvv','3-4 digits'); ok=false; } else setError('cvv','');
    }
    return ok;
  }

  // Create a local order record, clear the cart, and move to confirmation.
  window.placeOrder = async function(e){
    e?.preventDefault();
    if(!validate()){ HEDONS.toast('Please fix the highlighted fields','error'); return; }
    if(!HEDONS.getUser()?.token){
      HEDONS.toast('Please sign in before checkout','error');
      setTimeout(()=>location.href='login.html', 700);
      return;
    }
    try {
      const order = await HEDONS.api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer: {
            firstName: val('firstName'),
            lastName: val('lastName'),
            email: val('email'),
            phone: val('phone'),
            address: val('address'),
            city: val('city'),
            zip: val('zip')
          },
          paymentMethod: document.querySelector('input[name="payment"]:checked').value
        })
      });
      localStorage.setItem(HEDONS.lastOrderKey, JSON.stringify(order));
      await HEDONS.clearCart();
      location.href = 'orders.html?confirmed=1';
    } catch (error) {
      HEDONS.toast(error.message, 'error');
    }
    /*
      customer: {
        name: val('firstName')+' '+val('lastName'),
        email: val('email'),
        phone: val('phone'),
        address: val('address'),
        city: val('city'),
        zip: val('zip'),
        country: val('country')
      },
      items: HEDONS.getCart(),
      subtotal: HEDONS.cartTotal(),
      shipping: HEDONS.cartTotal()>=5000?0:250,
      total: HEDONS.cartTotal() + (HEDONS.cartTotal()>=5000?0:250),
      payment: document.querySelector('input[name="payment"]:checked').value,
      status:'Confirmed'
    }; */
  };

  // Show card inputs only when card payment is selected.
  window.togglePaymentFields = function(){
    const pay = document.querySelector('input[name="payment"]:checked').value;
    document.getElementById('card-fields').style.display = pay==='card' ? 'grid' : 'none';
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('shop');
    renderSummary();
    // Prefill delivery fields from the signed-in user when possible.
    const u = HEDONS.getUser();
    if(u){
      const [fn, ...rest] = (u.name||'').split(' ');
      document.getElementById('firstName').value = fn || '';
      document.getElementById('lastName').value = rest.join(' ') || '';
      document.getElementById('email').value = u.email || '';
    }
    // Bind payment method switching.
    document.querySelectorAll('input[name="payment"]').forEach(r=>r.addEventListener('change', togglePaymentFields));
    togglePaymentFields();
    // Format card fields while typing.
    document.getElementById('card')?.addEventListener('input', e=>{
      e.target.value = e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,23);
    });
    document.getElementById('exp')?.addEventListener('input', e=>{
      let v = e.target.value.replace(/\D/g,'').slice(0,4);
      if(v.length>=3) v = v.slice(0,2)+'/'+v.slice(2);
      e.target.value = v;
    });
  });
})();
