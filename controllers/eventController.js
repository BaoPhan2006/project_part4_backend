/*
  COMP229 Group Project
  Web App Name: Event Booking System
  Developers:
  - Hoang Quoc Bao Phan - 301504529
  - Minh Nhan (Ethan) Nguyen - 301478370
  - Trung Hieu Nguyen - 301468058
  - Sahil - 301482674
  File: controllers/eventController.js
  Description: Handles event creation, viewing, update, cancellation,
  dashboard data, and audit history tracking.
*/

const Event = require("../models/event");
const User = require("../models/user");

/*
  getActionUserName()
  Looks up the user's full name for storing readable audit trail entries.
*/
const getActionUserName = async (userId) => {
  const user = await User.findById(userId).select("fullName");
  return user?.fullName || "Unknown User";
};

/*
  createEvent()
  Creates a new event record for the authenticated user and stores
  an initial history entry.
*/
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      eventDate,
      capacity,
      price
    } = req.body;

    // Validate all required event fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !location?.trim() ||
      !eventDate ||
      capacity === undefined ||
      price === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required event fields"
      });
    }

    // Capacity and price cannot be negative values
    if (Number(capacity) < 0 || Number(price) < 0) {
      return res.status(400).json({
        message: "Capacity and price must be non-negative"
      });
    }

    const actionByName = await getActionUserName(req.user.id);

    const newEvent = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      location: location.trim(),
      eventDate,
      capacity: Number(capacity),
      price: Number(price),
      createdBy: req.user.id,
      history: [
        {
          actionBy: req.user.id,
          actionByName,
          actionType: "created",
          comment: "Event created"
        }
      ]
    });

    const populatedEvent = await Event.findById(newEvent._id)
      .populate("createdBy", "fullName email")
      .populate("history.actionBy", "fullName email");

    return res.status(201).json({
      message: "Event created successfully",
      event: populatedEvent
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

/*
  getEvents()
  Returns only public active events for anonymous or logged-in users.
*/
const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: "active" })
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json(events);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch events"
    });
  }
};

/*
  getMyEvents()
  Returns the logged-in user's own events and summary counts
  for dashboard display.
*/
const getMyEvents = async (req, res) => {
  try {
    const myEvents = await Event.find({ createdBy: req.user.id })
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    const totalEvents = myEvents.length;
    const activeEvents = myEvents.filter((event) => event.status === "active").length;
    const closedEvents = myEvents.filter((event) => event.status === "closed").length;
    const cancelledEvents = myEvents.filter((event) => event.status === "cancelled").length;

    return res.status(200).json({
      summary: {
        totalEvents,
        activeEvents,
        closedEvents,
        cancelledEvents
      },
      events: myEvents
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your events"
    });
  }
};

/*
  getEventById()
  Returns a single event with creator information and history details.
*/
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("createdBy", "fullName email")
      .populate("history.actionBy", "fullName email");

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    return res.status(200).json(event);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch event"
    });
  }
};

/*
  updateEvent()
  Allows the owner of the event to update fields and store an
  audit trail comment describing the change.
*/
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    // Only the owner is allowed to modify this event
    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only edit your own event"
      });
    }

    const {
      title,
      description,
      category,
      location,
      eventDate,
      capacity,
      price,
      status,
      changeComment
    } = req.body;

    // Every update must include a history comment
    if (!changeComment?.trim()) {
      return res.status(400).json({
        message: "Please provide an update comment for the event history"
      });
    }

    if (capacity !== undefined && Number(capacity) < 0) {
      return res.status(400).json({
        message: "Capacity cannot be negative"
      });
    }

    if (price !== undefined && Number(price) < 0) {
      return res.status(400).json({
        message: "Price cannot be negative"
      });
    }

    const oldStatus = event.status;

    if (title !== undefined) {
      event.title = title.trim();
    }

    if (description !== undefined) {
      event.description = description.trim();
    }

    if (category !== undefined) {
      event.category = category.trim();
    }

    if (location !== undefined) {
      event.location = location.trim();
    }

    if (eventDate !== undefined) {
      event.eventDate = eventDate;
    }

    if (capacity !== undefined) {
      event.capacity = Number(capacity);
    }

    if (price !== undefined) {
      event.price = Number(price);
    }

    if (status !== undefined) {
      event.status = status;
    }

    const actionByName = await getActionUserName(req.user.id);

    // Detect whether this was a regular update or a status change
    let actionType = "updated";
    if (status !== undefined && status !== oldStatus) {
      actionType = "status_changed";
    }

    event.history.push({
      actionBy: req.user.id,
      actionByName,
      actionType,
      comment: changeComment.trim()
    });

    const updatedEvent = await event.save();

    const populatedEvent = await Event.findById(updatedEvent._id)
      .populate("createdBy", "fullName email")
      .populate("history.actionBy", "fullName email");

    return res.status(200).json({
      message: "Event updated successfully",
      event: populatedEvent
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message || "Failed to update event"
    });
  }
};

/*
  cancelEvent()
  Soft-cancels an event by changing its status to "cancelled"
  instead of deleting it from the database.
*/
const cancelEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    // Only the owner can cancel the event
    if (event.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only cancel your own event"
      });
    }

    if (event.status === "cancelled") {
      return res.status(400).json({
        message: "This event is already cancelled"
      });
    }

    const { cancelComment } = req.body;

    if (!cancelComment?.trim()) {
      return res.status(400).json({
        message: "Please provide a cancellation reason"
      });
    }

    const actionByName = await getActionUserName(req.user.id);

    event.status = "cancelled";
    event.history.push({
      actionBy: req.user.id,
      actionByName,
      actionType: "cancelled",
      comment: cancelComment.trim()
    });

    await event.save();

    const populatedEvent = await Event.findById(event._id)
      .populate("createdBy", "fullName email")
      .populate("history.actionBy", "fullName email");

    return res.status(200).json({
      message: "Event cancelled successfully",
      event: populatedEvent
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Failed to cancel event"
    });
  }
};

module.exports = {
  createEvent,
  getEvents,
  getMyEvents,
  getEventById,
  updateEvent,
  cancelEvent
};