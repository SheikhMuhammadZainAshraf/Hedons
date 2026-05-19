const HedonsAPI = (() => {
  const localHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  const API = window.HEDONS_API_URL || (localHost ? 'http://127.0.0.1:5000/api' : `${window.location.origin}/api`);
  const AUTH_KEY = 'hedons_user';
  const LAST_ORDER_KEY = 'hedons_last_order';

  function money(value){
    return 'Rs. ' + Number(value || 0).toLocaleString('en-PK');
  }

  function readUser(){
    try { return JSON.parse(localStorage.getItem(AUTH_KEY)); }
    catch { return null; }
  }

  function saveUser(user){
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  }

  function clearUser(){
    localStorage.removeItem(AUTH_KEY);
  }

  function normalizeProduct(product){
    return {
      ...product,
      id: product.legacyId || product.id || product._id,
      backendId: product._id || product.backendId,
      isNew: Boolean(product.isNewArrival || product.isNew)
    };
  }

  function orderNumber(order){
    return 'HD-' + String(order?._id || order?.id || '').slice(-6).toUpperCase();
  }

  function currentPage(){
    const page = location.pathname.split('/').filter(Boolean)[0] || 'home';
    return page === 'index.html' ? 'home' : page.replace('.html', '');
  }

  function qs(name){
    return new URLSearchParams(location.search).get(name);
  }

  async function request(path, options = {}){
    const user = readUser();
    const isFormData = window.FormData && options.body instanceof FormData;
    const headers = { ...(options.headers || {}) };
    if(!isFormData) headers['Content-Type'] = 'application/json';
    if(user?.token) headers.Authorization = `Bearer ${user.token}`;

    const response = await fetch(API + path, { ...options, headers });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;
    if(!response.ok) throw new Error(data?.message || 'Request failed');
    return data;
  }

  return { API, AUTH_KEY, LAST_ORDER_KEY, money, readUser, saveUser, clearUser, normalizeProduct, orderNumber, currentPage, qs, request };
})();

window.HedonsAPI = HedonsAPI;
