import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
from dotenv import load_dotenv
from pathlib import Path
import uuid
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    await db.users.delete_many({})
    await db.courses.delete_many({})
    await db.notes.delete_many({})
    await db.quizzes.delete_many({})
    await db.progress.delete_many({})
    await db.quiz_attempts.delete_many({})
    
    # Create admin user
    admin_id = str(uuid.uuid4())
    admin = {
        "id": admin_id,
        "email": "admin@lms.com",
        "password": hash_password("admin123"),
        "name": "Admin User",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin)
    print("✓ Created admin user (admin@lms.com / admin123)")
    
    # Create student user
    student_id = str(uuid.uuid4())
    student = {
        "id": student_id,
        "email": "student@lms.com",
        "password": hash_password("student123"),
        "name": "John Doe",
        "role": "student",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(student)
    print("✓ Created student user (student@lms.com / student123)")
    
    # Create sample courses
    courses = [
        {
            "id": str(uuid.uuid4()),
            "title": "Introduction to Python",
            "description": "Learn Python programming from scratch. Cover basics, data structures, and object-oriented programming.",
            "difficulty": "Beginner",
            "image_url": "https://images.pexels.com/photos/28428586/pexels-photo-28428586.jpeg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Web Development Fundamentals",
            "description": "Master HTML, CSS, and JavaScript to build modern, responsive websites.",
            "difficulty": "Beginner",
            "image_url": "https://images.pexels.com/photos/18435276/pexels-photo-18435276.jpeg",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Data Science with Python",
            "description": "Dive into data analysis, visualization, and machine learning using Python libraries.",
            "difficulty": "Intermediate",
            "image_url": "https://images.pexels.com/photos/5685822/pexels-photo-5685822.jpeg",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.courses.insert_many(courses)
    print(f"✓ Created {len(courses)} courses")
    
    # Create notes for first course
    python_course = courses[0]
    notes = [
        {
            "id": str(uuid.uuid4()),
            "course_id": python_course["id"],
            "title": "Python Basics - Variables and Data Types",
            "content": """Variables are containers for storing data values. Python has several data types:\n\n• Numbers (int, float)\n• Strings (text)\n• Booleans (True/False)\n• Lists, Tuples, Dictionaries\n\nExample:\nname = \"John\"  # String\nage = 25       # Integer\nheight = 5.9   # Float\nis_student = True  # Boolean\n\nPython is dynamically typed, meaning you don't need to declare variable types explicitly.""",
            "difficulty": "Beginner",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "course_id": python_course["id"],
            "title": "Control Flow - If Statements and Loops",
            "content": """Control flow allows you to execute code conditionally or repeatedly.\n\nIf Statements:\nif age >= 18:\n    print(\"Adult\")\nelse:\n    print(\"Minor\")\n\nFor Loops:\nfor i in range(5):\n    print(i)  # Prints 0 to 4\n\nWhile Loops:\ncount = 0\nwhile count < 5:\n    print(count)\n    count += 1\n\nThese structures help you make decisions and repeat actions in your programs.""",
            "difficulty": "Beginner",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.notes.insert_many(notes)
    print(f"✓ Created {len(notes)} notes")
    
    # Create quizzes
    quizzes = [
        {
            "id": str(uuid.uuid4()),
            "course_id": python_course["id"],
            "title": "Python Basics Quiz",
            "difficulty": "Beginner",
            "questions": [
                {
                    "question": "What is the correct way to declare a variable in Python?",
                    "options": ["var x = 5", "x = 5", "int x = 5", "declare x = 5"],
                    "correct_answer": "x = 5"
                },
                {
                    "question": "Which data type is used to store text in Python?",
                    "options": ["int", "float", "str", "bool"],
                    "correct_answer": "str"
                },
                {
                    "question": "What does the 'print()' function do?",
                    "options": [
                        "Displays output to the console",
                        "Saves data to a file",
                        "Creates a variable",
                        "Deletes data"
                    ],
                    "correct_answer": "Displays output to the console"
                }
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "course_id": courses[1]["id"],
            "title": "HTML & CSS Basics",
            "difficulty": "Beginner",
            "questions": [
                {
                    "question": "What does HTML stand for?",
                    "options": [
                        "Hyper Text Markup Language",
                        "High Tech Modern Language",
                        "Home Tool Markup Language",
                        "Hyperlinks and Text Markup Language"
                    ],
                    "correct_answer": "Hyper Text Markup Language"
                },
                {
                    "question": "Which CSS property is used to change text color?",
                    "options": ["text-color", "font-color", "color", "text-style"],
                    "correct_answer": "color"
                }
            ],
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.quizzes.insert_many(quizzes)
    print(f"✓ Created {len(quizzes)} quizzes")
    
    # Create progress for student
    progress = {
        "id": str(uuid.uuid4()),
        "user_id": student_id,
        "course_id": python_course["id"],
        "completion_percentage": 35.0,
        "notes_completed": [notes[0]["id"]],
        "quizzes_completed": [],
        "last_accessed": datetime.now(timezone.utc).isoformat()
    }
    await db.progress.insert_one(progress)
    print("✓ Created student progress")
    
    print("\n✅ Database seeded successfully!")
    print("\nTest Accounts:")
    print("Admin: admin@lms.com / admin123")
    print("Student: student@lms.com / student123")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
