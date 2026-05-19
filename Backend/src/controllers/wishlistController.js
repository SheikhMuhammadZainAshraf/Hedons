const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

async function getWishlist(req, res, next) {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
    res.json(wishlist || { user: req.user._id, products: [] });
  } catch (error) {
    next(error);
  }
}

async function addWishlistItem(req, res, next) {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $addToSet: { products: req.params.productId } },
      { new: true, upsert: true }
    ).populate('products');

    res.status(201).json(wishlist);
  } catch (error) {
    next(error);
  }
}

async function removeWishlistItem(req, res, next) {
  try {
    const wishlist = await Wishlist.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { products: req.params.productId } },
      { new: true, upsert: true }
    ).populate('products');

    res.json(wishlist);
  } catch (error) {
    next(error);
  }
}

module.exports = { getWishlist, addWishlistItem, removeWishlistItem };
