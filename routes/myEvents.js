const express = require("express");
const { connectDB } = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

// GET /my-events
router.get("/my-events", verifyToken, async (req, res) => {
  const db = await connectDB();

  const events = await db
    .collection("events")
    .find({ createdBy: req.user.email })
    .sort({ eventDate: 1 })
    .toArray();

  res.json(events);
});

module.exports = router;
