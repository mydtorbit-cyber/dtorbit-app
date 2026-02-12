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
      if (match && match[1]) return match[1];
    }
    
    // Handle mongodb:// format (standard)
    if (url.includes('mongodb://')) {
      const match = url.match(/mongodb:\/\/[^/]+\/([^?]+)/);
      if (match && match[1]) return match[1];
    }
  } catch (e) {
    console.warn('[DB] Could not parse database name from URL:', e.message);
  }
  return null;
}

// Get final database name
function getDatabaseName() {
  // First priority: explicit DB_NAME environment variable
  if (DB_NAME && DB_NAME !== 'dtorbit') {
    return DB_NAME;
  }
  
  // Second priority: extract from MONGO_URL
  const urlDbName = extractDbNameFromUrl(MONGO_URL);
  if (urlDbName) {
    return urlDbName;
  }
  
  // Fallback
  return DB_NAME;
}

// Store the database name globally
const TARGET_DB_NAME = getDatabaseName();

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, dbName: null };
}

async function connectDB() {
  // If connected to correct database, return existing connection
  if (cached.conn && cached.dbName === TARGET_DB_NAME) {
    return cached.conn;
  }

  // If database name changed or new connection needed
  if (cached.dbName !== TARGET_DB_NAME) {
    // Clear cached connection and models for new database
    cached.conn = null;
    cached.promise = null;
    
    // CRITICAL: Clear all cached models to force re-binding to new database
    Object.keys(mongoose.models).forEach(modelName => {
      delete mongoose.models[modelName];
    });
    Object.keys(mongoose.connection.models).forEach(modelName => {
      delete mongoose.connection.models[modelName];
    });
    
    console.log(`[DB] Cleared model cache for database switch`);
  }

  if (!cached.promise) {
    console.log(`[DB] ========================================`);
    console.log(`[DB] Connecting to MongoDB...`);
    console.log(`[DB] Target Database: ${TARGET_DB_NAME}`);
    console.log(`[DB] ========================================`);

    const opts = {
      dbName: TARGET_DB_NAME,  // CRITICAL: Explicit database name
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
    };

    // Disconnect any existing connection first
    if (mongoose.connection.readyState !== 0) {
      try {
        await mongoose.disconnect();
        console.log(`[DB] Disconnected from previous connection`);
      } catch (e) {
        // Ignore disconnect errors
      }
    }

    cached.promise = mongoose.connect(MONGO_URL, opts)
      .then((mongooseInstance) => {
        const connectedDb = mongooseInstance.connection.db?.databaseName || 
                           mongooseInstance.connection.name ||
                           TARGET_DB_NAME;
        
        console.log(`[DB] ✅ Connected to database: ${connectedDb}`);
        
        // Store the connected database name
        cached.dbName = TARGET_DB_NAME;
        
        // Verify we're on the right database
        if (connectedDb !== TARGET_DB_NAME && connectedDb !== 'test') {
          console.log(`[DB] Note: Connected DB name reported as: ${connectedDb}`);
        }
        
        if (connectedDb === 'test') {
          console.error(`[DB] ⚠️ WARNING: Connected to 'test' database!`);
          console.error(`[DB] Expected: ${TARGET_DB_NAME}`);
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
    cached.dbName = null;
    console.error('[DB] Connection error:', e.message);
    throw e;
  }

  return cached.conn;
}

// Export the target database name for models to verify
export { TARGET_DB_NAME };
export default connectDB;
