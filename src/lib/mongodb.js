import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  // Keep startup errors explicit while allowing pages such as the public landing
  // route to render before the developer has configured Atlas.
}

let cached = globalThis.__mindeaseMongoose;
if (!cached) cached = globalThis.__mindeaseMongoose = { connection: null, promise: null };

export default async function connectToDatabase() {
  if (!MONGODB_URI) throw new Error("MONGODB_URI is missing. Add your MongoDB Atlas URI to .env.local.");
  if (cached.connection?.readyState === 1) return cached.connection;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    }).then((instance) => instance.connection).catch((error) => {
      cached.promise = null;
      throw error;
    });
  }
  cached.connection = await cached.promise;
  return cached.connection;
}
