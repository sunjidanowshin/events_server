require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const eventsRouter = require("./routes/events");
const myEventsRouter = require("./routes/myEvents");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = [
  "http://localhost:3000",
  "https://events-client-ashy.vercel.app",
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .map((url) => url.trim().replace(/\/$/, ""));

function isAllowedOrigin(origin) {
  const cleanOrigin = origin.trim().replace(/\/$/, "");

  if (allowedOrigins.includes(cleanOrigin)) {
    return true;
  }

  return (
    cleanOrigin.startsWith("https://events-client") &&
    cleanOrigin.endsWith(".vercel.app")
  );
}

const corsOptions = {
  origin(origin, callback) {
    // Requests without an origin (Postman, curl) are allowed.
    if (!origin) {
      return callback(null, true);
    }

    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }

    const error = new Error("This origin is not allowed by CORS");
    error.status = 403;
    return callback(error);
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204,
};

// CORS runs before every route and before any JWT check.
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());
app.use(routes);
app.use("/events", eventsRouter);
app.use(myEventsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
