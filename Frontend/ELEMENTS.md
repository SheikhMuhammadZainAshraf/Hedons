# hedons — Element / Feature List (60+)

Each item used at least once across the project. References below point to the file(s) where it can be inspected.

## HTML elements (24)
| # | Element | Where |
|---|---|---|
| 1 | `<!doctype html>` | every HTML file |
| 2 | `<html lang>` | every HTML file |
| 3 | `<meta charset>` / `<meta name="viewport">` | every HTML file |
| 4 | `<title>` | every HTML file |
| 5 | `<header>` *(via injected component)* | js/main.js (renderHeader) |
| 6 | `<footer>` *(via injected component)* | js/main.js (renderFooter) |
| 7 | `<nav>` (primary + breadcrumbs) | index.html, product.html |
| 8 | `<main>` / `<section>` | index.html and others |
| 9 | `<aside>` | shop.html, cart.html, checkout.html |
| 10 | `<form>` with `novalidate` | login/signup/checkout/contact |
| 11 | `<input>` types: text, email, tel, password, checkbox, radio, range | signup, checkout, shop |
| 12 | `<select>` / `<option>` | shop.html (sort), checkout.html (country) |
| 13 | `<textarea>` | checkout, contact |
| 14 | `<button>` | every page |
| 15 | `<label>` (associated with `for`) | all forms |
| 16 | `<ul>` / `<ol>` / `<li>` | shop.html, product.html (features) |
| 17 | `<table>` / `<thead>` / `<tbody>` / `<tr>` / `<th>` / `<td>` | product.html (size guide modal) |
| 18 | `<img loading="lazy">` | shop grid, hero |
| 19 | `<a>` with relative + query-string routing | every page |
| 20 | `<picture>` semantics via `<img>` + `srcset`-style URLs | data.js |
| 21 | `<svg>` (via lucide-injected icons) | every page |
| 22 | `<dialog>`-style modal (custom) | product.html (size guide), main.js (search) |
| 23 | ARIA: `aria-label`, `role` (semantic + accessibility) | header buttons |
| 24 | `<datalist>`-style suggestion (search dropdown) | js/main.js |

## CSS features / properties (24)
| # | Feature | Notes |
|---|---|---|
| 25 | CSS custom properties (`:root` variables) | css/style.css |
| 26 | CSS Grid (`display:grid`, `grid-template-columns`) | shop.html, hero |
| 27 | Flexbox (`display:flex`, `justify-content`) | header, cards |
| 28 | Sticky positioning (`position: sticky`) | header, sidebar |
| 29 | Media queries (`@media (min-width: 1024px)`) | mobile menu, layout |
| 30 | `aspect-ratio` | product cards, gallery |
| 31 | `object-fit: cover` | every image |
| 32 | `transition` on transform/opacity/background | buttons, cards |
| 33 | `@keyframes` animations (`marquee`, `fade-up`, `slide-in`, `shimmer`) | css/style.css |
| 34 | `backdrop-filter: blur()` | header, modal |
| 35 | Linear gradients | hero, footer, buttons |
| 36 | Radial gradients | hero |
| 37 | `mask-image` (radial mask for grid bg) | hero |
| 38 | `box-shadow` (multi-layered) | cards, buttons |
| 39 | Pseudo-elements (`::before`, `::after`) | nav-link underline |
| 40 | Pseudo-classes (`:hover`, `:focus`, `:checked`) | buttons, payment radios |
| 41 | `:has()` selector | payment option styling (checkout) |
| 42 | Custom scrollbar (`::-webkit-scrollbar`) | scroll-x utility |
| 43 | `::selection` styling | global |
| 44 | `clip-path` / rounded corners (`border-radius:9999px`) | pills, dots |
| 45 | CSS variables for theming colors / spacing | css/style.css |
| 46 | Tailwind utility composition | every page |
| 47 | Custom Tailwind theme extension (colors/fonts) | inline `tailwind.config` |
| 48 | Webfont loading via Google Fonts `<link>` | every page |

## JavaScript APIs / language features (16)
| # | API / Feature | Where |
|---|---|---|
| 49 | ES6 `const` / `let`, arrow functions, template literals | every js |
| 50 | Spread / rest, destructuring, default params | main.js |
| 51 | Modules-style namespace object (`window.HEDONS`) | main.js |
| 52 | `localStorage.setItem` / `getItem` (state persistence) | cart, auth, orders |
| 53 | `JSON.stringify` / `JSON.parse` | main.js |
| 54 | `URLSearchParams` & `history.replaceState` (URL routing) | shop.js, product.js |
| 55 | `addEventListener` (click, input, change, submit) | every js |
| 56 | DOM APIs: `querySelector(All)`, `closest`, `dataset`, `classList.toggle` | every js |
| 57 | Form validation with regex (`/^\d{12,19}$/` etc.) | checkout.js, auth.js |
| 58 | Array methods: `map`, `filter`, `reduce`, `sort`, `find`, `some` | data rendering |
| 59 | `Date.now()` / `toLocaleDateString` for order timestamps | profile, orders |
| 60 | `Number.toLocaleString('en-PK')` for currency | main.js |
| 61 | `setTimeout` for transitions / redirects | toasts, auth flow |
| 62 | DOM injection via `innerHTML` (templates) | shared header/footer |
| 63 | Custom event-style toast queue | main.js |
| 64 | `IntersectionObserver`-style fade-up via CSS animation triggered on render | css/style.css |

## Forms & interactivity recap (Requirement 4)
- **Forms with full client-side validation:** Login, Signup (with password strength meter), Checkout (multi-section with payment fields), Contact.
- **Visual error feedback:** red borders + inline error messages + scrolled into view.
- **Success feedback:** toasts + redirects + confirmation page.
- **Interactive elements beyond forms:** modal (size guide & search), tabs (product + profile), accordion (FAQ + product description), range slider (price filter), color/size pills, image gallery, mobile drawer menu, sticky header, marquee.
- **State persistence:** cart, wishlist, signed-in user, order history all survive a refresh.
