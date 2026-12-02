const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const User = require('../models/User');

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private
const placeOrder = async (req, res, next) => {
  try {
    const { deliveryAddress, phone, items } = req.body;

    if (!deliveryAddress || !deliveryAddress.trim()) {
      return res.status(400).json({ message: 'Delivery address is required' });
    }

    const user = await User.findById(req.user._id);
    const requestedItems =
      Array.isArray(items) && items.length > 0
        ? items
        : user.cart.map((c) => ({
            foodItemId: c.foodItem.toString(),
            quantity: c.quantity,
          }));

    if (!requestedItems || requestedItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const entry of requestedItems) {
      const foodId = entry.foodItemId || entry.foodItem;
      const qty = Number(entry.quantity);

      if (!foodId || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Invalid item or quantity in order' });
      }

      const food = await FoodItem.findById(foodId);
      if (!food) {
        return res.status(404).json({ message: 'One or more food items no longer exist' });
      }
      if (!food.isAvailable) {
        return res
          .status(400)
          .json({ message: `"${food.name}" is currently unavailable` });
      }

      orderItems.push({
        foodItem: food._id,
        name: food.name,
        price: food.price,
        image: food.image,
        quantity: qty,
      });

      totalAmount += food.price * qty;
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      deliveryAddress: deliveryAddress.trim(),
      phone: phone ? phone.trim() : user.phone || '',
      status: 'Pending',
      orderDate: new Date(),
    });

    // Clear user's stored cart after placing the order
    user.cart = [];
    await user.save();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's order history
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ orderDate: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private (owner or admin)
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'All') {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ orderDate: -1 });

    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !Order.STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${Order.STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get basic admin dashboard summary counts
// @route   GET /api/orders/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res, next) => {
  try {
    const [totalFoods, availableFoods, orders] = await Promise.all([
      FoodItem.countDocuments(),
      FoodItem.countDocuments({ isAvailable: true }),
      Order.find({}, 'status totalAmount'),
    ]);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      totalFoods,
      availableFoods,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getAdminStats,
};
