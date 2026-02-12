import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'referral_bonus', 'referral_withdrawal', 'admin_credit', 'admin_debit', 'bonus', 'admin_adjustment'],
    required: true
  },
  // USDT Amount fields (for deposits)
  originalUsdtAmount: {
    type: Number,
    required: function() { return this.type === 'deposit'; }
  },
  transactionFeeUsdt: {
    type: Number,
    default: 0
  },
  netUsdtAmount: {
    type: Number,
    required: function() { return this.type === 'deposit'; }
  },
  // Legacy field for backward compatibility
  usdtAmount: {
    type: Number
  },
  // INR Amount
  inrAmount: {
    type: Number,
    required: true
  },
  conversionRate: {
    type: Number,
    required: function() { return this.type === 'deposit'; }
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'rejected'],
    default: 'pending'
  },
  // CRITICAL SECURITY: Wallet credit/debit flags to prevent double processing
  isWalletCredited: {
    type: Boolean,
    default: false
  },
  isWalletDebited: {
    type: Boolean,
    default: false
  },
  // Payment proof for withdrawals (uploaded by admin)
  paymentProof: {
    type: String,
    default: null
  },
  paymentProofUploadedAt: {
    type: Date,
    default: null
  },
  network: {
    type: String,
    enum: ['TRC20', 'BEP20']
  },
  transactionHash: {
    type: String,
    sparse: true
  },
  screenshot: {
    type: String,
    default: null
  },
  walletAddress: {
    type: String
  },
  payoutMethodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PayoutMethod'
  },
  // Referral fields
  sourceUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sourceTransactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  referralCommissionRate: {
    type: Number
  },
  // Admin fields
  rejectionReason: {
    type: String,
    default: null
  },
  adminNote: {
    type: String,
    default: null
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

transactionSchema.index({ userId: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ type: 1 });
// transactionHash already has sparse:true in schema field definition
// transactionSchema.index({ transactionHash: 1 }, { sparse: true, unique: true });

export default mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
