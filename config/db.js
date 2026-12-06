const { MongoClient } = require("mongodb");

// Vercel can reuse the same function instance, so we cache the connection
// globally. This stops every request from opening a new database connection.
let clientPromise = globalThis._mongoClientPromise;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || "communitycare";

  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);

    clientPromise = client.connect().catch((error) => {
      // Clear the cache so the next request can try again.
      clientPromise = undefined;
      globalThis._mongoClientPromise = undefined;
      throw error;
    });

    globalThis._mongoClientPromise = clientPromise;
  }

  const client = await clientPromise;
  return client.db(dbName);
}

module.exports = { connectDB };
