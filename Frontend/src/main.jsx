import React from 'react';
import ReactDOM from 'react-dom/client';
import './tailwind.css';
import '../css/style.css';

window.React = React;
window.ReactDOM = ReactDOM;
window.HedonsPages = {};

async function bootstrap() {
  await import('./router.jsx');
  await import('./api.jsx');
  await import('./components/Layout.jsx');
  await import('./pages/Home.jsx');
  await import('./pages/Shop.jsx');
  await import('./pages/Product.jsx');
  await import('./pages/Cart.jsx');
  await import('./pages/Checkout.jsx');
  await import('./pages/Login.jsx');
  await import('./pages/Signup.jsx');
  await import('./pages/Profile.jsx');
  await import('./pages/Orders.jsx');
  await import('./pages/Wishlist.jsx');
  await import('./pages/Contact.jsx');
  await import('./pages/Admin.jsx');
  await import('./App.jsx');
}

bootstrap().catch((error) => {
  console.error('Hedons startup failed:', error);
  const root = document.getElementById('root');
  if(root){
    root.innerHTML = `
      <main style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f6fbff;color:#0b1a2a;font-family:Arial,sans-serif;padding:32px;">
        <section style="max-width:720px;background:white;border:1px solid #dbeafe;border-radius:18px;padding:28px;box-shadow:0 20px 60px rgba(15,23,42,.08);">
          <p style="margin:0 0 8px;text-transform:uppercase;letter-spacing:.12em;color:#0284c7;font-size:12px;font-weight:700;">Startup error</p>
          <h1 style="margin:0 0 12px;font-size:28px;">Hedons could not load</h1>
          <p style="margin:0 0 16px;line-height:1.6;color:#475569;">The React app failed before rendering. Check the browser console or the Vite terminal for the exact file and line.</p>
          <pre style="white-space:pre-wrap;background:#0f172a;color:#e2e8f0;border-radius:12px;padding:16px;overflow:auto;font-size:13px;">${String(error?.stack || error?.message || error).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]))}</pre>
        </section>
      </main>
    `;
  }
});
