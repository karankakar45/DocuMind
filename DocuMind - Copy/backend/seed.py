# =========================================================
# DOCUMIND BACKEND - DATABASE SEEDER SCRIPT
# Populates initial clean PostgreSQL database tables with default users
# =========================================================

import os
import sys

from database import engine, SessionLocal, Base, hash_password
from models import User, Department, ClassModel, UserDepartment

def seed_database():
    print("Creating tables in database (if missing)...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if users already exist
        existing_users = db.query(User).count()
        if existing_users > 0:
            print(f"Database already contains {existing_users} users. Skipping initial seed.")
            return

        print("Seeding initial default departments...")
        cse_dept = Department(department_name="Computer Science & Engineering", department_code="CSE")
        it_dept = Department(department_name="Information Technology", department_code="IT")
        ece_dept = Department(department_name="Electronics & Telecommunication", department_code="ECE")
        db.add_all([cse_dept, it_dept, ece_dept])
        db.commit()

        print("Seeding initial default classes...")
        ty_cse = ClassModel(class_name="TY CSE", department_id=cse_dept.id, year=3, semester=5)
        db.add(ty_cse)
        db.commit()

        print("Seeding initial default system users...")
        users = [
            User(
                sis_id="SUPER001",
                email="superadmin@documind.edu",
                full_name="Super Administrator",
                role="SUPERADMIN",
                password_hash=hash_password("superadmin123")
            ),
            User(
                sis_id="ADMIN001",
                email="admin@documind.edu",
                full_name="College Admin",
                role="ADMIN",
                password_hash=hash_password("admin123")
            ),
            User(
                sis_id="HODCSE01",
                email="hod.cse@documind.edu",
                full_name="Dr. S. K. Deshmukh (HOD CSE)",
                role="HOD",
                password_hash=hash_password("hod123")
            ),
            User(
                sis_id="FACULTY01",
                email="faculty.cse@documind.edu",
                full_name="Prof. A. R. Sharma",
                role="FACULTY",
                password_hash=hash_password("faculty123")
            ),
            User(
                sis_id="CSE12345",
                email="karan.kumar@documind.edu",
                full_name="Karan Kumar",
                role="STUDENT",
                password_hash=hash_password("student123"),
                class_id=ty_cse.id
            ),
        ]

        db.add_all(users)
        db.commit()

        print("Database seeded successfully with initial default accounts!")
        print("--------------------------------------------------")
        print("Default Accounts Created in Database:")
        print("1. Superadmin -> SIS ID: SUPER001 | Pass: superadmin123")
        print("2. Admin      -> SIS ID: ADMIN001 | Pass: admin123")
        print("3. HOD        -> SIS ID: HODCSE01 | Pass: hod123")
        print("4. Faculty    -> SIS ID: FACULTY01| Pass: faculty123")
        print("5. Student    -> SIS ID: CSE12345 | Pass: student123")
        print("--------------------------------------------------")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
