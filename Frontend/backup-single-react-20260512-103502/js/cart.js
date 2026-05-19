// hedons — cart page

(function(){
  // Render cart rows, empty state, and order totals from the backend-backed cart cache.
  function render(){
    const cart = HEDONS.getCart();
    const list = document.getElementById('cart-items');
    const empty = document.getElementById('cart-empty');
    const summary = document.getElementById('cart-summary');

    if(cart.length===0){
      empty.style.display='block';
      summary.style.display='none';
      list.innerHTML='';
      return;
    }
    empty.style.display='none';
    summary.style.display='block';

    list.innerHTML = cart.map((item, idx)=>{
      const p = item.product || HEDONS.findProduct(item.id);
      if(!p) return '';
      return `
      <div class="flex gap-4 p-4 bg-white rounded-2xl border border-sky-100" data-testid="cart-item-${idx}">
        <a href="product.html?id=${p.id}" class="w-24 h-32 sm:w-28 sm:h-36 flex-shrink-0 rounded-xl overflow-hidden bg-sky-50">
          <img src="${p.images[0]}" class="w-full h-full object-cover" />
        </a>
        <div class="flex-1 min-w-0">
          <div class="flex justify-between gap-3">
            <div>
              <p class="text-xs uppercase tracking-wider text-slate-500">${p.category.replace('-',' ')}</p>
              <a href="product.html?id=${p.id}" class="font-serif text-lg hover:text-sky-700 block">${p.name}</a>
              <p class="text-xs text-slate-500 mt-1">Size: <strong>${item.size}</strong> &nbsp;·&nbsp; Color: <strong>${item.color || '—'}</strong></p>
            </div>
            <button class="icon-btn" onclick="removeCartRow(${idx})" data-testid="remove-${idx}" aria-label="Remove">
              <i data-lucide="trash-2" style="width:18px;height:18px"></i>
            </button>
          </div>
          <div class="flex items-center justify-between mt-3">
            <div class="flex items-center border border-sky-200 rounded-full">
              <button class="px-3 py-1.5 hover:bg-sky-50 rounded-l-full" onclick="changeCartQty(${idx}, -1)" data-testid="dec-${idx}">−</button>
              <span class="px-4 py-1.5 font-medium" data-testid="qty-${idx}">${item.qty}</span>
              <button class="px-3 py-1.5 hover:bg-sky-50 rounded-r-full" onclick="changeCartQty(${idx}, 1)" data-testid="inc-${idx}">+</button>
            </div>
            <p class="font-semibold">${HEDONS.money(p.price * item.qty)}</p>
          </div>
        </div>
      </div>`;
    }).join('');

    const subtotal = HEDONS.cartTotal();
    const shipping = subtotal >= 5000 ? 0 : 250;
    const discount = window._hedonsCoupon === 'SKY10' ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal + shipping - discount;

    document.getElementById('summary-subtotal').textContent = HEDONS.money(subtotal);
    document.getElementById('summary-shipping').textContent = shipping===0 ? 'Free' : HEDONS.money(shipping);
    document.getElementById('summary-discount').textContent = '− ' + HEDONS.money(discount);
    document.getElementById('summary-total').textContent = HEDONS.money(total);
    document.getElementById('discount-row').style.display = discount>0 ? 'flex' : 'none';

    if(window.lucide) lucide.createIcons();
  }

  // Increase or decrease a cart item quantity, then refresh totals.
  window.changeCartQty = async function(idx, d){
    const cart = HEDONS.getCart();
    if(!cart[idx]) return;
    await HEDONS.updateQty(idx, cart[idx].qty + d);
    render();
  };
  window.removeCartRow = async function(idx){
    await HEDONS.removeFromCart(idx);
    render();
  };
  window.cartRender = render;

  // Apply the demo coupon code and recalculate the cart summary.
  window.applyCoupon = function(){
    const code = document.getElementById('coupon-input').value.trim().toUpperCase();
    if(code === 'SKY10'){
      window._hedonsCoupon = 'SKY10';
      HEDONS.toast('Coupon applied — 10% off','success');
    } else {
      window._hedonsCoupon = null;
      HEDONS.toast('Invalid coupon code','error');
    }
    render();
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('shop');
    render();
  });
})();
