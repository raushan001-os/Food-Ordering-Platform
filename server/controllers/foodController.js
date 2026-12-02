const FoodItem = require('../models/FoodItem');

// @desc    Get all food items (with optional search, category, available filters)
// @route   GET /api/foods
// @access  Public
const getFoods = async (req, res, next) => {
  try {
    const { search, category, available } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = { $regex: `^${category.trim()}$`, $options: 'i' };
    }

    if (available === 'true') {
      filter.isAvailable = true;
    } else if (available === 'false') {
      filter.isAvailable = false;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    const foods = await FoodItem.find(filter).sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    next(error);
  }
};

// @desc    Get food categories
// @route   GET /api/foods/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const dbCategories = await FoodItem.distinct('category');
    const merged = Array.from(new Set([...FoodItem.CATEGORIES, ...dbCategories])).sort();
    res.json(merged);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single food item details
// @route   GET /api/foods/:id
// @access  Public
const getFoodById = async (req, res, next) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    res.json(food);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new food item
// @route   POST /api/foods
// @access  Private/Admin
const createFood = async (req, res, next) => {
  try {
    const { name, category, price, image, description, isAvailable } = req.body;

    if (!name || !category || price === undefined || !description) {
      return res
        .status(400)
        .json({ message: 'Name, category, price, and description are required' });
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Price must be a valid non-negative number' });
    }

    const food = await FoodItem.create({
      name: name.trim(),
      category: category.trim(),
      price: numericPrice,
      image: image && image.trim() ? image.trim() : undefined,
      description: description.trim(),
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
    });

    res.status(201).json(food);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing food item
// @route   PUT /api/foods/:id
// @access  Private/Admin
const updateFood = async (req, res, next) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    const { name, category, price, image, description, isAvailable } = req.body;

    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: 'Name cannot be empty' });
      food.name = name.trim();
    }
    if (category !== undefined) {
      if (!category.trim()) return res.status(400).json({ message: 'Category cannot be empty' });
      food.category = category.trim();
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be a valid non-negative number' });
      }
      food.price = numericPrice;
    }
    if (image !== undefined) {
      food.image =
        image.trim() ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop';
    }
    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ message: 'Description cannot be empty' });
      }
      food.description = description.trim();
    }
    if (isAvailable !== undefined) {
      food.isAvailable = Boolean(isAvailable);
    }

    const updatedFood = await food.save();
    res.json(updatedFood);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a food item
// @route   DELETE /api/foods/:id
// @access  Private/Admin
const deleteFood = async (req, res, next) => {
  try {
    const food = await FoodItem.findById(req.params.id);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }

    await food.deleteOne();
    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFoods,
  getCategories,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
