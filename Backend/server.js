const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./src/config/db');
const adminRoutes = require('./src/routes/adminRoutes');
const authRoutes = require('./src/routes/authRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const productRoutes = require('./src/routes/productRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const wishlistRoutes = require('./src/routes/wishlistRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const contactRoutes = require('./src/routes/contactRoutes');
const { notFound, errorHandler } = require('./src/middleware/errorMiddleware');
const { corsOptions, securityHeaders, createRateLimiter } = require('./src/middleware/securityMiddleware');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);
app.use(cors(corsOptions()));
app.use(createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 500 }));
app.use(express.json({ limit: '25kb' }));
app.use(express.urlencoded({ extended: true, limit: '25kb' }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  index: false,
  maxAge: '7d'
}));

app.get('/', (req, res) => {
  res.json({
    message: 'Hedons API is running',
    courseTopics: ['Node.js', 'Express.js', 'MongoDB', 'CRUD', 'JWT authentication']
  });
});

app.use('/api/auth', createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 30, message: 'Too many authentication attempts, please try again later' }), authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', createRateLimiter({ windowMs: 15 * 60 * 1000, limit: 20, message: 'Too many contact requests, please try again later' }), contactRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
