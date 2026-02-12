import mongoose from 'mongoose';

// Support both MONGO_URL and MONGO_URI for flexibility
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME;

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL or MONGO_URI in environment variables');
}

if (!DB_NAME) {
  throw new Error('Please define DB_NAME in environment variables');
}

console.log(`[DB] Environment check: MONGO_URL=${MONGO_URL ? 'SET' : 'NOT SET'}, MONGO_URI=${process.env.MONGO_URI ? 'SET' : 'NOT SET'}, DB_NAME=${DB_NAME}`);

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
