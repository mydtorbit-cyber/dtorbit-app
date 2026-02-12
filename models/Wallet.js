import mongoose from 'mongoose';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  inrTotalBalance: { type: Number, default: 0 },
  inrAvailableBalance: { type: Number, default: 0 },
  inrLockedBalance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

walletSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

function getWalletModel() {
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.Wallet || db.model('Wallet', walletSchema);
    } catch (e) {}
  }
  return mongoose.models.Wallet || mongoose.model('Wallet', walletSchema);
}

const Wallet = new Proxy({}, {
  get(target, prop) {
    const model = getWalletModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default Wallet;
