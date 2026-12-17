# =========================================================
# DOCUMIND BACKEND - DATABASE CONNECTION
# =========================================================

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from passlib.context import CryptContext

from pathlib import Path

try:
    from dotenv import load_dotenv
    env_file = Path(__file__).parent / ".env"
    if env_file.exists():
        load_dotenv(dotenv_path=env_file)
    else:
        load_dotenv()
except ImportError:
    pass

# Build database connection string
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    db_user = os.getenv("DB_USER")
    db_pass = os.getenv("DB_PASS", "")
    db_host = os.getenv("DB_HOST", "localhost")
    db_port = os.getenv("DB_PORT", "5432")
    db_name = os.getenv("DB_NAME", "DocuMind")

    if db_user and db_name:
        DATABASE_URL = f"postgresql://{db_user}:{db_pass}@{db_host}:{db_port}/{db_name}"
    else:
        DATABASE_URL = "sqlite:///" + os.path.join(os.path.dirname(__file__), "documind.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, echo=False, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    try:
        return pwd_context.hash(password)
    except Exception:
        import hashlib
        return hashlib.sha256(password.encode('utf-8')).hexdigest()


def verify_password(password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    # Direct match check for plain text records
    if password.strip() == hashed_password.strip():
        return True
    # SHA-256 fallback check
    import hashlib
    if hashlib.sha256(password.strip().encode('utf-8')).hexdigest() == hashed_password:
        return True
    try:
        return pwd_context.verify(password, hashed_password)
    except Exception:
        return False


def seed_default_users():
    from models import User, Department

    db = SessionLocal()
    try:
        if db.query(Department).count() == 0:
            default_depts = [
                Department(department_code="CSE", department_name="Computer Science & Engineering"),
                Department(department_code="IT", department_name="Information Technology"),
                Department(department_code="ECE", department_name="Electronics & Communication"),
                Department(department_code="ME", department_name="Mechanical Engineering"),
                Department(department_code="Civil", department_name="Civil Engineering"),
                Department(department_code="HM", department_name="Humanities & Management"),
            ]
            db.add_all(default_depts)
            db.commit()

        if db.query(User).count() > 0:
            return

        demo_users = [
            User(
                sis_id="SUPER001",
                email="superadmin@documind.edu",
                password_hash=hash_password("superadmin123"),
                full_name="Super Administrator",
                role="SUPERADMIN",
            ),
            User(
                sis_id="ADMIN001",
                email="admin@documind.edu",
                password_hash=hash_password("admin123"),
                full_name="College Admin",
                role="ADMIN",
            ),
            User(
                sis_id="HODCSE01",
                email="hodcse@documind.edu",
                password_hash=hash_password("hod123"),
                full_name="Dr. S. K. Deshmukh",
                role="HOD",
            ),
            User(
                sis_id="FACULTY01",
                email="faculty@documind.edu",
                password_hash=hash_password("faculty123"),
                full_name="Prof. A. R. Sharma",
                role="FACULTY",
            ),
            User(
                sis_id="CSE12345",
                email="student@documind.edu",
                password_hash=hash_password("student123"),
                full_name="Student User",
                role="STUDENT",
            )
        ]
        db.add_all(demo_users)
        db.commit()
    finally:
        db.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
