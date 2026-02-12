#!/usr/bin/env python3
"""
DT Orbit Exchange P2P USDT Buy Platform - Backend API Tests
Tests all backend functionality including authentication, settings, orders, and admin features.
"""

import os
import requests
import json
import time
import uuid
from datetime import datetime

# Configuration
# Use environment variable for BASE_URL
BASE_URL = os.environ.get('NEXT_PUBLIC_BASE_URL', 'http://localhost:3000') + '/api'
ADMIN_EMAIL = "admin@dtorbit.com"
ADMIN_PASSWORD = "ChangeMe123!"
NEW_ADMIN_PASSWORD = "NewSecurePassword123!"

class BackendTester:
    def __init__(self):
        self.admin_token = None
        self.user_tokens = []
        self.test_users = []
        self.test_orders = []
        self.results = {
            'passed': 0,
            'failed': 0,
            'errors': []
        }

    def log_result(self, test_name, success, message=""):
        if success:
            self.results['passed'] += 1
            print(f"✅ {test_name}: PASSED {message}")
        else:
            self.results['failed'] += 1
            self.results['errors'].append(f"{test_name}: {message}")
            print(f"❌ {test_name}: FAILED {message}")

    def make_request(self, method, endpoint, data=None, headers=None, files=None):
        """Make HTTP request with error handling"""
        url = f"{BASE_URL}/{endpoint.lstrip('/')}"
        
        try:
            if method.upper() == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method.upper() == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers, timeout=30)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method.upper() == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            return response
        except requests.exceptions.RequestException as e:
            print(f"Request error for {method} {url}: {e}")
            return None

    def get_auth_headers(self, token):
        """Get authorization headers"""
        return {'Authorization': f'Bearer {token}'}

    # ============= AUTHENTICATION TESTS =============

    def test_user_signup(self):
        """Test user signup with valid credentials"""
        test_email = f"testuser_{uuid.uuid4().hex[:8]}@example.com"
        test_password = "TestPassword123!"
        
        data = {
            "email": test_email,
            "password": test_password
        }
        
        response = self.make_request('POST', '/auth/signup', data)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('token') and result.get('user'):
                self.test_users.append({
                    'email': test_email,
                    'password': test_password,
                    'token': result['token'],
                    'user_id': result['user']['id']
                })
                self.user_tokens.append(result['token'])
                self.log_result("User Signup", True, f"User created: {test_email}")
                return True
            else:
                self.log_result("User Signup", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("User Signup", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_user_signup_validation(self):
        """Test user signup validation (duplicate email, weak password)"""
        # Test duplicate email
        if self.test_users:
            existing_email = self.test_users[0]['email']
            data = {"email": existing_email, "password": "TestPassword123!"}
            
            response = self.make_request('POST', '/auth/signup', data)
            if response and response.status_code == 400:
                result = response.json()
                if 'already exists' in result.get('error', '').lower():
                    self.log_result("Signup Duplicate Email Validation", True)
                else:
                    self.log_result("Signup Duplicate Email Validation", False, f"Wrong error message: {result.get('error')}")
            else:
                self.log_result("Signup Duplicate Email Validation", False, f"Expected 400, got {response.status_code if response else 'None'}")

        # Test weak password
        data = {"email": f"test_{uuid.uuid4().hex[:8]}@example.com", "password": "123"}
        response = self.make_request('POST', '/auth/signup', data)
        
        if response and response.status_code == 400:
            result = response.json()
            if 'at least 8 characters' in result.get('error', '').lower():
                self.log_result("Signup Weak Password Validation", True)
            else:
                self.log_result("Signup Weak Password Validation", False, f"Wrong error message: {result.get('error')}")
        else:
            self.log_result("Signup Weak Password Validation", False, f"Expected 400, got {response.status_code if response else 'None'}")

    def test_user_login(self):
        """Test user login with valid credentials"""
        if not self.test_users:
            self.log_result("User Login", False, "No test users available")
            return False
            
        user = self.test_users[0]
        data = {
            "email": user['email'],
            "password": user['password']
        }
        
        response = self.make_request('POST', '/auth/login', data)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('token'):
                self.log_result("User Login", True, f"Login successful for {user['email']}")
                return True
            else:
                self.log_result("User Login", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("User Login", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_login(self):
        """Test admin login"""
        data = {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        }
        
        response = self.make_request('POST', '/auth/login', data)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('token') and result.get('user', {}).get('role') == 'admin':
                self.admin_token = result['token']
                force_change = result.get('user', {}).get('forcePasswordChange', False)
                self.log_result("Admin Login", True, f"Admin login successful, Force password change: {force_change}")
                return True
            else:
                self.log_result("Admin Login", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Login", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_password_change(self):
        """Test admin password change (forced on first login)"""
        if not self.admin_token:
            self.log_result("Admin Password Change", False, "No admin token available")
            return False
            
        data = {
            "currentPassword": ADMIN_PASSWORD,
            "newPassword": NEW_ADMIN_PASSWORD
        }
        
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('POST', '/auth/change-password', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('token'):
                self.admin_token = result['token']  # Update token
                self.log_result("Admin Password Change", True, "Password changed successfully")
                return True
            else:
                self.log_result("Admin Password Change", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Password Change", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        data = {
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
        
        response = self.make_request('POST', '/auth/login', data)
        
        if response and response.status_code == 401:
            result = response.json()
            if 'invalid credentials' in result.get('error', '').lower():
                self.log_result("Invalid Login", True, "Correctly rejected invalid credentials")
            else:
                self.log_result("Invalid Login", False, f"Wrong error message: {result.get('error')}")
        else:
            self.log_result("Invalid Login", False, f"Expected 401, got {response.status_code if response else 'None'}")

    def test_jwt_validation(self):
        """Test JWT token validation"""
        if not self.user_tokens:
            self.log_result("JWT Validation", False, "No user tokens available")
            return False
            
        headers = self.get_auth_headers(self.user_tokens[0])
        response = self.make_request('GET', '/auth/me', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('user'):
                self.log_result("JWT Validation", True, "Token validation successful")
                return True
            else:
                self.log_result("JWT Validation", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("JWT Validation", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    # ============= SETTINGS TESTS =============

    def test_public_settings_access(self):
        """Test public access to settings (no auth required)"""
        response = self.make_request('GET', '/settings')
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('settings'):
                settings = result['settings']
                required_fields = ['usdtBuyRate', 'maxOrderLimit', 'walletAddresses']
                if all(field in settings for field in required_fields):
                    self.log_result("Public Settings Access", True, f"Rate: {settings['usdtBuyRate']}, Max: {settings['maxOrderLimit']}")
                    return True
                else:
                    self.log_result("Public Settings Access", False, f"Missing required fields: {settings}")
            else:
                self.log_result("Public Settings Access", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Public Settings Access", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_update_rate(self):
        """Test admin updating USDT buy rate"""
        if not self.admin_token:
            self.log_result("Admin Update Rate", False, "No admin token available")
            return False
            
        new_rate = 95.5
        data = {"usdtBuyRate": new_rate}
        headers = self.get_auth_headers(self.admin_token)
        
        response = self.make_request('PUT', '/settings/rate', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('usdtBuyRate') == new_rate:
                self.log_result("Admin Update Rate", True, f"Rate updated to {new_rate}")
                return True
            else:
                self.log_result("Admin Update Rate", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Update Rate", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_update_wallets(self):
        """Test admin updating wallet addresses"""
        if not self.admin_token:
            self.log_result("Admin Update Wallets", False, "No admin token available")
            return False
            
        data = {
            "TRC20": "TTestWalletAddress123456789",
            "BEP20": "0xTestWalletAddress123456789"
        }
        headers = self.get_auth_headers(self.admin_token)
        
        response = self.make_request('PUT', '/settings/wallets', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success'):
                self.log_result("Admin Update Wallets", True, "Wallet addresses updated")
                return True
            else:
                self.log_result("Admin Update Wallets", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Update Wallets", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_update_max_limit(self):
        """Test admin updating max order limit"""
        if not self.admin_token:
            self.log_result("Admin Update Max Limit", False, "No admin token available")
            return False
            
        new_limit = 75000
        data = {"maxOrderLimit": new_limit}
        headers = self.get_auth_headers(self.admin_token)
        
        response = self.make_request('PUT', '/settings/max-limit', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success'):
                self.log_result("Admin Update Max Limit", True, f"Max limit updated to {new_limit}")
                return True
            else:
                self.log_result("Admin Update Max Limit", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Update Max Limit", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_unauthorized_settings_update(self):
        """Test that unauthorized users cannot update settings"""
        if not self.user_tokens:
            self.log_result("Unauthorized Settings Update", False, "No user tokens available")
            return False
            
        data = {"usdtBuyRate": 100}
        headers = self.get_auth_headers(self.user_tokens[0])
        
        response = self.make_request('PUT', '/settings/rate', data, headers)
        
        if response and response.status_code in [401, 403]:
            self.log_result("Unauthorized Settings Update", True, "Correctly blocked unauthorized access")
            return True
        else:
            self.log_result("Unauthorized Settings Update", False, f"Expected 401/403, got {response.status_code if response else 'None'}")
        
        return False

    # ============= ORDER TESTS =============

    def test_create_order_valid(self):
        """Test creating order with valid data"""
        if not self.user_tokens:
            self.log_result("Create Order Valid", False, "No user tokens available")
            return False
            
        # Create form data
        data = {
            'usdtAmount': '100',
            'network': 'TRC20',
            'transactionHash': f'tx_{uuid.uuid4().hex}',
            'accountName': 'John Doe',
            'accountNumber': '1234567890',
            'ifscCode': 'HDFC0001234',
            'bankName': 'HDFC Bank'
        }
        
        headers = self.get_auth_headers(self.user_tokens[0])
        
        response = self.make_request('POST', '/orders', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('order'):
                order = result['order']
                self.test_orders.append(order)
                self.log_result("Create Order Valid", True, f"Order created: {order.get('orderId')}")
                return True
            else:
                self.log_result("Create Order Valid", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Create Order Valid", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_create_order_with_upi(self):
        """Test creating order with UPI ID instead of bank details"""
        if not self.user_tokens:
            self.log_result("Create Order UPI", False, "No user tokens available")
            return False
            
        data = {
            'usdtAmount': '50',
            'network': 'BEP20',
            'transactionHash': f'tx_{uuid.uuid4().hex}',
            'upiId': 'testuser@paytm'
        }
        
        headers = self.get_auth_headers(self.user_tokens[0])
        
        response = self.make_request('POST', '/orders', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('order'):
                order = result['order']
                self.test_orders.append(order)
                self.log_result("Create Order UPI", True, f"Order with UPI created: {order.get('orderId')}")
                return True
            else:
                self.log_result("Create Order UPI", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Create Order UPI", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_duplicate_transaction_hash(self):
        """Test duplicate transaction hash prevention"""
        if not self.user_tokens or not self.test_orders:
            self.log_result("Duplicate Transaction Hash", False, "No test data available")
            return False
            
        # Try to create order with same transaction hash
        existing_hash = 'duplicate_test_hash'
        
        # First order
        data1 = {
            'usdtAmount': '25',
            'network': 'TRC20',
            'transactionHash': existing_hash,
            'upiId': 'test1@paytm'
        }
        
        headers = self.get_auth_headers(self.user_tokens[0])
        response1 = self.make_request('POST', '/orders', data1, headers)
        
        if response1 and response1.status_code == 200:
            # Second order with same hash
            data2 = {
                'usdtAmount': '30',
                'network': 'BEP20',
                'transactionHash': existing_hash,
                'upiId': 'test2@paytm'
            }
            
            response2 = self.make_request('POST', '/orders', data2, headers)
            
            if response2 and response2.status_code == 400:
                result = response2.json()
                if 'already been submitted' in result.get('error', '').lower():
                    self.log_result("Duplicate Transaction Hash", True, "Correctly prevented duplicate hash")
                    return True
                else:
                    self.log_result("Duplicate Transaction Hash", False, f"Wrong error message: {result.get('error')}")
            else:
                self.log_result("Duplicate Transaction Hash", False, f"Expected 400, got {response2.status_code if response2 else 'None'}")
        else:
            self.log_result("Duplicate Transaction Hash", False, "Failed to create first order")
        
        return False

    def test_max_order_limit_validation(self):
        """Test max order limit validation"""
        if not self.user_tokens:
            self.log_result("Max Order Limit Validation", False, "No user tokens available")
            return False
            
        # Try to create order exceeding limit (assuming current limit is 75000 from earlier test)
        data = {
            'usdtAmount': '100000',  # Exceeds limit
            'network': 'TRC20',
            'transactionHash': f'tx_{uuid.uuid4().hex}',
            'upiId': 'test@paytm'
        }
        
        headers = self.get_auth_headers(self.user_tokens[0])
        response = self.make_request('POST', '/orders', data, headers)
        
        if response and response.status_code == 400:
            result = response.json()
            if 'maximum order limit' in result.get('error', '').lower():
                self.log_result("Max Order Limit Validation", True, "Correctly enforced max limit")
                return True
            else:
                self.log_result("Max Order Limit Validation", False, f"Wrong error message: {result.get('error')}")
        else:
            self.log_result("Max Order Limit Validation", False, f"Expected 400, got {response.status_code if response else 'None'}")
        
        return False

    def test_get_user_orders(self):
        """Test getting user's own orders"""
        if not self.user_tokens:
            self.log_result("Get User Orders", False, "No user tokens available")
            return False
            
        headers = self.get_auth_headers(self.user_tokens[0])
        response = self.make_request('GET', '/orders', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and 'orders' in result:
                orders = result['orders']
                self.log_result("Get User Orders", True, f"Retrieved {len(orders)} orders")
                return True
            else:
                self.log_result("Get User Orders", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Get User Orders", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_order_isolation(self):
        """Test that users can only see their own orders"""
        if len(self.user_tokens) < 2:
            # Create second user for isolation test
            if not self.test_user_signup():
                self.log_result("Order Isolation", False, "Could not create second user")
                return False
        
        # Create order with first user
        data = {
            'usdtAmount': '20',
            'network': 'TRC20',
            'transactionHash': f'tx_{uuid.uuid4().hex}',
            'upiId': 'isolation@test.com'
        }
        
        headers1 = self.get_auth_headers(self.user_tokens[0])
        response1 = self.make_request('POST', '/orders', data, headers1)
        
        if response1 and response1.status_code == 200:
            # Get orders with second user
            headers2 = self.get_auth_headers(self.user_tokens[1])
            response2 = self.make_request('GET', '/orders', headers=headers2)
            
            if response2 and response2.status_code == 200:
                result = response2.json()
                orders = result.get('orders', [])
                # Second user should not see first user's orders
                if len(orders) == 0:
                    self.log_result("Order Isolation", True, "Users can only see their own orders")
                    return True
                else:
                    self.log_result("Order Isolation", False, f"User 2 can see {len(orders)} orders from other users")
            else:
                self.log_result("Order Isolation", False, "Failed to get orders for second user")
        else:
            self.log_result("Order Isolation", False, "Failed to create order for first user")
        
        return False

    # ============= ADMIN ORDER MANAGEMENT TESTS =============

    def test_admin_get_all_orders(self):
        """Test admin getting all orders"""
        if not self.admin_token:
            self.log_result("Admin Get All Orders", False, "No admin token available")
            return False
            
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('GET', '/admin/orders', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and 'orders' in result:
                orders = result['orders']
                self.log_result("Admin Get All Orders", True, f"Admin retrieved {len(orders)} orders")
                return True
            else:
                self.log_result("Admin Get All Orders", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Get All Orders", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_filter_orders_by_status(self):
        """Test admin filtering orders by status"""
        if not self.admin_token:
            self.log_result("Admin Filter Orders", False, "No admin token available")
            return False
            
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('GET', '/admin/orders?status=pending', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and 'orders' in result:
                orders = result['orders']
                # Check if all orders have pending status
                all_pending = all(order.get('status') == 'pending' for order in orders)
                if all_pending:
                    self.log_result("Admin Filter Orders", True, f"Filtered {len(orders)} pending orders")
                    return True
                else:
                    self.log_result("Admin Filter Orders", False, "Filter not working correctly")
            else:
                self.log_result("Admin Filter Orders", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Filter Orders", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_update_order_status(self):
        """Test admin updating order status"""
        if not self.admin_token or not self.test_orders:
            self.log_result("Admin Update Order Status", False, "No admin token or test orders available")
            return False
            
        order_id = self.test_orders[0].get('orderId')
        if not order_id:
            self.log_result("Admin Update Order Status", False, "No order ID available")
            return False
            
        data = {
            "status": "usdt_received"
        }
        
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('PUT', f'/admin/orders/{order_id}/status', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('order', {}).get('status') == 'usdt_received':
                self.log_result("Admin Update Order Status", True, f"Order {order_id} status updated")
                return True
            else:
                self.log_result("Admin Update Order Status", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Update Order Status", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_admin_reject_order(self):
        """Test admin rejecting order with reason"""
        if not self.admin_token or len(self.test_orders) < 2:
            self.log_result("Admin Reject Order", False, "No admin token or insufficient test orders")
            return False
            
        order_id = self.test_orders[1].get('orderId')
        if not order_id:
            self.log_result("Admin Reject Order", False, "No order ID available")
            return False
            
        data = {
            "status": "rejected",
            "rejectionReason": "Invalid transaction hash verification"
        }
        
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('PUT', f'/admin/orders/{order_id}/status', data, headers)
        
        if response and response.status_code == 200:
            result = response.json()
            order = result.get('order', {})
            if result.get('success') and order.get('status') == 'rejected' and order.get('rejectionReason'):
                self.log_result("Admin Reject Order", True, f"Order {order_id} rejected with reason")
                return True
            else:
                self.log_result("Admin Reject Order", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Reject Order", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    def test_get_order_by_id(self):
        """Test getting specific order by ID"""
        if not self.test_orders:
            self.log_result("Get Order By ID", False, "No test orders available")
            return False
            
        order_id = self.test_orders[0].get('orderId')
        if not order_id:
            self.log_result("Get Order By ID", False, "No order ID available")
            return False
            
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('GET', f'/orders/{order_id}', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('order', {}).get('orderId') == order_id:
                self.log_result("Get Order By ID", True, f"Retrieved order {order_id}")
                return True
            else:
                self.log_result("Get Order By ID", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Get Order By ID", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    # ============= ADMIN STATISTICS TESTS =============

    def test_admin_get_stats(self):
        """Test admin getting dashboard statistics"""
        if not self.admin_token:
            self.log_result("Admin Get Stats", False, "No admin token available")
            return False
            
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('GET', '/admin/stats', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('stats'):
                stats = result['stats']
                required_fields = ['totalOrders', 'completedOrders', 'pendingOrders', 'rejectedOrders', 
                                 'totalUSDTBought', 'totalINRPaid', 'estimatedProfit', 'currentRate']
                if all(field in stats for field in required_fields):
                    self.log_result("Admin Get Stats", True, f"Stats: {stats['totalOrders']} total orders")
                    return True
                else:
                    missing = [f for f in required_fields if f not in stats]
                    self.log_result("Admin Get Stats", False, f"Missing fields: {missing}")
            else:
                self.log_result("Admin Get Stats", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Get Stats", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    # ============= ADMIN LOGS TESTS =============

    def test_admin_get_logs(self):
        """Test admin getting action logs"""
        if not self.admin_token:
            self.log_result("Admin Get Logs", False, "No admin token available")
            return False
            
        headers = self.get_auth_headers(self.admin_token)
        response = self.make_request('GET', '/admin/logs', headers=headers)
        
        if response and response.status_code == 200:
            result = response.json()
            if result.get('success') and 'logs' in result:
                logs = result['logs']
                self.log_result("Admin Get Logs", True, f"Retrieved {len(logs)} admin logs")
                return True
            else:
                self.log_result("Admin Get Logs", False, f"Invalid response structure: {result}")
        else:
            error_msg = response.json().get('error', 'Unknown error') if response else 'No response'
            self.log_result("Admin Get Logs", False, f"Status: {response.status_code if response else 'None'}, Error: {error_msg}")
        
        return False

    # ============= SECURITY TESTS =============

    def test_unauthorized_admin_access(self):
        """Test that regular users cannot access admin endpoints"""
        if not self.user_tokens:
            self.log_result("Unauthorized Admin Access", False, "No user tokens available")
            return False
            
        headers = self.get_auth_headers(self.user_tokens[0])
        response = self.make_request('GET', '/admin/orders', headers=headers)
        
        if response and response.status_code in [401, 403]:
            self.log_result("Unauthorized Admin Access", True, "Correctly blocked user from admin endpoint")
            return True
        else:
            self.log_result("Unauthorized Admin Access", False, f"Expected 401/403, got {response.status_code if response else 'None'}")
        
        return False

    def test_no_token_access(self):
        """Test that endpoints requiring auth reject requests without tokens"""
        response = self.make_request('GET', '/orders')
        
        if response and response.status_code == 401:
            self.log_result("No Token Access", True, "Correctly rejected request without token")
            return True
        else:
            self.log_result("No Token Access", False, f"Expected 401, got {response.status_code if response else 'None'}")
        
        return False

    # ============= MAIN TEST RUNNER =============

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting DT Orbit Exchange P2P USDT Buy Platform Backend Tests")
        print("=" * 80)
        
        # Authentication Tests
        print("\n📝 AUTHENTICATION TESTS")
        print("-" * 40)
        self.test_user_signup()
        self.test_user_signup()  # Create second user
        self.test_user_signup_validation()
        self.test_user_login()
        self.test_admin_login()
        self.test_admin_password_change()
        self.test_invalid_login()
        self.test_jwt_validation()
        
        # Settings Tests
        print("\n⚙️  SETTINGS TESTS")
        print("-" * 40)
        self.test_public_settings_access()
        self.test_admin_update_rate()
        self.test_admin_update_wallets()
        self.test_admin_update_max_limit()
        self.test_unauthorized_settings_update()
        
        # Order Tests
        print("\n📦 ORDER TESTS")
        print("-" * 40)
        self.test_create_order_valid()
        self.test_create_order_with_upi()
        self.test_duplicate_transaction_hash()
        self.test_max_order_limit_validation()
        self.test_get_user_orders()
        self.test_order_isolation()
        
        # Admin Order Management Tests
        print("\n👨‍💼 ADMIN ORDER MANAGEMENT TESTS")
        print("-" * 40)
        self.test_admin_get_all_orders()
        self.test_admin_filter_orders_by_status()
        self.test_admin_update_order_status()
        self.test_admin_reject_order()
        self.test_get_order_by_id()
        
        # Admin Statistics Tests
        print("\n📊 ADMIN STATISTICS TESTS")
        print("-" * 40)
        self.test_admin_get_stats()
        
        # Admin Logs Tests
        print("\n📋 ADMIN LOGS TESTS")
        print("-" * 40)
        self.test_admin_get_logs()
        
        # Security Tests
        print("\n🔒 SECURITY TESTS")
        print("-" * 40)
        self.test_unauthorized_admin_access()
        self.test_no_token_access()
        
        # Final Results
        print("\n" + "=" * 80)
        print("📊 FINAL TEST RESULTS")
        print("=" * 80)
        print(f"✅ PASSED: {self.results['passed']}")
        print(f"❌ FAILED: {self.results['failed']}")
        print(f"📈 SUCCESS RATE: {(self.results['passed'] / (self.results['passed'] + self.results['failed']) * 100):.1f}%")
        
        if self.results['errors']:
            print(f"\n❌ FAILED TESTS:")
            for error in self.results['errors']:
                print(f"   • {error}")
        
        print("\n🎯 TEST SUMMARY:")
        print(f"   • Created {len(self.test_users)} test users")
        print(f"   • Created {len(self.test_orders)} test orders")
        print(f"   • Admin functionality tested: {'✅' if self.admin_token else '❌'}")
        
        return self.results

if __name__ == "__main__":
    tester = BackendTester()
    results = tester.run_all_tests()