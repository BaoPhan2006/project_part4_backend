/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: config/db.js
  Description: Connects the Node/Express application to MongoDB using Mongoose.
*/

const mongoose = require("mongoose");

/*
  connectDB()
  Establishes a connection to MongoDB using the MONGO_URI
  value stored in the environment variables.
*/
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.log("Database connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;