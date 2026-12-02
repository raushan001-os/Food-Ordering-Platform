# FoodExpress — MERN Stack Food Ordering Platform

A simple, practical, and interview-friendly **Food Ordering Platform** built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js). Customers can browse food items, search and filter by category, view item details, manage their cart, place orders, and track order statuses. Admins can add, edit, and delete food items and update customer order statuses.

---

## Features

### User Features
- User registration and login with **JWT-based authentication**
- Browse available food items on the Home and Menu pages
- Search food items by name, category, or description
- Filter food items by category
- View full food item details and availability
- Add food items to cart, update quantities, and remove items (synced with MongoDB when logged in)
- Place Cash-on-Delivery orders with delivery address and phone
- View order history and track real-time order status (`Pending`, `Confirmed`, `Preparing`, `Out for Delivery`, `Delivered`, `Cancelled`)
- View and update user profile details

### Admin Features
- Admin login with role-based access control (`role: 'admin'`)
- Admin dashboard with summary counts (total foods, orders, pending orders, revenue)
- Add, edit, toggle availability, and delete food items
- View all customer orders, filter by status, and update order statuses

---

## Tech Stack

- **Frontend:** React.js (Create React App), React Router DOM, Axios, HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database:** MongoDB with Mongoose

---

## Project Structure

```text
food-ordering-platform/
├── client/                     # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js        # Axios instance with JWT interceptor
│   │   ├── components/
│   │   │   ├── FoodCard.js
│   │   │   ├── Footer.js
│   │   │   ├── Navbar.js
│   │   │   ├── ProtectedRoute.js
│   │   │   └── StatusBadge.js
│   │   ├── context/
│   │   │   ├── AuthContext.js  # Authentication state & actions
│   │   │   └── CartContext.js  # Cart state & API/guest sync
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── FoodMenu.js
│   │   │   ├── FoodDetails.js
│   │   │   ├── Cart.js
│   │   │   ├── Checkout.js
│   │   │   ├── MyOrders.js
│   │   │   ├── Profile.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── ManageFood.js
│   │   │   └── ManageOrders.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── server/                     # Node.js + Express backend
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── seed.js             # Sample users, foods & order seeder
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── foodController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect & adminOnly middleware
│   │   └── errorMiddleware.js  # 404 & central error handling
│   ├── models/
│   │   ├── User.js
│   │   ├── FoodItem.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── foodRoutes.js
│   │   └── orderRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Installation Steps

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Clone / Open Project
```bash
cd food-ordering-platform
```

### 2. Setup Backend
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` if needed, then seed initial sample data:
```bash
npm run seed
```

### 3. Setup Frontend
```bash
cd ../client
npm install
cp .env.example .env
```

---

## Environment Variables

### `server/.env`
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/food_ordering_db
JWT_SECRET=food_ordering_super_secret_key_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### `client/.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## How to Run

### Run Backend
```bash
cd server
npm run dev
# or
npm start
```
The API server runs on `http://localhost:5000`.

### Run Frontend
```bash
cd client
npm start
```
The React app opens on `http://localhost:3000`.

---

## Demo Credentials (Seeded)

- **Admin Account:** `admin@foodexpress.com` / `password123`
- **Customer Account:** `user@foodexpress.com` / `password123`

---

## API Overview

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new customer
- `POST /api/auth/login` — Login user or admin and receive JWT
- `GET /api/auth/profile` — Get logged-in user profile *(Protected)*
- `PUT /api/auth/profile` — Update user profile *(Protected)*

### Food Items (`/api/foods`)
- `GET /api/foods` — List food items (supports `?search=`, `?category=`, `?available=true`)
- `GET /api/foods/categories` — Get food categories
- `GET /api/foods/:id` — Get food item details
- `POST /api/foods` — Add new food item *(Admin)*
- `PUT /api/foods/:id` — Update food item *(Admin)*
- `DELETE /api/foods/:id` — Delete food item *(Admin)*

### Cart (`/api/cart`)
- `GET /api/cart` — Get logged-in user's cart *(Protected)*
- `POST /api/cart` — Add item to cart *(Protected)*
- `PUT /api/cart/:foodItemId` — Update item quantity *(Protected)*
- `DELETE /api/cart/:foodItemId` — Remove item from cart *(Protected)*
- `DELETE /api/cart` — Clear cart *(Protected)*

### Orders (`/api/orders`)
- `POST /api/orders` — Place a new order *(Protected)*
- `GET /api/orders/my-orders` — Get logged-in user's order history *(Protected)*
- `GET /api/orders/:id` — Get single order details *(Owner or Admin)*
- `GET /api/orders` — Get all orders, supports `?status=` *(Admin)*
- `PUT /api/orders/:id/status` — Update order status *(Admin)*
- `GET /api/orders/admin/stats` — Get admin summary statistics *(Admin)*

---

## Testing Workflow

1. **Register user:** Open `/register`, create a new account, and verify redirect to `/menu`.
2. **Login:** Log out and log back in on `/login` using your credentials.
3. **Browse food:** View featured items on `/` and all items on `/menu`.
4. **Search/filter food:** Search by keyword (e.g., `"Pizza"`) and click category tabs.
5. **Add food to cart:** Click **Add to Cart** on a card or open `/foods/:id` and add multiple quantities.
6. **Update/remove cart items:** Open `/cart`, adjust item quantities with `+` / `−`, and test **Remove**.
7. **Place order:** Click **Proceed to Checkout**, enter delivery address & phone, and submit.
8. **View order history:** Verify redirect to `/my-orders` with status `Pending`.
9. **Login as admin:** Log out and sign in as `admin@foodexpress.com` / `password123`.
10. **Add/edit/delete food:** Go to `/admin/foods`, create a new dish, edit its price/availability, and delete a test item.
11. **Update order status:** Go to `/admin/orders`, change an order's status (e.g. `Pending` → `Confirmed` → `Out for Delivery` → `Delivered`), and verify it updates for the customer in `/my-orders`.
