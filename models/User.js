import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Generate unique referral code
function generateReferralCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'DTO';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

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
  // Migration fields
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
  // Referral System Fields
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

// Generate referral code before save
userSchema.pre('save', async function(next) {
  // Hash password if modified
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  
  // Generate referral code for new users (non-admin)
  if (this.isNew && !this.referralCode && this.role === 'user') {
    let code = generateReferralCode();
    // Ensure uniqueness
    let exists = await mongoose.models.User.findOne({ referralCode: code });
    while (exists) {
      code = generateReferralCode();
      exists = await mongoose.models.User.findOne({ referralCode: code });
    }
    this.referralCode = code;
  }
  
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Indexes are defined in schema with unique/sparse, no need to redeclare
// userSchema.index({ referralCode: 1 }); - Already unique in schema
// userSchema.index({ referredBy: 1 }); - Removed duplicate

export default mongoose.models.User || mongoose.model('User', userSchema);
