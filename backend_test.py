#!/usr/bin/env python3
"""
Backend API Testing for Deposit System Network Control Feature
Tests the wallet network enable/disable functionality
"""

import requests
import json
import sys
import time
from typing import Dict, Any, Optional

# Base URL from environment
BASE_URL = "https://wallet-networks.preview.emergentagent.com"

class NetworkControlTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.admin_token = None
        self.user_token = None
        self.test_user_id = None
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
        
    def log(self, message: str, level: str = "INFO"):
        """Log test messages"""
        print(f"[{level}] {message}")
        
    def make_request(self, method: str, endpoint: str, data: Any = None, 
                    token: str = None, files: Dict = None) -> Dict:
        """Make HTTP request with error handling"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'
            
        try:
            if files:
                # For multipart/form-data requests
                response = self.session.request(method, url, data=data, files=files, headers=headers)
            elif data and method in ['POST', 'PUT']:
                headers['Content-Type'] = 'application/json'
                response = self.session.request(method, url, json=data, headers=headers)
            else:
                response = self.session.request(method, url, headers=headers)
                
            # Try to parse JSON response
            try:
                result = response.json()
            except:
                result = {"error": f"Non-JSON response: {response.text[:200]}"}
                
            result['status_code'] = response.status_code
            return result
            
        except requests.exceptions.RequestException as e:
            return {
                "error": f"Request failed: {str(e)}",
                "status_code": 0
            }
    
    def test_admin_login(self) -> bool:
        """Test admin login and get token"""
        self.log("Testing admin login...")
        
        response = self.make_request('POST', 'admin/login', {
            'email': 'admin@dtorbit.com',
            'password': 'Admin@123456'
        })
        
        if response.get('status_code') == 200 and response.get('success'):
            self.admin_token = response.get('token')
            self.log("✅ Admin login successful")
            return True
        else:
            # Try with default password
            self.log("Trying with default admin password...")
            response = self.make_request('POST', 'admin/login', {
                'email': 'admin@dtorbit.com', 
                'password': 'ChangeMe123!'
            })
            
            if response.get('status_code') == 200 and response.get('success'):
                self.admin_token = response.get('token')
                self.log("✅ Admin login successful with default password")
                return True
            else:
                self.log(f"❌ Admin login failed: {response.get('error', 'Unknown error')}")
                return False
    
    def test_get_settings(self) -> bool:
        """Test GET /api/settings - Check settings include wallet network status"""
        self.log("Testing GET /api/settings...")
        
        response = self.make_request('GET', 'settings')
        
        if response.get('status_code') == 200 and response.get('success'):
            settings = response.get('settings', {})
            wallets = settings.get('wallets', {})
            
            # Check if TRC20 and BEP20 wallet settings exist
            trc20_enabled = wallets.get('TRC20', {}).get('enabled')
            bep20_enabled = wallets.get('BEP20', {}).get('enabled')
            
            if trc20_enabled is not None and bep20_enabled is not None:
                self.log(f"✅ Settings retrieved successfully")
                self.log(f"   TRC20 enabled: {trc20_enabled}")
                self.log(f"   BEP20 enabled: {bep20_enabled}")
                return True
            else:
                self.log(f"❌ Wallet network settings not found in response")
                self.log(f"   Response: {json.dumps(settings, indent=2)}")
                return False
        else:
            self.log(f"❌ Failed to get settings: {response.get('error', 'Unknown error')}")
            return False
    
    def test_update_wallet_settings(self) -> bool:
        """Test PUT /api/admin/settings - Update wallet settings"""
        if not self.admin_token:
            self.log("❌ Admin token required for settings update")
            return False
            
        self.log("Testing PUT /api/admin/settings - Update wallet settings...")
        
        # Test updating wallet settings to disable BEP20
        update_data = {
            "wallets": {
                "TRC20": {"address": "TTestAddress123", "enabled": True},
                "BEP20": {"address": "0xTestAddress456", "enabled": False}
            }
        }
        
        response = self.make_request('PUT', 'admin/settings', update_data, self.admin_token)
        
        if response.get('status_code') == 200 and response.get('success'):
            self.log("✅ Wallet settings updated successfully")
            
            # Verify the settings were saved correctly
            verify_response = self.make_request('GET', 'settings')
            if verify_response.get('status_code') == 200:
                settings = verify_response.get('settings', {})
                wallets = settings.get('wallets', {})
                
                trc20_enabled = wallets.get('TRC20', {}).get('enabled')
                bep20_enabled = wallets.get('BEP20', {}).get('enabled')
                
                if trc20_enabled == True and bep20_enabled == False:
                    self.log("✅ Settings verification successful")
                    self.log(f"   TRC20 enabled: {trc20_enabled}")
                    self.log(f"   BEP20 enabled: {bep20_enabled}")
                    return True
                else:
                    self.log(f"❌ Settings not saved correctly")
                    self.log(f"   Expected: TRC20=True, BEP20=False")
                    self.log(f"   Got: TRC20={trc20_enabled}, BEP20={bep20_enabled}")
                    return False
            else:
                self.log(f"❌ Failed to verify settings: {verify_response.get('error')}")
                return False
        else:
            self.log(f"❌ Failed to update settings: {response.get('error', 'Unknown error')}")
            return False
    
    def create_test_user(self) -> bool:
        """Create a test user for deposit testing"""
        self.log("Creating test user...")
        
        test_email = f"testuser_{int(time.time())}@example.com"
        response = self.make_request('POST', 'auth/signup', {
            'email': test_email,
            'password': 'TestPass123!'
        })
        
        if response.get('status_code') == 200 and response.get('success'):
            self.user_token = response.get('token')
            user_data = response.get('user', {})
            self.test_user_id = user_data.get('id')
            self.log(f"✅ Test user created: {test_email}")
            return True
        else:
            self.log(f"❌ Failed to create test user: {response.get('error', 'Unknown error')}")
            return False
    
    def test_deposit_with_disabled_network(self) -> bool:
        """Test POST /api/deposit - Create deposit with disabled network"""
        if not self.user_token:
            self.log("❌ User token required for deposit test")
            return False
            
        self.log("Testing deposit with disabled BEP20 network...")
        
        # Create form data for deposit
        deposit_data = {
            'amount': '100',  # 100 USDT
            'network': 'BEP20',  # This should be disabled
            'transactionHash': f'0xtest{int(time.time())}abcdef123456789',
        }
        
        # Create a simple test file for screenshot
        files = {
            'screenshot': ('test.png', b'fake_image_data', 'image/png')
        }
        
        # Make request with form data
        url = f"{self.base_url}/api/deposit"
        headers = {'Authorization': f'Bearer {self.user_token}'}
        
        try:
            response = requests.post(url, data=deposit_data, files=files, headers=headers)
            result = response.json() if response.headers.get('content-type', '').startswith('application/json') else {"error": response.text}
            result['status_code'] = response.status_code
        except Exception as e:
            result = {"error": str(e), "status_code": 0}
        
        # Should get error about disabled network
        if result.get('status_code') == 400:
            error_msg = result.get('error', '')
            if 'network is currently disabled' in error_msg.lower():
                self.log("✅ Deposit correctly rejected for disabled network")
                self.log(f"   Error message: {error_msg}")
                return True
            else:
                self.log(f"❌ Unexpected error message: {error_msg}")
                return False
        else:
            self.log(f"❌ Expected 400 error, got {result.get('status_code')}")
            self.log(f"   Response: {result}")
            return False
    
    def test_deposit_with_enabled_network(self) -> bool:
        """Test POST /api/deposit - Create deposit with enabled network"""
        if not self.user_token:
            self.log("❌ User token required for deposit test")
            return False
            
        self.log("Testing deposit with enabled TRC20 network...")
        
        # Create form data for deposit
        deposit_data = {
            'amount': '100',  # 100 USDT
            'network': 'TRC20',  # This should be enabled
            'transactionHash': f'TRtest{int(time.time())}abcdef123456789',
        }
        
        # Create a simple test file for screenshot
        files = {
            'screenshot': ('test.png', b'fake_image_data', 'image/png')
        }
        
        # Make request with form data
        url = f"{self.base_url}/api/deposit"
        headers = {'Authorization': f'Bearer {self.user_token}'}
        
        try:
            response = requests.post(url, data=deposit_data, files=files, headers=headers)
            result = response.json() if response.headers.get('content-type', '').startswith('application/json') else {"error": response.text}
            result['status_code'] = response.status_code
        except Exception as e:
            result = {"error": str(e), "status_code": 0}
        
        # Should succeed or fail for other reasons (not network disabled)
        if result.get('status_code') == 200:
            self.log("✅ Deposit created successfully with enabled network")
            transaction = result.get('transaction', {})
            self.log(f"   Transaction ID: {transaction.get('transactionId')}")
            return True
        elif result.get('status_code') == 400:
            error_msg = result.get('error', '')
            if 'network is currently disabled' in error_msg.lower():
                self.log(f"❌ Unexpected network disabled error for TRC20: {error_msg}")
                return False
            else:
                # Other validation errors are acceptable (e.g., wallet not configured)
                self.log(f"✅ Deposit failed for other reasons (not network disabled): {error_msg}")
                return True
        else:
            self.log(f"❌ Unexpected response: {result}")
            return False
    
    def test_re_enable_network(self) -> bool:
        """Test re-enabling BEP20 network"""
        if not self.admin_token:
            self.log("❌ Admin token required for settings update")
            return False
            
        self.log("Testing re-enabling BEP20 network...")
        
        # Re-enable BEP20 network
        update_data = {
            "wallets": {
                "TRC20": {"address": "TTestAddress123", "enabled": True},
                "BEP20": {"address": "0xTestAddress456", "enabled": True}
            }
        }
        
        response = self.make_request('PUT', 'admin/settings', update_data, self.admin_token)
        
        if response.get('status_code') == 200 and response.get('success'):
            self.log("✅ BEP20 network re-enabled successfully")
            
            # Verify the settings
            verify_response = self.make_request('GET', 'settings')
            if verify_response.get('status_code') == 200:
                settings = verify_response.get('settings', {})
                wallets = settings.get('wallets', {})
                
                bep20_enabled = wallets.get('BEP20', {}).get('enabled')
                
                if bep20_enabled == True:
                    self.log("✅ BEP20 network verification successful")
                    return True
                else:
                    self.log(f"❌ BEP20 still disabled: {bep20_enabled}")
                    return False
            else:
                self.log(f"❌ Failed to verify settings: {verify_response.get('error')}")
                return False
        else:
            self.log(f"❌ Failed to re-enable BEP20: {response.get('error', 'Unknown error')}")
            return False
    
    def run_all_tests(self) -> Dict[str, bool]:
        """Run all network control tests"""
        self.log("=" * 60)
        self.log("STARTING DEPOSIT SYSTEM NETWORK CONTROL TESTS")
        self.log("=" * 60)
        
        results = {}
        
        # Test 1: Admin Login
        results['admin_login'] = self.test_admin_login()
        
        # Test 2: Get Settings (check network status)
        results['get_settings'] = self.test_get_settings()
        
        # Test 3: Update wallet settings (disable BEP20)
        results['update_wallet_settings'] = self.test_update_wallet_settings()
        
        # Test 4: Create test user
        results['create_test_user'] = self.create_test_user()
        
        # Test 5: Try deposit with disabled network
        results['deposit_disabled_network'] = self.test_deposit_with_disabled_network()
        
        # Test 6: Try deposit with enabled network
        results['deposit_enabled_network'] = self.test_deposit_with_enabled_network()
        
        # Test 7: Re-enable network
        results['re_enable_network'] = self.test_re_enable_network()
        
        # Summary
        self.log("=" * 60)
        self.log("TEST RESULTS SUMMARY")
        self.log("=" * 60)
        
        passed = 0
        total = len(results)
        
        for test_name, result in results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            self.log(f"{test_name}: {status}")
            if result:
                passed += 1
        
        self.log("=" * 60)
        self.log(f"OVERALL: {passed}/{total} tests passed")
        
        if passed == total:
            self.log("🎉 ALL TESTS PASSED - Network Control Feature Working!")
        else:
            self.log("⚠️  SOME TESTS FAILED - Check implementation")
        
        return results

def main():
    """Main test execution"""
    tester = NetworkControlTester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    all_passed = all(results.values())
    sys.exit(0 if all_passed else 1)

if __name__ == "__main__":
    main()