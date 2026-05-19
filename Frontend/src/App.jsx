const React = window.React;
const ReactDOM = window.ReactDOM;
const ReactRouterDOM = window.ReactRouterDOM;
const HedonsAPI = window.HedonsAPI;
const HedonsComponents = window.HedonsComponents;
const HedonsPages = window.HedonsPages;

const {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate
} = ReactRouterDOM;

const { Header, Footer, Loading, NotFound } = HedonsComponents;
const { Home, Shop, ProductDetail, Cart, Checkout, Login, Signup, Profile, Orders, Wishlist, Contact, AdminPanel } = HedonsPages;

function AppShell(){
  const navigateRouter = useNavigate();
  const location = useLocation();
  const [products, setProducts] = React.useState([]);
  const [categories, setCategories] = React.useState([]);
  const [cart, setCart] = React.useState([]);
  const [wishlist, setWishlist] = React.useState([]);
  const [user, setUser] = React.useState(HedonsAPI.readUser());
  const [toast, setToast] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadProjectData();
  }, []);

  React.useEffect(() => {
    loadUserData().catch(() => {});
  }, [user]);

  async function api(path, options){
    return HedonsAPI.request(path, options);
  }

  function navigate(path){
    navigateRouter(path);
    window.scrollTo({ top:0, behavior:'smooth' });
  }

  function notify(message, type='success'){
    setToast({ message, type });
    setTimeout(() => setToast(null), 2600);
  }

  function mapCart(cartData){
    return (cartData?.items || []).map(item => {
      const product = HedonsAPI.normalizeProduct(item.product);
      return { itemId:item._id, product, id:product.id, qty:item.qty, size:item.size, color:item.color };
    });
  }

  async function loadUserData(){
    if(!HedonsAPI.readUser()?.token){
      setCart([]);
      setWishlist([]);
      return;
    }
    const [cartData, wishlistData] = await Promise.all([api('/cart'), api('/wishlist')]);
    setCart(mapCart(cartData));
    setWishlist((wishlistData.products || []).map(product => HedonsAPI.normalizeProduct(product).id));
  }

  async function loadProjectData(){
    try {
      const [productData, categoryData] = await Promise.all([api('/products'), api('/categories')]);
      setProducts(productData.map(HedonsAPI.normalizeProduct));
      setCategories(categoryData);
    } catch (error) {
      setProducts([]);
      setCategories([]);
      notify('Backend unavailable. Start the backend server to load store data.', 'error');
    }
    setLoading(false);
  }

  function saveUser(nextUser){
    HedonsAPI.saveUser(nextUser);
    setUser(nextUser);
  }

  function logout(){
    HedonsAPI.clearUser();
    setUser(null);
    setCart([]);
    setWishlist([]);
    notify('Signed out');
    navigate('/');
  }

  async function addToCart(product, qty=1, size='M', color=''){
    if(!user?.token){
      notify('Please login before adding to cart', 'error');
      navigate('/login');
      return;
    }
    const updated = await api('/cart', {
      method:'POST',
      body:JSON.stringify({ product:product.backendId, qty, size, color })
    });
    setCart(mapCart(updated));
    notify('Added to cart');
  }

  async function updateCartItem(item, qty){
    const updated = await api(`/cart/${item.itemId}`, {
      method:'PUT',
      body:JSON.stringify({ qty:Math.max(1, qty) })
    });
    setCart(mapCart(updated));
  }

  async function removeCartItem(item){
    const updated = await api(`/cart/${item.itemId}`, { method:'DELETE' });
    setCart(mapCart(updated));
    notify('Removed from cart');
  }

  async function clearCart(){
    await api('/cart', { method:'DELETE' });
    setCart([]);
  }

  async function toggleWishlist(product){
    if(!user?.token){
      notify('Please login to save wishlist', 'error');
      navigate('/login');
      return;
    }
    const saved = wishlist.includes(product.id);
    const data = await api(`/wishlist/${product.backendId}`, { method:saved ? 'DELETE' : 'POST' });
    setWishlist((data.products || []).map(item => HedonsAPI.normalizeProduct(item).id));
    notify(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const shipping = subtotal >= 5000 || subtotal === 0 ? 0 : 250;
  const ctx = { api, products, categories, cart, wishlist, user, saveUser, logout, addToCart, updateCartItem, removeCartItem, clearCart, toggleWishlist, notify, subtotal, shipping, navigate, refreshProducts:loadProjectData, refreshCategories:loadProjectData };
  const isAdminRoute = location.pathname.startsWith('/admin');

  return <>
    {!isAdminRoute && <Header ctx={ctx} />}
    {toast && <div id="toast-zone"><div className={`toast ${toast.type}`}><HedonsComponents.Icon name={toast.type === 'error' ? 'alert-circle' : 'check-circle'} /><span>{toast.message}</span></div></div>}
    {loading ? <Loading /> : <Routes>
      <Route path="/" element={<Home ctx={ctx} />} />
      <Route path="/shop" element={<Shop ctx={ctx} />} />
      <Route path="/product/:id" element={<ProductDetail ctx={ctx} />} />
      <Route path="/cart" element={<Cart ctx={ctx} />} />
      <Route path="/checkout" element={<Checkout ctx={ctx} />} />
      <Route path="/login" element={<Login ctx={ctx} />} />
      <Route path="/signup" element={<Signup ctx={ctx} />} />
      <Route path="/profile" element={<Profile ctx={ctx} />} />
      <Route path="/orders" element={<Orders ctx={ctx} />} />
      <Route path="/wishlist" element={<Wishlist ctx={ctx} />} />
      <Route path="/contact" element={<Contact ctx={ctx} />} />
      <Route path="/admin" element={<AdminPanel ctx={ctx} page="dashboard" />} />
      <Route path="/admin/:section" element={<AdminPanel ctx={ctx} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>}
    {!isAdminRoute && <Footer ctx={ctx} />}
  </>;
}

function App(){
  return <BrowserRouter><AppShell /></BrowserRouter>;
}

try {
  ReactDOM.createRoot(document.getElementById('root')).render(<App />);
} catch (error) {
  document.getElementById('root').innerHTML = `
    <main style="padding:32px;font-family:Arial,sans-serif">
      <h1 style="font-size:28px;margin-bottom:12px">React failed to start</h1>
      <pre style="white-space:pre-wrap;background:#fff1f2;border:1px solid #fecdd3;padding:16px;border-radius:12px;color:#9f1239">${error.message}</pre>
    </main>
  `;
}
