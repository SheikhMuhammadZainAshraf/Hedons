const React = window.React;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const ReactRouterDOM = window.ReactRouterDOM;

const ADMIN_STATUS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PRODUCT_CATEGORIES = ['shirts', 'formal-shirts', 't-shirts', 'pants', 'trousers', 'accessories'];

function AdminPanel({ ctx, page }){
  const { useParams } = ReactRouterDOM;
  const params = useParams();
  const section = page || params.section || 'dashboard';

  React.useEffect(() => {
    if(!ctx.user?.token){
      ctx.notify('Please sign in as admin', 'error');
      ctx.navigate('/login');
      return;
    }
    if(ctx.user.role !== 'admin'){
      ctx.notify('Admin access required', 'error');
      ctx.navigate('/profile');
    }
  }, [ctx.user]);

  if(!ctx.user?.token || ctx.user.role !== 'admin'){
    return <main className="min-h-screen flex items-center justify-center"><p className="font-serif text-2xl">Checking admin access...</p></main>;
  }

  const screens = {
    dashboard: <AdminDashboard ctx={ctx} />,
    products: <AdminProducts ctx={ctx} />,
    categories: <AdminCategories ctx={ctx} />,
    users: <AdminUsers ctx={ctx} />,
    orders: <AdminOrders ctx={ctx} />,
    reports: <AdminReports ctx={ctx} />,
    messages: <AdminMessages ctx={ctx} />,
    settings: <AdminSettings ctx={ctx} />
  };

  return <AdminShell ctx={ctx} section={section}>
    {screens[section] || screens.dashboard}
  </AdminShell>;
}

function AdminShell({ ctx, section, children }){
  const { Link, NavLink } = ReactRouterDOM;
  const { Icon } = HedonsComponents;
  const [open, setOpen] = React.useState(false);
  const links = [
    ['dashboard', '/admin', 'layout-dashboard', 'Dashboard'],
    ['products', '/admin/products', 'package', 'Products'],
    ['categories', '/admin/categories', 'tag', 'Categories'],
    ['users', '/admin/users', 'users', 'Users'],
    ['orders', '/admin/orders', 'shopping-bag', 'Orders'],
    ['reports', '/admin/reports', 'bar-chart-3', 'Reports'],
    ['messages', '/admin/messages', 'mail', 'Messages'],
    ['settings', '/admin/settings', 'settings', 'Settings']
  ];

  function navItems(){
    return <nav className="space-y-1">
      {links.map(([key, to, icon, label]) => <NavLink key={key} to={to} className="admin-nav-link" onClick={() => setOpen(false)}>
        <Icon name={icon} style={{width:18,height:18}} /> {label}
      </NavLink>)}
    </nav>;
  }

  return <div className="admin-shell">
    <aside className="admin-sidebar hidden lg:flex">
      <Link to="/admin" className="admin-brand"><span className="brand-h">h</span>edons admin</Link>
      {navItems()}
      <button className="admin-nav-link mt-auto" onClick={ctx.logout}><Icon name="log-out" style={{width:18,height:18}} /> Sign out</button>
    </aside>

    <div className={`admin-mobile-drawer ${open ? 'open' : ''}`}>
      <div className="flex items-center justify-between mb-6">
        <span className="admin-brand"><span className="brand-h">h</span>edons admin</span>
        <button className="icon-btn" onClick={() => setOpen(false)}><Icon name="x" /></button>
      </div>
      {navItems()}
      <button className="admin-nav-link mt-6" onClick={ctx.logout}><Icon name="log-out" style={{width:18,height:18}} /> Sign out</button>
    </div>

    <div className="admin-main">
      <header className="admin-topbar">
        <button className="lg:hidden icon-btn" onClick={() => setOpen(true)}><Icon name="menu" /></button>
        <div>
          <p className="text-xs uppercase tracking-[.18em] text-sky-700 font-semibold">Ecommerce back office</p>
          <h1 className="font-serif text-2xl lg:text-3xl capitalize">{section}</h1>
        </div>
        <div className="ml-auto text-right hidden sm:block">
          <p className="text-sm font-semibold">{ctx.user.name}</p>
          <p className="text-xs text-slate-500">{ctx.user.email}</p>
        </div>
      </header>
      <main className="admin-content">{children}</main>
    </div>
  </div>;
}

function AdminDashboard({ ctx }){
  const { Icon } = HedonsComponents;
  const [data, setData] = React.useState(null);

  React.useEffect(() => {
    ctx.api('/admin/dashboard').then(setData).catch(error => ctx.notify(error.message, 'error'));
  }, []);

  if(!data) return <AdminSkeleton />;
  const metrics = data.metrics || {};
  const cards = [
    ['Revenue', HedonsAPI.money(metrics.revenue), 'bar-chart-3'],
    ['Orders', metrics.orders || 0, 'shopping-bag'],
    ['Products', metrics.products || 0, 'package'],
    ['Customers', metrics.users || 0, 'users'],
    ['Pending', metrics.pendingOrders || 0, 'bell'],
    ['Low stock', metrics.lowStock || 0, 'box']
  ];

  return <section className="space-y-6">
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map(card => <article key={card[0]} className="admin-card">
        <div className="admin-card-icon"><Icon name={card[2]} style={{width:20,height:20}} /></div>
        <p className="text-sm text-slate-500">{card[0]}</p>
        <h2 className="font-serif text-3xl mt-1">{card[1]}</h2>
      </article>)}
    </div>

    <div className="grid xl:grid-cols-[1.4fr_.9fr] gap-6">
      <article className="admin-card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="admin-title">Recent orders</h2>
          <ReactRouterDOM.Link to="/admin/orders" className="text-sm text-sky-700 font-semibold">View all</ReactRouterDOM.Link>
        </div>
        <AdminOrderList orders={data.recentOrders || []} compact />
      </article>
      <article className="admin-card">
        <h2 className="admin-title mb-4">Low stock watch</h2>
        <div className="space-y-3">
          {(data.lowStock || []).map(product => <div key={product._id} className="flex items-center gap-3">
            <img src={product.images?.[0]} className="w-12 h-12 rounded-lg object-cover bg-sky-50" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold truncate">{product.name}</p>
              <p className="text-xs text-slate-500">{product.category}</p>
            </div>
            <span className="admin-badge danger">{product.stock} left</span>
          </div>)}
          {(data.lowStock || []).length === 0 && <AdminEmpty text="No low stock products." />}
        </div>
      </article>
    </div>
  </section>;
}

function AdminProducts({ ctx }){
  const { Icon } = HedonsComponents;
  const [products, setProducts] = React.useState([]);
  const [categories, setCategories] = React.useState(ctx.categories || []);
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('all');
  const [editing, setEditing] = React.useState(null);
  const [confirmDelete, setConfirmDelete] = React.useState(null);

  const load = React.useCallback(() => {
    ctx.api('/products').then(data => setProducts(data.map(HedonsAPI.normalizeProduct))).catch(error => ctx.notify(error.message, 'error'));
  }, []);
  const loadCategories = React.useCallback(() => {
    ctx.api('/admin/categories').then(setCategories).catch(() => setCategories(ctx.categories || []));
  }, [ctx.categories]);

  React.useEffect(() => { load(); loadCategories(); }, []);

  const shown = products.filter(product => {
    if(category !== 'all' && product.category !== category) return false;
    const text = `${product.name} ${product.category}`.toLowerCase();
    return !search || text.includes(search.toLowerCase());
  });

  async function removeProduct(){
    if(!confirmDelete) return;
    await ctx.api(`/products/${confirmDelete.backendId || confirmDelete._id}`, { method:'DELETE' });
    ctx.notify('Product deleted');
    setConfirmDelete(null);
    load();
    if(ctx.refreshProducts) ctx.refreshProducts();
  }

  return <section className="space-y-5">
    <AdminToolbar
      title="Product catalog"
      actionLabel="Add product"
      actionIcon="plus"
      onAction={() => setEditing(AdminProductForm.empty(categories[0]?.slug))}
      search={search}
      onSearch={setSearch}
    >
      <select className="field !w-auto !py-2" value={category} onChange={event => setCategory(event.target.value)}>
        <option value="all">All categories</option>
        {categories.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
      </select>
    </AdminToolbar>

    <article className="admin-card overflow-hidden">
      <div className="scroll-x">
        <table className="admin-table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Flags</th><th></th></tr></thead>
          <tbody>
            {shown.map(product => <tr key={product.backendId || product._id}>
              <td>
                <div className="flex items-center gap-3">
                  <img src={product.images?.[0]} className="w-14 h-14 rounded-xl object-cover bg-sky-50" />
                  <div><p className="font-semibold">{product.name}</p><p className="text-xs text-slate-500">{product.legacyId || product.id}</p></div>
                </div>
              </td>
              <td className="capitalize">{product.category?.replace('-', ' ')}</td>
              <td>{HedonsAPI.money(product.price)}</td>
              <td><span className={`admin-badge ${product.stock <= 10 ? 'danger' : 'good'}`}>{product.stock}</span></td>
              <td><ProductFlags product={product} /></td>
              <td className="text-right">
                <button className="icon-btn" onClick={() => setEditing(AdminProductForm.fromProduct(product))}><Icon name="edit-3" /></button>
                <button className="icon-btn text-rose-600" onClick={() => setConfirmDelete(product)}><Icon name="trash-2" /></button>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <AdminEmpty text="No products match your filters." />}
    </article>

    {editing && <AdminProductForm ctx={ctx} categories={categories} value={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); if(ctx.refreshProducts) ctx.refreshProducts(); }} />}
    {confirmDelete && <ConfirmDialog title="Delete product?" body={`This will remove ${confirmDelete.name} from the shop and database.`} onCancel={() => setConfirmDelete(null)} onConfirm={removeProduct} />}
  </section>;
}

function AdminCategories({ ctx }){
  const { Icon } = HedonsComponents;
  const [categories, setCategories] = React.useState([]);
  const [editing, setEditing] = React.useState(null);
  const [confirmDelete, setConfirmDelete] = React.useState(null);

  function load(){
    ctx.api('/admin/categories').then(setCategories).catch(error => ctx.notify(error.message, 'error'));
  }
  React.useEffect(load, []);

  async function removeCategory(){
    if(!confirmDelete) return;
    try {
      await ctx.api(`/admin/categories/${confirmDelete._id}`, { method:'DELETE' });
      ctx.notify('Category deleted');
      setConfirmDelete(null);
      load();
      if(ctx.refreshCategories) ctx.refreshCategories();
    } catch (error) {
      ctx.notify(error.message, 'error');
    }
  }

  return <section className="space-y-5">
    <AdminToolbar title="Navbar categories" actionLabel="Add category" actionIcon="plus" onAction={() => setEditing(AdminCategoryForm.empty(categories.length + 1))} />
    <article className="admin-card overflow-hidden">
      <div className="scroll-x">
        <table className="admin-table">
          <thead><tr><th>Category</th><th>Slug</th><th>Products</th><th>Navbar</th><th>Status</th><th>Order</th><th></th></tr></thead>
          <tbody>{categories.map(category => <tr key={category._id || category.slug}>
            <td>
              <div className="flex items-center gap-3">
                <img src={category.image || ctx.products.find(product => product.category === category.slug)?.images?.[0]} className="w-14 h-14 rounded-xl object-cover bg-sky-50" />
                <div><p className="font-semibold">{category.name}</p><p className="text-xs text-slate-500">{category.tagline}</p></div>
              </div>
            </td>
            <td>{category.slug}</td>
            <td>{category.productCount || 0}</td>
            <td><span className={`admin-badge ${category.showInNav ? 'good' : ''}`}>{category.showInNav ? 'shown' : 'hidden'}</span></td>
            <td><span className={`admin-badge ${category.isActive ? 'good' : 'danger'}`}>{category.isActive ? 'active' : 'inactive'}</span></td>
            <td>{category.sortOrder || 0}</td>
            <td className="text-right">
              <button className="icon-btn" onClick={() => setEditing(AdminCategoryForm.fromCategory(category))}><Icon name="edit-3" /></button>
              <button className="icon-btn text-rose-600" onClick={() => setConfirmDelete(category)}><Icon name="trash-2" /></button>
            </td>
          </tr>)}</tbody>
        </table>
      </div>
      {categories.length === 0 && <AdminEmpty text="No categories yet." />}
    </article>
    {editing && <AdminCategoryForm ctx={ctx} value={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); if(ctx.refreshCategories) ctx.refreshCategories(); }} />}
    {confirmDelete && <ConfirmDialog title="Delete category?" body={`Delete ${confirmDelete.name}? Products inside this category must be moved first. If you only want to remove it from the navbar, edit the category and turn Navbar off.`} onCancel={() => setConfirmDelete(null)} onConfirm={removeCategory} />}
  </section>;
}

function AdminCategoryForm({ ctx, value, onClose, onSaved }){
  const [form, setForm] = React.useState(value);
  const [uploading, setUploading] = React.useState(false);
  const isEdit = Boolean(form._id);

  function update(name, next){ setForm(current => ({ ...current, [name]: next })); }
  function slugify(value){
    return String(value || '').trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  async function uploadImage(file){
    if(!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const data = await ctx.api('/products/upload', { method:'POST', body });
      update('image', data.url);
      ctx.notify('Category image uploaded');
    } catch (error) {
      ctx.notify(error.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function submit(event){
    event.preventDefault();
    const payload = {
      ...form,
      slug: slugify(form.slug || form.name),
      sortOrder: Number(form.sortOrder || 0),
      showInNav: Boolean(form.showInNav),
      isActive: Boolean(form.isActive)
    };
    const path = isEdit ? `/admin/categories/${form._id}` : '/admin/categories';
    const method = isEdit ? 'PUT' : 'POST';
    await ctx.api(path, { method, body:JSON.stringify(payload) });
    ctx.notify(isEdit ? 'Category updated' : 'Category added');
    onSaved();
  }

  return <div className="modal-backdrop open">
    <form onSubmit={submit} className="modal">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-2xl">{isEdit ? 'Edit category' : 'Add category'}</h2>
        <button type="button" className="icon-btn" onClick={onClose}><HedonsComponents.Icon name="x" /></button>
      </div>
      <div className="space-y-4">
        <InputField label="Category name" value={form.name} onChange={value => setForm(current => ({ ...current, name:value, slug: current.slugTouched ? current.slug : slugify(value) }))} />
        <InputField label="Slug used in URLs" value={form.slug} onChange={value => setForm(current => ({ ...current, slug:slugify(value), slugTouched:true }))} />
        <TextArea label="Tagline" value={form.tagline} onChange={value => update('tagline', value)} />
        <InputField label="Sort order" type="number" value={form.sortOrder} onChange={value => update('sortOrder', value)} />
        <div>
          <span className="field-label">Category image</span>
          <label className="upload-box">
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={event => uploadImage(event.target.files?.[0])} />
            <HedonsComponents.Icon name="upload" />
            <span>{uploading ? 'Uploading image...' : 'Upload category image'}</span>
          </label>
          <InputField label="Image URL" value={form.image} onChange={value => update('image', value)} required={false} />
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="admin-check"><input type="checkbox" checked={form.showInNav} onChange={event => update('showInNav', event.target.checked)} /> Show in navbar</label>
          <label className="admin-check"><input type="checkbox" checked={form.isActive} onChange={event => update('isActive', event.target.checked)} /> Active category</label>
        </div>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"><HedonsComponents.Icon name="save" /> Save category</button>
      </div>
    </form>
  </div>;
}

AdminCategoryForm.empty = (sortOrder = 1) => ({
  name:'', slug:'', slugTouched:false, tagline:'Every piece in the hedons line.', image:'', showInNav:true, isActive:true, sortOrder
});

AdminCategoryForm.fromCategory = (category) => ({
  _id: category._id,
  name: category.name || '',
  slug: category.slug || '',
  slugTouched:true,
  tagline: category.tagline || '',
  image: category.image || '',
  showInNav: category.showInNav !== false,
  isActive: category.isActive !== false,
  sortOrder: category.sortOrder || 0
});

function AdminProductForm({ ctx, categories = [], value, onClose, onSaved }){
  const [form, setForm] = React.useState(value);
  const [uploading, setUploading] = React.useState(false);
  const isEdit = Boolean(form._id);
  const categoryOptions = categories.length ? categories.filter(category => category.isActive !== false) : PRODUCT_CATEGORIES.map(slug => ({ slug, name: slug.replace('-', ' ') }));

  function update(name, next){ setForm(current => ({ ...current, [name]: next })); }
  function lines(value){ return String(value || '').split(/\n|,/).map(item => item.trim()).filter(Boolean); }
  function parseColors(value){
    return String(value || '').split(/\n|,/).map(item => item.trim()).filter(Boolean).map(item => {
      const [name, hex] = item.split(':').map(part => part.trim());
      return { name, hex: hex || '#0ea5e9' };
    }).filter(item => item.name);
  }

  async function submit(event){
    event.preventDefault();
    const payload = {
      legacyId: form.legacyId || undefined,
      name: form.name,
      category: form.category,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock || 0),
      rating: Number(form.rating || 0),
      reviews: Number(form.reviews || 0),
      images: lines(form.imagesText),
      sizes: lines(form.sizesText),
      colors: parseColors(form.colorsText),
      description: form.description,
      features: lines(form.featuresText),
      isNewArrival: Boolean(form.isNewArrival),
      isBestseller: Boolean(form.isBestseller),
      isSale: Boolean(form.isSale)
    };

    const path = isEdit ? `/products/${form._id}` : '/products';
    const method = isEdit ? 'PUT' : 'POST';
    await ctx.api(path, { method, body:JSON.stringify(payload) });
    ctx.notify(isEdit ? 'Product updated' : 'Product added');
    onSaved();
  }

  async function uploadImage(file){
    if(!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const data = await ctx.api('/products/upload', { method:'POST', body });
      const current = lines(form.imagesText);
      update('imagesText', [...current, data.url].join('\n'));
      ctx.notify('Image uploaded');
    } catch (error) {
      ctx.notify(error.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  return <div className="modal-backdrop open">
    <form onSubmit={submit} className="modal admin-product-modal">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-serif text-2xl">{isEdit ? 'Edit product' : 'Add product'}</h2>
        <button type="button" className="icon-btn" onClick={onClose}><HedonsComponents.Icon name="x" /></button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <InputField label="Name" value={form.name} onChange={value => update('name', value)} />
        <InputField label="SKU / legacy id" value={form.legacyId} onChange={value => update('legacyId', value)} />
        <label><span className="field-label">Category</span><select className="field" value={form.category} onChange={event => update('category', event.target.value)}>{categoryOptions.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}</select></label>
        <InputField label="Price" type="number" value={form.price} onChange={value => update('price', value)} />
        <InputField label="Original price" type="number" value={form.originalPrice} onChange={value => update('originalPrice', value)} />
        <InputField label="Stock" type="number" value={form.stock} onChange={value => update('stock', value)} />
        <InputField label="Rating" type="number" value={form.rating} onChange={value => update('rating', value)} />
        <InputField label="Reviews" type="number" value={form.reviews} onChange={value => update('reviews', value)} />
        <div>
          <span className="field-label">Product images</span>
          <label className="upload-box">
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={event => uploadImage(event.target.files?.[0])} />
            <HedonsComponents.Icon name="upload" />
            <span>{uploading ? 'Uploading image...' : 'Upload product image'}</span>
          </label>
          <TextArea label="Image URLs" value={form.imagesText} onChange={value => update('imagesText', value)} />
          <div className="admin-image-preview">
            {lines(form.imagesText).slice(0,4).map(url => <img key={url} src={url} alt="" />)}
          </div>
        </div>
        <TextArea label="Sizes" value={form.sizesText} onChange={value => update('sizesText', value)} placeholder="S, M, L, XL" />
        <TextArea label="Colors" value={form.colorsText} onChange={value => update('colorsText', value)} placeholder="Sky:#7dd3fc, Navy:#0c4a6e" />
        <TextArea label="Features" value={form.featuresText} onChange={value => update('featuresText', value)} />
        <div className="sm:col-span-2"><TextArea label="Description" value={form.description} onChange={value => update('description', value)} /></div>
        <div className="sm:col-span-2 flex flex-wrap gap-3">
          {['isNewArrival','isBestseller','isSale'].map(name => <label key={name} className="admin-check"><input type="checkbox" checked={form[name]} onChange={event => update(name, event.target.checked)} /> {name.replace('is', '')}</label>)}
        </div>
      </div>
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary"><HedonsComponents.Icon name="save" /> Save product</button>
      </div>
    </form>
  </div>;
}

AdminProductForm.empty = (category = 'shirts') => ({
  name:'', legacyId:'', category, price:'', originalPrice:'', stock:'10', rating:'4.5', reviews:'0',
  imagesText:'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=900&auto=format&fit=crop&q=80',
  sizesText:'S, M, L, XL',
  colorsText:'Sky:#7dd3fc, White:#ffffff',
  description:'Premium Hedons product for the new collection.',
  featuresText:'Premium fabric\nModern fit\nEasy care',
  isNewArrival:false, isBestseller:false, isSale:false
});

AdminProductForm.fromProduct = (product) => ({
  _id: product.backendId || product._id,
  name: product.name || '',
  legacyId: product.legacyId || product.id || '',
  category: product.category || 'shirts',
  price: product.price || 0,
  originalPrice: product.originalPrice || product.price || 0,
  stock: product.stock || 0,
  rating: product.rating || 0,
  reviews: product.reviews || 0,
  imagesText: (product.images || []).join('\n'),
  sizesText: (product.sizes || []).join(', '),
  colorsText: (product.colors || []).map(color => `${color.name}:${color.hex}`).join('\n'),
  description: product.description || '',
  featuresText: (product.features || []).join('\n'),
  isNewArrival: Boolean(product.isNewArrival || product.isNew),
  isBestseller: Boolean(product.isBestseller),
  isSale: Boolean(product.isSale)
});

function AdminUsers({ ctx }){
  const [users, setUsers] = React.useState([]);
  const [search, setSearch] = React.useState('');
  const [editing, setEditing] = React.useState(null);
  const [confirmDelete, setConfirmDelete] = React.useState(null);

  function load(){ ctx.api('/admin/users').then(setUsers).catch(error => ctx.notify(error.message, 'error')); }
  React.useEffect(load, []);

  const shown = users.filter(user => `${user.name} ${user.email} ${user.phone || ''}`.toLowerCase().includes(search.toLowerCase()));

  async function saveUser(event){
    event.preventDefault();
    await ctx.api(`/admin/users/${editing._id}`, { method:'PUT', body:JSON.stringify(editing) });
    ctx.notify('User updated');
    setEditing(null);
    load();
  }

  async function quickUpdateUser(user, changes){
    await ctx.api(`/admin/users/${user._id}`, { method:'PUT', body:JSON.stringify({ ...user, ...changes }) });
    ctx.notify(changes.role === 'admin' ? 'Admin approved' : 'User updated');
    load();
  }

  async function deleteUser(){
    await ctx.api(`/admin/users/${confirmDelete._id}`, { method:'DELETE' });
    ctx.notify('User deleted');
    setConfirmDelete(null);
    load();
  }

  return <section className="space-y-5">
    <AdminToolbar title="Customers and admins" search={search} onSearch={setSearch} />
    <article className="admin-card overflow-hidden">
      <div className="scroll-x">
        <table className="admin-table">
          <thead><tr><th>User</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
          <tbody>{shown.map(user => <tr key={user._id}>
            <td><div><p className="font-semibold">{user.name}</p><p className="text-xs text-slate-500">{user.email}</p></div></td>
            <td>{user.phone || '-'}</td>
            <td><span className={`admin-badge ${user.role === 'admin' ? 'info' : ''}`}>{user.role}</span></td>
            <td><span className={`admin-badge ${user.status === 'blocked' ? 'danger' : 'good'}`}>{user.status || 'active'}</span></td>
            <td>{formatDate(user.createdAt)}</td>
            <td className="text-right">
              {user._id !== ctx.user._id && user.role !== 'admin' && <button className="btn btn-outline !py-2 !px-3 mr-2" onClick={() => quickUpdateUser(user, { role:'admin', status:'active' })}>Approve admin</button>}
              {user._id !== ctx.user._id && user.role === 'admin' && <button className="btn btn-outline !py-2 !px-3 mr-2" onClick={() => quickUpdateUser(user, { role:'customer' })}>Remove admin</button>}
              {user._id !== ctx.user._id && <button className="btn btn-outline !py-2 !px-3 mr-2" onClick={() => quickUpdateUser(user, { status:user.status === 'blocked' ? 'active' : 'blocked' })}>{user.status === 'blocked' ? 'Unblock' : 'Block'}</button>}
              <button className="icon-btn" onClick={() => setEditing({...user})}><HedonsComponents.Icon name="edit-3" /></button>
              {user._id !== ctx.user._id && <button className="icon-btn text-rose-600" onClick={() => setConfirmDelete(user)}><HedonsComponents.Icon name="trash-2" /></button>}
            </td>
          </tr>)}</tbody>
        </table>
      </div>
    </article>
    {editing && <div className="modal-backdrop open"><form className="modal" onSubmit={saveUser}>
      <div className="flex justify-between items-center mb-5"><h2 className="font-serif text-2xl">Edit user</h2><button type="button" className="icon-btn" onClick={() => setEditing(null)}><HedonsComponents.Icon name="x" /></button></div>
      <div className="space-y-4">
        <InputField label="Name" value={editing.name} onChange={value => setEditing({...editing, name:value})} />
        <InputField label="Phone" value={editing.phone || ''} onChange={value => setEditing({...editing, phone:value})} />
        <label><span className="field-label">Role</span><select className="field" value={editing.role} onChange={event => setEditing({...editing, role:event.target.value})} disabled={editing._id === ctx.user._id}><option value="customer">customer</option><option value="admin">admin</option></select></label>
        <label><span className="field-label">Status</span><select className="field" value={editing.status || 'active'} onChange={event => setEditing({...editing, status:event.target.value})} disabled={editing._id === ctx.user._id}><option value="active">active</option><option value="blocked">blocked</option></select></label>
      </div>
      <div className="flex justify-end gap-3 mt-6"><button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary">Save user</button></div>
    </form></div>}
    {confirmDelete && <ConfirmDialog title="Delete user?" body={`Delete ${confirmDelete.name} and their saved cart/wishlist? Orders remain for records.`} onCancel={() => setConfirmDelete(null)} onConfirm={deleteUser} />}
  </section>;
}

function AdminOrders({ ctx }){
  const [orders, setOrders] = React.useState([]);
  const [status, setStatus] = React.useState('all');

  function load(){ ctx.api(`/admin/orders${status !== 'all' ? '?status=' + status : ''}`).then(setOrders).catch(error => ctx.notify(error.message, 'error')); }
  React.useEffect(load, [status]);

  async function updateStatus(order, nextStatus){
    const updated = await ctx.api(`/admin/orders/${order._id}/status`, { method:'PUT', body:JSON.stringify({ status:nextStatus }) });
    setOrders(current => current.map(item => item._id === updated._id ? updated : item));
    ctx.notify('Order status updated');
  }

  return <section className="space-y-5">
    <AdminToolbar title="Orders and fulfillment">
      <select className="field !w-auto !py-2" value={status} onChange={event => setStatus(event.target.value)}>
        <option value="all">All statuses</option>
        {ADMIN_STATUS.map(item => <option key={item} value={item}>{item}</option>)}
      </select>
    </AdminToolbar>
    <article className="admin-card"><AdminOrderList orders={orders} onStatus={updateStatus} /></article>
  </section>;
}

function AdminReports({ ctx }){
  const [data, setData] = React.useState(null);
  React.useEffect(() => { ctx.api('/admin/reports').then(setData).catch(error => ctx.notify(error.message, 'error')); }, []);
  if(!data) return <AdminSkeleton />;

  return <section className="space-y-6">
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Stat label="Revenue" value={HedonsAPI.money(data.summary.revenue)} icon="bar-chart-3" />
      <Stat label="Average order" value={HedonsAPI.money(data.summary.averageOrder)} icon="credit-card" />
      <Stat label="Customers" value={data.summary.customers} icon="users" />
      <Stat label="Admins" value={data.summary.admins} icon="shield" />
    </div>
    <div className="grid xl:grid-cols-2 gap-6">
      <article className="admin-card"><h2 className="admin-title mb-4">Monthly sales</h2><BarChart data={data.monthlySales} labelKey="label" valueKey="revenue" money /></article>
      <article className="admin-card"><h2 className="admin-title mb-4">Order status</h2><BarChart data={data.statusCounts} labelKey="status" valueKey="count" /></article>
      <article className="admin-card"><h2 className="admin-title mb-4">Inventory by category</h2><BarChart data={data.categoryInventory} labelKey="category" valueKey="stock" /></article>
      <article className="admin-card"><h2 className="admin-title mb-4">Top selling products</h2><TopProducts products={data.topProducts} /></article>
    </div>
  </section>;
}

function AdminMessages({ ctx }){
  const [messages, setMessages] = React.useState([]);
  function load(){ ctx.api('/admin/messages').then(setMessages).catch(error => ctx.notify(error.message, 'error')); }
  React.useEffect(load, []);

  async function update(message, status){
    await ctx.api(`/admin/messages/${message._id}`, { method:'PUT', body:JSON.stringify({ status }) });
    ctx.notify('Message updated');
    load();
  }
  async function remove(message){
    await ctx.api(`/admin/messages/${message._id}`, { method:'DELETE' });
    ctx.notify('Message deleted');
    load();
  }

  return <section className="space-y-5">
    <AdminToolbar title="Notifications and contact messages" />
    <div className="grid lg:grid-cols-2 gap-4">
      {messages.map(message => <article key={message._id} className="admin-card">
        <div className="flex justify-between gap-4">
          <div><p className="font-semibold">{message.subject}</p><p className="text-xs text-slate-500">{message.name} - {message.email}</p></div>
          <span className={`admin-badge ${message.status === 'new' ? 'info' : message.status === 'replied' ? 'good' : ''}`}>{message.status}</span>
        </div>
        <p className="text-sm text-slate-600 mt-4 leading-relaxed">{message.message}</p>
        <div className="flex flex-wrap gap-2 mt-5">
          {['new','read','replied'].map(status => <button key={status} className="btn btn-outline !py-2 !px-4" onClick={() => update(message, status)}>{status}</button>)}
          <button className="btn btn-outline !py-2 !px-4 text-rose-600" onClick={() => remove(message)}>Delete</button>
        </div>
      </article>)}
      {messages.length === 0 && <AdminEmpty text="No contact messages yet." />}
    </div>
  </section>;
}

function AdminSettings({ ctx }){
  return <section className="grid lg:grid-cols-2 gap-6">
    <article className="admin-card">
      <h2 className="admin-title mb-4">Admin profile</h2>
      <div className="space-y-3 text-sm">
        <p><strong>Name:</strong> {ctx.user.name}</p>
        <p><strong>Email:</strong> {ctx.user.email}</p>
        <p><strong>Role:</strong> {ctx.user.role}</p>
      </div>
    </article>
    <article className="admin-card">
      <h2 className="admin-title mb-4">Store controls</h2>
      <p className="text-sm text-slate-600 leading-relaxed">Products, categories, users, orders and messages are managed from MongoDB through protected admin APIs. Use Products to upload real product images and stock details. Use Categories to control navbar links and shop groups. Customer shop pages read the same live database.</p>
    </article>
  </section>;
}

function AdminToolbar({ title, actionLabel, actionIcon, onAction, search, onSearch, children }){
  return <div className="admin-toolbar">
    <h2 className="admin-title">{title}</h2>
    <div className="flex flex-wrap items-center gap-3 ml-auto">
      {onSearch && <label className="relative"><span className="sr-only">Search</span><input className="field !py-2 !pl-10 !w-64 max-w-full" placeholder="Search" value={search} onChange={event => onSearch(event.target.value)} /><span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><HedonsComponents.Icon name="search" /></span></label>}
      {children}
      {onAction && <button className="btn btn-primary" onClick={onAction}>{actionIcon && <HedonsComponents.Icon name={actionIcon} />} {actionLabel}</button>}
    </div>
  </div>;
}

function AdminOrderList({ orders, onStatus, compact=false }){
  if(!orders.length) return <AdminEmpty text="No orders found." />;
  return <div className="space-y-3">
    {orders.map(order => <article key={order._id} className="admin-order-row">
      <div>
        <p className="text-xs uppercase tracking-wider text-slate-500">#{HedonsAPI.orderNumber(order)}</p>
        <p className="font-semibold">{order.customer?.firstName} {order.customer?.lastName}</p>
        <p className="text-xs text-slate-500">{formatDate(order.createdAt)} - {order.items?.length || 0} items</p>
      </div>
      {!compact && <div className="hidden md:block text-sm text-slate-600">{order.customer?.city || '-'}<br />{order.customer?.phone || '-'}</div>}
      <div className="text-right">
        <p className="font-semibold">{HedonsAPI.money(order.total)}</p>
        {onStatus ? <select className="field !py-1.5 !w-auto mt-2 text-xs" value={order.status} onChange={event => onStatus(order, event.target.value)}>{ADMIN_STATUS.map(status => <option key={status} value={status}>{status}</option>)}</select> : <span className={`admin-badge ${statusClass(order.status)}`}>{order.status}</span>}
      </div>
    </article>)}
  </div>;
}

function ProductFlags({ product }){
  const flags = [];
  if(product.isNew || product.isNewArrival) flags.push('new');
  if(product.isBestseller) flags.push('best');
  if(product.isSale || product.originalPrice > product.price) flags.push('sale');
  return <div className="flex flex-wrap gap-1">{flags.length ? flags.map(flag => <span key={flag} className="admin-badge info">{flag}</span>) : <span className="text-xs text-slate-400">none</span>}</div>;
}

function Stat({ label, value, icon }){
  return <article className="admin-card">
    <div className="admin-card-icon"><HedonsComponents.Icon name={icon} style={{width:20,height:20}} /></div>
    <p className="text-sm text-slate-500">{label}</p>
    <h2 className="font-serif text-3xl mt-1">{value}</h2>
  </article>;
}

function BarChart({ data, labelKey, valueKey, money=false }){
  const max = Math.max(1, ...data.map(item => Number(item[valueKey] || 0)));
  return <div className="space-y-3">
    {data.map(item => {
      const value = Number(item[valueKey] || 0);
      return <div key={item[labelKey]}>
        <div className="flex justify-between text-xs text-slate-500 mb-1"><span className="capitalize">{item[labelKey]}</span><span>{money ? HedonsAPI.money(value) : value}</span></div>
        <div className="admin-bar"><span style={{width:`${Math.max(6, (value / max) * 100)}%`}}></span></div>
      </div>;
    })}
  </div>;
}

function TopProducts({ products }){
  return <div className="space-y-3">
    {products.map(product => <div key={product.name} className="flex items-center justify-between gap-4">
      <div><p className="font-semibold">{product.name}</p><p className="text-xs text-slate-500">{product.qty} sold</p></div>
      <p className="font-semibold">{HedonsAPI.money(product.revenue)}</p>
    </div>)}
    {!products.length && <AdminEmpty text="No product sales yet." />}
  </div>;
}

function ConfirmDialog({ title, body, onCancel, onConfirm }){
  return <div className="modal-backdrop open">
    <div className="modal">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="text-sm text-slate-600 mt-3">{body}</p>
      <div className="flex justify-end gap-3 mt-6"><button className="btn btn-outline" onClick={onCancel}>Cancel</button><button className="btn btn-dark" onClick={onConfirm}>Confirm</button></div>
    </div>
  </div>;
}

function InputField({ label, value, onChange, type='text', required=true }){
  return <label><span className="field-label">{label}</span><input required={required} type={type} className="field" value={value} onChange={event => onChange(event.target.value)} /></label>;
}

function TextArea({ label, value, onChange, placeholder='', required=true }){
  return <label><span className="field-label">{label}</span><textarea required={required} className="field min-h-[110px]" value={value} placeholder={placeholder} onChange={event => onChange(event.target.value)}></textarea></label>;
}

function AdminSkeleton(){
  return <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">{[1,2,3,4,5,6].map(item => <div key={item} className="admin-card"><div className="skeleton h-20"></div></div>)}</div>;
}

function AdminEmpty({ text }){
  return <div className="text-center py-10 text-sm text-slate-500">{text}</div>;
}

function formatDate(value){
  return value ? new Date(value).toLocaleDateString('en-PK') : '-';
}

function statusClass(status){
  if(status === 'delivered') return 'good';
  if(status === 'cancelled') return 'danger';
  if(status === 'shipped') return 'info';
  return '';
}

window.HedonsPages = { ...(window.HedonsPages || {}), AdminPanel };
