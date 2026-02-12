import mongoose from 'mongoose';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL in .env file');
}

if (!DB_NAME) {
  throw new Error('Please define DB_NAME in .env file');
}

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    console.log(`[DB] ========================================`);
    console.log(`[DB] Connecting to database: ${DB_NAME}`);
    console.log(`[DB] ========================================`);

    const opts = {
      dbName: DB_NAME,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGO_URL, opts)
      .then((mongooseInstance) => {
        console.log(`[DB] ✅ Connected to: ${DB_NAME}`);
        return mongooseInstance;
      })
      .catch((error) => {
        console.error(`[DB] ❌ Connection failed:`, error.message);
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export { DB_NAME };
export default connectDB;
