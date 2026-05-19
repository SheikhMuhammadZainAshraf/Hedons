// hedons - profile page connected to backend orders and wishlist

(function(){
  function orderNumber(o){ return 'HD-' + String(o._id || o.id).slice(-6).toUpperCase(); }

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('');
    const user = HEDONS.getUser();
    if(!user?.token){ location.href='login.html'; return; }

    document.getElementById('user-name').textContent = user.name;
    document.getElementById('user-email').textContent = user.email;
    document.getElementById('user-initials').textContent = user.name.split(' ').map(s=>s[0]).join('').slice(0,2).toUpperCase();
    document.getElementById('member-since').textContent = new Date(user.createdAt || Date.now()).toLocaleDateString('en-PK', {month:'long', year:'numeric'});

    document.querySelectorAll('.tab-btn').forEach(b=>b.addEventListener('click', ()=>{
      document.querySelectorAll('.tab-btn').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('panel-'+b.dataset.tab).classList.add('active');
    }));

    const orderList = document.getElementById('order-list');
    try {
      const orders = await HEDONS.api('/orders/my-orders');
      const statOrders = document.getElementById('stat-orders');
      if(statOrders) statOrders.textContent = orders.length;
      if(orders.length===0){
        orderList.innerHTML = `<div class="text-center py-12 text-slate-500">
          <i data-lucide="package-search" style="width:48px;height:48px;color:#94a3b8;margin:0 auto"></i>
          <p class="mt-3">No orders yet</p>
          <a href="shop.html" class="btn btn-primary mt-4">Start shopping</a>
        </div>`;
      } else {
        orderList.innerHTML = orders.map(o=>`
          <div class="bg-white rounded-2xl border border-sky-100 p-5 mb-4" data-testid="order-${o._id}">
            <div class="flex flex-wrap justify-between gap-3 pb-4 border-b border-sky-100">
              <div>
                <p class="text-xs uppercase tracking-wider text-slate-500">Order #${orderNumber(o)}</p>
                <p class="font-serif text-lg">${new Date(o.createdAt).toLocaleDateString('en-PK',{day:'numeric',month:'short',year:'numeric'})}</p>
              </div>
              <div class="text-right">
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">${o.status}</span>
                <p class="text-lg font-semibold mt-1">${HEDONS.money(o.total)}</p>
              </div>
            </div>
            <div class="mt-4 flex gap-2 overflow-x-auto">
              ${o.items.map(it=>`
                <div class="flex items-center gap-2 bg-sky-50 rounded-lg p-2 flex-shrink-0">
                  <img src="${it.image || ''}" class="w-10 h-12 object-cover rounded-md" />
                  <div class="text-xs"><p class="font-medium">${it.name}</p><p class="text-slate-500">x${it.qty}</p></div>
                </div>`).join('')}
            </div>
          </div>
        `).join('');
      }
    } catch (error) {
      orderList.innerHTML = `<p class="text-center py-10 text-rose-600">${error.message}</p>`;
    }

    const wishList = document.getElementById('wish-list');
    const wishIds = HEDONS.getWish();
    const statWish = document.getElementById('stat-wish');
    if(statWish) statWish.textContent = wishIds.length;
    const wishProducts = wishIds.map(id=>HEDONS.findProduct(id)).filter(Boolean);
    if(wishProducts.length===0){
      wishList.innerHTML = `<div class="col-span-full text-center py-12 text-slate-500">
        <i data-lucide="heart-off" style="width:48px;height:48px;color:#94a3b8;margin:0 auto"></i>
        <p class="mt-3">Nothing saved yet</p>
      </div>`;
    } else {
      wishList.innerHTML = wishProducts.map(p=>HEDONS.productCard(p)).join('');
    }

    const accNameI = document.getElementById('acc-name');
    const accEmailI = document.getElementById('acc-email');
    accNameI.value = user.name;
    accEmailI.value = user.email;
    document.getElementById('acc-form').addEventListener('submit', e=>{
      e.preventDefault();
      const u2 = { ...user, name: accNameI.value.trim(), email: accEmailI.value.trim() };
      HEDONS.setUser(u2);
      document.getElementById('user-name').textContent = u2.name;
      document.getElementById('user-email').textContent = u2.email;
      HEDONS.toast('Account updated locally','success');
    });

    document.getElementById('logout-btn').addEventListener('click', ()=>HEDONS.logout());

    if(window.lucide) lucide.createIcons();
  });
})();
