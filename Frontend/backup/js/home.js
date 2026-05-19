// hedons — home page

(function(){
  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init('home');
    const data = window.HEDONS_DATA;

    // Render the category entry cards on the home page.
    document.getElementById('cat-grid').innerHTML = data.CATEGORIES.map(c=>`
      <a href="shop.html?cat=${c.slug}" class="cat-chip" data-testid="cat-${c.slug}">
        <img src="${c.image}" alt="${c.name}" loading="lazy" />
        <div class="lbl">
          <span>${c.name}</span>
          <i data-lucide="arrow-up-right" style="width:18px;height:18px;color:#fff"></i>
        </div>
      </a>
    `).join('');

    // Render the bestseller product grid.
    const best = data.PRODUCTS.filter(p=>p.isBestseller).slice(0,4);
    document.getElementById('best-grid').innerHTML = best.map(p=>HEDONS.productCard(p)).join('');

    // Render the new arrivals product grid.
    const news = data.PRODUCTS.filter(p=>p.isNew).slice(0,8);
    document.getElementById('new-grid').innerHTML = news.map(p=>HEDONS.productCard(p)).join('');

    // Render the sale product grid.
    const sale = data.PRODUCTS.filter(p=>p.originalPrice>p.price).slice(0,4);
    document.getElementById('sale-grid').innerHTML = sale.map(p=>HEDONS.productCard(p)).join('');

    if(window.lucide) lucide.createIcons();
  });
})();
