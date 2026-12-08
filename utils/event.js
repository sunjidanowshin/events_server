const { ObjectId } = require("mongodb");

const EVENT_TYPES = [
  "Cleanup",
  "Plantation",
  "Donation",
  "Distribution",
  "Awareness",
  "Health Camp",
  "Other",
];

function getObjectId(id) {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return null;
  }

  return new ObjectId(id);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validateEvent(body) {
  const data = body || {};

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) {
    return { error: "Title is required" };
  }

  const description =
    typeof data.description === "string" ? data.description.trim() : "";
  if (!description) {
    return { error: "Description is required" };
  }

  const eventType =
    typeof data.eventType === "string" ? data.eventType.trim() : "";
  if (!EVENT_TYPES.includes(eventType)) {
    return {
      error: `Event type must be one of: ${EVENT_TYPES.join(", ")}`,
    };
  }

  const thumbnail =
    typeof data.thumbnail === "string" ? data.thumbnail.trim() : "";
  if (!thumbnail) {
    return { error: "Thumbnail is required" };
  }

  try {
    const url = new URL(thumbnail);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return { error: "Thumbnail must be a valid image URL" };
    }
  } catch (error) {
    return { error: "Thumbnail must be a valid image URL" };
  }

  const location =
    typeof data.location === "string" ? data.location.trim() : "";
  if (!location) {
    return { error: "Location is required" };
  }

  if (!data.eventDate) {
    return { error: "Event date is required" };
  }

  const eventDate = new Date(data.eventDate);
  if (Number.isNaN(eventDate.getTime())) {
    return { error: "Event date must be a valid date" };
  }

  if (eventDate <= new Date()) {
    return { error: "Event date must be in the future" };
  }

  return {
    value: {
      title,
      description,
      eventType,
      thumbnail,
      location,
      eventDate,
    },
  };
}

module.exports = {
  EVENT_TYPES,
  getObjectId,
  escapeRegex,
  validateEvent,
};
