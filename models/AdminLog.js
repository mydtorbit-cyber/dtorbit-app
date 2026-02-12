import mongoose from 'mongoose';

const adminLogSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  orderId: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

adminLogSchema.index({ adminId: 1, timestamp: -1 });
adminLogSchema.index({ orderId: 1 });

export default mongoose.models.AdminLog || mongoose.model('AdminLog', adminLogSchema);