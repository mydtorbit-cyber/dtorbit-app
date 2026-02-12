import mongoose from 'mongoose';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

const adminLogSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed },
  orderId: { type: String },
  createdAt: { type: Date, default: Date.now }
});

adminLogSchema.index({ adminId: 1 });
adminLogSchema.index({ createdAt: -1 });
adminLogSchema.index({ action: 1 });

function getAdminLogModel() {
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.AdminLog || db.model('AdminLog', adminLogSchema);
    } catch (e) {}
  }
  return mongoose.models.AdminLog || mongoose.model('AdminLog', adminLogSchema);
}

const AdminLog = new Proxy({}, {
  get(target, prop) {
    const model = getAdminLogModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default AdminLog;
