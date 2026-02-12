import mongoose from 'mongoose';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL in .env file');
}

if (!DB_NAME) {
  throw new Error('Please define DB_NAME in .env file');
}

// Extract database name from connection string
function extractDbNameFromUrl(url) {
  try {
    if (url.includes('mongodb+srv://')) {
      const match = url.match(/mongodb\+srv:\/\/[^/]+\/([^?]+)/);
      if (match && match[1]) return match[1];
    }
    if (url.includes('mongodb://')) {
      const match = url.match(/mongodb:\/\/[^/]+\/([^?]+)/);
      if (match && match[1]) return match[1];
    }
  } catch (e) {
    console.warn('[DB] URL parse error:', e.message);
  }
  return null;
}

// Get final database name
function getDatabaseName() {
  if (DB_NAME && DB_NAME !== 'dtorbit') {
    return DB_NAME;
  }
  const urlDbName = extractDbNameFromUrl(MONGO_URL);
  if (urlDbName) {
    return urlDbName;
  }
  return DB_NAME;
}

// Store the target database name
const TARGET_DB_NAME = getDatabaseName();

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, db: null };
}

async function connectDB() {
  if (cached.conn && cached.db) {
    return cached.conn;
  }

  if (!cached.promise) {
    console.log(`[DB] ========================================`);
    console.log(`[DB] Target Database: ${TARGET_DB_NAME}`);
    console.log(`[DB] ========================================`);

    const opts = {
      dbName: TARGET_DB_NAME,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    };

    // IMPORTANT: Clear any existing models before connecting
    // This ensures models are recreated with the correct database
    if (Object.keys(mongoose.models).length > 0) {
      console.log(`[DB] Clearing ${Object.keys(mongoose.models).length} cached models`);
      Object.keys(mongoose.models).forEach(m => delete mongoose.models[m]);
    }
    if (mongoose.connection.models && Object.keys(mongoose.connection.models).length > 0) {
      Object.keys(mongoose.connection.models).forEach(m => delete mongoose.connection.models[m]);
    }

    cached.promise = mongoose.connect(MONGO_URL, opts)
      .then((mongooseInstance) => {
        // Use useDb to ensure we're on the right database
        cached.db = mongooseInstance.connection.useDb(TARGET_DB_NAME, { useCache: true });
        
        const connectedDb = cached.db.name || TARGET_DB_NAME;
        console.log(`[DB] ✅ Connected to: ${connectedDb}`);
        
        return mongooseInstance;
      })
      .catch((error) => {
        console.error(`[DB] ❌ Failed:`, error.message);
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

// Export function to get the correct database instance
export function getDb() {
  if (!cached.db) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return cached.db;
}

// Export the target database name
export { TARGET_DB_NAME };
export default connectDB;
