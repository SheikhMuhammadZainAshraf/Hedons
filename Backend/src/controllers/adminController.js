const Cart = require('../models/Cart');
const ContactMessage = require('../models/ContactMessage');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Wishlist = require('../models/Wishlist');

function moneyTotal(orders) {
  return orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
}

function dateKey(date) {
  return new Date(date).toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

async function getDashboard(req, res, next) {
  try {
    const [products, users, orders, messages] = await Promise.all([
      Product.find().sort({ createdAt: -1 }),
      User.find().select('-password').sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }).limit(50),
      ContactMessage.find().sort({ createdAt: -1 }).limit(8)
    ]);

    const allOrders = await Order.find().sort({ createdAt: -1 });
    const pendingOrders = allOrders.filter((order) => order.status === 'pending').length;
    const lowStockAll = products.filter((product) => Number(product.stock || 0) <= 10);
    const lowStock = lowStockAll.slice(0, 6);

    res.json({
      metrics: {
        products: products.length,
        users: users.length,
        orders: allOrders.length,
        revenue: moneyTotal(allOrders),
        pendingOrders,
        lowStock: lowStockAll.length
      },
      recentOrders: orders.slice(0, 8),
      recentUsers: users.slice(0, 6),
      lowStock,
      messages
    });
  } catch (error) {
    next(error);
  }
}

async function getReports(req, res, next) {
  try {
    const [orders, products, users] = await Promise.all([
      Order.find().sort({ createdAt: 1 }),
      Product.find(),
      User.find().select('-password')
    ]);

    const monthlyMap = new Map();
    orders.forEach((order) => {
      const key = dateKey(order.createdAt);
      const current = monthlyMap.get(key) || { label: key, revenue: 0, orders: 0 };
      if (order.status !== 'cancelled') current.revenue += Number(order.total || 0);
      current.orders += 1;
      monthlyMap.set(key, current);
    });

    const statusCounts = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => ({
      status,
      count: orders.filter((order) => order.status === status).length
    }));

    const categoryMap = new Map();
    products.forEach((product) => {
      const current = categoryMap.get(product.category) || { category: product.category, products: 0, stock: 0 };
      current.products += 1;
      current.stock += Number(product.stock || 0);
      categoryMap.set(product.category, current);
    });

    const topProducts = new Map();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const current = topProducts.get(item.name) || { name: item.name, qty: 0, revenue: 0 };
        current.qty += Number(item.qty || 0);
        current.revenue += Number(item.price || 0) * Number(item.qty || 0);
        topProducts.set(item.name, current);
      });
    });

    res.json({
      monthlySales: [...monthlyMap.values()].slice(-8),
      statusCounts,
      categoryInventory: [...categoryMap.values()],
      topProducts: [...topProducts.values()].sort((a, b) => b.qty - a.qty).slice(0, 8),
      summary: {
        revenue: moneyTotal(orders),
        averageOrder: orders.length ? Math.round(moneyTotal(orders) / orders.length) : 0,
        customers: users.filter((user) => user.role === 'customer').length,
        admins: users.filter((user) => user.role === 'admin').length
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getUsers(req, res, next) {
  try {
    const search = String(req.query.search || '').trim();
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    if (req.query.role) filter.role = req.query.role;
    if (req.query.status) filter.status = req.query.status;

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const { name, phone, role, status } = req.body;
    const update = {};

    if (name !== undefined) update.name = String(name).trim();
    if (phone !== undefined) update.phone = String(phone).trim();
    if (role !== undefined) update.role = role;
    if (status !== undefined) update.status = status;

    if (req.params.id === req.user._id.toString() && (role || status)) {
      res.status(400);
      throw new Error('You cannot change your own admin role or status');
    }

    const user = await User.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    }).select('-password');

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.id === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own admin account');
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    await Promise.all([
      Cart.deleteMany({ user: user._id }),
      Wishlist.deleteMany({ user: user._id })
    ]);

    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
}

async function getOrders(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const orders = await Order.find(filter).populate('user', 'name email role status').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function updateOrder(req, res, next) {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    ).populate('user', 'name email role status');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function getMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    next(error);
  }
}

async function updateMessage(req, res, next) {
  try {
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }

    res.json(message);
  } catch (error) {
    next(error);
  }
}

async function deleteMessage(req, res, next) {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);
    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }
    res.json({ message: 'Message deleted' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDashboard,
  getReports,
  getUsers,
  updateUser,
  deleteUser,
  getOrders,
  updateOrder,
  getMessages,
  updateMessage,
  deleteMessage
};
