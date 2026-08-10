const MenuItem = require('../models/MenuItem');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activityHelper');

// GET /api/menu  (public, supports search + filters + pagination)
const getMenu = asyncHandler(async (req, res) => {
  const { search, category, priceMin, priceMax, availability, rating, sort, page = 1, limit = 12 } = req.query;

  const query = {};

  // Text search across name / description / category
  if (search && search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
      { category: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  if (category && category !== 'All') query.category = category;

  if (priceMin !== undefined && priceMin !== '') query.price = { $gte: Number(priceMin) };
  if (priceMax !== undefined && priceMax !== '') {
    query.price = { ...(query.price || {}), $lte: Number(priceMax) };
  }

  if (availability !== undefined && availability !== '') {
    query.availability = availability === 'true';
  }

  if (rating !== undefined && rating !== '' && Number(rating) > 0) {
    query.rating = { $gte: Number(rating) };
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    name: { name: 1 },
  };
  const sortBy = sortOptions[sort] || { createdAt: -1 };

  const total = await MenuItem.countDocuments(query);
  const items = await MenuItem.find(query).sort(sortBy).limit(Number(limit)).skip((Number(page) - 1) * Number(limit));

  res.json({
    success: true,
    items,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  });
});

// GET /api/menu/categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await MenuItem.distinct('category');
  res.json({ success: true, categories });
});

// GET /api/menu/:id
const getMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }
  res.json({ success: true, item });
});

// POST /api/menu  (admin)
const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, price, category, ingredients, availability, preparationTime, rating } = req.body;

  if (!name || !description || price === undefined || !category) {
    return res.status(400).json({ message: 'Name, description, price and category are required.' });
  }
  if (Number(price) < 0) {
    return res.status(400).json({ message: 'Price cannot be negative.' });
  }

  const image =
    (req.file && `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`) ||
    req.body.image ||
    '';

  const item = await MenuItem.create({
    name,
    description,
    price: Number(price),
    category,
    image,
    ingredients: Array.isArray(ingredients)
      ? ingredients
      : ingredients
        ? ingredients.split(',').map((i) => i.trim()).filter(Boolean)
        : [],
    availability: availability === 'false' ? false : Boolean(availability),
    preparationTime: Number(preparationTime) || 20,
    rating: Number(rating) || 0,
  });

  await logActivity({
    type: 'menu',
    action: 'Menu item added',
    description: `${item.name} was added to the menu`,
    user: req.user._id,
  });

  res.status(201).json({ success: true, message: 'Menu item created.', item });
});

// PUT /api/menu/:id  (admin)
const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }

  const { name, description, price, category, ingredients, availability, preparationTime, rating } = req.body;

  if (name !== undefined) item.name = name;
  if (description !== undefined) item.description = description;
  if (price !== undefined) item.price = Number(price);
  if (category !== undefined) item.category = category;
  if (preparationTime !== undefined) item.preparationTime = Number(preparationTime);
  if (rating !== undefined) item.rating = Number(rating);
  if (availability !== undefined) item.availability = availability === 'false' ? false : Boolean(availability);

  if (ingredients !== undefined) {
    item.ingredients = Array.isArray(ingredients)
      ? ingredients
      : ingredients.split(',').map((i) => i.trim()).filter(Boolean);
  }

  // Prefer an uploaded file, fall back to provided URL, else keep existing
  if (req.file) {
    item.image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  } else if (req.body.image && req.body.image !== item.image) {
    item.image = req.body.image;
  }

  await item.save();

  await logActivity({
    type: 'menu',
    action: 'Menu item updated',
    description: `${item.name} was updated`,
    user: req.user._id,
  });

  res.json({ success: true, message: 'Menu item updated.', item });
});

// DELETE /api/menu/:id  (admin)
const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ message: 'Menu item not found.' });
  }

  await item.deleteOne();

  await logActivity({
    type: 'menu',
    action: 'Menu item removed',
    description: `${item.name} was removed from the menu`,
    user: req.user._id,
  });

  res.json({ success: true, message: 'Menu item deleted.' });
});

module.exports = {
  getMenu,
  getCategories,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
