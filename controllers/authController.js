/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: controllers/authController.js
  Description: Handles user registration, login, profile retrieval, and profile update.
*/

const bcrypt = require("bcryptjs");
const User = require("../models/user");
const generateToken = require("../utils/generateToken");

/*
  register()
  Creates a new user account after validating input fields and checking
  whether the email already exists in the system.
*/
const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Basic required field validation
    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Please provide fullName, email, and password"
      });
    }

    // Password rule for minimum security
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    // Prevent duplicate accounts using the same email
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    // Hash password before saving to database
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword
    });

    // Generate JWT token for the newly registered user
    const token = generateToken(newUser);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

/*
  login()
  Authenticates an existing user by checking email and password,
  then returns a JWT token for secure access to protected routes.
*/
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate login input
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Compare plain password with hashed password in database
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

/*
  getProfile()
  Returns the currently logged-in user's profile details.
  Password is excluded from the response.
*/
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

/*
  updateProfile()
  Allows an authenticated user to update their full name, email,
  and optionally their password.
*/
const updateProfile = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Ensure required profile values are not empty
    if (!fullName?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: "Full name and email are required"
      });
    }

    // Make sure updated email is not already used by another account
    const existingUser = await User.findOne({
      email: email.trim().toLowerCase(),
      _id: { $ne: user._id }
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists"
      });
    }

    user.fullName = fullName.trim();
    user.email = email.trim().toLowerCase();

    // Only update password if a new one is provided
    if (password !== undefined && password !== null && password.trim() !== "") {
      if (password.trim().length < 6) {
        return res.status(400).json({
          message: "Password must be at least 6 characters"
        });
      }

      user.password = await bcrypt.hash(password.trim(), 10);
    }

    await user.save();

    // Return a new token after profile update
    const token = generateToken(user);

    return res.status(200).json({
      message: "Profile updated successfully",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile
};