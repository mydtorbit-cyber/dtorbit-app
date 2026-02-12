#!/usr/bin/env python3
"""
DT Orbit Exchange Referral System and Deposit Fee Backend API Tests
Tests all backend functionality for referral system and deposit fees
"""

import requests
import json
import time
import random
import string
from typing import Dict, Any, Optional

# Configuration
BASE_URL = "https://referral-orbit-1.preview.emergentagent.com/api"
ADMIN_EMAIL = "admin@dtorbit.com"
ADMIN_PASSWORD = "ChangeMe123!"

class DTOrbitTester:
    def __init__(self):
        self.admin_token = None
        self.user_tokens = {}
        self.user_data = {}
        self.test_results = []
        
    def log_result(self, test_name: str, success: bool, message: str, details: Dict = None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "details": details or {}
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name} - {message}")
        if details:
            print(f"   Details: {details}")
    
    def generate_test_email(self) -> str:
        """Generate unique test email"""
        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
        return f"testuser_{random_str}@dtorbit.com"
    
    def generate_transaction_hash(self) -> str:
        """Generate unique transaction hash"""
        return '0x' + ''.join(random.choices(string.ascii_lowercase + string.digits, k=64))
    
    def make_request(self, method: str, endpoint: str, data: Dict = None, 
                    token: str = None, files: Dict = None) -> Dict:
        """Make HTTP request with error handling"""
        url = f"{BASE_URL}/{endpoint.lstrip('/')}"
        headers = {"Content-Type": "application/json"}
        
        if token:
            headers["Authorization"] = f"Bearer {token}"
        
        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=headers, timeout=30)
            elif method.upper() == "POST":
                if files:
                    # Remove Content-Type for multipart
                    headers.pop("Content-Type", None)
                    response = requests.post(url, headers=headers, data=data, files=files, timeout=30)
                else:
                    response = requests.post(url, headers=headers, json=data, timeout=30)
            elif method.upper() == "PUT":
                response = requests.put(url, headers=headers, json=data, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")
            
            return {
                "status_code": response.status_code,
                "data": response.json() if response.content else {},
                "success": 200 <= response.status_code < 300
            }
        except requests.exceptions.RequestException as e:
            return {
                "status_code": 0,
                "data": {"error": str(e)},
                "success": False
            }
        except json.JSONDecodeError:
            return {
                "status_code": response.status_code,
                "data": {"error": "Invalid JSON response"},
                "success": False
            }
    
    def test_admin_login(self):
        """Test admin login"""
        print("\n=== Testing Admin Login ===")
        
        response = self.make_request("POST", "/admin/login", {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        
        if response["success"] and response["data"].get("success"):
            self.admin_token = response["data"]["token"]
            self.log_result("Admin Login", True, "Admin logged in successfully")
            return True
        else:
            self.log_result("Admin Login", False, f"Failed to login admin: {response['data']}")
            return False
    
    def test_user_signup_without_referral(self):
        """Test user signup without referral code"""
        print("\n=== Testing User Signup (No Referral) ===")
        
        email = self.generate_test_email()
        password = "TestPassword123!"
        
        response = self.make_request("POST", "/auth/signup", {
            "email": email,
            "password": password
        })
        
        if response["success"] and response["data"].get("success"):
            user_data = response["data"]["user"]
            token = response["data"]["token"]
            
            # Store user data
            self.user_tokens["user_a"] = token
            self.user_data["user_a"] = {
                "email": email,
                "password": password,
                "id": user_data["id"],
                "referralCode": user_data.get("referralCode")
            }
            
            # Verify referral code starts with DTO
            referral_code = user_data.get("referralCode", "")
            if referral_code.startswith("DTO") and len(referral_code) == 9:
                self.log_result("User A Signup", True, 
                               f"User A created with referral code: {referral_code}")
                return True
            else:
                self.log_result("User A Signup", False, 
                               f"Invalid referral code format: {referral_code}")
                return False
        else:
            self.log_result("User A Signup", False, 
                           f"Failed to create user A: {response['data']}")
            return False
    
    def test_user_signup_with_referral(self):
        """Test user signup with referral code"""
        print("\n=== Testing User Signup (With Referral) ===")
        
        if "user_a" not in self.user_data:
            self.log_result("User B Signup", False, "User A not created yet")
            return False
        
        referral_code = self.user_data["user_a"]["referralCode"]
        email = self.generate_test_email()
        password = "TestPassword123!"
        
        response = self.make_request("POST", "/auth/signup", {
            "email": email,
            "password": password,
            "referralCode": referral_code
        })
        
        if response["success"] and response["data"].get("success"):
            user_data = response["data"]["user"]
            token = response["data"]["token"]
            
            # Store user data
            self.user_tokens["user_b"] = token
            self.user_data["user_b"] = {
                "email": email,
                "password": password,
                "id": user_data["id"],
                "referralCode": user_data.get("referralCode")
            }
            
            self.log_result("User B Signup", True, 
                           f"User B created with referrer: {referral_code}")
            return True
        else:
            self.log_result("User B Signup", False, 
                           f"Failed to create user B: {response['data']}")
            return False
    
    def test_invalid_referral_code(self):
        """Test signup with invalid referral code"""
        print("\n=== Testing Invalid Referral Code ===")
        
        email = self.generate_test_email()
        password = "TestPassword123!"
        
        response = self.make_request("POST", "/auth/signup", {
            "email": email,
            "password": password,
            "referralCode": "INVALID123"
        })
        
        if not response["success"] or response["data"].get("error"):
            self.log_result("Invalid Referral Code", True, 
                           "Correctly rejected invalid referral code")
            return True
        else:
            self.log_result("Invalid Referral Code", False, 
                           "Should have rejected invalid referral code")
            return False
    
    def test_get_admin_settings(self):
        """Test getting admin settings"""
        print("\n=== Testing Admin Settings API ===")
        
        if not self.admin_token:
            self.log_result("Get Admin Settings", False, "No admin token")
            return False
        
        response = self.make_request("GET", "/admin/settings/full", token=self.admin_token)
        
        if response["success"] and response["data"].get("success"):
            settings = response["data"]["settings"]
            
            # Verify referral and depositFee settings exist
            has_referral = "referral" in settings
            has_deposit_fee = "depositFee" in settings
            
            if has_referral and has_deposit_fee:
                self.log_result("Get Admin Settings", True, 
                               "Settings retrieved with referral and depositFee config")
                return True
            else:
                self.log_result("Get Admin Settings", False, 
                               f"Missing config - referral: {has_referral}, depositFee: {has_deposit_fee}")
                return False
        else:
            self.log_result("Get Admin Settings", False, 
                           f"Failed to get settings: {response['data']}")
            return False
    
    def test_update_admin_settings(self):
        """Test updating admin settings"""
        print("\n=== Testing Update Admin Settings ===")
        
        if not self.admin_token:
            self.log_result("Update Admin Settings", False, "No admin token")
            return False
        
        # Update referral commission to 10%
        settings_update = {
            "referral": {
                "enabled": True,
                "commissionType": "percentage",
                "commissionValue": 10,
                "minWithdrawal": 100
            },
            "depositFee": {
                "enabled": True,
                "threshold": 500,
                "feeAmount": 1.5,
                "minDeposit": 2
            }
        }
        
        response = self.make_request("PUT", "/admin/settings", settings_update, token=self.admin_token)
        
        if response["success"] and response["data"].get("success"):
            self.log_result("Update Admin Settings", True, 
                           "Settings updated successfully")
            return True
        else:
            self.log_result("Update Admin Settings", False, 
                           f"Failed to update settings: {response['data']}")
            return False
    
    def test_deposit_with_fee(self):
        """Test deposit with fee (< 500 USDT)"""
        print("\n=== Testing Deposit with Fee (< 500 USDT) ===")
        
        if "user_b" not in self.user_tokens:
            self.log_result("Deposit with Fee", False, "User B not available")
            return False
        
        # Create deposit of 100 USDT (should have 1.5 USDT fee)
        deposit_data = {
            "amount": "100",
            "network": "TRC20",
            "transactionHash": self.generate_transaction_hash()
        }
        
        # Use multipart form data for deposit
        response = self.make_request("POST", "/deposit", deposit_data, 
                                   token=self.user_tokens["user_b"], files={})
        
        if response["success"] and response["data"].get("success"):
            transaction = response["data"]["transaction"]
            
            # Verify fee calculation
            original_amount = transaction.get("originalUsdtAmount", 0)
            fee_amount = transaction.get("transactionFeeUsdt", 0)
            net_amount = transaction.get("netUsdtAmount", 0)
            
            expected_fee = 1.5
            expected_net = 100 - expected_fee
            
            if (original_amount == 100 and fee_amount == expected_fee and 
                net_amount == expected_net):
                self.user_data["user_b"]["deposit_id"] = transaction.get("transactionId")
                self.log_result("Deposit with Fee", True, 
                               f"Deposit created: {original_amount} USDT, Fee: {fee_amount} USDT, Net: {net_amount} USDT")
                return True
            else:
                self.log_result("Deposit with Fee", False, 
                               f"Wrong fee calculation - Original: {original_amount}, Fee: {fee_amount}, Net: {net_amount}")
                return False
        else:
            self.log_result("Deposit with Fee", False, 
                           f"Failed to create deposit: {response['data']}")
            return False
    
    def test_deposit_without_fee(self):
        """Test deposit without fee (>= 500 USDT)"""
        print("\n=== Testing Deposit without Fee (>= 500 USDT) ===")
        
        if "user_a" not in self.user_tokens:
            self.log_result("Deposit without Fee", False, "User A not available")
            return False
        
        # Create deposit of 500 USDT (should have no fee)
        deposit_data = {
            "amount": "500",
            "network": "TRC20",
            "transactionHash": self.generate_transaction_hash()
        }
        
        # Use multipart form data for deposit
        response = self.make_request("POST", "/deposit", deposit_data, 
                                   token=self.user_tokens["user_a"], files={})
        
        if response["success"] and response["data"].get("success"):
            transaction = response["data"]["transaction"]
            
            # Verify no fee
            original_amount = transaction.get("originalUsdtAmount", 0)
            fee_amount = transaction.get("transactionFeeUsdt", 0)
            net_amount = transaction.get("netUsdtAmount", 0)
            
            if original_amount == 500 and fee_amount == 0 and net_amount == 500:
                self.log_result("Deposit without Fee", True, 
                               f"Deposit created: {original_amount} USDT, Fee: {fee_amount} USDT, Net: {net_amount} USDT")
                return True
            else:
                self.log_result("Deposit without Fee", False, 
                               f"Wrong fee calculation - Original: {original_amount}, Fee: {fee_amount}, Net: {net_amount}")
                return False
        else:
            self.log_result("Deposit without Fee", False, 
                           f"Failed to create deposit: {response['data']}")
            return False
    
    def test_minimum_deposit_rejection(self):
        """Test minimum deposit rejection"""
        print("\n=== Testing Minimum Deposit Rejection ===")
        
        if "user_a" not in self.user_tokens:
            self.log_result("Min Deposit Rejection", False, "User A not available")
            return False
        
        # Try to create deposit of 1 USDT (should be rejected)
        deposit_data = {
            "amount": "1",
            "network": "TRC20",
            "transactionHash": self.generate_transaction_hash()
        }
        
        # Use multipart form data for deposit
        response = self.make_request("POST", "/deposit", deposit_data, 
                                   token=self.user_tokens["user_a"], files={})
        
        if not response["success"] or response["data"].get("error"):
            self.log_result("Min Deposit Rejection", True, 
                           "Correctly rejected deposit below minimum")
            return True
        else:
            self.log_result("Min Deposit Rejection", False, 
                           "Should have rejected deposit below minimum")
            return False
    
    def test_get_admin_transactions(self):
        """Get admin transactions to find deposit for approval"""
        print("\n=== Getting Admin Transactions ===")
        
        if not self.admin_token:
            self.log_result("Get Admin Transactions", False, "No admin token")
            return False
        
        response = self.make_request("GET", "/admin/transactions?type=deposit&status=pending", 
                                   token=self.admin_token)
        
        if response["success"] and response["data"].get("success"):
            transactions = response["data"]["transactions"]
            
            # Find User B's deposit
            user_b_deposit = None
            for tx in transactions:
                if (tx.get("userId", {}).get("email") == self.user_data.get("user_b", {}).get("email") and
                    tx.get("originalUsdtAmount") == 100):
                    user_b_deposit = tx
                    break
            
            if user_b_deposit:
                self.user_data["user_b"]["deposit_transaction_id"] = user_b_deposit["_id"]
                self.log_result("Get Admin Transactions", True, 
                               f"Found User B's deposit transaction: {user_b_deposit['_id']}")
                return True
            else:
                self.log_result("Get Admin Transactions", False, 
                               "Could not find User B's deposit transaction")
                return False
        else:
            self.log_result("Get Admin Transactions", False, 
                           f"Failed to get transactions: {response['data']}")
            return False
    
    def test_approve_deposit_and_referral_commission(self):
        """Test deposit approval and referral commission"""
        print("\n=== Testing Deposit Approval & Referral Commission ===")
        
        if not self.admin_token:
            self.log_result("Approve Deposit", False, "No admin token")
            return False
        
        if "deposit_transaction_id" not in self.user_data.get("user_b", {}):
            self.log_result("Approve Deposit", False, "No deposit transaction ID")
            return False
        
        transaction_id = self.user_data["user_b"]["deposit_transaction_id"]
        
        # Get User A's referral balance before approval
        response = self.make_request("GET", "/referral", token=self.user_tokens["user_a"])
        balance_before = 0
        if response["success"] and response["data"].get("success"):
            balance_before = response["data"]["referral"]["balance"]
        
        # Approve the deposit
        approval_data = {
            "transactionId": transaction_id,
            "adminNote": "Test approval for referral commission"
        }
        
        response = self.make_request("POST", "/admin/deposit/approve", approval_data, 
                                   token=self.admin_token)
        
        if response["success"] and response["data"].get("success"):
            # Wait a moment for processing
            time.sleep(2)
            
            # Check User A's referral balance after approval
            response = self.make_request("GET", "/referral", token=self.user_tokens["user_a"])
            
            if response["success"] and response["data"].get("success"):
                referral_data = response["data"]["referral"]
                balance_after = referral_data["balance"]
                
                # Calculate expected commission (10% of INR amount)
                # User B deposited 100 USDT, fee 1.5 USDT, net 98.5 USDT
                # Assuming conversion rate ~92.5, INR amount ~9111.25
                # Commission should be 10% of that
                commission_earned = balance_after - balance_before
                
                if commission_earned > 0:
                    self.log_result("Approve Deposit", True, 
                                   f"Deposit approved and referral commission awarded: ₹{commission_earned}")
                    return True
                else:
                    self.log_result("Approve Deposit", False, 
                                   f"No referral commission awarded. Before: ₹{balance_before}, After: ₹{balance_after}")
                    return False
            else:
                self.log_result("Approve Deposit", False, 
                               "Failed to get referral data after approval")
                return False
        else:
            self.log_result("Approve Deposit", False, 
                           f"Failed to approve deposit: {response['data']}")
            return False
    
    def test_get_referral_data(self):
        """Test getting referral data"""
        print("\n=== Testing Get Referral Data ===")
        
        if "user_a" not in self.user_tokens:
            self.log_result("Get Referral Data", False, "User A not available")
            return False
        
        response = self.make_request("GET", "/referral", token=self.user_tokens["user_a"])
        
        if response["success"] and response["data"].get("success"):
            referral_data = response["data"]["referral"]
            
            # Verify required fields
            required_fields = ["code", "balance", "totalEarnings", "referredUsers", "transactions", "settings"]
            missing_fields = [field for field in required_fields if field not in referral_data]
            
            if not missing_fields:
                self.log_result("Get Referral Data", True, 
                               f"Referral data complete - Code: {referral_data['code']}, Balance: ₹{referral_data['balance']}")
                return True
            else:
                self.log_result("Get Referral Data", False, 
                               f"Missing fields in referral data: {missing_fields}")
                return False
        else:
            self.log_result("Get Referral Data", False, 
                           f"Failed to get referral data: {response['data']}")
            return False
    
    def test_referral_withdrawal(self):
        """Test referral withdrawal"""
        print("\n=== Testing Referral Withdrawal ===")
        
        if "user_a" not in self.user_tokens:
            self.log_result("Referral Withdrawal", False, "User A not available")
            return False
        
        # Get current balance
        response = self.make_request("GET", "/referral", token=self.user_tokens["user_a"])
        
        if not (response["success"] and response["data"].get("success")):
            self.log_result("Referral Withdrawal", False, "Failed to get referral balance")
            return False
        
        current_balance = response["data"]["referral"]["balance"]
        
        if current_balance < 100:
            self.log_result("Referral Withdrawal", True, 
                           f"Insufficient balance for withdrawal (₹{current_balance} < ₹100 minimum)")
            return True
        
        # Try to withdraw half of the balance
        withdrawal_amount = min(current_balance / 2, 150)
        
        withdrawal_data = {
            "amount": withdrawal_amount
        }
        
        response = self.make_request("POST", "/referral/withdraw", withdrawal_data, 
                                   token=self.user_tokens["user_a"])
        
        if response["success"] and response["data"].get("success"):
            transaction = response["data"]["transaction"]
            self.log_result("Referral Withdrawal", True, 
                           f"Withdrawal request created: ₹{withdrawal_amount}, Transaction: {transaction['transactionId']}")
            return True
        else:
            self.log_result("Referral Withdrawal", False, 
                           f"Failed to create withdrawal: {response['data']}")
            return False
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting DT Orbit Exchange Referral System & Deposit Fee Tests")
        print("=" * 80)
        
        tests = [
            self.test_admin_login,
            self.test_user_signup_without_referral,
            self.test_user_signup_with_referral,
            self.test_invalid_referral_code,
            self.test_get_admin_settings,
            self.test_update_admin_settings,
            self.test_deposit_with_fee,
            self.test_deposit_without_fee,
            self.test_minimum_deposit_rejection,
            self.test_get_admin_transactions,
            self.test_approve_deposit_and_referral_commission,
            self.test_get_referral_data,
            self.test_referral_withdrawal
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            try:
                if test():
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ FAIL: {test.__name__} - Exception: {str(e)}")
                self.log_result(test.__name__, False, f"Exception: {str(e)}")
                failed += 1
            
            time.sleep(1)  # Brief pause between tests
        
        print("\n" + "=" * 80)
        print("🏁 TEST SUMMARY")
        print("=" * 80)
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📊 Total: {passed + failed}")
        
        if failed == 0:
            print("🎉 ALL TESTS PASSED!")
        else:
            print(f"⚠️  {failed} tests failed. Check details above.")
        
        return failed == 0

if __name__ == "__main__":
    tester = DTOrbitTester()
    success = tester.run_all_tests()
    exit(0 if success else 1)