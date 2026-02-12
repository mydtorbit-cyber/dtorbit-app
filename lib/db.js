import mongoose from 'mongoose';

const MONGO_URL = process.env.MONGO_URL;

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL in .env file');
}

// Extract database name from connection string for Atlas compatibility
function getDatabaseName(url) {
  try {
    // For mongodb+srv:// URLs (Atlas)
    if (url.includes('mongodb+srv://') || url.includes('mongodb://')) {
      // Check if database name is in the path
      const urlObj = new URL(url.replace('mongodb+srv://', 'https://').replace('mongodb://', 'https://'));
      const pathname = urlObj.pathname;
      if (pathname && pathname !== '/') {
        return pathname.substring(1).split('?')[0]; // Remove leading slash and query params
      }
    }
  } catch (e) {
    console.log('Could not parse database name from URL, using default');
  }
  // Default database name
  return process.env.DB_NAME || 'dtorbit';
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
    const dbName = getDatabaseName(MONGO_URL);
    
    const opts = {
      bufferCommands: false,
      dbName: dbName, // Explicitly set database name for Atlas
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };

    console.log(`Connecting to MongoDB database: ${dbName}`);

    cached.promise = mongoose.connect(MONGO_URL, opts).then((mongoose) => {
      console.log('MongoDB connected successfully');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB connection error:', e.message);
    throw e;
  }

  return cached.conn;
}

export default connectDB;