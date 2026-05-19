# hedons — Frontend Ecommerce (Assignment 1)

A pure-frontend (HTML / CSS / Vanilla JavaScript) ecommerce experience for **hedons**, a men's clothing brand inspired by Sapphire's elegant, considered aesthetic — reimagined in a soft, light, sky-blue palette.

## Tech stack
- **HTML5** (semantic structure, forms, accessibility)
- **Tailwind CSS** (via CDN, custom theme tokens) + a hand-written `style.css` for custom components, animations and visual polish
- **Vanilla JavaScript (ES6+)** — no framework
- **Google Fonts**: Fraunces (serif headlines) + Plus Jakarta Sans (body)
- **Lucide Icons** (CDN)
- **localStorage** for cart, wishlist, auth and order persistence
- **Mock data** in `js/data.js` (curated product catalog with Unsplash images)

## Pages (12 — all separate HTML files)
1. `index.html` — Landing / Home (hero, marquee, categories, bestsellers, new arrivals, sale, values)
2. `shop.html` — Listing / Category page (filters, sort, pagination)
3. `product.html` — Product detail (gallery, size/color picker, tabs, accordion, related products)
4. `cart.html` — Bag (qty controls, coupons — try `SKY10`, summary)
5. `checkout.html` — Delivery + payment form (step indicator, full validation)
6. `login.html` — Sign in (email + password validation)
7. `signup.html` — Create account (password strength meter, confirm match, terms)
8. `profile.html` — Account dashboard (tabs: account / orders / wishlist / settings)
9. `orders.html` — Order confirmation + history
10. `wishlist.html` — Saved products
11. `contact.html` — Contact form + info + FAQ accordion
12. `404.html` — Error / not-found page

## Folder structure
```
hedons/
├── index.html         shop.html         product.html
├── cart.html          checkout.html     login.html
├── signup.html        profile.html      orders.html
├── wishlist.html      contact.html      404.html
├── assets/
│   └── hedons.jpeg    (drop your logo here)
├── css/
│   └── style.css      (custom styles, animations, components)
└── js/
    ├── data.js        (mock products, categories, reviews)
    ├── main.js        (shared header/footer/cart/auth/toast)
    ├── home.js        shop.js          product.js
    ├── cart.js        checkout.js      auth.js
    ├── profile.js     contact.js
```

## How to run
1. Drop your logo into `assets/hedons.jpeg`.
2. Open `index.html` in any modern browser. **No build step, no backend.**

> Live preview: `<your-preview-url>/hedons/index.html`

## Demo flow to try
1. Browse the home page → Click any category card.
2. Filter by size/color/price on the shop page.
3. Open a product → choose color/size → **Add to cart**.
4. Open the bag → apply coupon code **`SKY10`** for 10% off.
5. Hit checkout → fill the delivery form → Place order.
6. You're redirected to the **order confirmation** page.
7. Sign up at `signup.html` → revisit `profile.html` → view your orders & wishlist.

## State persistence (localStorage keys)
- `hedons_cart` — current bag contents
- `hedons_wishlist` — saved product IDs
- `hedons_user` — signed-in user object
- `hedons_users` — registered users
- `hedons_orders` — placed orders
- `hedons_last_order` — for the confirmation page

## See also
- `ELEMENTS.md` — 60+ documented HTML / CSS / JS elements & APIs used.
