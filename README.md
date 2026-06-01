# Skin By Nature — Premium Handmade Skincare Ecommerce Platform

**Natural Care. Healthy Glow.**

Transforming **Skin by Nature** from an Instagram-DM manual batch seller into a modern, high-end, mobile-first full-stack ecommerce brand ecosystem.

---

## 🌟 Business Context & Transition

Historically, customers browsed botanical products on Instagram and submitted orders manually through direct messages (DMs). This process required manual address collections, manual payment checking, and spreadsheet order lists.

Our newly built **Skin by Nature Ecommerce platform** completely automates ordering, inventory monitoring, security checks, and shipping updates, reducing manual DMs into high-yield social marketing.

```text
OLD FLOW:  Instagram Page ➔ Customer DM ➔ Manual Chat ➔ Manual Payments ➔ Spreadsheet Tracker (Slow, Unscalable)
NEW FLOW:  Instagram Marketing ➔ Premium Website ➔ Browse ➔ Secured Checkout ➔ Automated Ship Track (Scalable, Dewy Experience)
```

---

## 🛠️ Technology Stack & Polish

*   **Frontend**: React (Vite-scaffolded, standard JavaScript), Tailwind CSS, Lucide icons, custom Glassmorphism styling sheets.
*   **Animations**: Framer Motion transitions and custom slide-up keyframe drawers.
*   **Backend**: Node.js & Express.js REST API servers.
*   **Database**: MongoDB & Mongoose.
*   **Fulfillment Tools**: Secured simulated Razorpay payment gateway sandbox, auto-deducting inventory trackers, and verified customer review aggregates.

---

## 📂 Project Architecture

```text
SkinByNature/
├── client/                     # React Frontend (Vite)
│   ├── src/
│   │   ├── components/         # Shared UI overlays (Navbar, Footer, CartDrawer, SearchOverlay, QuickViewModal, ProductCard)
│   │   ├── context/            # Global React states (AuthContext, CartContext, WishlistContext)
│   │   ├── pages/              # Responsive pages (Home, Shop, ProductDetail, Cart, Checkout, Auth, Dashboard, AdminDashboard, Wishlist, TrackOrder)
│   │   ├── styles/             # Tailwind base & custom luxury sheets (index.css)
│   │   ├── App.jsx             # Router and Global Toast Manager
│   │   └── main.jsx            # DOM Mount anchor
│   ├── tailwind.config.js      # Luxury botanical palette config
│   └── package.json
└── server/                     # Express Backend
    ├── src/
    │   ├── config/             # DB configurations (db.js)
    │   ├── controllers/        # REST controllers (authController, productController, orderController, adminController, couponController)
    │   ├── middleware/         # System interceptors (authMiddleware, errorMiddleware)
    │   ├── models/             # Mongoose schemas (User, Product, Order, Coupon)
    │   ├── routes/             # REST routes (authRoutes, productRoutes, orderRoutes, adminRoutes, couponRoutes)
    │   ├── utils/              # Data preloader (seed.js)
    │   └── app.js              # Express main entry point
    └── package.json
```

---

## 🚀 Local Quickstart Guide

### 1. Prerequisites
Ensure you have **Node.js** (v18+) and **MongoDB** installed and running on your system.

### 2. Configure Environment Variables
Inside the `/server` folder, a default `.env` has been created with local configurations:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skin_by_nature
JWT_SECRET=skin_by_nature_luxury_secret_2026
NODE_ENV=development
RAZORPAY_KEY_ID=rzp_test_mockkey123
RAZORPAY_KEY_SECRET=mocksecret456
```

### 3. Install & Seed Backend Database
Navigate to the `/server` folder, install packages, and populate products (soaps, serums, scrubs, lip care) along with promo codes and default testing accounts:
```bash
cd server
npm install
npm run seed
```

### 4. Start Server
Run the dev server:
```bash
npm run dev
```
*API will run on `http://localhost:5000`.*

### 5. Install & Start React Client
Navigate to the `/client` folder, install libraries, and spin up the frontend dev server:
```bash
cd ../client
npm install
npm run dev
```
*Website will launch on `http://localhost:5173`.*

---

## 🔑 Sandbox Testing Profiles

To test profiles and workflows immediately, we preloaded the following secure profiles into the database:

### 1. Administrator Dashboard (`/admin`)
*   **Email**: `admin@skinbynature.com`
*   **Password**: `adminpassword123`
*   *Permissions*: Access administrative revenue metrics, update order status timelines, CRUD catalog items.

### 2. Standard Registered Customer (`/dashboard`)
*   **Email**: `zara@example.com`
*   **Password**: `password123`
*   *Permissions*: View personal order lists, manage address books, fast member checkouts.

---

## 📄 REST API Endpoint Directory

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Create new account profile |
| **POST** | `/api/auth/login` | Public | Credentials token exchange |
| **GET** | `/api/auth/profile` | Protected | Fetch current profile |
| **POST** | `/api/auth/addresses` | Protected | Add address to address book |
| **GET** | `/api/products` | Public | Search, sort, and filter catalog items |
| **POST** | `/api/products/:id/reviews`| Protected | Record verified rating star feedback |
| **POST** | `/api/orders` | Public | Place COD / online guest or member order |
| **POST** | `/api/orders/verify` | Public | Signature checking on Razorpay payments |
| **POST** | `/api/orders/track` | Public | Track guest orders via ID and phone/email |
| **GET** | `/api/admin/analytics` | Admin-only | Fetch dashboard cards and charts data |
| **PUT** | `/api/admin/orders/:id/status`| Admin-only | Advance order status along shipping track |
| **POST** | `/api/coupons/validate` | Public | Validate promotional coupon discounts |
