/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: routes/authRoute.js
  Description: Defines authentication and profile routes.
*/

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
  updateProfile
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Public authentication routes
router.post("/register", register);
router.post("/login", login);

// Protected profile routes
router.get("/profile", authMiddleware, getProfile);
router.put("/profile", authMiddleware, updateProfile);

module.exports = router;