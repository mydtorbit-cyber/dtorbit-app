import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  inrTotalBalance: {
    type: Number,
    default: 0,
    min: 0
  },
  inrAvailableBalance: {
    type: Number,
    default: 0,
    min: 0
  },
  inrLockedBalance: {
    type: Number,
    default: 0,
    min: 0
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

walletSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// userId already has unique:true in schema, no duplicate index needed
// walletSchema.index({ userId: 1 });

export default mongoose.models.Wallet || mongoose.model('Wallet', walletSchema);