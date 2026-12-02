const User = require('../models/User');
const FoodItem = require('../models/FoodItem');

const formatCartResponse = async (userId) => {
  const user = await User.findById(userId).populate('cart.foodItem');
  if (!user) return { items: [], totalItems: 0, totalAmount: 0 };

  // Filter out any food items that may have been deleted by an admin
  const validCartItems = user.cart.filter((entry) => entry.foodItem !== null);
  if (validCartItems.length !== user.cart.length) {
    user.cart = validCartItems.map((entry) => ({
      foodItem: entry.foodItem._id,
      quantity: entry.quantity,
    }));
    await user.save();
  }

  const items = validCartItems.map((entry) => ({
    foodItem: entry.foodItem,
    quantity: entry.quantity,
  }));

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.foodItem.price * item.quantity,
    0
  );

  return { items, totalItems, totalAmount };
};

// @desc    Get current user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cartData = await formatCartResponse(req.user._id);
    res.json(cartData);
  } catch (error) {
    next(error);
  }
};

// @desc    Add food item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { foodItemId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!foodItemId) {
      return res.status(400).json({ message: 'foodItemId is required' });
    }
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const food = await FoodItem.findById(foodItemId);
    if (!food) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    if (!food.isAvailable) {
      return res.status(400).json({ message: 'This food item is currently unavailable' });
    }

    const user = await User.findById(req.user._id);
    const existingIndex = user.cart.findIndex(
      (item) => item.foodItem.toString() === foodItemId
    );

    if (existingIndex > -1) {
      user.cart[existingIndex].quantity += qty;
    } else {
      user.cart.push({ foodItem: foodItemId, quantity: qty });
    }

    await user.save();
    const cartData = await formatCartResponse(req.user._id);
    res.json(cartData);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:foodItemId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { foodItemId } = req.params;
    const qty = Number(req.body.quantity);

    if (Number.isNaN(qty) || !Number.isInteger(qty)) {
      return res.status(400).json({ message: 'Quantity must be an integer' });
    }

    const user = await User.findById(req.user._id);
    const existingIndex = user.cart.findIndex(
      (item) => item.foodItem.toString() === foodItemId
    );

    if (existingIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (qty <= 0) {
      user.cart.splice(existingIndex, 1);
    } else {
      user.cart[existingIndex].quantity = qty;
    }

    await user.save();
    const cartData = await formatCartResponse(req.user._id);
    res.json(cartData);
  } catch (error) {
    next(error);
  }
};

// @desc    Remove single item from cart
// @route   DELETE /api/cart/:foodItemId
// @access  Private
const removeCartItem = async (req, res, next) => {
  try {
    const { foodItemId } = req.params;
    const user = await User.findById(req.user._id);

    user.cart = user.cart.filter(
      (item) => item.foodItem.toString() !== foodItemId
    );

    await user.save();
    const cartData = await formatCartResponse(req.user._id);
    res.json(cartData);
  } catch (error) {
    next(error);
  }
};

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();
    res.json({ items: [], totalItems: 0, totalAmount: 0 });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
