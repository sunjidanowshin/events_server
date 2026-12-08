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
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .map((url) => url.replace(/\/$/, ""));

const corsOptions = {
  origin(origin, callback) {
    // Requests without an origin (Postman, curl) are allowed.
    if (!origin) {
      return callback(null, true);
    }

    const cleanOrigin = origin.replace(/\/$/, "");

    if (allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    const error = new Error("This origin is not allowed by CORS");
    error.status = 403;
    return callback(error);
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(routes);
app.use("/events", eventsRouter);
app.use(myEventsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
