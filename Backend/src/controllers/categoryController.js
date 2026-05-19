const Category = require('../models/Category');
const Product = require('../models/Product');

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function displayName(slug) {
  const known = {
    shirts: 'Shirts',
    'formal-shirts': 'Formal Shirts',
    't-shirts': 'T-Shirts',
    pants: 'Pants',
    trousers: 'Trousers',
    accessories: 'Accessories'
  };
  if (known[slug]) return known[slug];

  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

async function productCounts() {
  const rows = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]);
  return new Map(rows.map((row) => [row._id, row.count]));
}

async function categoryFallback(counts) {
  return [...counts.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([slug, count], index) => ({
      _id: slug,
      name: displayName(slug),
      slug,
      tagline: 'Every piece in the hedons line.',
      image: '',
      showInNav: true,
      isActive: true,
      sortOrder: index + 1,
      productCount: count
    }));
}

function categoryPayload(body) {
  const name = String(body.name || '').trim();
  const slug = slugify(body.slug || name);

  if (!name) {
    throw badRequest('Category name is required');
  }

  if (!slug) {
    throw badRequest('Category slug is required');
  }

  return {
    name,
    slug,
    tagline: String(body.tagline || 'Every piece in the hedons line.').trim(),
    image: String(body.image || '').trim(),
    showInNav: body.showInNav !== false,
    isActive: body.isActive !== false,
    sortOrder: Number(body.sortOrder || 0)
  };
}

async function getCategories(req, res, next) {
  try {
    const counts = await productCounts();
    const [totalCategories, categories] = await Promise.all([
      Category.countDocuments(),
      Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean()
    ]);

    const source = totalCategories ? categories : await categoryFallback(counts);
    res.json(source.map((category) => ({
      ...category,
      productCount: counts.get(category.slug) || category.productCount || 0
    })));
  } catch (error) {
    next(error);
  }
}

async function getAdminCategories(req, res, next) {
  try {
    const counts = await productCounts();
    let categories = await Category.find()
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    if (!categories.length && counts.size) {
      const defaults = await categoryFallback(counts);
      await Category.insertMany(defaults.map(({ _id, productCount, ...category }) => category), { ordered: false });
      categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    }

    const source = categories.length ? categories : await categoryFallback(counts);

    res.json(source.map((category) => ({
      ...category,
      productCount: counts.get(category.slug) || category.productCount || 0
    })));
  } catch (error) {
    next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const category = await Category.create(categoryPayload(req.body));
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const payload = categoryPayload(req.body);
    const category = await Category.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });

    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    res.json(category);
  } catch (error) {
    next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found');
    }

    const productsUsingCategory = await Product.countDocuments({ category: category.slug });
    if (productsUsingCategory > 0) {
      res.status(400);
      throw new Error('Move or edit products in this category before deleting it. You can hide it from the navbar instead.');
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
