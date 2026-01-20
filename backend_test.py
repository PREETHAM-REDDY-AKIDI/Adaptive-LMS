import requests
import sys
from datetime import datetime
import json

class LMSAPITester:
    def __init__(self, base_url="https://intelledu-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.student_token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/api{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_student_login(self):
        """Test student login"""
        success, response = self.run_test(
            "Student Login",
            "POST",
            "/auth/login",
            200,
            data={"email": "student@lms.com", "password": "student123"}
        )
        if success and 'token' in response:
            self.student_token = response['token']
            print(f"   Student token obtained: {self.student_token[:20]}...")
            return True
        return False

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "/auth/login",
            200,
            data={"email": "admin@lms.com", "password": "admin123"}
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"   Admin token obtained: {self.admin_token[:20]}...")
            return True
        return False

    def test_get_courses(self):
        """Test getting courses"""
        success, response = self.run_test(
            "Get Courses",
            "GET",
            "/courses",
            200
        )
        if success:
            print(f"   Found {len(response)} courses")
        return success, response

    def test_student_dashboard_data(self):
        """Test student dashboard data endpoints"""
        if not self.student_token:
            print("❌ No student token available")
            return False

        # Test getting user profile
        success1, _ = self.run_test(
            "Get Student Profile",
            "GET",
            "/auth/me",
            200,
            token=self.student_token
        )

        # Test getting progress
        success2, _ = self.run_test(
            "Get Student Progress",
            "GET",
            "/my-progress",
            200,
            token=self.student_token
        )

        # Test getting quiz attempts
        success3, _ = self.run_test(
            "Get Student Quiz Attempts",
            "GET",
            "/my-quiz-attempts",
            200,
            token=self.student_token
        )

        return success1 and success2 and success3

    def test_course_content(self, course_id):
        """Test course content endpoints"""
        # Test getting course details
        success1, _ = self.run_test(
            f"Get Course {course_id}",
            "GET",
            f"/courses/{course_id}",
            200
        )

        # Test getting notes
        success2, _ = self.run_test(
            f"Get Course {course_id} Notes",
            "GET",
            f"/courses/{course_id}/notes",
            200
        )

        # Test getting quizzes
        success3, _ = self.run_test(
            f"Get Course {course_id} Quizzes",
            "GET",
            f"/courses/{course_id}/quizzes",
            200
        )

        return success1 and success2 and success3

    def test_admin_analytics(self):
        """Test admin analytics"""
        if not self.admin_token:
            print("❌ No admin token available")
            return False

        success1, _ = self.run_test(
            "Get Admin Analytics",
            "GET",
            "/admin/analytics",
            200,
            token=self.admin_token
        )

        success2, _ = self.run_test(
            "Get All Users",
            "GET",
            "/admin/users",
            200,
            token=self.admin_token
        )

        return success1 and success2

    def test_ai_chatbot(self):
        """Test AI chatbot functionality"""
        if not self.student_token:
            print("❌ No student token available")
            return False

        success, response = self.run_test(
            "AI Chatbot",
            "POST",
            "/chat",
            200,
            data={"message": "Hello, can you help me with learning?"},
            token=self.student_token
        )
        
        if success and 'response' in response:
            print(f"   AI Response: {response['response'][:100]}...")
        
        return success

    def test_quiz_submission(self, quiz_id):
        """Test quiz submission"""
        if not self.student_token:
            print("❌ No student token available")
            return False

        # Mock quiz attempt data
        quiz_attempt = {
            "quiz_id": quiz_id,
            "score": 85.0,
            "answers": [
                {"question": 0, "answer": "Option A", "correct": True},
                {"question": 1, "answer": "Option B", "correct": False}
            ],
            "time_spent": 120
        }

        success, _ = self.run_test(
            "Submit Quiz Attempt",
            "POST",
            "/quiz-attempts",
            200,
            data=quiz_attempt,
            token=self.student_token
        )

        return success

def main():
    print("🚀 Starting Adaptive LMS API Testing...")
    print("=" * 60)
    
    tester = LMSAPITester()
    
    # Test authentication
    print("\n📋 AUTHENTICATION TESTS")
    print("-" * 30)
    student_login_success = tester.test_student_login()
    admin_login_success = tester.test_admin_login()
    
    if not student_login_success:
        print("❌ Student login failed - stopping student tests")
    
    if not admin_login_success:
        print("❌ Admin login failed - stopping admin tests")
    
    # Test basic course data
    print("\n📚 COURSE DATA TESTS")
    print("-" * 30)
    courses_success, courses_data = tester.test_get_courses()
    
    # Test student dashboard
    if student_login_success:
        print("\n👨‍🎓 STUDENT DASHBOARD TESTS")
        print("-" * 30)
        tester.test_student_dashboard_data()
        
        # Test course content if courses exist
        if courses_success and courses_data:
            course_id = courses_data[0]['id'] if courses_data else None
            if course_id:
                print(f"\n📖 COURSE CONTENT TESTS (Course: {course_id})")
                print("-" * 30)
                tester.test_course_content(course_id)
                
                # Test quiz submission (we'll use a mock quiz ID)
                print(f"\n🧠 QUIZ SUBMISSION TESTS")
                print("-" * 30)
                tester.test_quiz_submission("mock-quiz-id")
        
        # Test AI chatbot
        print("\n🤖 AI CHATBOT TESTS")
        print("-" * 30)
        tester.test_ai_chatbot()
    
    # Test admin functionality
    if admin_login_success:
        print("\n👨‍💼 ADMIN TESTS")
        print("-" * 30)
        tester.test_admin_analytics()
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 FINAL TEST RESULTS")
    print("=" * 60)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed / tester.tests_run * 100):.1f}%")
    
    if tester.failed_tests:
        print("\n❌ FAILED TESTS:")
        for i, failure in enumerate(tester.failed_tests, 1):
            print(f"{i}. {failure.get('test', 'Unknown')}")
            if 'error' in failure:
                print(f"   Error: {failure['error']}")
            else:
                print(f"   Expected: {failure.get('expected')}, Got: {failure.get('actual')}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())