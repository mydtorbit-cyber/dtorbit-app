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
  // Wallet configuration with enable/disable
  wallets: {
    TRC20: {
      address: { type: String, default: '' },
      enabled: { type: Boolean, default: true }
    },
    BEP20: {
      address: { type: String, default: '' },
      enabled: { type: Boolean, default: true }
    }
  },
  // Legacy field for backward compatibility
  walletAddresses: {
    TRC20: { type: String, default: '' },
    BEP20: { type: String, default: '' }
  },
  // Deposit Fee Settings
  depositFee: {
    enabled: {
      type: Boolean,
      default: true
    },
    threshold: {
      type: Number,
      default: 500  // USDT threshold
    },
    feeAmount: {
      type: Number,
      default: 1.5  // USDT fee for deposits below threshold
    },
    minDeposit: {
      type: Number,
      default: 2  // Minimum USDT deposit (must be > fee)
    }
  },
  // Referral System Settings
  referral: {
    enabled: {
      type: Boolean,
      default: true
    },
    commissionType: {
      type: String,
      enum: ['percentage', 'fixed'],
      default: 'percentage'
    },
    commissionValue: {
      type: Number,
      default: 5  // 5% or ₹5 based on type
    },
    minWithdrawal: {
      type: Number,
      default: 100  // Minimum INR to withdraw referral balance
    }
  },
  // Support Contact Settings
  support: {
    telegramUsername: {
      type: String,
      default: ''  // e.g., "dtorbit_support" (without @)
    },
    email: {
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
