import mongoose from 'mongoose';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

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
  walletAddresses: {
    TRC20: { type: String, default: '' },
    BEP20: { type: String, default: '' }
  },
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
  support: {
    telegramUsername: { type: String, default: '' },
    email: { type: String, default: '' }
  },
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

function getSettingsModel() {
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.Settings || db.model('Settings', settingsSchema);
    } catch (e) {}
  }
  return mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
}

const Settings = new Proxy({}, {
  get(target, prop) {
    const model = getSettingsModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default Settings;
