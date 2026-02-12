import mongoose from 'mongoose';

// Support both MONGO_URL and MONGO_URI for flexibility
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;
const DB_NAME = process.env.DB_NAME;

if (!MONGO_URL) {
  console.error('[DB] ERROR: Neither MONGO_URL nor MONGO_URI is defined!');
  console.error('[DB] Available env vars:', Object.keys(process.env).filter(k => k.includes('MONGO')));
  throw new Error('Please define MONGO_URL or MONGO_URI in environment variables');
}

if (!DB_NAME) {
  console.error('[DB] ERROR: DB_NAME is not defined!');
  throw new Error('Please define DB_NAME in environment variables');
}

// Log connection info (mask password)
const maskedUrl = MONGO_URL.replace(/:([^@]+)@/, ':****@');
console.log(`[DB] Connection URL: ${maskedUrl}`);
console.log(`[DB] Target Database: ${DB_NAME}`);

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
    console.log(`[DB] Initiating connection to: ${DB_NAME}`);
    console.log(`[DB] Using dbName option: ${DB_NAME}`);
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
        const actualDb = mongooseInstance.connection.db?.databaseName || mongooseInstance.connection.name;
        console.log(`[DB] ✅ Connected successfully!`);
        console.log(`[DB] ✅ Actual database: ${actualDb}`);
        console.log(`[DB] ✅ Expected database: ${DB_NAME}`);
        
        if (actualDb === 'test') {
          console.error(`[DB] ⚠️ WARNING: Connected to 'test' database! This should not happen.`);
        }
        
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
