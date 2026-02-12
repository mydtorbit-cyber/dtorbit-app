import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  usdtAmount: {
    type: Number,
    required: true
  },
  inrAmount: {
    type: Number,
    required: true
  },
  lockedRate: {
    type: Number,
    required: true
  },
  network: {
    type: String,
    enum: ['TRC20', 'BEP20'],
    required: true
  },
  walletAddress: {
    type: String,
    required: true
  },
  transactionHash: {
    type: String,
    required: true,
    unique: true
  },
  screenshot: {
    type: String,
    default: null
  },
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    upiId: String
  },
  status: {
    type: String,
    enum: ['pending', 'usdt_received', 'inr_sent', 'completed', 'rejected'],
    default: 'pending'
  },
  rateLockExpiry: {
    type: Date,
    required: true
  },
  rejectionReason: {
    type: String,
    default: null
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

orderSchema.index({ transactionHash: 1 });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);