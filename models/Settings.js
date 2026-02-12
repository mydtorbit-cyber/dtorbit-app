import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  usdtBuyRate: {
    type: Number,
    required: true,
    default: 92.5
  },
  maxOrderLimit: {
    type: Number,
    required: true,
    default: 50000
  },
  minWithdrawal: {
    type: Number,
    default: 10
  },
  maxWithdrawal: {
    type: Number,
    default: 10000
  },
  walletAddresses: {
    TRC20: {
      type: String,
      default: ''
    },
    BEP20: {
      type: String,
      default: ''
    }
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

export default mongoose.models.Settings || mongoose.model('Settings', settingsSchema);