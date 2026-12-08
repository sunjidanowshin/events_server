const express = require("express");
const { connectDB } = require("../config/db");
const verifyToken = require("../middleware/auth");
const {
  EVENT_TYPES,
  getObjectId,
  escapeRegex,
  validateEvent,
} = require("../utils/event");

const router = express.Router();

// GET /events/upcoming
router.get("/upcoming", async (req, res) => {
  const db = await connectDB();
  const events = db.collection("events");

  const query = { eventDate: { $gt: new Date() } };

  if (typeof req.query.search === "string" && req.query.search.trim()) {
    query.title = {
      $regex: escapeRegex(req.query.search.trim()),
      $options: "i",
    };
  }

  if (typeof req.query.type === "string" && req.query.type.trim()) {
    const type = req.query.type.trim();

    if (!EVENT_TYPES.includes(type)) {
      return res.status(400).json({
        message: `Event type must be one of: ${EVENT_TYPES.join(", ")}`,
      });
    }

    query.eventType = type;
  }

  let limit;
  if (req.query.limit !== undefined) {
    limit = Number(req.query.limit);

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        message: "Limit must be a number between 1 and 100",
      });
    }
  }

  let cursor = events.find(query).sort({ eventDate: 1 });
  if (limit) {
    cursor = cursor.limit(limit);
  }

  const upcomingEvents = await cursor.toArray();
  res.json(upcomingEvents);
});

// GET /events/:id
router.get("/:id", async (req, res) => {
  const eventId = getObjectId(req.params.id);
  if (!eventId) {
    return res.status(400).json({ message: "Invalid event id" });
  }

  const db = await connectDB();
  const event = await db.collection("events").findOne({ _id: eventId });

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  res.json(event);
});

// POST /events
router.post("/", verifyToken, async (req, res) => {
  const { error, value } = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  const event = {
    ...value,
    createdBy: req.user.email,
    creatorName: req.user.name,
    createdAt: new Date(),
  };

  const db = await connectDB();
  const result = await db.collection("events").insertOne(event);

  res.status(201).json({
    message: "Event created successfully",
    event: {
      _id: result.insertedId,
      ...event,
    },
  });
});

// PUT /events/:id
router.put("/:id", verifyToken, async (req, res) => {
  const eventId = getObjectId(req.params.id);
  if (!eventId) {
    return res.status(400).json({ message: "Invalid event id" });
  }

  const db = await connectDB();
  const events = db.collection("events");
  const event = await events.findOne({ _id: eventId });

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.createdBy !== req.user.email) {
    return res
      .status(403)
      .json({ message: "You can only update your own event" });
  }

  const { error, value } = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ message: error });
  }

  await events.updateOne({ _id: eventId }, { $set: value });

  res.json({
    message: "Event updated successfully",
    event: {
      ...event,
      ...value,
    },
  });
});

// DELETE /events/:id
router.delete("/:id", verifyToken, async (req, res) => {
  const eventId = getObjectId(req.params.id);
  if (!eventId) {
    return res.status(400).json({ message: "Invalid event id" });
  }

  const db = await connectDB();
  const events = db.collection("events");
  const event = await events.findOne({ _id: eventId });

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.createdBy !== req.user.email) {
    return res
      .status(403)
      .json({ message: "You can only delete your own event" });
  }

  await events.deleteOne({ _id: eventId });
  await db.collection("joinedEvents").deleteMany({ eventId });

  res.json({ message: "Event deleted successfully" });
});

// POST /events/:id/join
router.post("/:id/join", verifyToken, async (req, res) => {
  const eventId = getObjectId(req.params.id);
  if (!eventId) {
    return res.status(400).json({ message: "Invalid event id" });
  }

  const db = await connectDB();
  const events = db.collection("events");
  const joinedEvents = db.collection("joinedEvents");
  const event = await events.findOne({ _id: eventId });

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (event.eventDate <= new Date()) {
    return res.status(400).json({ message: "This event has already passed" });
  }

  const alreadyJoined = await joinedEvents.findOne({
    eventId,
    userEmail: req.user.email,
  });

  if (alreadyJoined) {
    return res
      .status(409)
      .json({ message: "You have already joined this event" });
  }

  const joinedEvent = {
    eventId,
    userEmail: req.user.email,
    userName: req.user.name,
    joinedAt: new Date(),
    title: event.title,
    thumbnail: event.thumbnail,
    location: event.location,
    eventType: event.eventType,
    eventDate: event.eventDate,
  };

  const result = await joinedEvents.insertOne(joinedEvent);

  res.status(201).json({
    message: "Joined event successfully",
    joinedEvent: {
      _id: result.insertedId,
      ...joinedEvent,
    },
  });
});

module.exports = router;
