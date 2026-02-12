import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Wallet from '@/models/Wallet';
import Transaction from '@/models/Transaction';
import PayoutMethod from '@/models/PayoutMethod';
import Settings from '@/models/Settings';
import AdminLog from '@/models/AdminLog';
import { generateToken, requireAuth, requireAdmin } from '@/lib/auth';
import { saveUploadedFile, validateFileUpload } from '@/lib/upload';
import { Resend } from 'resend';
import Papa from 'papaparse';
import bcrypt from 'bcryptjs';

// Initialize Resend
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

// Helper to generate transaction ID
function generateTransactionId(type) {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const prefix = type === 'deposit' ? 'DEP' : 'WTH';
  return `${prefix}${timestamp}${random}`;
}

// Helper to generate secure temporary password
function generateTempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let password = '';
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password + '!1'; // Add special char and number for strength
}

// Helper to log admin actions
async function logAdminAction(adminId, action, details = {}, transactionId = null) {
  try {
    await AdminLog.create({
      adminId,
      action,
      details,
      orderId: transactionId
    });
  } catch (error) {
    console.error('Failed to log admin action:', error);
  }
}

// ============= AUTH ROUTES =============

async function handleSignup(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { email, password, referralCode } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    // Check referral code if provided
    let referrer = null;
    if (referralCode && referralCode.trim()) {
      referrer = await User.findOne({ 
        referralCode: referralCode.toUpperCase().trim(),
        role: 'user'
      });
      
      if (!referrer) {
        return NextResponse.json(
          { error: 'Invalid referral code' },
          { status: 400 }
        );
      }
    }

    const user = await User.create({
      email,
      password,
      role: 'user',
      referredBy: referrer?._id || null
    });

    // Update referrer's referral count
    if (referrer) {
      await User.findByIdAndUpdate(referrer._id, {
        $inc: { referralCount: 1 }
      });
    }

    // Create wallet for new user
    await Wallet.create({
      userId: user._id,
      inrTotalBalance: 0,
      inrAvailableBalance: 0,
      inrLockedBalance: 0
    });

    const token = generateToken(user);

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        referralCode: user.referralCode
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Failed to create account' },
      { status: 500 }
    );
  }
}

async function handleLogin(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Regular users should not use admin login
    if (user.role === 'admin') {
      return NextResponse.json(
        { error: 'Admins must use admin login page' },
        { status: 403 }
      );
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = generateToken(user);

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        forcePasswordChange: user.forcePasswordChange
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    );
  }
}

// Admin-specific login
async function handleAdminLogin(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email, role: 'admin' });
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid admin credentials' },
        { status: 401 }
      );
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid admin credentials' },
        { status: 401 }
      );
    }

    const token = generateToken(user);

    // Log admin login
    await logAdminAction(user._id, 'ADMIN_LOGIN', { email: user.email });

    return NextResponse.json({
      success: true,
      token,
      forcePasswordChange: user.forcePasswordChange,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        forcePasswordChange: user.forcePasswordChange
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    );
  }
}

// Verify token endpoint
async function handleVerifyToken(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    
    const dbUser = await User.findById(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: dbUser._id,
        email: dbUser.email,
        role: dbUser.role,
        forcePasswordChange: dbUser.forcePasswordChange
      }
    });
  } catch (error) {
    console.error('Verify token error:', error);
    return NextResponse.json(
      { error: 'Invalid or expired token' },
      { status: 401 }
    );
  }
}

async function handleChangePassword(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    const body = await request.json();
    const { currentPassword, newPassword } = body;

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Current and new password are required' },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    const dbUser = await User.findById(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const isValidPassword = await dbUser.comparePassword(currentPassword);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      );
    }

    dbUser.password = newPassword;
    dbUser.forcePasswordChange = false;
    
    // Update migration status if user was migrated
    if (dbUser.isMigrated && dbUser.migrationStatus !== 'active') {
      dbUser.migrationStatus = 'password_changed';
    }
    
    await dbUser.save();

    const newToken = generateToken(dbUser);

    return NextResponse.json({
      success: true,
      token: newToken,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    return NextResponse.json(
      { error: 'Failed to change password' },
      { status: 500 }
    );
  }
}

async function handleGetMe(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    
    const dbUser = await User.findById(user.id).select('-password');
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: dbUser._id,
        email: dbUser.email,
        role: dbUser.role,
        referralCode: dbUser.referralCode,
        referralBalance: dbUser.referralBalance || 0,
        totalReferralEarnings: dbUser.totalReferralEarnings || 0,
        referralCount: dbUser.referralCount || 0,
        forcePasswordChange: dbUser.forcePasswordChange
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
}

// ============= REFERRAL ROUTES =============

async function handleGetReferralData(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    
    const dbUser = await User.findById(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get referral history
    const referralTransactions = await Transaction.find({
      userId: user.id,
      type: { $in: ['referral_bonus', 'referral_withdrawal'] }
    })
      .populate('sourceUserId', 'email')
      .sort({ createdAt: -1 })
      .limit(50);

    // Get referred users count
    const referredUsers = await User.countDocuments({ referredBy: user.id });

    // Get settings for referral info
    const settings = await Settings.findOne();
    const referralSettings = settings?.referral || {
      enabled: true,
      commissionType: 'percentage',
      commissionValue: 5,
      minWithdrawal: 100
    };

    return NextResponse.json({
      success: true,
      referral: {
        code: dbUser.referralCode,
        balance: dbUser.referralBalance || 0,
        totalEarnings: dbUser.totalReferralEarnings || 0,
        referredUsers: referredUsers,
        transactions: referralTransactions,
        settings: {
          enabled: referralSettings.enabled,
          commissionType: referralSettings.commissionType,
          commissionValue: referralSettings.commissionValue,
          minWithdrawal: referralSettings.minWithdrawal
        }
      }
    });
  } catch (error) {
    console.error('Get referral data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch referral data' },
      { status: 500 }
    );
  }
}

async function handleCreateReferralWithdrawal(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    const body = await request.json();
    const { amount } = body;

    const dbUser = await User.findById(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get settings for min withdrawal
    const settings = await Settings.findOne();
    const minWithdrawal = settings?.referral?.minWithdrawal || 100;

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    if (amount < minWithdrawal) {
      return NextResponse.json(
        { error: `Minimum referral withdrawal is ₹${minWithdrawal}` },
        { status: 400 }
      );
    }

    if (amount > dbUser.referralBalance) {
      return NextResponse.json(
        { error: 'Insufficient referral balance' },
        { status: 400 }
      );
    }

    // Deduct from referral balance
    dbUser.referralBalance -= amount;
    await dbUser.save();

    // Create referral withdrawal transaction
    const transaction = await Transaction.create({
      transactionId: generateTransactionId('refwithdraw'),
      userId: user.id,
      type: 'referral_withdrawal',
      inrAmount: amount,
      status: 'pending'
    });

    return NextResponse.json({
      success: true,
      message: 'Referral withdrawal request submitted',
      transaction: {
        transactionId: transaction.transactionId,
        amount: transaction.inrAmount,
        status: transaction.status
      }
    });
  } catch (error) {
    console.error('Create referral withdrawal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create withdrawal' },
      { status: 500 }
    );
  }
}

// ============= WALLET ROUTES =============

async function handleGetWallet(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    let wallet = await Wallet.findOne({ userId: user.id });
    
    if (!wallet) {
      wallet = await Wallet.create({
        userId: user.id,
        inrTotalBalance: 0,
        inrAvailableBalance: 0,
        inrLockedBalance: 0
      });
    }

    return NextResponse.json({
      success: true,
      wallet: {
        inr_total_balance: wallet.inrTotalBalance || 0,
        inr_available_balance: wallet.inrAvailableBalance || 0,
        inr_locked_balance: wallet.inrLockedBalance || 0
      }
    });
  } catch (error) {
    console.error('Get wallet error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wallet' },
      { status: 500 }
    );
  }
}

// ============= TRANSACTION ROUTES =============

async function handleGetTransactions(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const status = url.searchParams.get('status');

    let query = { userId: user.id };
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;

    const transactions = await Transaction.find(query)
      .populate('payoutMethodId')
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

async function handleGetRecentTransactions(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const transactions = await Transaction.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .limit(5);

    return NextResponse.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get recent transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recent transactions' },
      { status: 500 }
    );
  }
}

// ============= DEPOSIT ROUTES =============

async function handleCreateDeposit(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const formData = await request.formData();
    const originalAmount = parseFloat(formData.get('amount'));
    const network = formData.get('network');
    const transactionHash = formData.get('transactionHash');
    const screenshot = formData.get('screenshot');

    // Get settings for wallet address, conversion rate, and fee config
    const settings = await Settings.findOne();
    if (!settings) {
      return NextResponse.json(
        { error: 'System settings not configured' },
        { status: 500 }
      );
    }

    // CRITICAL: Check if network is enabled
    if (!network || !['TRC20', 'BEP20'].includes(network)) {
      return NextResponse.json(
        { error: 'Invalid network' },
        { status: 400 }
      );
    }

    // Check if the selected network is enabled by admin
    const isNetworkEnabled = settings.wallets?.[network]?.enabled ?? true;
    if (!isNetworkEnabled) {
      return NextResponse.json(
        { error: 'This network is currently disabled.' },
        { status: 400 }
      );
    }

    // Fee configuration
    const feeConfig = settings.depositFee || { enabled: true, threshold: 500, feeAmount: 1.5, minDeposit: 2 };
    const minDeposit = feeConfig.minDeposit || 2;

    // Validation
    if (!originalAmount || originalAmount < minDeposit) {
      return NextResponse.json(
        { error: `Minimum deposit amount is ${minDeposit} USDT` },
        { status: 400 }
      );
    }

    if (!transactionHash || transactionHash.trim().length === 0) {
      return NextResponse.json(
        { error: 'Transaction hash is required' },
        { status: 400 }
      );
    }

    // Calculate fee
    let transactionFeeUsdt = 0;
    if (feeConfig.enabled && originalAmount < feeConfig.threshold) {
      transactionFeeUsdt = feeConfig.feeAmount;
    }

    // Calculate net USDT after fee
    const netUsdtAmount = originalAmount - transactionFeeUsdt;
    
    // Prevent negative net amount
    if (netUsdtAmount <= 0) {
      return NextResponse.json(
        { error: `Deposit amount must be greater than ${transactionFeeUsdt} USDT (fee amount)` },
        { status: 400 }
      );
    }

    // Check for duplicate transaction hash
    const existingTx = await Transaction.findOne({ transactionHash: transactionHash.trim() });
    if (existingTx) {
      return NextResponse.json(
        { error: 'This transaction hash has already been submitted' },
        { status: 400 }
      );
    }

    // Get wallet address - prefer new structure, fallback to legacy
    const walletAddress = settings.wallets?.[network]?.address || settings.walletAddresses?.[network];
    if (!walletAddress) {
      return NextResponse.json(
        { error: `${network} wallet address not configured` },
        { status: 500 }
      );
    }

    // Lock conversion rate at deposit time
    const conversionRate = settings.usdtBuyRate;
    // Calculate INR based on NET USDT (after fee deduction)
    const inrAmount = netUsdtAmount * conversionRate;

    // Handle screenshot upload
    let screenshotPath = null;
    if (screenshot && screenshot.size > 0) {
      const validation = validateFileUpload(screenshot);
      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.error },
          { status: 400 }
        );
      }
      screenshotPath = await saveUploadedFile(screenshot, 'screenshots');
    }

    // Create deposit transaction with fee breakdown
    const transaction = await Transaction.create({
      transactionId: generateTransactionId('deposit'),
      userId: user.id,
      type: 'deposit',
      originalUsdtAmount: originalAmount,
      transactionFeeUsdt: transactionFeeUsdt,
      netUsdtAmount: netUsdtAmount,
      usdtAmount: originalAmount, // Keep for backward compatibility
      conversionRate: conversionRate,
      inrAmount: inrAmount,
      status: 'pending',
      network,
      transactionHash: transactionHash.trim(),
      screenshot: screenshotPath,
      walletAddress
    });

    return NextResponse.json({
      success: true,
      message: 'Deposit request submitted successfully',
      transaction: {
        transactionId: transaction.transactionId,
        originalUsdtAmount: transaction.originalUsdtAmount,
        transactionFeeUsdt: transaction.transactionFeeUsdt,
        netUsdtAmount: transaction.netUsdtAmount,
        conversionRate: transaction.conversionRate,
        inrAmount: transaction.inrAmount,
        status: transaction.status
      }
    });
  } catch (error) {
    console.error('Create deposit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create deposit' },
      { status: 500 }
    );
  }
}

// ============= WITHDRAWAL ROUTES =============

async function handleCreateWithdrawal(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    const body = await request.json();
    const { amount, payoutMethodId } = body;

    // Validation
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    if (!payoutMethodId) {
      return NextResponse.json(
        { error: 'Payout method is required' },
        { status: 400 }
      );
    }

    // Check payout method exists and belongs to user
    const payoutMethod = await PayoutMethod.findOne({ _id: payoutMethodId, userId: user.id });
    if (!payoutMethod) {
      return NextResponse.json(
        { error: 'Invalid payout method' },
        { status: 400 }
      );
    }

    // Get user wallet
    const wallet = await Wallet.findOne({ userId: user.id });
    if (!wallet) {
      return NextResponse.json(
        { error: 'Wallet not found' },
        { status: 404 }
      );
    }

    // Check if user has sufficient INR balance
    if (wallet.inrAvailableBalance < amount) {
      return NextResponse.json(
        { error: 'Insufficient balance' },
        { status: 400 }
      );
    }

    // Get settings for min/max withdrawal limits
    const settings = await Settings.findOne();
    const minWithdrawal = settings?.minWithdrawal || 10;
    const maxWithdrawal = settings?.maxWithdrawal || 10000;

    if (amount < minWithdrawal) {
      return NextResponse.json(
        { error: `Minimum withdrawal amount is ₹${minWithdrawal}` },
        { status: 400 }
      );
    }

    if (amount > maxWithdrawal) {
      return NextResponse.json(
        { error: `Maximum withdrawal amount is ₹${maxWithdrawal}` },
        { status: 400 }
      );
    }

    // Deduct from available balance and add to locked balance (INR)
    wallet.inrAvailableBalance -= amount;
    wallet.inrLockedBalance += amount;
    await wallet.save();

    // Create withdrawal transaction (INR amount)
    const transaction = await Transaction.create({
      transactionId: generateTransactionId('withdrawal'),
      userId: user.id,
      type: 'withdrawal',
      inrAmount: amount,
      status: 'pending',
      payoutMethodId
    });

    return NextResponse.json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      transaction: {
        transactionId: transaction.transactionId,
        inrAmount: transaction.inrAmount,
        status: transaction.status,
        createdAt: transaction.createdAt
      }
    });
  } catch (error) {
    console.error('Create withdrawal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create withdrawal' },
      { status: 500 }
    );
  }
}

// ============= PAYOUT METHOD ROUTES =============

async function handleGetPayoutMethods(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const methods = await PayoutMethod.find({ userId: user.id }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      payoutMethods: methods
    });
  } catch (error) {
    console.error('Get payout methods error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payout methods' },
      { status: 500 }
    );
  }
}

async function handleCreatePayoutMethod(request) {
  try {
    await connectDB();
    const user = requireAuth(request);
    const body = await request.json();
    const { type, bankDetails, upiDetails, isDefault } = body;

    if (!type || !['bank', 'upi'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid payout method type' },
        { status: 400 }
      );
    }

    if (type === 'bank') {
      if (!bankDetails || !bankDetails.accountName || !bankDetails.accountNumber || !bankDetails.ifscCode || !bankDetails.bankName) {
        return NextResponse.json(
          { error: 'All bank details are required' },
          { status: 400 }
        );
      }
    } else {
      if (!upiDetails || !upiDetails.upiId) {
        return NextResponse.json(
          { error: 'UPI ID is required' },
          { status: 400 }
        );
      }
    }

    // If setting as default, remove default from other methods
    if (isDefault) {
      await PayoutMethod.updateMany(
        { userId: user.id },
        { isDefault: false }
      );
    }

    const payoutMethod = await PayoutMethod.create({
      userId: user.id,
      type,
      bankDetails: type === 'bank' ? bankDetails : undefined,
      upiDetails: type === 'upi' ? upiDetails : undefined,
      isDefault: isDefault || false
    });

    return NextResponse.json({
      success: true,
      message: 'Payout method added successfully',
      payoutMethod
    });
  } catch (error) {
    console.error('Create payout method error:', error);
    return NextResponse.json(
      { error: 'Failed to create payout method' },
      { status: 500 }
    );
  }
}

async function handleDeletePayoutMethod(request, methodId) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const method = await PayoutMethod.findOne({ _id: methodId, userId: user.id });
    if (!method) {
      return NextResponse.json(
        { error: 'Payout method not found' },
        { status: 404 }
      );
    }

    await PayoutMethod.deleteOne({ _id: methodId });

    return NextResponse.json({
      success: true,
      message: 'Payout method deleted successfully'
    });
  } catch (error) {
    console.error('Delete payout method error:', error);
    return NextResponse.json(
      { error: 'Failed to delete payout method' },
      { status: 500 }
    );
  }
}

// ============= SETTINGS ROUTES =============

async function handleGetSettings(request) {
  try {
    await connectDB();
    
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        usdtBuyRate: 92.5,
        maxOrderLimit: 50000,
        minWithdrawal: 10,
        maxWithdrawal: 10000,
        wallets: {
          TRC20: { address: '', enabled: true },
          BEP20: { address: '', enabled: true }
        },
        walletAddresses: {
          TRC20: '',
          BEP20: ''
        }
      });
    }

    return NextResponse.json({
      success: true,
      settings: {
        usdtBuyRate: settings.usdtBuyRate,
        maxOrderLimit: settings.maxOrderLimit,
        minWithdrawal: settings.minWithdrawal || 10,
        maxWithdrawal: settings.maxWithdrawal || 10000,
        wallets: settings.wallets || {
          TRC20: { address: settings.walletAddresses?.TRC20 || '', enabled: true },
          BEP20: { address: settings.walletAddresses?.BEP20 || '', enabled: true }
        },
        walletAddresses: settings.walletAddresses,
        depositFee: settings.depositFee || { enabled: true, threshold: 500, feeAmount: 1.5, minDeposit: 2 },
        support: settings.support || { telegramUsername: '', email: '' }
      }
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

// Admin: Get full settings including referral and fee config
async function handleGetFullSettings(request) {
  try {
    await connectDB();
    requireAdmin(request);
    
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        usdtBuyRate: 92.5,
        maxOrderLimit: 50000,
        minWithdrawal: 10,
        maxWithdrawal: 10000,
        wallets: {
          TRC20: { address: '', enabled: true },
          BEP20: { address: '', enabled: true }
        },
        walletAddresses: { TRC20: '', BEP20: '' },
        depositFee: { enabled: true, threshold: 500, feeAmount: 1.5, minDeposit: 2 },
        referral: { enabled: true, commissionType: 'percentage', commissionValue: 5, minWithdrawal: 100 }
      });
    }

    return NextResponse.json({
      success: true,
      settings: {
        usdtBuyRate: settings.usdtBuyRate,
        maxOrderLimit: settings.maxOrderLimit,
        minWithdrawal: settings.minWithdrawal || 10,
        maxWithdrawal: settings.maxWithdrawal || 10000,
        wallets: settings.wallets || {
          TRC20: { address: settings.walletAddresses?.TRC20 || '', enabled: true },
          BEP20: { address: settings.walletAddresses?.BEP20 || '', enabled: true }
        },
        walletAddresses: settings.walletAddresses,
        depositFee: settings.depositFee || { enabled: true, threshold: 500, feeAmount: 1.5, minDeposit: 2 },
        referral: settings.referral || { enabled: true, commissionType: 'percentage', commissionValue: 5, minWithdrawal: 100 },
        support: settings.support || { telegramUsername: '', email: '' }
      }
    });
  } catch (error) {
    console.error('Get full settings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    );
  }
}

async function handleUpdateSettings(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { usdtBuyRate, maxOrderLimit, minWithdrawal, maxWithdrawal, walletAddresses, wallets, referral, depositFee, support } = body;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    const oldSettings = { ...settings.toObject() };

    if (usdtBuyRate !== undefined) settings.usdtBuyRate = usdtBuyRate;
    if (maxOrderLimit !== undefined) settings.maxOrderLimit = maxOrderLimit;
    if (minWithdrawal !== undefined) settings.minWithdrawal = minWithdrawal;
    if (maxWithdrawal !== undefined) settings.maxWithdrawal = maxWithdrawal;
    
    // Update wallets with enable/disable support (new structure)
    if (wallets !== undefined) {
      settings.wallets = {
        TRC20: {
          address: wallets.TRC20?.address ?? settings.wallets?.TRC20?.address ?? '',
          enabled: wallets.TRC20?.enabled ?? settings.wallets?.TRC20?.enabled ?? true
        },
        BEP20: {
          address: wallets.BEP20?.address ?? settings.wallets?.BEP20?.address ?? '',
          enabled: wallets.BEP20?.enabled ?? settings.wallets?.BEP20?.enabled ?? true
        }
      };
      // Also update legacy field for backward compatibility
      settings.walletAddresses = {
        TRC20: settings.wallets.TRC20.address,
        BEP20: settings.wallets.BEP20.address
      };
    }
    
    // Legacy wallet addresses update (if wallets not provided)
    if (walletAddresses !== undefined && wallets === undefined) {
      settings.walletAddresses = walletAddresses;
      // Also update new structure
      if (walletAddresses.TRC20 !== undefined) {
        settings.wallets = settings.wallets || {};
        settings.wallets.TRC20 = settings.wallets.TRC20 || {};
        settings.wallets.TRC20.address = walletAddresses.TRC20;
      }
      if (walletAddresses.BEP20 !== undefined) {
        settings.wallets = settings.wallets || {};
        settings.wallets.BEP20 = settings.wallets.BEP20 || {};
        settings.wallets.BEP20.address = walletAddresses.BEP20;
      }
    }
    
    // Update referral settings
    if (referral !== undefined) {
      settings.referral = {
        enabled: referral.enabled ?? settings.referral?.enabled ?? true,
        commissionType: referral.commissionType || settings.referral?.commissionType || 'percentage',
        commissionValue: referral.commissionValue ?? settings.referral?.commissionValue ?? 5,
        minWithdrawal: referral.minWithdrawal ?? settings.referral?.minWithdrawal ?? 100
      };
    }

    // Update deposit fee settings
    if (depositFee !== undefined) {
      settings.depositFee = {
        enabled: depositFee.enabled ?? settings.depositFee?.enabled ?? true,
        threshold: depositFee.threshold ?? settings.depositFee?.threshold ?? 500,
        feeAmount: depositFee.feeAmount ?? settings.depositFee?.feeAmount ?? 1.5,
        minDeposit: depositFee.minDeposit ?? settings.depositFee?.minDeposit ?? 2
      };
    }

    // Update support contact settings
    if (support !== undefined) {
      settings.support = {
        telegramUsername: support.telegramUsername ?? settings.support?.telegramUsername ?? '',
        email: support.email ?? settings.support?.email ?? ''
      };
    }

    settings.updatedAt = new Date();
    settings.updatedBy = admin.id;
    await settings.save();

    await logAdminAction(admin.id, 'UPDATE_SETTINGS', {
      oldSettings,
      newSettings: settings.toObject()
    });

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update settings' },
      { status: 500 }
    );
  }
}

// ============= ADMIN ROUTES =============

async function handleGetAllTransactions(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const url = new URL(request.url);
    const type = url.searchParams.get('type');
    const status = url.searchParams.get('status');

    let query = {};
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;

    const transactions = await Transaction.find(query)
      .populate('userId', 'email')
      .populate('payoutMethodId')
      .sort({ createdAt: -1 })
      .limit(200);

    return NextResponse.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get all transactions error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

async function handleApproveDeposit(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { transactionId, adminNote } = body;

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    // CRITICAL: Use atomic findOneAndUpdate to prevent race conditions
    // Only update if status is 'pending' AND isWalletCredited is not true
    const transaction = await Transaction.findOneAndUpdate(
      { 
        _id: transactionId, 
        type: 'deposit',
        status: 'pending',
        isWalletCredited: { $ne: true }  // Must not be already credited
      },
      { 
        $set: { 
          status: 'completed',
          isWalletCredited: true,
          processedBy: admin.id,
          processedAt: new Date(),
          adminNote: adminNote || '',
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!transaction) {
      // Check if transaction exists but was already processed
      const existingTx = await Transaction.findById(transactionId);
      if (!existingTx) {
        return NextResponse.json(
          { error: 'Deposit transaction not found' },
          { status: 404 }
        );
      }
      if (existingTx.status !== 'pending') {
        return NextResponse.json(
          { error: `Transaction already ${existingTx.status}. Cannot process again.` },
          { status: 400 }
        );
      }
      if (existingTx.isWalletCredited === true) {
        return NextResponse.json(
          { error: 'Wallet already credited for this transaction. Duplicate credit prevented.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Transaction cannot be processed' },
        { status: 400 }
      );
    }

    // CRITICAL: Atomic wallet update with conditions
    const walletUpdate = await Wallet.findOneAndUpdate(
      { userId: transaction.userId },
      { 
        $inc: { 
          inrTotalBalance: transaction.inrAmount,
          inrAvailableBalance: transaction.inrAmount
        },
        $set: { updatedAt: new Date() }
      },
      { new: true }
    );

    if (!walletUpdate) {
      // Rollback transaction status if wallet update fails
      await Transaction.findByIdAndUpdate(transactionId, {
        status: 'pending',
        isWalletCredited: false,
        processedBy: null,
        processedAt: null
      });
      return NextResponse.json(
        { error: 'Wallet not found. Transaction rolled back.' },
        { status: 404 }
      );
    }

    // Process Referral Commission (only if not already processed)
    const depositUser = await User.findById(transaction.userId);
    if (depositUser?.referredBy) {
      // Check if referral bonus already exists for this transaction
      const existingBonus = await Transaction.findOne({
        sourceTransactionId: transaction._id,
        type: 'referral_bonus'
      });

      if (!existingBonus) {
        const settings = await Settings.findOne();
        const referralSettings = settings?.referral || { enabled: true, commissionType: 'percentage', commissionValue: 5 };
        
        if (referralSettings.enabled) {
          const referrer = await User.findById(depositUser.referredBy);
          if (referrer) {
            // Calculate commission based on credited INR amount
            let commissionAmount = 0;
            if (referralSettings.commissionType === 'percentage') {
              commissionAmount = (transaction.inrAmount * referralSettings.commissionValue) / 100;
            } else {
              commissionAmount = referralSettings.commissionValue;
            }
            
            // Round to 2 decimals
            commissionAmount = Math.round(commissionAmount * 100) / 100;
            
            if (commissionAmount > 0) {
              // Update referrer's balance atomically
              await User.findByIdAndUpdate(referrer._id, {
                $inc: {
                  totalReferralEarnings: commissionAmount,
                  referralBalance: commissionAmount
                }
              });
              
              // Create referral bonus transaction
              await Transaction.create({
                transactionId: generateTransactionId('referral'),
                userId: referrer._id,
                type: 'referral_bonus',
                inrAmount: commissionAmount,
                status: 'completed',
                sourceUserId: depositUser._id,
                sourceTransactionId: transaction._id,
                referralCommissionRate: referralSettings.commissionValue,
                processedAt: new Date()
              });
            }
          }
        }
      }
    }

    await logAdminAction(admin.id, 'APPROVE_DEPOSIT', {
      transactionId: transaction.transactionId,
      originalUsdtAmount: transaction.originalUsdtAmount,
      transactionFeeUsdt: transaction.transactionFeeUsdt,
      netUsdtAmount: transaction.netUsdtAmount,
      conversionRate: transaction.conversionRate,
      inrAmount: transaction.inrAmount,
      userId: transaction.userId
    }, transaction._id);

    return NextResponse.json({
      success: true,
      message: 'Deposit approved successfully',
      transaction
    });
  } catch (error) {
    console.error('Approve deposit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to approve deposit' },
      { status: 500 }
    );
  }
}

async function handleRejectDeposit(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { transactionId, rejectionReason } = body;

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    if (!rejectionReason || rejectionReason.trim().length === 0) {
      return NextResponse.json(
        { error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    // CRITICAL: Atomic update to prevent double processing
    const transaction = await Transaction.findOneAndUpdate(
      { 
        _id: transactionId, 
        type: 'deposit',
        status: 'pending'
      },
      { 
        $set: { 
          status: 'rejected',
          rejectionReason,
          processedBy: admin.id,
          processedAt: new Date(),
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!transaction) {
      const existingTx = await Transaction.findById(transactionId);
      if (!existingTx) {
        return NextResponse.json(
          { error: 'Deposit transaction not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: `Transaction already ${existingTx.status}. Cannot process again.` },
        { status: 400 }
      );
    }

    await logAdminAction(admin.id, 'REJECT_DEPOSIT', {
      transactionId: transaction.transactionId,
      amount: transaction.inrAmount,
      userId: transaction.userId,
      rejectionReason
    }, transaction._id);

    return NextResponse.json({
      success: true,
      message: 'Deposit rejected',
      transaction
    });
  } catch (error) {
    console.error('Reject deposit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to reject deposit' },
      { status: 500 }
    );
  }
}

async function handleApproveWithdrawal(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    
    // Parse multipart form data for payment proof
    const formData = await request.formData();
    const transactionId = formData.get('transactionId');
    const adminNote = formData.get('adminNote') || '';
    const paymentProofFile = formData.get('paymentProof');

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    // Payment proof is mandatory for withdrawal approval
    if (!paymentProofFile || paymentProofFile.size === 0) {
      return NextResponse.json(
        { error: 'Payment proof screenshot is required to approve withdrawal' },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(paymentProofFile.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload JPG, PNG, or WebP image.' },
        { status: 400 }
      );
    }

    // Convert file to base64
    const bytes = await paymentProofFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = `data:${paymentProofFile.type};base64,${buffer.toString('base64')}`;

    // CRITICAL: Atomic update to prevent double processing
    const transaction = await Transaction.findOneAndUpdate(
      { 
        _id: transactionId, 
        type: 'withdrawal',
        status: 'pending',
        isWalletDebited: { $ne: true }
      },
      { 
        $set: { 
          status: 'completed',
          isWalletDebited: true,
          processedBy: admin.id,
          processedAt: new Date(),
          adminNote: adminNote,
          paymentProof: base64Image,
          paymentProofUploadedAt: new Date(),
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!transaction) {
      const existingTx = await Transaction.findById(transactionId);
      if (!existingTx) {
        return NextResponse.json(
          { error: 'Withdrawal transaction not found' },
          { status: 404 }
        );
      }
      if (existingTx.status !== 'pending') {
        return NextResponse.json(
          { error: `Transaction already ${existingTx.status}. Cannot process again.` },
          { status: 400 }
        );
      }
      if (existingTx.isWalletDebited === true) {
        return NextResponse.json(
          { error: 'Wallet already debited for this transaction. Duplicate debit prevented.' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: 'Transaction cannot be processed' },
        { status: 400 }
      );
    }

    // CRITICAL: Atomic wallet update
    const walletUpdate = await Wallet.findOneAndUpdate(
      { 
        userId: transaction.userId,
        inrLockedBalance: { $gte: transaction.inrAmount }  // Ensure sufficient locked balance
      },
      { 
        $inc: { 
          inrLockedBalance: -transaction.inrAmount,
          inrTotalBalance: -transaction.inrAmount
        },
        $set: { updatedAt: new Date() }
      },
      { new: true }
    );

    if (!walletUpdate) {
      // Rollback transaction status
      await Transaction.findByIdAndUpdate(transactionId, {
        status: 'pending',
        isWalletDebited: false,
        processedBy: null,
        processedAt: null
      });
      return NextResponse.json(
        { error: 'Wallet update failed. Transaction rolled back.' },
        { status: 400 }
      );
    }

    await logAdminAction(admin.id, 'APPROVE_WITHDRAWAL', {
      transactionId: transaction.transactionId,
      amount: transaction.inrAmount,
      userId: transaction.userId
    }, transaction._id);

    return NextResponse.json({
      success: true,
      message: 'Withdrawal approved successfully',
      transaction
    });
  } catch (error) {
    console.error('Approve withdrawal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to approve withdrawal' },
      { status: 500 }
    );
  }
}

async function handleRejectWithdrawal(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { transactionId, rejectionReason } = body;

    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    if (!rejectionReason || rejectionReason.trim().length === 0) {
      return NextResponse.json(
        { error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    // CRITICAL: Atomic update to prevent double processing
    const transaction = await Transaction.findOneAndUpdate(
      { 
        _id: transactionId, 
        type: 'withdrawal',
        status: 'pending'
      },
      { 
        $set: { 
          status: 'rejected',
          rejectionReason,
          processedBy: admin.id,
          processedAt: new Date(),
          updatedAt: new Date()
        }
      },
      { new: true }
    );

    if (!transaction) {
      const existingTx = await Transaction.findById(transactionId);
      if (!existingTx) {
        return NextResponse.json(
          { error: 'Withdrawal transaction not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: `Transaction already ${existingTx.status}. Cannot process again.` },
        { status: 400 }
      );
    }

    // Return locked amount to available balance atomically
    await Wallet.findOneAndUpdate(
      { userId: transaction.userId },
      { 
        $inc: { 
          inrLockedBalance: -transaction.inrAmount,
          inrAvailableBalance: transaction.inrAmount
        },
        $set: { updatedAt: new Date() }
      }
    );

    await logAdminAction(admin.id, 'REJECT_WITHDRAWAL', {
      transactionId: transaction.transactionId,
      amount: transaction.inrAmount,
      userId: transaction.userId,
      rejectionReason
    }, transactionId);

    return NextResponse.json({
      success: true,
      message: 'Withdrawal rejected',
      transaction
    });
  } catch (error) {
    console.error('Reject withdrawal error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to reject withdrawal' },
      { status: 500 }
    );
  }
}

async function handleGetAdminStats(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const totalDeposits = await Transaction.countDocuments({ type: 'deposit' });
    const totalWithdrawals = await Transaction.countDocuments({ type: 'withdrawal' });
    const pendingDeposits = await Transaction.countDocuments({ type: 'deposit', status: 'pending' });
    const pendingWithdrawals = await Transaction.countDocuments({ type: 'withdrawal', status: 'pending' });
    
    // Use aggregation pipeline for INR amounts
    const depositStats = await Transaction.aggregate([
      { $match: { type: 'deposit', status: 'completed' } },
      { $group: { 
        _id: null, 
        totalInr: { $sum: '$inrAmount' }, 
        totalUsdt: { $sum: { $ifNull: ['$originalUsdtAmount', '$usdtAmount'] } }, 
        totalFees: { $sum: { $ifNull: ['$transactionFeeUsdt', 0] } },
        count: { $sum: 1 } 
      }}
    ]);
    
    const withdrawalStats = await Transaction.aggregate([
      { $match: { type: 'withdrawal', status: 'completed' } },
      { $group: { _id: null, totalInr: { $sum: '$inrAmount' }, count: { $sum: 1 } } }
    ]);

    // Referral commission stats
    const referralStats = await Transaction.aggregate([
      { $match: { type: 'referral_bonus', status: 'completed' } },
      { $group: { _id: null, totalInr: { $sum: '$inrAmount' }, count: { $sum: 1 } } }
    ]);

    const totalDepositInr = depositStats[0]?.totalInr || 0;
    const totalDepositUsdt = depositStats[0]?.totalUsdt || 0;
    const totalFeesCollected = depositStats[0]?.totalFees || 0;
    const totalWithdrawalInr = withdrawalStats[0]?.totalInr || 0;
    const totalReferralPaid = referralStats[0]?.totalInr || 0;

    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalWalletBalance = await Wallet.aggregate([
      { $group: { _id: null, total: { $sum: '$inrTotalBalance' } } }
    ]);

    // Today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayDeposits = await Transaction.countDocuments({ 
      type: 'deposit', 
      createdAt: { $gte: today } 
    });
    const todayWithdrawals = await Transaction.countDocuments({ 
      type: 'withdrawal', 
      createdAt: { $gte: today } 
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalDeposits,
        totalWithdrawals,
        pendingDeposits,
        pendingWithdrawals,
        totalDepositInr: totalDepositInr,
        totalDepositUsdt: totalDepositUsdt,
        totalWithdrawalInr: totalWithdrawalInr,
        totalFeesCollected: totalFeesCollected,
        totalReferralPaid: totalReferralPaid,
        netFlowInr: (totalDepositInr - totalWithdrawalInr),
        totalUsers,
        totalPlatformBalanceInr: totalWalletBalance[0]?.total || 0,
        todayDeposits,
        todayWithdrawals
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

async function handleGetAdminLogs(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const url = new URL(request.url);
    const actionFilter = url.searchParams.get('action');

    let query = {};
    if (actionFilter && actionFilter !== 'all') {
      query.action = actionFilter;
    }

    const logs = await AdminLog.find(query)
      .populate('adminId', 'email')
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json({
      success: true,
      logs
    });
  } catch (error) {
    console.error('Get logs error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}

// Get all users for admin
async function handleGetAdminUsers(request) {
  try {
    await connectDB();
    requireAdmin(request);

    // Get pagination params from URL
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 100;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const totalUsers = await User.countDocuments({ role: 'user' });

    // Use aggregation with $lookup to avoid N+1 query problem
    const usersWithWallet = await User.aggregate([
      { $match: { role: 'user' } },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'wallets',
          localField: '_id',
          foreignField: 'userId',
          as: 'walletData'
        }
      },
      { $unwind: { path: '$walletData', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          email: 1,
          referralCode: 1,
          referredBy: 1,
          referralBalance: 1,
          totalReferralEarnings: 1,
          createdAt: 1,
          status: 1,
          isMigrated: 1,
          migrationStatus: 1,
          forcePasswordChange: 1,
          fullName: 1,
          wallet: {
            inrTotalBalance: '$walletData.inrTotalBalance',
            inrAvailableBalance: '$walletData.inrAvailableBalance',
            inrLockedBalance: '$walletData.inrLockedBalance'
          }
        }
      }
    ]);

    return NextResponse.json({
      success: true,
      users: usersWithWallet,
      pagination: {
        page,
        limit,
        total: totalUsers,
        pages: Math.ceil(totalUsers / limit)
      }
    });
  } catch (error) {
    console.error('Get admin users error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// Get user transactions for admin
async function handleGetUserTransactions(request, userId) {
  try {
    await connectDB();
    requireAdmin(request);

    const transactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json({
      success: true,
      transactions
    });
  } catch (error) {
    console.error('Get user transactions error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

// Admin user actions (add/deduct balance, block, etc.)
async function handleAdminUserAction(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { userId, action, amount, reason } = body;

    if (!userId || !action) {
      return NextResponse.json(
        { error: 'User ID and action are required' },
        { status: 400 }
      );
    }

    if (!reason || reason.trim().length === 0) {
      return NextResponse.json(
        { error: 'Reason is required for all admin actions' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const wallet = await Wallet.findOne({ userId });
    if (!wallet && ['add_balance', 'deduct_balance', 'add_bonus'].includes(action)) {
      return NextResponse.json(
        { error: 'User wallet not found' },
        { status: 404 }
      );
    }

    let message = '';
    const actionAmount = parseFloat(amount) || 0;

    switch (action) {
      case 'add_balance':
        if (actionAmount <= 0) {
          return NextResponse.json({ error: 'Amount must be positive' }, { status: 400 });
        }
        wallet.inrTotalBalance += actionAmount;
        wallet.inrAvailableBalance += actionAmount;
        await wallet.save();
        
        // Create admin credit transaction
        await Transaction.create({
          transactionId: `ADM${Date.now()}`,
          userId: user._id,
          type: 'admin_credit',
          inrAmount: actionAmount,
          status: 'completed',
          adminNote: reason,
          processedBy: admin.id,
          processedAt: new Date()
        });
        
        message = `Added ₹${actionAmount.toFixed(2)} to user balance`;
        break;

      case 'deduct_balance':
        if (actionAmount <= 0) {
          return NextResponse.json({ error: 'Amount must be positive' }, { status: 400 });
        }
        if (wallet.inrAvailableBalance < actionAmount) {
          return NextResponse.json({ error: 'Insufficient available balance' }, { status: 400 });
        }
        wallet.inrTotalBalance -= actionAmount;
        wallet.inrAvailableBalance -= actionAmount;
        await wallet.save();
        
        await Transaction.create({
          transactionId: `ADM${Date.now()}`,
          userId: user._id,
          type: 'admin_debit',
          inrAmount: actionAmount,
          status: 'completed',
          adminNote: reason,
          processedBy: admin.id,
          processedAt: new Date()
        });
        
        message = `Deducted ₹${actionAmount.toFixed(2)} from user balance`;
        break;

      case 'add_bonus':
        if (actionAmount <= 0) {
          return NextResponse.json({ error: 'Amount must be positive' }, { status: 400 });
        }
        wallet.inrTotalBalance += actionAmount;
        wallet.inrAvailableBalance += actionAmount;
        await wallet.save();
        
        await Transaction.create({
          transactionId: `BNS${Date.now()}`,
          userId: user._id,
          type: 'bonus',
          inrAmount: actionAmount,
          status: 'completed',
          adminNote: reason,
          processedBy: admin.id,
          processedAt: new Date()
        });
        
        message = `Added ₹${actionAmount.toFixed(2)} bonus to user`;
        break;

      case 'adjust_referral':
        user.referralBalance = (user.referralBalance || 0) + actionAmount;
        if (user.referralBalance < 0) user.referralBalance = 0;
        await user.save();
        message = `Adjusted referral balance by ₹${actionAmount.toFixed(2)}`;
        break;

      case 'block_user':
        user.status = 'blocked';
        await user.save();
        message = 'User blocked successfully';
        break;

      case 'unblock_user':
        user.status = 'active';
        await user.save();
        message = 'User unblocked successfully';
        break;

      case 'reset_password':
        user.password = 'TempPass123!';
        user.forcePasswordChange = true;
        await user.save();
        message = 'Password reset to TempPass123! - User must change on next login';
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await logAdminAction(admin.id, 'USER_ACTION', {
      userId: user._id,
      userEmail: user.email,
      action,
      amount: actionAmount,
      reason
    });

    return NextResponse.json({
      success: true,
      message
    });
  } catch (error) {
    console.error('Admin user action error:', error);
    return NextResponse.json(
      { error: error.message || 'Action failed' },
      { status: 500 }
    );
  }
}

// ============= BULK MIGRATION ROUTES =============

// Send welcome email with temporary password
async function sendWelcomeEmail(email, fullName, tempPassword) {
  if (!resend) {
    console.log('Resend not configured, skipping email');
    return { success: false, error: 'Email service not configured' };
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://dtorbit.com';
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

  try {
    const { data, error } = await resend.emails.send({
      from: `DT Orbit <${fromEmail}>`,
      to: email,
      subject: `Welcome to DT Orbit - Your Account is Ready!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; background-color: #0a0f1c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0f1c; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="100%" style="max-width: 500px; background: linear-gradient(135deg, #1a1f2e 0%, #0f1419 100%); border-radius: 16px; border: 1px solid #2a3441; overflow: hidden;">
                  <!-- Header -->
                  <tr>
                    <td style="padding: 32px 32px 24px; text-align: center; border-bottom: 1px solid #2a3441;">
                      <img src="${baseUrl}/assets/logo.png" alt="DT Orbit" style="height: 50px; width: auto; margin-bottom: 8px;" />
                      <p style="margin: 8px 0 0; color: #64748b; font-size: 14px;">P2P USDT Exchange</p>
                    </td>
                  </tr>
                  
                  <!-- Content -->
                  <tr>
                    <td style="padding: 32px;">
                      <p style="margin: 0 0 16px; color: #ffffff; font-size: 18px; font-weight: 600;">
                        Welcome${fullName ? `, ${fullName}` : ''}! 👋
                      </p>
                      <p style="margin: 0 0 24px; color: #94a3b8; font-size: 14px; line-height: 1.6;">
                        Your account has been successfully migrated to our new platform. Use the credentials below to log in:
                      </p>
                      
                      <!-- Credentials Box -->
                      <table width="100%" style="background-color: #0f1419; border: 1px solid #2a3441; border-radius: 12px; margin-bottom: 24px;">
                        <tr>
                          <td style="padding: 20px;">
                            <p style="margin: 0 0 8px; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Email</p>
                            <p style="margin: 0 0 16px; color: #ffffff; font-size: 16px; font-weight: 500;">${email}</p>
                            
                            <p style="margin: 0 0 8px; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Temporary Password</p>
                            <p style="margin: 0; padding: 12px 16px; background-color: #1e293b; border-radius: 8px; color: #fbbf24; font-size: 18px; font-weight: 700; font-family: monospace; letter-spacing: 1px;">${tempPassword}</p>
                          </td>
                        </tr>
                      </table>
                      
                      <!-- Warning -->
                      <table width="100%" style="background-color: #451a03; border: 1px solid #92400e; border-radius: 12px; margin-bottom: 24px;">
                        <tr>
                          <td style="padding: 16px;">
                            <p style="margin: 0; color: #fbbf24; font-size: 13px; line-height: 1.5;">
                              ⚠️ <strong>Important:</strong> For your security, you will be required to change this password immediately after your first login.
                            </p>
                          </td>
                        </tr>
                      </table>
                      
                      <!-- CTA Button -->
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="${baseUrl}" style="display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: #000000; font-size: 16px; font-weight: 700; text-decoration: none; border-radius: 12px;">
                              Login Now →
                            </a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 24px 32px; border-top: 1px solid #2a3441; text-align: center;">
                      <p style="margin: 0; color: #64748b; font-size: 12px;">
                        Need help? Contact our support team on Telegram.
                      </p>
                      <p style="margin: 8px 0 0; color: #475569; font-size: 11px;">
                        © ${new Date().getFullYear()} DT Orbit. All rights reserved.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    });

    if (error) {
      console.error('Email send error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('Email send exception:', error);
    return { success: false, error: error.message };
  }
}

// Handle bulk import from CSV
async function handleBulkImport(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);

    const formData = await request.formData();
    const csvFile = formData.get('csvFile');
    const sendEmails = formData.get('sendEmails') === 'true';

    if (!csvFile || csvFile.size === 0) {
      return NextResponse.json(
        { error: 'CSV file is required' },
        { status: 400 }
      );
    }

    // Read CSV content
    const csvText = await csvFile.text();
    
    // Parse CSV
    const parseResult = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_')
    });

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: 'CSV parsing error: ' + parseResult.errors[0].message },
        { status: 400 }
      );
    }

    const rows = parseResult.data;
    
    // Filter rows with valid emails and approved status
    const validRows = rows.filter(row => {
      const email = row.email?.trim();
      const status = row.status?.toLowerCase().trim();
      return email && email.includes('@') && status === 'approved';
    });

    if (validRows.length === 0) {
      return NextResponse.json(
        { error: 'No valid approved users found in CSV' },
        { status: 400 }
      );
    }

    const results = {
      total: validRows.length,
      created: 0,
      skipped: 0,
      emailsSent: 0,
      emailsFailed: 0,
      errors: [],
      users: []
    };

    // OPTIMIZATION: Batch fetch all existing emails to avoid N+1 queries
    const allEmails = validRows.map(row => row.email.trim().toLowerCase());
    const existingUsers = await User.find(
      { email: { $in: allEmails } },
      { email: 1 }
    ).lean();
    const existingEmailSet = new Set(existingUsers.map(u => u.email.toLowerCase()));

    // Process each row
    for (const row of validRows) {
      const email = row.email.trim().toLowerCase();
      const fullName = row.full_name?.trim() || '';
      const phone = row.phone?.trim() || '';
      const telegramId = row.telegram_id?.trim() || '';

      try {
        // Check if user already exists (using pre-fetched set - O(1) lookup)
        if (existingEmailSet.has(email)) {
          results.skipped++;
          results.errors.push(`${email}: User already exists`);
          continue;
        }

        // Generate temporary password
        const tempPassword = generateTempPassword();
        // Don't hash manually - let the User model pre-save middleware handle it

        // Create user with migration flags
        const newUser = new User({
          email,
          password: tempPassword, // Plain password - will be hashed by pre-save middleware
          role: 'user',
          forcePasswordChange: true,
          isMigrated: true,
          migrationStatus: 'pending',
          migratedAt: new Date(),
          fullName,
          phone,
          telegramId
        });

        // Save user (this will trigger referral code generation)
        await newUser.save();

        // Create wallet for new user
        await Wallet.create({
          userId: newUser._id,
          inrTotalBalance: 0,
          inrAvailableBalance: 0,
          inrLockedBalance: 0
        });

        results.created++;
        results.users.push({
          email,
          fullName,
          tempPassword: sendEmails ? '[SENT VIA EMAIL]' : tempPassword,
          referralCode: newUser.referralCode
        });

        // Send welcome email if enabled
        if (sendEmails && resend) {
          const emailResult = await sendWelcomeEmail(email, fullName, tempPassword);
          if (emailResult.success) {
            results.emailsSent++;
            // Update migration status
            await User.findByIdAndUpdate(newUser._id, { migrationStatus: 'email_sent' });
          } else {
            results.emailsFailed++;
            results.errors.push(`${email}: Email failed - ${emailResult.error}`);
          }
          
          // Rate limit: wait 500ms between emails
          await new Promise(resolve => setTimeout(resolve, 500));
        }

      } catch (error) {
        results.errors.push(`${email}: ${error.message}`);
      }
    }

    // Log admin action
    await logAdminAction(admin.id, 'BULK_USER_IMPORT', {
      totalProcessed: results.total,
      created: results.created,
      skipped: results.skipped,
      emailsSent: results.emailsSent
    });

    return NextResponse.json({
      success: true,
      message: `Migration completed: ${results.created} users created, ${results.skipped} skipped`,
      results
    });

  } catch (error) {
    console.error('Bulk import error:', error);
    return NextResponse.json(
      { error: error.message || 'Bulk import failed' },
      { status: 500 }
    );
  }
}

// Get migration statistics
async function handleGetMigrationStats(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const totalMigrated = await User.countDocuments({ isMigrated: true });
    const pendingPasswordChange = await User.countDocuments({ 
      isMigrated: true, 
      forcePasswordChange: true 
    });
    const completedMigration = await User.countDocuments({ 
      isMigrated: true, 
      forcePasswordChange: false 
    });

    const byStatus = await User.aggregate([
      { $match: { isMigrated: true } },
      { $group: { _id: '$migrationStatus', count: { $sum: 1 } } }
    ]);

    return NextResponse.json({
      success: true,
      stats: {
        totalMigrated,
        pendingPasswordChange,
        completedMigration,
        byStatus: byStatus.reduce((acc, item) => {
          acc[item._id || 'unknown'] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get migration stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get stats' },
      { status: 500 }
    );
  }
}

// ============= ROUTE HANDLER =============

export async function GET(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    if (path === 'auth/me') {
      return handleGetMe(request);
    } else if (path === 'auth/verify') {
      return handleVerifyToken(request);
    } else if (path === 'settings') {
      return handleGetSettings(request);
    } else if (path === 'admin/settings/full') {
      return handleGetFullSettings(request);
    } else if (path === 'wallet') {
      return handleGetWallet(request);
    } else if (path === 'referral') {
      return handleGetReferralData(request);
    } else if (path === 'transactions') {
      return handleGetTransactions(request);
    } else if (path === 'transactions/recent') {
      return handleGetRecentTransactions(request);
    } else if (path === 'payout-methods') {
      return handleGetPayoutMethods(request);
    } else if (path === 'admin/transactions') {
      return handleGetAllTransactions(request);
    } else if (path === 'admin/stats') {
      return handleGetAdminStats(request);
    } else if (path === 'admin/logs') {
      return handleGetAdminLogs(request);
    } else if (path === 'admin/users') {
      return handleGetAdminUsers(request);
    } else if (path.startsWith('admin/user/') && path.endsWith('/transactions')) {
      const userId = path.split('/')[2];
      return handleGetUserTransactions(request, userId);
    } else if (path === 'admin/migration/stats') {
      return handleGetMigrationStats(request);
    }

    return NextResponse.json(
      { error: 'Route not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    if (path === 'auth/signup') {
      return handleSignup(request);
    } else if (path === 'auth/login') {
      return handleLogin(request);
    } else if (path === 'auth/change-password') {
      return handleChangePassword(request);
    } else if (path === 'admin/login') {
      return handleAdminLogin(request);
    } else if (path === 'deposit') {
      return handleCreateDeposit(request);
    } else if (path === 'withdrawal') {
      return handleCreateWithdrawal(request);
    } else if (path === 'referral/withdraw') {
      return handleCreateReferralWithdrawal(request);
    } else if (path === 'payout-methods') {
      return handleCreatePayoutMethod(request);
    } else if (path === 'admin/deposit/approve') {
      return handleApproveDeposit(request);
    } else if (path === 'admin/deposit/reject') {
      return handleRejectDeposit(request);
    } else if (path === 'admin/withdrawal/approve') {
      return handleApproveWithdrawal(request);
    } else if (path === 'admin/withdrawal/reject') {
      return handleRejectWithdrawal(request);
    } else if (path === 'admin/user/action') {
      return handleAdminUserAction(request);
    } else if (path === 'admin/bulk-import') {
      return handleBulkImport(request);
    }

    return NextResponse.json(
      { error: 'Route not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    if (path === 'admin/settings') {
      return handleUpdateSettings(request);
    }

    return NextResponse.json(
      { error: 'Route not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    if (path.startsWith('payout-methods/')) {
      const methodId = path.split('/')[1];
      return handleDeletePayoutMethod(request, methodId);
    }

    return NextResponse.json(
      { error: 'Route not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Initialize default admin user
let adminInitialized = false;

async function initializeAdmin() {
  if (adminInitialized) return;
  
  try {
    await connectDB();
    let admin = await User.findOne({ email: 'admin@dtorbit.com' });
    
    if (!admin) {
      admin = await User.create({
        email: 'admin@dtorbit.com',
        password: 'ChangeMe123!',
        role: 'admin',
        forcePasswordChange: true
      });
      console.log('Default admin user created');
    } else if (admin.role !== 'admin') {
      // Ensure the user is admin
      admin.role = 'admin';
      await admin.save();
      console.log('Admin role ensured');
    }
    
    adminInitialized = true;
  } catch (error) {
    console.error('Failed to initialize admin:', error);
  }
}

initializeAdmin();
