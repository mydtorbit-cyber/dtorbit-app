// Lazy model loader - ensures database connection before model use
import mongoose from 'mongoose';
import connectDB, { TARGET_DB_NAME } from './db';

// Schema definitions
const schemas = {};

// User Schema
schemas.User = new mongoose.Schema({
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

// Wallet Schema
schemas.Wallet = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  inrTotalBalance: { type: Number, default: 0 },
  inrAvailableBalance: { type: Number, default: 0 },
  inrLockedBalance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Settings Schema
schemas.Settings = new mongoose.Schema({
  usdtBuyRate: { type: Number, required: true, default: 92.5 },
  maxOrderLimit: { type: Number, required: true, default: 50000 },
  minWithdrawal: { type: Number, default: 10 },
  maxWithdrawal: { type: Number, default: 10000 },
  wallets: {
    TRC20: { address: { type: String, default: '' }, enabled: { type: Boolean, default: true } },
    BEP20: { address: { type: String, default: '' }, enabled: { type: Boolean, default: true } }
  },
  walletAddresses: { TRC20: { type: String, default: '' }, BEP20: { type: String, default: '' } },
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

// Transaction Schema
schemas.Transaction = new mongoose.Schema({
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

// AdminLog Schema
schemas.AdminLog = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed },
  orderId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// PayoutMethod Schema
schemas.PayoutMethod = new mongoose.Schema({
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

// Track which database models are bound to
let boundToDb = null;
const modelCache = {};

// Get or create model - ALWAYS ensures connection first
async function getModel(name) {
  // Ensure database connection
  await connectDB();
  
  // Check if we need to rebind models (database changed)
  if (boundToDb !== TARGET_DB_NAME) {
    console.log(`[Models] Rebinding models to database: ${TARGET_DB_NAME}`);
    
    // Clear existing models
    Object.keys(mongoose.models).forEach(m => delete mongoose.models[m]);
    Object.keys(modelCache).forEach(m => delete modelCache[m]);
    
    boundToDb = TARGET_DB_NAME;
  }
  
  // Return cached model if exists
  if (modelCache[name]) {
    return modelCache[name];
  }
  
  // Create new model bound to current connection
  if (!schemas[name]) {
    throw new Error(`Unknown model: ${name}`);
  }
  
  const model = mongoose.models[name] || mongoose.model(name, schemas[name]);
  modelCache[name] = model;
  
  return model;
}

// Export lazy model getters
export const getUser = () => getModel('User');
export const getWallet = () => getModel('Wallet');
export const getSettings = () => getModel('Settings');
export const getTransaction = () => getModel('Transaction');
export const getAdminLog = () => getModel('AdminLog');
export const getPayoutMethod = () => getModel('PayoutMethod');

export default {
  getUser,
  getWallet,
  getSettings,
  getTransaction,
  getAdminLog,
  getPayoutMethod
};
