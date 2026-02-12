import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const DB_NAME = process.env.DB_NAME;
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI;

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  forcePasswordChange: {
    type: Boolean,
    default: false
  },
  isMigrated: {
    type: Boolean,
    default: false
  },
  migrationStatus: {
    type: String,
    enum: ['pending', 'email_sent', 'password_changed', 'active', null],
    default: null
  },
  migratedAt: {
    type: Date,
    default: null
  },
  fullName: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  telegramId: {
    type: String,
    default: ''
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  totalReferralEarnings: {
    type: Number,
    default: 0
  },
  referralBalance: {
    type: Number,
    default: 0
  },
  referralCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Generate referral code before saving
userSchema.pre('save', function(next) {
  if (!this.referralCode && this.role === 'user') {
    this.referralCode = 'DTO' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Dynamic model getter that uses correct database
function getUserModel() {
  // If mongoose is connected and has useDb, use it
  if (mongoose.connection.readyState === 1 && DB_NAME) {
    try {
      const db = mongoose.connection.useDb(DB_NAME, { useCache: true });
      return db.models.User || db.model('User', userSchema);
    } catch (e) {
      // Fall back to default
    }
  }
  return mongoose.models.User || mongoose.model('User', userSchema);
}

// Export a proxy that always gets the correct model
const User = new Proxy({}, {
  get(target, prop) {
    const model = getUserModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  }
});

export default User;
