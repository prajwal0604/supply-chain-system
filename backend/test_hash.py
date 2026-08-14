import requests
import json

BASE_URL = "http://localhost:8001"

def test_login():
    print("=" * 50)
    print("TESTING LOGIN")
    print("=" * 50)
    
    url = f"{BASE_URL}/auth/login"
    data = {
        "username": "testuser",
        "password": "A11@123"
    }
    
    try:
        response = requests.post(url, data=data)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Login successful!")
            result = response.json()
            print(f"\n📝 Response:")
            print(json.dumps(result, indent=2))
            
            # Save token for next tests
            token = result.get('access_token')
            if token:
                print(f"\n🔑 Access Token (first 50 chars): {token[:50]}...")
                return token
        else:
            print(f"❌ Login failed: {response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_protected(token):
    print("\n" + "=" * 50)
    print("TESTING PROTECTED ENDPOINT (/auth/me)")
    print("=" * 50)
    
    url = f"{BASE_URL}/auth/me"
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(url, headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Protected endpoint accessible!")
            print(f"\n📝 User Info:")
            print(json.dumps(response.json(), indent=2))
            return True
        else:
            print(f"❌ Failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_distributors(token):
    print("\n" + "=" * 50)
    print("TESTING DISTRIBUTORS ENDPOINT")
    print("=" * 50)
    
    url = f"{BASE_URL}/distributors"
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(url, headers=headers)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Distributors endpoint accessible!")
            data = response.json()
            print(f"\n📝 Found {len(data)} distributors")
            if data:
                print(json.dumps(data[:2], indent=2))  # Show first 2
            return True
        else:
            print(f"❌ Failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    # Test login
    token = test_login()
    
    if token:
        # Test protected endpoints
        test_protected(token)
        test_distributors(token)
    
    print("\n" + "=" * 50)
    print("🏁 TESTS COMPLETE")
    print("=" * 50)