const Product = require('../models/Product');

function uploadUrl(req, filename) {
  return `${req.protocol}://${req.get('host')}/uploads/products/${filename}`;
}

async function getProducts(req, res, next) {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (category) filter.category = String(category).trim();
    if (search) filter.name = { $regex: String(search).trim().slice(0, 60), $options: 'i' };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Math.max(0, Number(minPrice));
      if (maxPrice) filter.price.$lte = Math.max(0, Number(maxPrice));
    }

    const sortMap = {
      newest: { createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { rating: -1 },
      featured: { isBestseller: -1, isNewArrival: -1 }
    };

    const products = await Product.find(filter).sort(sortMap[sort] || sortMap.featured);
    res.json(products);
  } catch (error) {
    next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(req.params.id);
    const product = isObjectId
      ? await Product.findById(req.params.id)
      : await Product.findOne({ legacyId: req.params.id });

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
}

async function uploadProductImage(req, res, next) {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Product image is required');
    }

    res.status(201).json({
      url: uploadUrl(req, req.file.filename),
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage
};
