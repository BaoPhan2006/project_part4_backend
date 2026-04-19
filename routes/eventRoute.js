/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: routes/eventRoute.js
  Description: Defines public and protected routes for event features.
*/

const express = require("express");
const router = express.Router();

const {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  cancelEvent
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");

// Public route for active events
router.get("/", getEvents);

// Protected dashboard route must come before "/:id"
router.get("/my-events", authMiddleware, getMyEvents);

// Public route for event details
router.get("/:id", getEventById);

// Protected CRUD-style routes
router.post("/", authMiddleware, createEvent);
router.put("/:id", authMiddleware, updateEvent);
router.delete("/:id", authMiddleware, cancelEvent);

module.exports = router;