# CV Generator API V3 — Fixed for Python 3.14 + Waitress
# Changes:
#   1. Added logging to stderr/console so you see "Serving on..." in terminal
#   2. Removed __debug__ usage that breaks on 3.14
#   3. Added CORS preflight fix
#   4. Safer error handling for Gemini API

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import google.generativeai as genai
import sqlite3
import logging
import os
import sys
from datetime import datetime
from docx import Document
from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet

app = Flask(__name__)
CORS(app)

# --- Gemini Setup ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AQ.Ab8RN6KpHpixuRB6Aq6gNheQf51lZVcXOewYNgYutTQhK6Tz5g")
genai.configure(api_key=GEMINI_API_KEY)
# model = genai.GenerativeModel("gemini-2.5-flash")
model = genai.GenerativeModel("gemini-1.5-flash")

# --- Logging: BOTH file and console (fix for waitress silent mode) ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("cv_generator.log", encoding="utf-8"),
        logging.StreamHandler(sys.stdout)   # ← هذا السطر هو الحل
    ]
)
logger = logging.getLogger(__name__)

DB_NAME = "cv_generator.db"

def init_db():
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()
    cur.execute('''
        CREATE TABLE IF NOT EXISTS generated_cvs(
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            job_title TEXT,
            cv_text TEXT,
            created_at TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()


class ATSAnalyzer:
    @staticmethod
    def score(cv_text):
        score = 50
        text = cv_text.lower()
        for section in ["summary", "skills", "experience", "education", "projects"]:
            if section in text:
                score += 10
        return min(score, 100)

    @staticmethod
    def grade(score):
        if score >= 85: return "Excellent"
        if score >= 70: return "Good"
        if score >= 50: return "Fair"
        return "Weak"


class CVGenerator:
    @staticmethod
    def build_prompt(data):
        return f'''
Generate a complete ATS-friendly CV.

Name: {data.get("name")}
Email: {data.get("email")}
Phone: {data.get("phone")}
Skills: {data.get("skills")}
Experience: {data.get("experience")}
Education: {data.get("education")}
Projects: {data.get("projects")}
Target Role: {data.get("job_title")}

Requirements:
- Professional Summary
- Skills
- Experience
- Education
- Projects
- ATS Friendly
'''

    @staticmethod
    def generate(data):
        prompt = CVGenerator.build_prompt(data)
        response = model.generate_content(prompt)
        return response.text


def save_cv(name, job_title, cv_text):
    conn = sqlite3.connect(DB_NAME)
    cur = conn.cursor()
    cur.execute(
        'INSERT INTO generated_cvs (name, job_title, cv_text, created_at) VALUES (?, ?, ?, ?)',
        (name, job_title, cv_text, datetime.now().isoformat())
    )
    conn.commit()
    conn.close()


@app.route("/health")
def health():
    return jsonify({"status": "ok", "service": "CV Generator API V3"})


@app.route("/generate-cv", methods=["POST"])
def generate_cv():
    try:
        data = request.json
        logger.info(f"Generating CV for: {data.get('name')}")
        cv_text = CVGenerator.generate(data)
        save_cv(data.get("name"), data.get("job_title"), cv_text)
        ats_score = ATSAnalyzer.score(cv_text)
        return jsonify({
            "success": True,
            "ats_score": ats_score,
            "grade": ATSAnalyzer.grade(ats_score),
            "word_count": len(cv_text.split()),
            "cv": cv_text
        })
    except Exception as e:
        logger.error(f"Error generating CV: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/generate-cover-letter", methods=["POST"])
def generate_cover_letter():
    try:
        data = request.json
        prompt = f'''Write a professional cover letter.\nName: {data.get("name")}\nJob Title: {data.get("job_title")}\nSkills: {data.get("skills")}'''
        response = model.generate_content(prompt)
        return jsonify({"success": True, "cover_letter": response.text})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/generate-linkedin-summary", methods=["POST"])
def linkedin_summary():
    try:
        data = request.json
        prompt = f'''Write a LinkedIn About section.\nName: {data.get("name")}\nSkills: {data.get("skills")}'''
        response = model.generate_content(prompt)
        return jsonify({"success": True, "linkedin_summary": response.text})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/export-docx", methods=["POST"])
def export_docx():
    try:
        cv_text = request.json.get("cv")
        doc = Document()
        doc.add_paragraph(cv_text)
        path = "generated_cv.docx"
        doc.save(path)
        return send_file(path, as_attachment=True)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/export-pdf", methods=["POST"])
def export_pdf():
    try:
        cv_text = request.json.get("cv")
        path = "generated_cv.pdf"
        doc = SimpleDocTemplate(path)
        styles = getSampleStyleSheet()
        doc.build([Paragraph(cv_text, styles["BodyText"])])
        return send_file(path, as_attachment=True)
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    try:
        from waitress import serve
        logger.info("🚀 Starting CV Generator API on http://0.0.0.0:5002 (waitress)")
        print("🚀 CV Generator API running on http://127.0.0.1:5002", flush=True)
        serve(app, host="0.0.0.0", port=5002, threads=4)
    except ImportError:
        logger.info("waitress not found, using Flask dev server")
        app.run(host="0.0.0.0", port=5002, debug=False)
