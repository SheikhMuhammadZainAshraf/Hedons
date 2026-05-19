const Cart = require('../models/Cart');
const Product = require('../models/Product');

function normalizeQty(value) {
  const qty = Number(value);
  if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
    const error = new Error('Quantity must be between 1 and 99');
    error.statusCode = 400;
    throw error;
  }
  return qty;
}

async function getCart(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json(cart || { user: req.user._id, items: [] });
  } catch (error) {
    next(error);
  }
}

async function addCartItem(req, res, next) {
  try {
    const { product, qty = 1, size = 'M', color = '' } = req.body;
    const qtyNumber = normalizeQty(qty);
    const dbProduct = await Product.findById(product);

    if (!dbProduct) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (dbProduct.sizes.length && !dbProduct.sizes.includes(size)) {
      res.status(400);
      throw new Error('Selected size is not available for this product');
    }

    if (color && dbProduct.colors.length && !dbProduct.colors.some((item) => item.name === color)) {
      res.status(400);
      throw new Error('Selected color is not available for this product');
    }

    if (dbProduct.stock < qtyNumber) {
      res.status(400);
      throw new Error('Not enough stock available');
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const existing = cart.items.find((item) =>
      item.product.toString() === product &&
      item.size === size &&
      item.color === color
    );

    if (existing) {
      if (dbProduct.stock < existing.qty + qtyNumber) {
        res.status(400);
        throw new Error('Not enough stock available');
      }
      existing.qty += qtyNumber;
    } else {
      cart.items.push({ product, qty: qtyNumber, size, color });
    }

    await cart.save();
    await cart.populate('items.product');
    res.status(201).json(cart);
  } catch (error) {
    next(error);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const qty = normalizeQty(req.body.qty);
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    const item = cart.items.id(req.params.itemId);
    if (!item) {
      res.status(404);
      throw new Error('Cart item not found');
    }

    const product = await Product.findById(item.product);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (product.stock < qty) {
      res.status(400);
      throw new Error('Not enough stock available');
    }

    item.qty = qty;
    await cart.save();
    await cart.populate('items.product');
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
    await cart.save();
    await cart.populate('items.product');
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function clearCart(req, res, next) {
  try {
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [] },
      { new: true, upsert: true }
    );
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

module.exports = { getCart, addCartItem, updateCartItem, removeCartItem, clearCart };
