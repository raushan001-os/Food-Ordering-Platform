const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./db');
const User = require('../models/User');
const FoodItem = require('../models/FoodItem');
const Order = require('../models/Order');

dotenv.config();

const sampleFoods = [
  {
    name: 'Margherita Pizza',
    category: 'Pizza',
    price: 299,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop',
    description: 'Classic stone-baked pizza topped with fresh tomato sauce, mozzarella cheese, and basil leaves.',
    isAvailable: true,
  },
  {
    name: 'Pepperoni Feast Pizza',
    category: 'Pizza',
    price: 399,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&auto=format&fit=crop',
    description: 'Loaded with crispy pepperoni slices, melted mozzarella, and signature herb tomato sauce.',
    isAvailable: true,
  },
  {
    name: 'Classic Cheese Burger',
    category: 'Burgers',
    price: 179,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop',
    description: 'Juicy grilled patty with cheddar cheese, crisp lettuce, tomatoes, and house burger sauce in a toasted bun.',
    isAvailable: true,
  },
  {
    name: 'Crispy Chicken Burger',
    category: 'Burgers',
    price: 219,
    image: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?w=600&auto=format&fit=crop',
    description: 'Golden fried chicken fillet with crunchy slaw, pickles, and spicy mayo.',
    isAvailable: true,
  },
  {
    name: 'Paneer Butter Masala',
    category: 'Indian',
    price: 269,
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop',
    description: 'Soft cottage cheese cubes simmered in a rich, creamy tomato and butter gravy.',
    isAvailable: true,
  },
  {
    name: 'Hyderabadi Veg Biryani',
    category: 'Indian',
    price: 249,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop',
    description: 'Fragrant basmati rice slow-cooked with spiced vegetables, saffron, and mint, served with raita.',
    isAvailable: true,
  },
  {
    name: 'Veg Hakka Noodles',
    category: 'Chinese',
    price: 189,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop',
    description: 'Wok-tossed noodles with crunchy bell peppers, cabbage, carrots, and soy-garlic sauce.',
    isAvailable: true,
  },
  {
    name: 'Creamy Alfredo Pasta',
    category: 'Pasta',
    price: 259,
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=600&auto=format&fit=crop',
    description: 'Penne pasta tossed in a velvety garlic parmesan cream sauce with sweet corn and herbs.',
    isAvailable: true,
  },
  {
    name: 'Greek Garden Salad',
    category: 'Salads',
    price: 169,
    image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&auto=format&fit=crop',
    description: 'Fresh cucumbers, cherry tomatoes, olives, and feta cheese with lemon olive oil dressing.',
    isAvailable: true,
  },
  {
    name: 'Chocolate Lava Cake',
    category: 'Desserts',
    price: 129,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop',
    description: 'Warm chocolate cake with a rich, gooey molten dark chocolate center.',
    isAvailable: true,
  },
  {
    name: 'Mango Smoothie',
    category: 'Beverages',
    price: 119,
    image: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&auto=format&fit=crop',
    description: 'Chilled blend of ripe Alphonso mangoes and creamy yogurt.',
    isAvailable: true,
  },
  {
    name: 'Cold Brew Iced Coffee',
    category: 'Beverages',
    price: 139,
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop',
    description: 'Smooth 16-hour cold brewed coffee served over ice with a hint of vanilla.',
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Order.deleteMany({});
    await FoodItem.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@foodexpress.com',
      password: 'password123',
      role: 'admin',
      phone: '9876543210',
      address: 'FoodExpress HQ, MG Road, Bengaluru',
    });

    const user = await User.create({
      name: 'Demo Customer',
      email: 'user@foodexpress.com',
      password: 'password123',
      role: 'user',
      phone: '9123456780',
      address: '42 Green Park Avenue, Indiranagar, Bengaluru',
    });

    const createdFoods = await FoodItem.insertMany(sampleFoods);

    // Create one sample order for demo customer
    await Order.create({
      user: user._id,
      items: [
        {
          foodItem: createdFoods[0]._id,
          name: createdFoods[0].name,
          price: createdFoods[0].price,
          image: createdFoods[0].image,
          quantity: 1,
        },
        {
          foodItem: createdFoods[9]._id,
          name: createdFoods[9].name,
          price: createdFoods[9].price,
          image: createdFoods[9].image,
          quantity: 2,
        },
      ],
      totalAmount: createdFoods[0].price + createdFoods[9].price * 2,
      deliveryAddress: user.address,
      phone: user.phone,
      status: 'Confirmed',
      orderDate: new Date(),
    });

    console.log('Database seeded successfully!');
    console.log(`Admin login: ${admin.email} / password123`);
    console.log(`User login:  ${user.email} / password123`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
