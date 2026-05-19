const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

function Shop({ ctx }){
  const { ProductCard, Icon, Empty } = HedonsComponents;
  const { Link, useSearchParams, useNavigate } = ReactRouterDOM;
  const { money } = HedonsAPI;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [category, setCategory] = React.useState(searchParams.get('cat') || 'all');
  const [search, setSearch] = React.useState(searchParams.get('q') || '');
  const [sort, setSort] = React.useState('featured');
  const [minPrice] = React.useState(0);
  const [maxPrice, setMaxPrice] = React.useState(25000);
  const [sizes, setSizes] = React.useState([]);
  const [colors, setColors] = React.useState([]);
  const [page, setPage] = React.useState(1);
  const [showMobileFilters, setShowMobileFilters] = React.useState(false);
  const perPage = 9;
  const sizeOrder = ['XS','S','M','L','XL','XXL','28','30','32','34','36','38','50ml','100ml','One Size'];
  const colorKey = (value) => String(value || '').trim().toLowerCase();

  React.useEffect(() => {
    setCategory(searchParams.get('cat') || 'all');
    setSearch(searchParams.get('q') || '');
    setPage(1);
  }, [searchParams.get('cat'), searchParams.get('q')]);

  const categories = ctx.categories?.length
    ? ctx.categories.filter(item => item.isActive !== false)
    : [...new Set(ctx.products.map(product => product.category))].map(slug => ({ slug, name: slug.replace('-', ' '), tagline:'Every piece in the hedons line.' }));

  const baseFiltered = React.useMemo(() => {
    return ctx.products.filter(product => {
      if(category !== 'all' && product.category !== category) return false;
      if(search && !product.name.toLowerCase().includes(search.toLowerCase())) return false;
      if(product.price < minPrice || product.price > maxPrice) return false;
      return true;
    });
  }, [ctx.products, category, search, minPrice, maxPrice]);

  const allSizes = React.useMemo(() => {
    const set = new Set();
    baseFiltered.forEach(product => (product.sizes || []).forEach(size => set.add(size)));
    return [...set].sort((a, b) => {
      const left = sizeOrder.indexOf(a);
      const right = sizeOrder.indexOf(b);
      if(left !== -1 || right !== -1) return (left === -1 ? 999 : left) - (right === -1 ? 999 : right);
      return a.localeCompare(b);
    });
  }, [baseFiltered]);

  const allColors = React.useMemo(() => {
    const map = new Map();
    baseFiltered.forEach(product => (product.colors || []).forEach(color => {
      const key = color.name.toLowerCase();
      if(!map.has(key)) map.set(key, color);
    }));
    return [...map.values()];
  }, [baseFiltered]);
  const availableSizeKey = allSizes.join('|');
  const availableColorKey = allColors.map(color => color.name).join('|');

  React.useEffect(() => {
    const validSizes = new Set(allSizes);
    const validColors = new Set(allColors.map(color => colorKey(color.name)));
    setSizes(current => current.filter(size => validSizes.has(size)));
    setColors(current => current.filter(color => validColors.has(color)));
  }, [category, search, maxPrice, availableSizeKey, availableColorKey]);

  const filtered = React.useMemo(() => {
    return baseFiltered.filter(product => {
      if(sizes.length && !(product.sizes || []).some(size => sizes.includes(size))) return false;
      if(colors.length && !(product.colors || []).some(color => colors.includes(colorKey(color.name)))) return false;
      return true;
    }).sort((a,b) => {
      switch(sort){
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'rating': return b.rating - a.rating;
        case 'newest': return Number(b.isNew) - Number(a.isNew);
        default: return Number(b.isBestseller) - Number(a.isBestseller);
      }
    });
  }, [baseFiltered, sizes, colors, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);
  const activeCat = categories.find(item => item.slug === category);

  function updateUrl(nextCategory, nextSearch = search){
    const params = new URLSearchParams();
    if(nextCategory !== 'all') params.set('cat', nextCategory);
    if(nextSearch) params.set('q', nextSearch);
    navigate(`/shop${params.toString() ? '?' + params.toString() : ''}`);
  }

  function changeCategory(nextCategory){
    setCategory(nextCategory);
    setSizes([]);
    setColors([]);
    setPage(1);
    updateUrl(nextCategory);
  }

  function updateSearch(value){
    setSearch(value);
    setSizes([]);
    setColors([]);
    setPage(1);
    updateUrl(category, value);
  }

  function toggleSize(size){
    setSizes(current => current.includes(size) ? current.filter(item => item !== size) : [...current, size]);
    setPage(1);
  }

  function toggleColor(color){
    const key = colorKey(color);
    setColors(current => current.includes(key) ? current.filter(item => item !== key) : [...current, key]);
    setPage(1);
  }

  function resetFilters(){
    setCategory('all');
    setSearch('');
    setSort('featured');
    setMaxPrice(25000);
    setSizes([]);
    setColors([]);
    setPage(1);
    navigate('/shop');
  }

  function filterPanel(){
    return <>
      <h3 className="font-serif text-xl mb-4 flex items-center justify-between">
        <span>Filters</span>
        <button className="text-xs text-sky-700 font-semibold hover:underline" onClick={resetFilters}>Reset</button>
      </h3>

      <div className="filter-block">
        <p className="filter-title">Category</p>
        <ul className="space-y-1">
          <li>
            <label className="flex items-center justify-between cursor-pointer text-sm py-1.5">
              <span className="flex items-center gap-2">
                <input type="radio" name="cat" value="all" checked={category === 'all'} onChange={() => changeCategory('all')} className="accent-sky-600" /> All
              </span>
              <span className="text-xs text-slate-400">{ctx.products.length}</span>
            </label>
          </li>
          {categories.map(item => {
            const count = ctx.products.filter(product => product.category === item.slug).length;
            return <li key={item.slug}>
              <label className="flex items-center justify-between cursor-pointer text-sm py-1.5">
                <span className="flex items-center gap-2">
                  <input type="radio" name="cat" value={item.slug} checked={category === item.slug} onChange={() => changeCategory(item.slug)} className="accent-sky-600" /> {item.name}
                </span>
                <span className="text-xs text-slate-400">{count}</span>
              </label>
            </li>;
          })}
        </ul>
      </div>

      <div className="filter-block">
        <p className="filter-title">Search</p>
        <input className="field !py-2" value={search} onChange={event => updateSearch(event.target.value)} placeholder="Search products" />
      </div>

      <div className="filter-block">
        <p className="filter-title">Price (max)</p>
        <input type="range" min="1500" max="25000" step="100" value={maxPrice} onChange={event => { setMaxPrice(Number(event.target.value)); setSizes([]); setColors([]); setPage(1); }} className="w-full accent-sky-600" />
        <div className="flex justify-between text-xs text-slate-500 mt-2"><span>Rs. 1,500</span><span>{money(maxPrice)}</span></div>
      </div>

      {allSizes.length > 0 && <div className="filter-block">
        <p className="filter-title">Sizes</p>
        <div className="flex flex-wrap gap-2">
          {allSizes.map(size => <button key={size} type="button" className={`size-pill ${sizes.includes(size) ? 'selected' : ''}`} onClick={() => toggleSize(size)}>{size}</button>)}
        </div>
      </div>}

      {allColors.length > 0 && <div className="filter-block">
        <p className="filter-title">Colors</p>
        <div className="flex flex-wrap gap-2">
          {allColors.map(color => <button key={color.name} type="button" className={`color-dot ${colors.includes(colorKey(color.name)) ? 'selected' : ''}`} style={{background:color.hex}} title={color.name} onClick={() => toggleColor(color.name)} aria-label={`Filter by ${color.name}`}></button>)}
        </div>
      </div>}
    </>;
  }

  return <main>
    <section className="bg-gradient-to-b from-sky-50 to-white py-7 lg:py-9 border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <nav className="text-xs text-slate-500 mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-sky-700">Home</Link> <span>/</span> <span className="text-slate-700">Shop</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl">{activeCat ? activeCat.name : 'Shop All'}</h1>
        <p className="text-slate-600 mt-2 max-w-xl">{activeCat ? activeCat.tagline : 'Every piece in the hedons line.'}</p>
      </div>
    </section>

    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[280px_1fr] gap-8">
        <aside className="hidden lg:flex flex-col bg-white p-6 rounded-2xl border border-sky-100 self-start sticky top-24">
          {filterPanel()}
        </aside>

        {showMobileFilters && <aside className="lg:hidden flex flex-col bg-white p-6 rounded-2xl border border-sky-100">
          {filterPanel()}
        </aside>}

        <div>
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <p className="text-sm text-slate-600">{filtered.length} product{filtered.length !== 1 ? 's' : ''}</p>
            <div className="flex items-center gap-2">
              <button className="btn btn-outline lg:hidden" onClick={() => setShowMobileFilters(value => !value)}>
                <Icon name="sliders-horizontal" style={{width:16,height:16}} /> Filters
              </button>
              <label className="text-sm text-slate-500">Sort:</label>
              <select value={sort} onChange={event => { setSort(event.target.value); setPage(1); }} className="field !py-2 !w-auto">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top rated</option>
              </select>
            </div>
          </div>

          {pageItems.length === 0 ? <Empty title="No products match your filters." /> : <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {pageItems.map((product, index) => <ProductCard key={product.id} product={product} ctx={ctx} priority={index < 4} />)}
          </div>}

          {totalPages > 1 && <div className="flex justify-center gap-2 mt-12">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(number => <button key={number} className={`size-pill ${number === currentPage ? 'selected' : ''}`} onClick={() => { setPage(number); window.scrollTo({ top:0, behavior:'smooth' }); }}>{number}</button>)}
          </div>}
        </div>
      </div>
    </section>
  </main>;
}

window.HedonsPages = { ...(window.HedonsPages || {}), Shop };
