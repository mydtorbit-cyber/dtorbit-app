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
    enum: ['deposit', 'withdrawal', 'admin_adjustment'],
    required: true
  },
  usdtAmount: {
    type: Number,
    required: function() { return this.type === 'deposit'; }
  },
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
  network: {
    type: String,
    enum: ['TRC20', 'BEP20'],
    required: function() { return this.type === 'deposit'; }
  },
  transactionHash: {
    type: String,
    sparse: true,
    unique: true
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
transactionSchema.index({ transactionHash: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ type: 1 });

export default mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);