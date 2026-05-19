// hedons — product detail page

(function(){
  const id = HEDONS.qs('id');
  let data = null;
  let product = null;
  let selected = null;

  function setInitialProduct(){
    data = window.HEDONS_DATA;
    product = data.PRODUCTS.find(p=>p.id===id || p.backendId===id) || data.PRODUCTS[0];
    selected = {
      size: product.sizes[0],
      color: product.colors[0]?.name || '',
      qty: 1,
      img: 0
    };
  }

  // Render product details, galleries, purchase controls, reviews, and related products.
  function render(){
    document.title = `${product.name} — hedons`;
    const cat = data.CATEGORIES.find(c=>c.slug===product.category);

    document.getElementById('breadcrumbs').innerHTML = `
      <a href="index.html" class="hover:text-sky-700">Home</a> <span>/</span>
      <a href="shop.html" class="hover:text-sky-700">Shop</a> <span>/</span>
      <a href="shop.html?cat=${product.category}" class="hover:text-sky-700">${cat?.name||product.category}</a> <span>/</span>
      <span class="text-slate-700">${product.name}</span>
    `;

    document.getElementById('main-image').src = product.images[selected.img];
    document.getElementById('thumb-strip').innerHTML = product.images.map((src,i)=>`
      <button class="gallery-thumb ${i===selected.img?'active':''}" onclick="setMainImg(${i})" data-testid="thumb-${i}">
        <img src="${src}" alt="thumb ${i+1}" />
      </button>
    `).join('');

    document.getElementById('p-cat').textContent = cat?.name || product.category;
    document.getElementById('p-name').textContent = product.name;
    document.getElementById('p-rating').innerHTML = `
      ${[1,2,3,4,5].map(s=>`<i data-lucide="star" style="width:16px;height:16px;${s<=Math.round(product.rating)?'fill:#facc15;color:#facc15':'color:#cbd5e1'}"></i>`).join('')}
      <span class="text-sm text-slate-500 ml-2">${product.rating} (${product.reviews} reviews)</span>`;
    document.getElementById('p-price').innerHTML = `
      <span class="text-2xl font-semibold">${HEDONS.money(product.price)}</span>
      ${product.originalPrice>product.price?`<span class="text-base text-slate-400 line-through">${HEDONS.money(product.originalPrice)}</span>
       <span class="text-sm font-semibold text-rose-600">${Math.round((1-product.price/product.originalPrice)*100)}% off</span>`:''}
    `;
    document.getElementById('p-desc').textContent = product.description;

    document.getElementById('color-options').innerHTML = product.colors.map(c=>`
      <button class="color-dot ${selected.color===c.name?'selected':''}" style="background:${c.hex}" title="${c.name}" data-color="${c.name}" data-testid="color-${c.name}"></button>
    `).join('');
    document.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click', e=>{
      selected.color = e.currentTarget.dataset.color; document.getElementById('selected-color').textContent = selected.color; render();
    }));
    document.getElementById('selected-color').textContent = selected.color;

    document.getElementById('size-options').innerHTML = product.sizes.map(s=>`
      <button class="size-pill ${selected.size===s?'selected':''}" data-size="${s}" data-testid="size-${s}">${s}</button>
    `).join('');
    document.querySelectorAll('[data-size]').forEach(b=>b.addEventListener('click', e=>{
      selected.size = e.currentTarget.dataset.size; render();
    }));

    document.getElementById('qty-display').textContent = selected.qty;
    document.getElementById('stock-info').innerHTML = product.stock > 5
      ? `<span class="text-emerald-600">● In stock</span>`
      : `<span class="text-amber-600">● Only ${product.stock} left</span>`;

    document.getElementById('p-features').innerHTML = product.features.map(f=>`
      <li class="flex gap-2 text-sm"><i data-lucide="check" style="width:16px;height:16px;color:#0284c7;flex-shrink:0;margin-top:3px"></i><span>${f}</span></li>
    `).join('');

    document.getElementById('reviews-list').innerHTML = data.REVIEWS.map(r=>`
      <div class="border-b border-sky-100 py-5">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-semibold">${r.name} ${r.verified?'<span class="ml-2 text-xs text-emerald-600">✓ Verified</span>':''}</p>
            <div class="flex items-center gap-1 mt-1">${[1,2,3,4,5].map(s=>`<i data-lucide="star" style="width:14px;height:14px;${s<=r.rating?'fill:#facc15;color:#facc15':'color:#cbd5e1'}"></i>`).join('')}</div>
          </div>
          <span class="text-xs text-slate-400">${r.date}</span>
        </div>
        <p class="font-medium mt-3">${r.title}</p>
        <p class="text-slate-600 text-sm mt-1">${r.body}</p>
      </div>
    `).join('');

    // Render related products from the same category.
    const related = data.PRODUCTS.filter(p=>p.category===product.category && p.id!==product.id).slice(0,4);
    document.getElementById('related').innerHTML = related.map(p=>HEDONS.productCard(p)).join('');

    // Keep the main wishlist button in sync with saved state.
    const wb = document.querySelector('[data-wish-main]');
    if(wb) wb.classList.toggle('active', HEDONS.inWish(product.id));

    if(window.lucide) lucide.createIcons();
  }

  // Switch the main product image from thumbnail clicks.
  window.setMainImg = function(i){ selected.img = i; render(); };

  // Keep quantity within stock bounds.
  window.changeQty = function(d){
    selected.qty = Math.max(1, Math.min(product.stock, selected.qty + d));
    document.getElementById('qty-display').textContent = selected.qty;
  };
  // Add the selected variant to the cart.
  window.addToCartNow = async function(){
    await HEDONS.addToCart(product.id, selected.qty, selected.size, selected.color);
  };
  // Add the selected variant and continue directly to checkout.
  window.buyNow = async function(){
    await HEDONS.addToCart(product.id, selected.qty, selected.size, selected.color);
    setTimeout(()=>location.href='checkout.html', 400);
  };
  // Toggle this product in the wishlist.
  window.toggleProductWish = async function(){
    await HEDONS.toggleWish(product.id);
    document.querySelector('[data-wish-main]')?.classList.toggle('active', HEDONS.inWish(product.id));
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('shop');
    setInitialProduct();

    // Bind product information tabs.
    document.querySelectorAll('.tab-btn').forEach(b=>b.addEventListener('click', ()=>{
      document.querySelectorAll('.tab-btn').forEach(x=>x.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      document.getElementById('panel-'+b.dataset.tab).classList.add('active');
    }));

    // Bind product FAQ/detail accordions.
    document.querySelectorAll('.acc-head').forEach(h=>h.addEventListener('click', ()=>{
      h.parentElement.classList.toggle('open');
    }));

    render();
  });
})();
