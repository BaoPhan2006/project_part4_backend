/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: server.js
  Description: Main backend entry point. Configures Express, connects database,
  loads middleware, and registers API routes.
*/

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoute");
const eventRoutes = require("./routes/eventRoute");

// Load environment variables first
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

/*
  Global middleware
  - cors(): allows frontend requests from another origin
  - express.json(): parses JSON request bodies
  - express.urlencoded(): parses form-urlencoded request bodies
*/
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/*
  Root route
  Simple health-check style route for testing server deployment.
*/
app.get("/", (req, res) => {
  res.send("Event Booking System API is running...");
});

/*
  API routes
  /api/auth   -> user authentication and profile routes
  /api/events -> event-related routes
*/
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

/*
  Fallback route handler
  Returns JSON response for unknown routes.
*/
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

/*
  Start server
*/
app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});