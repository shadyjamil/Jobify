
# CV Generator API V3 (Professional Project Structure)
# Features:
# - CV Generation
# - ATS Analysis
# - Cover Letter Generation
# - LinkedIn Summary Generation
# - PDF Export
# - DOCX Export
# - SQLite Storage
# - Logging

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import google.generativeai as genai
import sqlite3
import logging
import os
from datetime import datetime
from docx import Document
from reportlab.platypus import SimpleDocTemplate, Paragraph
from reportlab.lib.styles import getSampleStyleSheet

app = Flask(__name__)
CORS(app)



# genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
genai.configure(api_key="AQ.Ab8RN6JOUbOozU-m5BWZ7ry6mDInW0HlkvafYgrDW8uFXaccNQ")
model = genai.GenerativeModel("gemini-2.5-flash")

logging.basicConfig(
    filename="cv_generator.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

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

        sections = [
            "summary",
            "skills",
            "experience",
            "education",
            "projects"
        ]

        for section in sections:
            if section in text:
                score += 10

        return min(score, 100)

    @staticmethod
    def grade(score):

        if score >= 85:
            return "Excellent"

        if score >= 70:
            return "Good"

        if score >= 50:
            return "Fair"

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
        '''
        INSERT INTO generated_cvs
        (name, job_title, cv_text, created_at)
        VALUES (?, ?, ?, ?)
        ''',
        (
            name,
            job_title,
            cv_text,
            datetime.now().isoformat()
        )
    )

    conn.commit()
    conn.close()


@app.route("/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "CV Generator API V3"
    })


@app.route("/generate-cv", methods=["POST"])
def generate_cv():

    try:

        data = request.json

        cv_text = CVGenerator.generate(data)

        save_cv(
            data.get("name"),
            data.get("job_title"),
            cv_text
        )

        ats_score = ATSAnalyzer.score(cv_text)

        return jsonify({
            "success": True,
            "ats_score": ats_score,
            "grade": ATSAnalyzer.grade(ats_score),
            "word_count": len(cv_text.split()),
            "cv": cv_text
        })

    except Exception as e:

        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route("/generate-cover-letter", methods=["POST"])
def generate_cover_letter():

    data = request.json

    prompt = f'''
Write a professional cover letter.

Name: {data.get("name")}
Job Title: {data.get("job_title")}
Skills: {data.get("skills")}
'''

    response = model.generate_content(prompt)

    return jsonify({
        "success": True,
        "cover_letter": response.text
    })


@app.route("/generate-linkedin-summary", methods=["POST"])
def linkedin_summary():

    data = request.json

    prompt = f'''
Write a LinkedIn About section.

Name: {data.get("name")}
Skills: {data.get("skills")}
'''

    response = model.generate_content(prompt)

    return jsonify({
        "success": True,
        "linkedin_summary": response.text
    })


@app.route("/export-docx", methods=["POST"])
def export_docx():

    cv_text = request.json.get("cv")

    doc = Document()
    doc.add_paragraph(cv_text)

    path = "generated_cv.docx"
    doc.save(path)

    return send_file(path, as_attachment=True)


@app.route("/export-pdf", methods=["POST"])
def export_pdf():

    cv_text = request.json.get("cv")

    path = "generated_cv.pdf"

    doc = SimpleDocTemplate(path)
    styles = getSampleStyleSheet()

    doc.build([Paragraph(cv_text, styles["BodyText"])])

    return send_file(path, as_attachment=True)


if __name__ == "__main__":
    from waitress import serve
    serve(app, host="0.0.0.0", port=5002)