const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Category = require('../src/models/Category');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Wishlist = require('../src/models/Wishlist');
const Order = require('../src/models/Order');
const ContactMessage = require('../src/models/ContactMessage');

dotenv.config();

function loadFrontendProducts() {
  const dataPath = path.join(__dirname, '..', '..', 'Frontend', 'src', 'data.jsx');
  const source = fs.readFileSync(dataPath, 'utf8');
  const sandbox = {
    window: {},
    console
  };

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: 'data.js' });

  return {
    categories: sandbox.window.HEDONS_DATA.CATEGORIES.map((category, index) => ({
      ...category,
      showInNav: true,
      isActive: true,
      sortOrder: index + 1
    })),
    products: sandbox.window.HEDONS_DATA.PRODUCTS.map(({ id, isNew, ...product }) => ({
      ...product,
      legacyId: id,
      isNewArrival: Boolean(isNew)
    }))
  };
}

async function seed() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI is missing in .env');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected for seeding');

  await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({}),
    ContactMessage.deleteMany({})
  ]);

  const { categories, products } = loadFrontendProducts();
  await Category.insertMany(categories);
  await Product.insertMany(products);

  await User.create([
    {
      name: 'Hedons Admin',
      email: 'sheikhmuhamadzain@gmail.com',
      phone: '03000000000',
      password: 'zainayanhedons',
      role: 'admin'
    },
    {
      name: 'Test Customer',
      email: 'customer@hedons.com',
      phone: '03111111111',
      password: 'customer123',
      role: 'customer'
    }
  ]);

  console.log(`Seeded ${products.length} products`);
  console.log('Admin login: sheikhmuhamadzain@gmail.com / zainayanhedons');
  console.log('Customer login: customer@hedons.com / customer123');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
