# Hedons Frontend

React single-page ecommerce frontend for Hedons, built with Vite and connected to the Node/Express/MongoDB backend.

## Stack

- React 18 installed locally through npm
- Vite production build
- React-style client routing in `src/router.jsx`
- JSX compiled by Vite, not by browser Babel
- Tailwind CSS compiled locally through PostCSS
- Shared custom CSS in `css/style.css`
- Backend API: `http://127.0.0.1:5000/api`
- Products and categories load from MongoDB APIs, not local mock data

## Structure

```txt
index.html
server.js
css/style.css
src/
  data.jsx
  main.jsx
  tailwind.css
  api.jsx
  App.jsx
  components/
    Layout.jsx
  pages/
    Home.jsx
    Shop.jsx
    Product.jsx
    Cart.jsx
    Checkout.jsx
    Login.jsx
    Signup.jsx
    Profile.jsx
    Orders.jsx
    Wishlist.jsx
    Contact.jsx
    Admin.jsx
dist/
  Compiled production files after `npm run build`
```

## Routes

```txt
/              Home
/shop          Shop
/product/:id   Product detail
/cart          Cart
/checkout      Checkout
/login         Login
/signup        Signup
/profile       Profile
/orders        Orders
/wishlist      Wishlist
/contact       Contact
/admin         Admin dashboard
/admin/:section Admin products, categories, users, orders, reports, messages, settings
```

## Development

```powershell
npm run dev
```

Open:

```txt
http://127.0.0.1:5500/
```

Keep the backend running separately on port `5000`.

## Production Build

```powershell
npm run build
npm run start
```

`npm run build` creates `dist/`. `npm run start` serves `dist/` through `server.js`.
