# Paalkaaran - Milkman App

## Overview
Paalkaaran is a full-stack Milkman application built with HTML, CSS, JavaScript, Node.js, Express, and MySQL. The app supports OTP-based signup, customer referral registration, milkman pricing, purchase tracking, announcements, and payment workflows.

## Folder Structure
```
paalkaaran/
  README.md
  backend/
    package.json
    .env
    src/
      config/
        db.js
      controllers/
        authController.js
        milkmanController.js
        purchaseController.js
        announcementController.js
        paymentController.js
      middleware/
        authMiddleware.js
      queries/
        userQueries.js
        otpQueries.js
        purchaseQueries.js
        announcementQueries.js
        paymentQueries.js
      utils/
        email.js
        referral.js
      routes/
        authRoutes.js
        milkmanRoutes.js
        purchaseRoutes.js
        announcementRoutes.js
        paymentRoutes.js
      app.js
      index.js
  frontend/
    index.html
    pages/
      login.html
      signup.html
      dashboard.html
      customer-dashboard.html
      milkman-dashboard.html
    css/
      common.css
      login.css
      signup.css
      dashboard.css
      customer-dashboard.css
      milkman-dashboard.css
    js/
      api.js
      auth.js
      login.js
      signup.js
      dashboard.js
      customer-dashboard.js
      milkman-dashboard.js
```

## Installation

### Backend
1. Open a terminal in `backend/`.
2. Install dependencies:
```bash
npm install
```
3. Create a MySQL database named `milkman`.
4. Update `.env` with your database and email settings.

### Frontend
No build step is required for the frontend. Serve the `frontend/` folder using a static server or open `index.html` in a browser.

## MySQL Setup

Run the following SQL statements in your MySQL client:

```sql
CREATE DATABASE IF NOT EXISTS milkman;
USE milkman;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('milkman', 'customer') NOT NULL,
  is_verified TINYINT(1) DEFAULT 0,
  milkman_id INT DEFAULT NULL,
  referral_code VARCHAR(20) DEFAULT NULL,
  price_per_litre DECIMAL(10,2) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otp (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  otp VARCHAR(10) NOT NULL,
  expires_at DATETIME NOT NULL,
  is_used TINYINT(1) DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  milkman_id INT NOT NULL,
  litres DECIMAL(10,2) NOT NULL,
  price_per_litre DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  purchase_date DATE NOT NULL,
  is_paid TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  milkman_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  milkman_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) NOT NULL,
  razorpay_order_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  razorpay_signature VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## Running the Backend

Start the backend server:

```bash
cd backend
npm run dev
```

The backend runs on `http://localhost:5001` and accepts frontend requests from `http://localhost:5500`.

## Running the Frontend

Open `frontend/index.html` in a browser or serve the `frontend/` folder through a static server such as `Live Server` or Python's simple HTTP server.

## API Endpoints

### Auth
- POST `/api/auth/signup` - Send OTP for signup.
- POST `/api/auth/verify-otp` - Verify OTP and complete signup.
- POST `/api/auth/login` - Login with email and password.
- POST `/api/auth/logout` - Logout message.
- GET `/api/auth/profile` - Get current user profile.

### Milkman
- POST `/api/milkman/set-price` - Set milk price.
- GET `/api/milkman/profile` - Get milkman profile.

### Purchases
- POST `/api/purchases/add` - Add a customer purchase.
- GET `/api/purchases/my-purchases` - Get customer purchases.
- GET `/api/purchases/milkman-customers` - Get milkman customer purchases.
- PUT `/api/purchases/:purchaseId/paid` - Mark purchase paid.

### Announcements
- POST `/api/announcements/create` - Create announcement.
- GET `/api/announcements/my-announcements` - Get milkman announcements.
- GET `/api/announcements/milkman-announcements` - Get announcements for customers.
- PUT `/api/announcements/:id` - Update announcement.
- DELETE `/api/announcements/:id` - Delete announcement.

### Payments
- POST `/api/payments/create-order` - Create simulated payment order.
- POST `/api/payments/verify` - Verify simulated payment.
- GET `/api/payments/history` - Payment history.

## Notes

- This project uses parameterized SQL queries with `mysql2/promise`.
- Passwords are hashed with `bcrypt`.
- JWT tokens are issued for authenticated requests.
- Nodemailer is used for delivering OTP emails.
- Payment workflows are simulated in the backend; no real payment provider is required.

