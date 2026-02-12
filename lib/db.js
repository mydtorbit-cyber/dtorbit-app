import mongoose from 'mongoose';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME;

if (!MONGO_URL) {
  throw new Error('Please define MONGO_URL in .env file');
}

if (!DB_NAME) {
  throw new Error('Please define DB_NAME in .env file');
}

// ============================================
// SCHEMA DEFINITIONS
// ============================================

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  forcePasswordChange: { type: Boolean, default: false },
  isMigrated: { type: Boolean, default: false },
  migrationStatus: { type: String, enum: ['pending', 'email_sent', 'password_changed', 'active', null], default: null },
  migratedAt: { type: Date, default: null },
  fullName: { type: String, default: '' },
  phone: { type: String, default: '' },
  telegramId: { type: String, default: '' },
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  totalReferralEarnings: { type: Number, default: 0 },
  referralBalance: { type: Number, default: 0 },
  referralCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const WalletSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  inrTotalBalance: { type: Number, default: 0 },
  inrAvailableBalance: { type: Number, default: 0 },
  inrLockedBalance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const SettingsSchema = new mongoose.Schema({
  usdtBuyRate: { type: Number, required: true, default: 92.5 },
  maxOrderLimit: { type: Number, required: true, default: 50000 },
  minWithdrawal: { type: Number, default: 10 },
  maxWithdrawal: { type: Number, default: 10000 },
  wallets: {
    TRC20: { address: { type: String, default: '' }, enabled: { type: Boolean, default: true } },
    BEP20: { address: { type: String, default: '' }, enabled: { type: Boolean, default: true } }
  },
  walletAddresses: { TRC20: { type: String, default: '' }, BEP20: { type: String, default: '' } },
  isTrc20Enabled: { type: Boolean, default: true },
  isBep20Enabled: { type: Boolean, default: true },
  depositFee: {
    enabled: { type: Boolean, default: true },
    threshold: { type: Number, default: 500 },
    feeAmount: { type: Number, default: 1.5 },
    minDeposit: { type: Number, default: 2 }
  },
  referral: {
    enabled: { type: Boolean, default: true },
    commissionType: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
    commissionValue: { type: Number, default: 5 },
    minWithdrawal: { type: Number, default: 100 }
  },
  support: { telegramUsername: { type: String, default: '' }, email: { type: String, default: '' } },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const TransactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['deposit', 'withdrawal', 'referral_withdrawal'], required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending' },
  usdtAmount: { type: Number },
  inrAmount: { type: Number },
  exchangeRate: { type: Number },
  feeAmount: { type: Number, default: 0 },
  feeType: { type: String, enum: ['deposit_fee', 'none'], default: 'none' },
  network: { type: String, enum: ['TRC20', 'BEP20', 'BANK', 'UPI'] },
  walletAddress: { type: String },
  transactionHash: { type: String, sparse: true },
  screenshotUrl: { type: String },
  payoutMethod: { type: mongoose.Schema.Types.ObjectId, ref: 'PayoutMethod' },
  payoutDetails: { accountHolderName: String, bankName: String, accountNumber: String, ifscCode: String, upiId: String },
  adminNote: { type: String },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  isWalletCredited: { type: Boolean, default: false },
  isWalletDebited: { type: Boolean, default: false },
  referralCommissionAwarded: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const AdminLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed },
  orderId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const PayoutMethodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['bank', 'upi'], required: true },
  isDefault: { type: Boolean, default: false },
  accountHolderName: String,
  bankName: String,
  accountNumber: String,
  ifscCode: String,
  upiId: String,
  createdAt: { type: Date, default: Date.now }
});

// ============================================
// CONNECTION & MODEL MANAGEMENT
// ============================================

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null, db: null, models: {} };
}

async function connectDB() {
  // Return existing connection with models
  if (cached.conn && cached.db) {
    return cached.conn;
  }

  if (!cached.promise) {
    console.log(`[DB] ========================================`);
    console.log(`[DB] Connecting to: ${DB_NAME}`);
    console.log(`[DB] ========================================`);

    // CRITICAL: Clear ALL existing mongoose state
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    
    // Clear all models from default mongoose
    Object.keys(mongoose.models).forEach(m => delete mongoose.models[m]);
    Object.keys(mongoose.connection.models || {}).forEach(m => delete mongoose.connection.models[m]);

    const opts = {
      dbName: DB_NAME,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGO_URL, opts)
      .then(async (mongooseInstance) => {
        // Get the specific database
        cached.db = mongooseInstance.connection.useDb(DB_NAME, { useCache: true });
        
        // Create models on the CORRECT database connection
        cached.models = {
          User: cached.db.model('User', UserSchema),
          Wallet: cached.db.model('Wallet', WalletSchema),
          Settings: cached.db.model('Settings', SettingsSchema),
          Transaction: cached.db.model('Transaction', TransactionSchema),
          AdminLog: cached.db.model('AdminLog', AdminLogSchema),
          PayoutMethod: cached.db.model('PayoutMethod', PayoutMethodSchema),
        };

        console.log(`[DB] ✅ Connected to: ${cached.db.name}`);
        console.log(`[DB] ✅ Models bound to: ${cached.db.name}`);
        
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

// Get model - MUST be called after connectDB()
function getModels() {
  if (!cached.models || Object.keys(cached.models).length === 0) {
    throw new Error('[DB] Models not initialized. Call connectDB() first.');
  }
  return cached.models;
}

export { getModels, DB_NAME };
export default connectDB;
