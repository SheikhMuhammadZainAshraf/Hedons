// hedons — shop / listing page

(function(){
  const state = {
    category: HEDONS.qs('cat') || 'all',
    search: HEDONS.qs('q') || '',
    sort: 'featured',
    minPrice: 0,
    maxPrice: 25000,
    sizes: [],
    colors: [],
    page: 1,
    perPage: 9
  };

  // Match the active navbar item to the category URL parameter.
  function activeNavKey(){
    if(state.category === 't-shirts') return 'tshirts';
    if(['shirts', 'accessories'].includes(state.category)) return state.category;
    return 'shop';
  }

  // Apply category, search, price, size, color, and sort filters.
  function applyFilters(){
    const list = window.HEDONS_DATA.PRODUCTS;
    return list.filter(p=>{
      if(state.category!=='all' && p.category!==state.category) return false;
      if(state.search && !p.name.toLowerCase().includes(state.search.toLowerCase())) return false;
      if(p.price < state.minPrice || p.price > state.maxPrice) return false;
      if(state.sizes.length && !p.sizes.some(s=>state.sizes.includes(s))) return false;
      if(state.colors.length && !p.colors.some(c=>state.colors.includes(c.name))) return false;
      return true;
    }).sort((a,b)=>{
      switch(state.sort){
        case 'price-asc': return a.price-b.price;
        case 'price-desc': return b.price-a.price;
        case 'rating': return b.rating-a.rating;
        case 'newest': return (b.isNew?1:0)-(a.isNew?1:0);
        default: return (b.isBestseller?1:0)-(a.isBestseller?1:0);
      }
    });
  }

  // Render the listing title, product grid, empty state, and pagination.
  function render(){
    const filtered = applyFilters();
    const start = (state.page-1) * state.perPage;
    const pageItems = filtered.slice(start, start+state.perPage);

    document.getElementById('result-count').textContent = `${filtered.length} product${filtered.length!==1?'s':''}`;
    const cat = window.HEDONS_DATA.CATEGORIES.find(c=>c.slug===state.category);
    document.getElementById('shop-title').textContent = cat ? cat.name : 'Shop All';
    document.getElementById('shop-tagline').textContent = cat ? cat.tagline : 'Every piece in the hedons line';

    const grid = document.getElementById('product-grid');
    if(pageItems.length===0){
      grid.innerHTML = `<div class="col-span-full text-center py-20">
        <i data-lucide="search-x" style="width:48px;height:48px;color:#94a3b8;margin:0 auto"></i>
        <p class="mt-4 text-slate-500">No products match your filters.</p>
        <button class="btn btn-outline mt-4" onclick="resetFilters()">Reset filters</button>
      </div>`;
    } else {
      grid.innerHTML = pageItems.map(p=>HEDONS.productCard(p)).join('');
    }
    if(window.lucide) lucide.createIcons();

    // Render pagination controls for the filtered result set.
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.perPage));
    const pg = document.getElementById('pagination');
    let html = '';
    for(let i=1; i<=totalPages; i++){
      html += `<button class="size-pill ${i===state.page?'selected':''}" onclick="gotoPage(${i})" data-testid="page-${i}">${i}</button>`;
    }
    pg.innerHTML = totalPages>1 ? html : '';
  }

  // Build filter controls from category and product data.
  function buildFilters(){
    const cats = window.HEDONS_DATA.CATEGORIES;
    const allColors = new Set();
    const allSizes = new Set();
    window.HEDONS_DATA.PRODUCTS.forEach(p=>{
      p.colors.forEach(c=>allColors.add(JSON.stringify(c)));
      p.sizes.forEach(s=>allSizes.add(s));
    });

    document.getElementById('cat-list').innerHTML = `
      <li><label class="flex items-center justify-between cursor-pointer text-sm py-1.5">
        <span class="flex items-center gap-2"><input type="radio" name="cat" value="all" ${state.category==='all'?'checked':''} class="accent-sky-600" /> All</span>
        <span class="text-xs text-slate-400">${window.HEDONS_DATA.PRODUCTS.length}</span>
      </label></li>
      ${cats.map(c=>{
        const count = window.HEDONS_DATA.PRODUCTS.filter(p=>p.category===c.slug).length;
        return `<li><label class="flex items-center justify-between cursor-pointer text-sm py-1.5">
          <span class="flex items-center gap-2"><input type="radio" name="cat" value="${c.slug}" ${state.category===c.slug?'checked':''} class="accent-sky-600" /> ${c.name}</span>
          <span class="text-xs text-slate-400">${count}</span>
        </label></li>`;
      }).join('')}
    `;
    document.querySelectorAll('input[name="cat"]').forEach(r=>{
      r.addEventListener('change', e=>{ state.category = e.target.value; state.page=1; updateUrl(); render(); });
    });

    document.getElementById('size-list').innerHTML = [...allSizes].sort().map(s=>`
      <button class="size-pill ${state.sizes.includes(s)?'selected':''}" data-size="${s}" data-testid="filter-size-${s}">${s}</button>
    `).join('');
    document.querySelectorAll('[data-size]').forEach(b=>{
      b.addEventListener('click', e=>{
        const s = e.currentTarget.dataset.size;
        const i = state.sizes.indexOf(s);
        if(i>=0) state.sizes.splice(i,1); else state.sizes.push(s);
        e.currentTarget.classList.toggle('selected');
        state.page=1; render();
      });
    });

    document.getElementById('color-list').innerHTML = [...allColors].map(s=>JSON.parse(s)).map(c=>`
      <button class="color-dot ${state.colors.includes(c.name)?'selected':''}" style="background:${c.hex}" title="${c.name}" data-color="${c.name}" data-testid="filter-color-${c.name}"></button>
    `).join('');
    document.querySelectorAll('[data-color]').forEach(b=>{
      b.addEventListener('click', e=>{
        const c = e.currentTarget.dataset.color;
        const i = state.colors.indexOf(c);
        if(i>=0) state.colors.splice(i,1); else state.colors.push(c);
        e.currentTarget.classList.toggle('selected');
        state.page=1; render();
      });
    });
  }

  // Reflect category/search filter state in the address bar.
  function updateUrl(){
    const u = new URL(location);
    if(state.category!=='all') u.searchParams.set('cat', state.category); else u.searchParams.delete('cat');
    if(state.search) u.searchParams.set('q', state.search); else u.searchParams.delete('q');
    history.replaceState(null, '', u);
  }

  // Move between listing pages and return to the top of the grid.
  window.gotoPage = function(n){ state.page=n; render(); window.scrollTo({top:0, behavior:'smooth'}); };

  // Restore all filters to their default state.
  window.resetFilters = function(){
    state.category='all'; state.sizes=[]; state.colors=[]; state.minPrice=0; state.maxPrice=25000; state.page=1; state.search='';
    document.getElementById('price-max').value = 25000;
    document.getElementById('price-output').textContent = HEDONS.money(25000);
    buildFilters(); updateUrl(); render();
  };

  document.addEventListener('DOMContentLoaded', async ()=>{
    await HEDONS.init(activeNavKey());
    buildFilters();

    document.getElementById('sort-select').addEventListener('change', e=>{ state.sort=e.target.value; render(); });
    const priceMax = document.getElementById('price-max');
    const priceOut = document.getElementById('price-output');
    priceMax.addEventListener('input', e=>{ state.maxPrice = +e.target.value; priceOut.textContent = HEDONS.money(state.maxPrice); });
    priceMax.addEventListener('change', ()=>{ state.page=1; render(); });

    document.getElementById('mobile-filters-btn')?.addEventListener('click', ()=>{
      document.getElementById('filter-sidebar').classList.toggle('!flex');
    });

    render();
  });
})();
