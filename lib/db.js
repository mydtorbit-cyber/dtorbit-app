import mongoose from 'mongoose';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'dtorbit';

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL in .env file');
}

// Extract database name from connection string
function extractDbNameFromUrl(url) {
  try {
    // Handle mongodb+srv:// format (Atlas)
    if (url.includes('mongodb+srv://')) {
      const match = url.match(/mongodb\+srv:\/\/[^/]+\/([^?]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    // Handle mongodb:// format (standard)
    if (url.includes('mongodb://')) {
      const match = url.match(/mongodb:\/\/[^/]+\/([^?]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }
  } catch (e) {
    console.warn('[DB] Could not parse database name from URL:', e.message);
  }
  return null;
}

// Get final database name - prioritize DB_NAME env var
function getDatabaseName() {
  // First priority: explicit DB_NAME environment variable
  if (DB_NAME && DB_NAME !== 'dtorbit') {
    console.log(`[DB] Using DB_NAME from environment: ${DB_NAME}`);
    return DB_NAME;
  }
  
  // Second priority: extract from MONGO_URL
  const urlDbName = extractDbNameFromUrl(MONGO_URL);
  if (urlDbName) {
    console.log(`[DB] Using database name from URL: ${urlDbName}`);
    return urlDbName;
  }
  
  // Fallback to DB_NAME or default
  console.log(`[DB] Using default database name: ${DB_NAME}`);
  return DB_NAME;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  // Return existing connection
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    // CRITICAL: Always use explicit database name
    const dbName = getDatabaseName();
    
    console.log(`[DB] ========================================`);
    console.log(`[DB] Connecting to MongoDB...`);
    console.log(`[DB] Database: ${dbName}`);
    console.log(`[DB] ========================================`);

    const opts = {
      dbName: dbName,  // CRITICAL: Explicit database name
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
    };

    cached.promise = mongoose.connect(MONGO_URL, opts)
      .then((mongooseInstance) => {
        // Verify connection is using correct database
        const connectedDb = mongooseInstance.connection.db?.databaseName || mongooseInstance.connection.name;
        console.log(`[DB] ✅ Connected successfully to: ${connectedDb}`);
        
        // SAFETY CHECK: Warn if connected to wrong database
        if (connectedDb === 'test') {
          console.error(`[DB] ⚠️ WARNING: Connected to 'test' database! This may be incorrect.`);
        }
        
        return mongooseInstance;
      })
      .catch((error) => {
        console.error(`[DB] ❌ Connection failed:`, error.message);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('[DB] Connection error:', e.message);
    throw e;
  }

  return cached.conn;
}

export default connectDB;
