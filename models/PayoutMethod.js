import mongoose from 'mongoose';

const payoutMethodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['bank', 'upi'],
    required: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: true
  },
  bankDetails: {
    accountName: String,
    accountNumber: String,
    ifscCode: String,
    bankName: String
  },
  upiDetails: {
    upiId: String,
    name: String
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

payoutMethodSchema.index({ userId: 1 });

export default mongoose.models.PayoutMethod || mongoose.model('PayoutMethod', payoutMethodSchema);