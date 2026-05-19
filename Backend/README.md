# Hedons Backend

Node.js, Express.js, and MongoDB backend for the Hedons ecommerce project.

## Course outline coverage

- Node.js server environment
- Express.js routes and middleware
- MongoDB connection through Mongoose
- CRUD structure for products
- JWT authentication for users
- Cart, wishlist, order, and contact APIs

## Setup

```bash
npm install
```

Create or update `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hedons
JWT_SECRET=replace_this_with_a_long_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://127.0.0.1:5500
```

Run in development:

```bash
npm run dev
```

Run normally:

```bash
npm start
```

## Main API routes

```txt
POST   /api/auth/signup
POST   /api/auth/login
GET    /api/auth/me

GET    /api/products
GET    /api/products/:id
POST   /api/products
PUT    /api/products/:id
DELETE /api/products/:id

GET    /api/cart
POST   /api/cart
PUT    /api/cart/:itemId
DELETE /api/cart/:itemId

GET    /api/wishlist
POST   /api/wishlist/:productId
DELETE /api/wishlist/:productId

POST   /api/orders
GET    /api/orders/my-orders
GET    /api/orders/:id

POST   /api/contact
GET    /api/contact
```

Admin-only routes require a logged-in user with `role: "admin"`.
