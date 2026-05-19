const Cart = require('../models/Cart');
const Order = require('../models/Order');

function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

function cardBrand(number) {
  if (/^4/.test(number)) return 'Visa';
  if (/^5[1-5]/.test(number) || /^2[2-7]/.test(number)) return 'Mastercard';
  if (/^3[47]/.test(number)) return 'American Express';
  return 'Card';
}

function isValidExpiry(expiry) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiry || ''));
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  return new Date(year, month, 0, 23, 59, 59) >= new Date();
}

function buildPaymentDetails(paymentMethod, paymentDetails = {}) {
  if (!['cod', 'card', 'bank'].includes(paymentMethod)) {
    const error = new Error('Unsupported payment method');
    error.statusCode = 400;
    throw error;
  }

  if (paymentMethod === 'card') {
    const number = digits(paymentDetails.cardNumber);
    const cvv = digits(paymentDetails.cvv);

    if (!paymentDetails.cardholder || number.length < 13 || !isValidExpiry(paymentDetails.expiry) || !/^\d{3,4}$/.test(cvv)) {
      const error = new Error('Valid card details are required');
      error.statusCode = 400;
      throw error;
    }

    return {
      cardholder: paymentDetails.cardholder.trim(),
      brand: cardBrand(number),
      last4: number.slice(-4),
      expiry: paymentDetails.expiry
    };
  }

  if (paymentMethod === 'bank') {
    if (!paymentDetails.bankReference || paymentDetails.bankReference.trim().length < 3) {
      const error = new Error('Bank transfer reference is required');
      error.statusCode = 400;
      throw error;
    }
    return { bankReference: paymentDetails.bankReference.trim() };
  }

  return {};
}

async function createOrder(req, res, next) {
  try {
    const { customer, paymentMethod = 'cod', paymentDetails } = req.body;
    const requiredCustomerFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'zip'];
    if (!customer || requiredCustomerFields.some((field) => !String(customer[field] || '').trim())) {
      res.status(400);
      throw new Error('Complete customer details are required');
    }

    const safePaymentDetails = buildPaymentDetails(paymentMethod, paymentDetails);
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Cart is empty');
    }

    const items = cart.items.map((item) => {
      if (!item.product) {
        res.status(400);
        throw new Error('Cart contains a product that no longer exists');
      }

      if (item.product.stock < item.qty) {
        res.status(400);
        throw new Error(`${item.product.name} does not have enough stock`);
      }

      return {
        product: item.product._id,
        name: item.product.name,
        image: item.product.images[0],
        price: item.product.price,
        qty: item.qty,
        size: item.size,
        color: item.color
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= 5000 ? 0 : 250;

    const order = await Order.create({
      user: req.user._id,
      customer,
      items,
      paymentMethod,
      paymentDetails: safePaymentDetails,
      subtotal,
      shipping,
      total: subtotal + shipping
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (order.user?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not allowed to view this order');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrder, getMyOrders, getOrder, updateOrderStatus };
