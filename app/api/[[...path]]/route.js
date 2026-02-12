import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import AdminLog from '@/models/AdminLog';
import { generateToken, requireAuth, requireAdmin, authenticateRequest } from '@/lib/auth';
import { saveUploadedFile, validateFileUpload } from '@/lib/upload';

// Helper function to generate order ID
function generateOrderId() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `DTO${timestamp}${random}`;
}

// Helper function to log admin actions
async function logAdminAction(adminId, action, details = {}, orderId = null) {
  try {
    await AdminLog.create({
      adminId,
      action,
      details,
      orderId
    });
  } catch (error) {
    console.error('Failed to log admin action:', error);
  }
}

// ============= AUTH ROUTES =============

// POST /api/auth/signup
async function handleSignup(request) {
  try {
    await connectDB();
    const body = await request.json();
    const { email, password } = body;

    // Validation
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

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    // Create user
    const user = await User.create({
      email,
      password,
      role: 'user'
    });

    const token = generateToken(user);

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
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

// POST /api/auth/login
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

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check password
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

// POST /api/auth/change-password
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

// GET /api/auth/me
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

// ============= SETTINGS ROUTES =============

// GET /api/settings
async function handleGetSettings(request) {
  try {
    await connectDB();
    
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        usdtBuyRate: 92.5,
        maxOrderLimit: 50000,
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
        walletAddresses: settings.walletAddresses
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

// PUT /api/settings/rate (Admin only)
async function handleUpdateRate(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { usdtBuyRate } = body;

    if (!usdtBuyRate || usdtBuyRate <= 0) {
      return NextResponse.json(
        { error: 'Invalid rate value' },
        { status: 400 }
      );
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({ usdtBuyRate });
    } else {
      const oldRate = settings.usdtBuyRate;
      settings.usdtBuyRate = usdtBuyRate;
      settings.updatedAt = new Date();
      settings.updatedBy = admin.id;
      await settings.save();

      await logAdminAction(admin.id, 'UPDATE_RATE', {
        oldRate,
        newRate: usdtBuyRate
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Rate updated successfully',
      usdtBuyRate: settings.usdtBuyRate
    });
  } catch (error) {
    console.error('Update rate error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update rate' },
      { status: 500 }
    );
  }
}

// PUT /api/settings/wallets (Admin only)
async function handleUpdateWallets(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { TRC20, BEP20 } = body;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        walletAddresses: { TRC20, BEP20 }
      });
    } else {
      const oldWallets = { ...settings.walletAddresses };
      settings.walletAddresses = { TRC20, BEP20 };
      settings.updatedAt = new Date();
      settings.updatedBy = admin.id;
      await settings.save();

      await logAdminAction(admin.id, 'UPDATE_WALLETS', {
        oldWallets,
        newWallets: { TRC20, BEP20 }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Wallet addresses updated successfully'
    });
  } catch (error) {
    console.error('Update wallets error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update wallets' },
      { status: 500 }
    );
  }
}

// PUT /api/settings/max-limit (Admin only)
async function handleUpdateMaxLimit(request) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { maxOrderLimit } = body;

    if (!maxOrderLimit || maxOrderLimit <= 0) {
      return NextResponse.json(
        { error: 'Invalid max order limit' },
        { status: 400 }
      );
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({ maxOrderLimit });
    } else {
      const oldLimit = settings.maxOrderLimit;
      settings.maxOrderLimit = maxOrderLimit;
      settings.updatedAt = new Date();
      settings.updatedBy = admin.id;
      await settings.save();

      await logAdminAction(admin.id, 'UPDATE_MAX_LIMIT', {
        oldLimit,
        newLimit: maxOrderLimit
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Max order limit updated successfully'
    });
  } catch (error) {
    console.error('Update max limit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update max limit' },
      { status: 500 }
    );
  }
}

// ============= ORDER ROUTES =============

// POST /api/orders
async function handleCreateOrder(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const formData = await request.formData();
    const usdtAmount = parseFloat(formData.get('usdtAmount'));
    const network = formData.get('network');
    const transactionHash = formData.get('transactionHash');
    const accountName = formData.get('accountName');
    const accountNumber = formData.get('accountNumber');
    const ifscCode = formData.get('ifscCode');
    const bankName = formData.get('bankName');
    const upiId = formData.get('upiId');
    const screenshot = formData.get('screenshot');

    // Validation
    if (!usdtAmount || usdtAmount <= 0) {
      return NextResponse.json(
        { error: 'Invalid USDT amount' },
        { status: 400 }
      );
    }

    if (!network || !['TRC20', 'BEP20'].includes(network)) {
      return NextResponse.json(
        { error: 'Invalid network' },
        { status: 400 }
      );
    }

    if (!transactionHash || transactionHash.trim().length === 0) {
      return NextResponse.json(
        { error: 'Transaction hash is required' },
        { status: 400 }
      );
    }

    if (!upiId && (!accountName || !accountNumber || !ifscCode || !bankName)) {
      return NextResponse.json(
        { error: 'Please provide either UPI ID or complete bank details' },
        { status: 400 }
      );
    }

    // Check for duplicate transaction hash
    const existingOrder = await Order.findOne({ transactionHash: transactionHash.trim() });
    if (existingOrder) {
      return NextResponse.json(
        { error: 'This transaction hash has already been submitted' },
        { status: 400 }
      );
    }

    // Get current settings
    const settings = await Settings.findOne();
    if (!settings) {
      return NextResponse.json(
        { error: 'System settings not configured' },
        { status: 500 }
      );
    }

    // Check max order limit
    if (usdtAmount > settings.maxOrderLimit) {
      return NextResponse.json(
        { error: `Maximum order limit is ${settings.maxOrderLimit} USDT` },
        { status: 400 }
      );
    }

    // Get wallet address
    const walletAddress = settings.walletAddresses[network];
    if (!walletAddress) {
      return NextResponse.json(
        { error: `${network} wallet address not configured` },
        { status: 500 }
      );
    }

    // Calculate INR amount
    const inrAmount = usdtAmount * settings.usdtBuyRate;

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

    // Create order with rate lock (10 minutes)
    const rateLockExpiry = new Date(Date.now() + 10 * 60 * 1000);
    
    const order = await Order.create({
      orderId: generateOrderId(),
      userId: user.id,
      usdtAmount,
      inrAmount,
      lockedRate: settings.usdtBuyRate,
      network,
      walletAddress,
      transactionHash: transactionHash.trim(),
      screenshot: screenshotPath,
      bankDetails: {
        accountName,
        accountNumber,
        ifscCode,
        bankName,
        upiId
      },
      status: 'pending',
      rateLockExpiry
    });

    return NextResponse.json({
      success: true,
      message: 'Order created successfully',
      order: {
        orderId: order.orderId,
        usdtAmount: order.usdtAmount,
        inrAmount: order.inrAmount,
        lockedRate: order.lockedRate,
        network: order.network,
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create order' },
      { status: 500 }
    );
  }
}

// GET /api/orders
async function handleGetOrders(request) {
  try {
    await connectDB();
    const user = requireAuth(request);

    const orders = await Order.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .select('-screenshot');

    return NextResponse.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// GET /api/orders/:orderId
async function handleGetOrderById(request, orderId) {
  try {
    await connectDB();
    const auth = authenticateRequest(request);
    
    if (!auth.authenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const order = await Order.findOne({ orderId }).populate('userId', 'email');
    
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Users can only view their own orders
    if (auth.user.role !== 'admin' && order.userId._id.toString() !== auth.user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

// ============= ADMIN ROUTES =============

// GET /api/admin/orders
async function handleGetAllOrders(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const url = new URL(request.url);
    const status = url.searchParams.get('status');

    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('userId', 'email')
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/orders/:orderId/status
async function handleUpdateOrderStatus(request, orderId) {
  try {
    await connectDB();
    const admin = requireAdmin(request);
    const body = await request.json();
    const { status, rejectionReason } = body;

    const validStatuses = ['pending', 'usdt_received', 'inr_sent', 'completed', 'rejected'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    if (status === 'rejected' && !rejectionReason) {
      return NextResponse.json(
        { error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    const order = await Order.findOne({ orderId });
    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const oldStatus = order.status;
    order.status = status;
    order.updatedAt = new Date();
    
    if (status === 'rejected') {
      order.rejectionReason = rejectionReason;
    }

    await order.save();

    await logAdminAction(admin.id, 'UPDATE_ORDER_STATUS', {
      oldStatus,
      newStatus: status,
      rejectionReason
    }, orderId);

    return NextResponse.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update order status' },
      { status: 500 }
    );
  }
}

// GET /api/admin/stats
async function handleGetStats(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const totalOrders = await Order.countDocuments();
    const completedOrders = await Order.countDocuments({ status: 'completed' });
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const rejectedOrders = await Order.countDocuments({ status: 'rejected' });

    const completedOrdersData = await Order.find({ status: 'completed' });
    
    let totalUSDTBought = 0;
    let totalINRPaid = 0;
    
    completedOrdersData.forEach(order => {
      totalUSDTBought += order.usdtAmount;
      totalINRPaid += order.inrAmount;
    });

    // Calculate total profit based on current rate vs locked rates
    const settings = await Settings.findOne();
    const currentRate = settings?.usdtBuyRate || 0;
    
    // Profit calculation: We bought USDT at locked rate, current market value difference
    let estimatedProfit = 0;
    completedOrdersData.forEach(order => {
      const marketValue = order.usdtAmount * currentRate;
      const paidAmount = order.inrAmount;
      // If we paid less than market value, that's our profit margin
      estimatedProfit += (marketValue - paidAmount);
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalOrders,
        completedOrders,
        pendingOrders,
        rejectedOrders,
        totalUSDTBought: totalUSDTBought.toFixed(2),
        totalINRPaid: totalINRPaid.toFixed(2),
        estimatedProfit: estimatedProfit.toFixed(2),
        currentRate
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}

// GET /api/admin/logs
async function handleGetLogs(request) {
  try {
    await connectDB();
    requireAdmin(request);

    const logs = await AdminLog.find()
      .populate('adminId', 'email')
      .sort({ timestamp: -1 })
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

// ============= ROUTE HANDLER =============

export async function GET(request, { params }) {
  const path = params?.path?.join('/') || '';

  try {
    if (path === 'auth/me') {
      return handleGetMe(request);
    } else if (path === 'settings') {
      return handleGetSettings(request);
    } else if (path === 'orders') {
      return handleGetOrders(request);
    } else if (path.startsWith('orders/') && path.split('/').length === 2) {
      const orderId = path.split('/')[1];
      return handleGetOrderById(request, orderId);
    } else if (path === 'admin/orders') {
      return handleGetAllOrders(request);
    } else if (path === 'admin/stats') {
      return handleGetStats(request);
    } else if (path === 'admin/logs') {
      return handleGetLogs(request);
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
    } else if (path === 'orders') {
      return handleCreateOrder(request);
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
    if (path === 'settings/rate') {
      return handleUpdateRate(request);
    } else if (path === 'settings/wallets') {
      return handleUpdateWallets(request);
    } else if (path === 'settings/max-limit') {
      return handleUpdateMaxLimit(request);
    } else if (path.startsWith('admin/orders/') && path.endsWith('/status')) {
      const orderId = path.split('/')[2];
      return handleUpdateOrderStatus(request, orderId);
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

// Initialize default admin user on first request
let adminInitialized = false;

async function initializeAdmin() {
  if (adminInitialized) return;
  
  try {
    await connectDB();
    const adminExists = await User.findOne({ email: 'admin@dtorbit.com' });
    
    if (!adminExists) {
      await User.create({
        email: 'admin@dtorbit.com',
        password: 'ChangeMe123!',
        role: 'admin',
        forcePasswordChange: true
      });
      console.log('Default admin user created');
    }
    
    adminInitialized = true;
  } catch (error) {
    console.error('Failed to initialize admin:', error);
  }
}

// Call initialization
initializeAdmin();
