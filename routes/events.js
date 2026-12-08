const express = require("express");
const { connectDB } = require("../config/db");
const {
  EVENT_TYPES,
  getObjectId,
  escapeRegex,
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

module.exports = router;
