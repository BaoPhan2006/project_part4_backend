/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: models/event.js
  Description: Mongoose schema for events and their audit history.
*/

const mongoose = require("mongoose");

/*
  historySchema
  Stores audit trail entries for event creation, updates, status changes,
  and cancellations.
*/
const historySchema = new mongoose.Schema(
  {
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    actionByName: {
      type: String,
      required: true,
      trim: true
    },
    actionType: {
      type: String,
      enum: ["created", "updated", "cancelled", "status_changed"],
      required: true
    },
    comment: {
      type: String,
      required: true,
      trim: true
    },
    actionDate: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

/*
  eventSchema
  Stores the main event data required by the project, including ownership,
  status, timestamps, and event history.
*/
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    eventDate: {
      type: Date,
      required: true
    },
    capacity: {
      type: Number,
      required: true,
      min: [0, "Capacity cannot be negative"],
      default: 0
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
      default: 0
    },
    status: {
      type: String,
      enum: ["active", "cancelled", "closed"],
      default: "active"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    history: {
      type: [historySchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Event", eventSchema);