const app = require("./app");

const PORT = process.env.PORT || 5000;

// On Vercel the app is imported by api/index.js, so we only listen locally.
if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
