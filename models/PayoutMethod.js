import mongoose from 'mongoose';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

const payoutMethodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['bank', 'upi'], required: true },
  isDefault: { type: Boolean, default: false },
  accountHolderName: String,
  bankName: String,
  accountNumber: String,
  ifscCode: String,
  upiId: String,
  createdAt: { type: Date, default: Date.now }
});

payoutMethodSchema.index({ userId: 1 });

function getPayoutMethodModel() {
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.PayoutMethod || db.model('PayoutMethod', payoutMethodSchema);
    } catch (e) {}
  }
  return mongoose.models.PayoutMethod || mongoose.model('PayoutMethod', payoutMethodSchema);
}

const PayoutMethod = new Proxy({}, {
  get(target, prop) {
    const model = getPayoutMethodModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default PayoutMethod;
