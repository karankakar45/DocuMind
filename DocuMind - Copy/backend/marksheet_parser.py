# =========================================================
# DOCUMIND BACKEND - MARKSHEET EXTRACTOR & ANALYTICS PARSER
# Extracts structured student marksheet records (Name, Roll, Dept, Sem, CGPA, Status)
# from uploaded PDF documents using Regex heuristics & Gemini LLM JSON extraction.
# =========================================================

import os
import re
import json
from typing import List, Dict, Optional, Tuple
from sqlalchemy import func
from sqlalchemy.orm import Session
from models import StudentMarksheet, User, Document

def normalize_department(dept_raw: str) -> str:
    """Standardizes department string (e.g., CSE -> Computer Science, IT -> Information Technology)."""
    if not dept_raw:
        return "Computer Science"
    d = dept_raw.upper().strip()
    if any(k in d for k in ["COMP", "CSE", "CS", "COMPUTER"]):
        return "Computer Science"
    if any(k in d for k in ["IT", "INFO", "INFORMATION"]):
        return "Information Technology"
    if any(k in d for k in ["ECE", "ENTC", "ELECTRONIC", "TELECOM"]):
        return "Electronics & Communication"
    if any(k in d for k in ["ME", "MECH", "MECHANICAL"]):
        return "Mechanical Engineering"
    if any(k in d for k in ["CIVIL", "CE"]):
        return "Civil Engineering"
    return dept_raw.strip().title()

def parse_semester_number(sem_raw) -> int:
    """Extracts integer semester (e.g. '5th sem', 'Semester 5', 'V' -> 5)."""
    if not sem_raw:
        return 5
    if isinstance(sem_raw, int):
        return sem_raw
    s_str = str(sem_raw).upper().strip()
    
    # Roman numeral mapping
    roman_map = {"VIII": 8, "VII": 7, "VI": 6, "V": 5, "IV": 4, "III": 3, "II": 2, "I": 1}
    for rom, val in roman_map.items():
        if re.search(rf"\b{rom}\b", s_str):
            return val

    digits = re.findall(r"\d+", s_str)
    if digits:
        val = int(digits[0])
        if 1 <= val <= 8:
            return val
    return 5

def parse_marksheet_text_heuristics(text: str, default_dept: str = "Computer Science") -> List[Dict]:
    """
    Uses robust regex patterns to parse both tabular class marksheets
    and single-student marksheet documents.
    """
    records = []
    lines = [l.strip() for l in text.split("\n") if l.strip()]

    # 1. Check for tabular class marksheet ledger lines
    for line in lines:
        # Table format with pipes |, tabs, commas, or multiple spaces
        if "|" in line:
            pipe_parts = [p.strip() for p in line.split("|") if p.strip()]
        else:
            pipe_parts = [p.strip() for p in re.split(r"\t|,|\s{2,}", line) if p.strip()]
        if len(pipe_parts) >= 4:
            roll, name, dept, sem, cgpa_val, status = None, None, default_dept, 5, None, "PASSED"
            for part in pipe_parts:
                part_clean = part.strip()
                # Check CGPA / SGPA
                if re.match(r"^(?:cgpa|sgpa|gpa)?\s*[:=]?\s*([0-9]\.[0-9]{1,2}|10\.0)$", part_clean, re.IGNORECASE):
                    m = re.search(r"([0-9]\.[0-9]{1,2}|10\.0)", part_clean)
                    if m:
                        cgpa_val = float(m.group(1))
                elif re.match(r"^([0-9]\.[0-9]{1,2})$", part_clean):
                    try:
                        f_val = float(part_clean)
                        if 1.0 <= f_val <= 10.0 and not cgpa_val:
                            cgpa_val = f_val
                    except ValueError:
                        pass
                # Check Semester
                elif "sem" in part_clean.lower() or "semester" in part_clean.lower():
                    sem = parse_semester_number(part_clean)
                # Check Roll / SIS ID
                elif re.match(r"^[A-Z0-9_\-]{4,15}$", part_clean, re.IGNORECASE) and not roll and not part_clean.isdigit():
                    roll = part_clean.upper()
                # Check Department
                elif any(k in part_clean.upper() for k in ["COMP", "CSE", "IT", "ECE", "MECH", "CIVIL", "ENGINEERING", "INFORMATION", "TECHNOLOGY"]):
                    dept = normalize_department(part_clean)
                # Check Status
                elif part_clean.upper() in ["PASSED", "PASS", "FAIL", "FAILED", "DISTINCTION", "FIRST CLASS"]:
                    status = part_clean.upper()
                # Name (if clean string without numbers or department keywords)
                elif re.match(r"^[A-Za-z\s.]{3,35}$", part_clean) and not name and not any(k in part_clean.upper() for k in ["SEM", "PASS", "FAIL", "MARK", "RESULT", "COMP", "CSE", "IT", "TECH", "INFO", "ENG"]):
                    name = part_clean.title()

            if name and cgpa_val is not None:
                records.append({
                    "student_name": name,
                    "roll_number": roll or f"SIS_{len(records)+101}",
                    "department": normalize_department(dept),
                    "semester": sem,
                    "year": (sem + 1) // 2,
                    "cgpa": cgpa_val,
                    "sgpa": cgpa_val,
                    "percentage": round(cgpa_val * 9.5, 2),
                    "status": status
                })

    if records:
        return records

    # 2. Try single student document regex extraction
    student_name = None
    roll_number = None
    dept = default_dept
    sem = 5
    cgpa_val = None
    status = "PASSED"

    # Name
    m_name = re.search(r"(?:candidate\s*name|student\s*name|name\s*of\s*student|name)\s*[:=.\-]?\s*([A-Za-z\s.]+)", text, re.IGNORECASE)
    if m_name:
        name_candidate = m_name.group(1).strip().split("\n")[0].strip()
        if len(name_candidate) >= 3 and not any(k in name_candidate.upper() for k in ["ROLL", "SEAT", "EXAM"]):
            student_name = name_candidate.title()

    # Roll / Seat
    m_roll = re.search(r"(?:roll|seat|prn|sis|id|enrollment)\s*(?:no|num|number)?\s*[:=.\-]?\s*([A-Z0-9_\-]+)", text, re.IGNORECASE)
    if m_roll:
        roll_number = m_roll.group(1).strip().upper()

    # Department
    m_dept = re.search(r"(?:department|branch|stream|course)\s*[:=.\-]?\s*([A-Za-z\s&]+)", text, re.IGNORECASE)
    if m_dept:
        dept = normalize_department(m_dept.group(1).strip().split("\n")[0])
    elif "computer" in text.lower() or "cse" in text.lower():
        dept = "Computer Science"

    # Semester
    m_sem = re.search(r"(\d+)(?:st|nd|rd|th)?\s*(?:sem|semester)", text, re.IGNORECASE)
    if not m_sem:
        m_sem = re.search(r"(?:sem|semester)\s*[:=.\-]?\s*(\d+|[IVX]+)", text, re.IGNORECASE)
    if m_sem:
        sem = parse_semester_number(m_sem.group(1))

    # CGPA / SGPA
    m_cgpa = re.search(r"(?:cgpa|sgpa|gpa|spi|cpi)\s*[:=.\-]?\s*([0-9]\.[0-9]{1,2}|10\.0)", text, re.IGNORECASE)
    if m_cgpa:
        cgpa_val = float(m_cgpa.group(1))
    else:
        m_perc = re.search(r"(?:percentage|percent|%)\s*[:=.\-]?\s*([\d.]+)", text, re.IGNORECASE)
        if m_perc:
            p_val = float(m_perc.group(1))
            if p_val <= 100.0:
                cgpa_val = round(p_val / 9.5, 2)

    # Status
    m_status = re.search(r"(?:result|status)\s*[:=.\-]?\s*(PASSED|PASS|FAILED|FAIL|FIRST CLASS WITH DISTINCTION|FIRST CLASS)", text, re.IGNORECASE)
    if m_status:
        st_raw = m_status.group(1).upper()
        status = "PASSED" if "PASS" in st_raw or "CLASS" in st_raw else "FAILED"

    if student_name or roll_number or cgpa_val is not None:
        records.append({
            "student_name": student_name or "Student",
            "roll_number": roll_number or "SIS_UNKNOWN",
            "department": dept,
            "semester": sem,
            "year": (sem + 1) // 2,
            "cgpa": cgpa_val if cgpa_val is not None else 8.0,
            "sgpa": cgpa_val,
            "percentage": round(cgpa_val * 9.5, 2) if cgpa_val else None,
            "status": status
        })

    return records


def parse_marksheet_text_llm(extracted_text: str) -> List[Dict]:
    """
    Uses Gemini API to extract structured JSON student records from marksheet text.
    """
    from rag_processor import generate_gemini_response

    prompt = (
        "Extract all student marksheet academic records from the following document text.\n"
        "Return a JSON array of objects, where each object represents one student with these exact fields:\n"
        "[\n"
        "  {\n"
        "    \"student_name\": \"Full Name\",\n"
        "    \"roll_number\": \"Roll or SIS ID\",\n"
        "    \"department\": \"Computer Science\" or \"Information Technology\" etc.,\n"
        "    \"semester\": 5,\n"
        "    \"cgpa\": 8.75,\n"
        "    \"sgpa\": 8.75,\n"
        "    \"percentage\": 83.1,\n"
        "    \"status\": \"PASSED\"\n"
        "  }\n"
        "]\n\n"
        "RULES:\n"
        "- Semester must be an integer (e.g. 5 for 5th sem).\n"
        "- Department must be clean (e.g. 'Computer Science' for CSE/Computer Science).\n"
        "- CGPA must be a float number (e.g. 8.45).\n"
        "- Return ONLY the JSON array without markdown backticks or commentary.\n\n"
        f"DOCUMENT TEXT:\n{extracted_text[:4000]}"
    )

    try:
        reply = generate_gemini_response(prompt)
        if reply:
            clean_reply = reply.strip()
            if "```" in clean_reply:
                clean_reply = re.sub(r"```json|```", "", clean_reply).strip()
            data = json.loads(clean_reply)
            if isinstance(data, list):
                valid_records = []
                for item in data:
                    if isinstance(item, dict) and item.get("student_name"):
                        cgpa = item.get("cgpa")
                        if cgpa is not None:
                            try:
                                cgpa = float(cgpa)
                            except ValueError:
                                cgpa = 8.0
                        else:
                            cgpa = 8.0

                        sem = item.get("semester")
                        try:
                            sem = int(sem) if sem else 5
                        except ValueError:
                            sem = 5

                        dept = normalize_department(str(item.get("department", "Computer Science")))

                        valid_records.append({
                            "student_name": str(item.get("student_name")).title(),
                            "roll_number": str(item.get("roll_number", "SIS_001")).upper(),
                            "department": dept,
                            "semester": sem,
                            "year": (sem + 1) // 2,
                            "cgpa": cgpa,
                            "sgpa": float(item.get("sgpa")) if item.get("sgpa") is not None else cgpa,
                            "percentage": float(item.get("percentage")) if item.get("percentage") else round(cgpa * 9.5, 2),
                            "status": str(item.get("status", "PASSED")).upper()
                        })
                return valid_records
    except Exception as e:
        print("Notice: Gemini JSON marksheet extraction fallback notice:", e)

    return []


def extract_and_save_marksheet_records(document_id: int, text: str, db_session: Session) -> List[StudentMarksheet]:
    """
    Main entrypoint called during document upload or document indexing.
    Parses marksheet text and persists student records into student_marksheets table.
    """
    if not text or len(text.strip()) < 10:
        return []

    # 1. First try LLM JSON extraction if available
    records = parse_marksheet_text_llm(text)

    # 2. Fallback to Regex heuristics if LLM yielded nothing
    if not records:
        records = parse_marksheet_text_heuristics(text)

    if not records:
        return []

    # Clear existing marksheet entries for this document to avoid duplicates
    db_session.query(StudentMarksheet).filter(StudentMarksheet.document_id == document_id).delete()
    db_session.commit()

    saved_models = []
    for r in records:
        # Match student_id with existing user in PostgreSQL by roll_number or student_name if possible
        matched_user = db_session.query(User).filter(
            (func.lower(User.sis_id) == r["roll_number"].lower()) |
            (func.lower(User.full_name) == r["student_name"].lower())
        ).first()

        stud_id = matched_user.id if matched_user else None

        mark_rec = StudentMarksheet(
            document_id=document_id,
            student_id=stud_id,
            student_name=r["student_name"],
            roll_number=r["roll_number"],
            department=r["department"],
            semester=r["semester"],
            year=r["year"],
            cgpa=r["cgpa"],
            sgpa=r.get("sgpa"),
            percentage=r.get("percentage"),
            status=r.get("status", "PASSED")
        )
        db_session.add(mark_rec)
        saved_models.append(mark_rec)

    db_session.commit()
    for m in saved_models:
        db_session.refresh(m)

    print(f"[MARKSHEET PARSER] Stored {len(saved_models)} student marksheet records for Document ID {document_id}")
    return saved_models


def scan_all_documents_for_marksheets(db_session: Session):
    """
    Scans all documents in the database and parses any marksheet text into student_marksheets table if missing.
    """
    docs = db_session.query(Document).all()
    for doc in docs:
        existing = db_session.query(StudentMarksheet).filter(StudentMarksheet.document_id == doc.id).count()
        if existing == 0 and doc.extracted_text and len(doc.extracted_text.strip()) > 10:
            d_lower = (doc.title + " " + (doc.extracted_text or "")).lower()
            if any(k in d_lower for k in ["marksheet", "cgpa", "sgpa", "semester", "sem", "result", "grade", "score", "roll"]):
                extract_and_save_marksheet_records(doc.id, doc.extracted_text, db_session)
