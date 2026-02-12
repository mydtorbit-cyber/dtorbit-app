import mongoose from 'mongoose';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

const transactionSchema = new mongoose.Schema({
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
  payoutDetails: {
    accountHolderName: String,
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    upiId: String
  },
  adminNote: { type: String },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date },
  isWalletCredited: { type: Boolean, default: false },
  isWalletDebited: { type: Boolean, default: false },
  referralCommissionAwarded: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ type: 1 });

function getTransactionModel() {
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.Transaction || db.model('Transaction', transactionSchema);
    } catch (e) {}
  }
  return mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
}

const Transaction = new Proxy({}, {
  get(target, prop) {
    const model = getTransactionModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default Transaction;
