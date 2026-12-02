import mongoose from "mongoose";

// On Vercel every request may run in a fresh serverless function, and in
// development Next.js reloads modules on every change. Opening a new MongoDB
// connection each time would quickly exhaust Atlas' connection limit, so we
// keep ONE connection (and the promise that creates it) on globalThis and reuse it.
let cached = globalThis.mongooseCache;
if (!cached) {
  cached = globalThis.mongooseCache = { conn: null, promise: null };
}

// Use the database named in the URI, or "chai-and-grill" when the URI has none.
function resolveDbName(uri) {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/);
  return match && match[1] ? undefined : "chai-and-grill";
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to .env.local (see .env.example).");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      dbName: resolveDbName(uri),
      bufferCommands: false, // fail fast instead of queueing queries when not connected
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null; // allow the next request to retry
    throw error;
  }
  return cached.conn;
}
