# DT Orbit Exchange - P2P USDT Buy Platform

A secure peer-to-peer USDT trading platform for India, built with Next.js, MongoDB, and modern web technologies.

## Features

### User Features
- **Secure Authentication**: Email/password based signup and login with JWT
- **Live USDT Buy Rate**: Real-time display of current exchange rates
- **Place Orders**: Submit USDT sell orders with automatic INR calculation
- **Multiple Networks**: Support for TRC20 and BEP20 networks
- **Payment Options**: Bank transfer or UPI payment methods
- **Order Tracking**: Real-time status updates (Pending, USDT Received, INR Sent, Completed, Rejected)
- **Order History**: View all past orders with detailed information
- **Rate Lock**: 10-minute rate guarantee on order placement
- **Screenshot Upload**: Optional transaction screenshot for faster verification

### Admin Features
- **Order Management**: View, filter, and manage all user orders
- **Order Verification**: Mark orders as verified, INR sent, or completed
- **Order Rejection**: Reject orders with custom reason
- **Rate Control**: Update USDT buy rate anytime
- **Wallet Management**: Configure TRC20 and BEP20 wallet addresses
- **Max Order Limit**: Set maximum USDT amount per transaction
- **Statistics Dashboard**: View total orders, USDT bought, INR paid, and estimated profit
- **Activity Logs**: Track all admin actions with timestamps
- **Duplicate Prevention**: Automatic transaction hash validation

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate lock mechanism (10 minutes)
- Duplicate transaction hash prevention
- Admin action logging
- Force password change on first admin login

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **Security**: bcryptjs for password hashing
- **File Upload**: Native Next.js FormData handling
- **UI Components**: shadcn/ui component library

## Default Admin Credentials

```
Email: admin@dtorbit.com
Password: ChangeMe123!
```

**IMPORTANT**: You will be forced to change the password on first login for security reasons.

## Environment Variables

Create a `.env` file in the root directory:

```env
MONGO_URL=mongodb://localhost:27017/dtorbit
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## Installation

1. Clone the repository
2. Install dependencies:
```bash
yarn install
```

3. Ensure MongoDB is running:
```bash
# MongoDB should be running on mongodb://localhost:27017
```

4. Start the development server:
```bash
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
/app
├── app/
│   ├── api/[[...path]]/route.js  # All API endpoints
│   ├── page.js                    # Main app entry point
│   ├── layout.js                  # Root layout
│   └── globals.css                # Global styles
├── components/
│   ├── AuthScreen.jsx             # Login/Signup screen
│   ├── ChangePasswordScreen.jsx   # Force password change
│   ├── UserDashboard.jsx          # User dashboard
│   ├── AdminDashboard.jsx         # Admin panel
│   ├── PlaceOrderDialog.jsx       # Order placement form
│   └── ui/                        # shadcn/ui components
├── hooks/
│   ├── useAuth.js                 # Authentication hook
│   └── useSettings.js             # Settings management hook
├── models/
│   ├── User.js                    # User model
│   ├── Order.js                   # Order model
│   ├── Settings.js                # Settings model
│   └── AdminLog.js                # Admin logs model
├── lib/
│   ├── db.js                      # MongoDB connection
│   ├── auth.js                    # JWT authentication
│   └── upload.js                  # File upload handling
└── uploads/                       # File storage directory
    └── screenshots/               # Transaction screenshots
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - User login
- `POST /api/auth/change-password` - Change password
- `GET /api/auth/me` - Get current user

### Settings
- `GET /api/settings` - Get current settings (public)
- `PUT /api/settings/rate` - Update USDT buy rate (admin only)
- `PUT /api/settings/wallets` - Update wallet addresses (admin only)
- `PUT /api/settings/max-limit` - Update max order limit (admin only)

### Orders
- `POST /api/orders` - Create new order (user)
- `GET /api/orders` - Get user's orders (user)
- `GET /api/orders/:orderId` - Get specific order details
- `GET /api/admin/orders` - Get all orders (admin)
- `PUT /api/admin/orders/:orderId/status` - Update order status (admin)

### Admin
- `GET /api/admin/stats` - Get platform statistics (admin)
- `GET /api/admin/logs` - Get admin activity logs (admin)

## Deployment

### Prerequisites
- Node.js 18+ installed
- MongoDB instance running
- Server with SSL certificate (for HTTPS)

### Steps

1. **Build the application:**
```bash
yarn build
```

2. **Start production server:**
```bash
yarn start
```

3. **Set up reverse proxy (nginx example):**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. **Set up SSL with Let's Encrypt:**
```bash
sudo certbot --nginx -d your-domain.com
```

5. **Set up process manager (PM2 example):**
```bash
pm2 start yarn --name \"dtorbit\" -- start
pm2 save
pm2 startup
```

### Environment Variables (Production)

```env
MONGO_URL=mongodb://localhost:27017/dtorbit_production
JWT_SECRET=use-a-very-strong-random-secret-key-here
NEXT_PUBLIC_BASE_URL=https://your-domain.com
```

## Usage Guide

### For Users

1. **Sign Up**: Create an account with email and password
2. **View Rate**: Check the current USDT buy rate on the dashboard
3. **Place Order**: 
   - Enter USDT amount
   - Select network (TRC20/BEP20)
   - Send USDT to the displayed wallet address
   - Enter transaction hash
   - Upload screenshot (optional but recommended)
   - Provide bank details or UPI ID
4. **Track Order**: Monitor order status in the Order History tab
5. **Receive Payment**: Admin will send INR after verification

### For Admin

1. **Login**: Use admin credentials (change password on first login)
2. **Manage Orders**:
   - View all orders with filters
   - Click on order to see details
   - Verify transaction hash
   - Mark as "USDT Received" after blockchain verification
   - Mark as "INR Sent" after payment
   - Mark as "Completed" when done
   - Or reject with reason if issues found
3. **Update Settings**:
   - Change USDT buy rate
   - Update wallet addresses
   - Set max order limit
4. **View Statistics**: Monitor business metrics
5. **Check Logs**: Review all admin actions

## Security Best Practices

1. **Change default admin password immediately**
2. **Use strong JWT secret in production**
3. **Enable HTTPS/SSL for production**
4. **Regularly backup MongoDB database**
5. **Monitor admin activity logs**
6. **Validate transaction hashes on blockchain**
7. **Set appropriate max order limits**
8. **Keep Node.js and dependencies updated**

## Database Backup

```bash
# Backup
mongodump --db dtorbit --out /backup/location

# Restore
mongorestore --db dtorbit /backup/location/dtorbit
```

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB status
sudo systemctl status mongodb

# Start MongoDB
sudo systemctl start mongodb
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### File Upload Issues
```bash
# Ensure uploads directory exists with correct permissions
mkdir -p uploads/screenshots
chmod 755 uploads
```

## Support

For issues and feature requests, please contact the development team.

## License

Proprietary - All rights reserved

---

**Built with ❤️ for secure P2P crypto trading**
