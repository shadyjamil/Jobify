import os
import re
import nltk
import pdfplumber
from docx import Document
from nltk.tokenize import word_tokenize, sent_tokenize
from transformers import pipeline
from flask import Flask, request, jsonify
from flask_cors import CORS

nltk.download('punkt', quiet=True)
nltk.download('punkt_tab', quiet=True)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

def extract_text_from_pdf(file_path):
    text = ""
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text

def extract_text_from_docx(file_path):
    doc = Document(file_path)
    return "\n".join([para.text for para in doc.paragraphs])

def load_cv(file_path):
    if file_path.endswith(".pdf"):
        return extract_text_from_pdf(file_path)
    elif file_path.endswith(".docx"):
        return extract_text_from_docx(file_path)
    else:
        raise ValueError("Only PDF and DOCX files are supported")

def perform_basic_analysis(text):
    sentences = sent_tokenize(text)
    words = word_tokenize(text)
    tokens = [w.lower() for w in words if w.isalnum()]
    filtered_tokens = [w for w in words if w.isalpha()]
    unique_tokens = set(tokens)
    stats = {
        "sentence_count": len(sentences),
        "word_count": len(words),
        "token_count": len(filtered_tokens),
        "unique_word_count": len(unique_tokens),
    }
    return {"sentences": sentences, "tokens": tokens, "stats": stats}

def detect_cv_sections_and_GPA(text):
    sections_patterns = {
        "Education": [r"education", r"academic background", r"qualifications"],
        "Experience": [r"experience", r"work history", r"employment", r"professional background"],
        "Projects": [r"projects", r"personal projects", r"academic projects"],
        "Skills": [r"skills", r"technical skills", r"core competencies", r"expertise"],
        "Courses_Certifications": [r"courses and certifications", r"courses", r"certifications", r"certificates", r"training", r"online courses"],
        "Activities": [r"activities", r"extracurricular activities", r"volunteer work", r"leadership activities", r"student activities"],
    }
    gpa_patterns = {
        "keyword": r"\b(gpa|grade|cumulative|المعدل|التقدير)\b",
        "value": r"(\b[0-4]\.\d{1,2}\s?/\s?[0-4]\.0\b|\b[0-4]\.\d{1,2}\b|\b[7-9]\d%\b)",
    }
    results = {}
    lines = text.split('\n')
    for section, keywords in sections_patterns.items():
        pattern = re.compile(r'\b(' + '|'.join(keywords) + r')\b', re.IGNORECASE)
        results[section] = any(pattern.search(line.strip()) for line in lines)
    gpa_kw_found = re.search(gpa_patterns["keyword"], text, re.IGNORECASE)
    gpa_val_match = re.search(gpa_patterns["value"], text)
    if gpa_val_match:
        results["GPA Status"] = f"Detected ({gpa_val_match.group()})"
    elif gpa_kw_found:
        results["GPA Status"] = "Keyword found but no value detected"
    else:
        results["GPA Status"] = "Not Found"
    return results

def classify_gpa(gpa_value):
    try:
        numeric_value = float(re.findall(r"\d+\.\d+|\d+", str(gpa_value))[0])
        if numeric_value <= 4.0:
            if numeric_value >= 3.6: return "امتياز (Excellent)"
            elif numeric_value >= 3.0: return "جيد جداً (Very Good)"
            elif numeric_value >= 2.4: return "جيد (Good)"
            elif numeric_value >= 2.0: return "مقبول (Pass)"
            else: return "ضعيف (Fail)"
        elif 4.0 < numeric_value <= 100:
            if numeric_value >= 85: return "امتياز (Excellent)"
            elif numeric_value >= 75: return "جيد جداً (Very Good)"
            elif numeric_value >= 65: return "جيد (Good)"
            elif numeric_value >= 50: return "مقبول (Pass)"
            else: return "ضعيف (Fail)"
        return "Unknown Scale"
    except (IndexError, ValueError):
        return "N/A"

SKILLS_LIST = [
    "python", "java", "sql", "machine learning", "deep learning",
    "data analysis", "excel", "power bi", "html", "css",
    "javascript", "c++", "data science", "computer science", "c#", ".net", "asp.net"
]

def detect_skills(text):
    cv_lower = text.lower()
    return [skill for skill in SKILLS_LIST if skill in cv_lower]

_ner_pipeline = None

def get_ner_pipeline():
    global _ner_pipeline
    if _ner_pipeline is None:
        _ner_pipeline = pipeline(
            "ner",
            model="dslim/bert-base-NER",
            aggregation_strategy="simple",
        )
    return _ner_pipeline

def run_ner(text):
    # ner = get_ner_pipeline()
    # chunk_size = 500
    # words = text.split()
    # chunks = [" ".join(words[i:i+chunk_size]) for i in range(0, len(words), chunk_size)]
    # all_entities = []
    # for chunk in chunks:
    #     all_entities.extend(ner(chunk))
    # results = {"persons": [], "organizations": [], "locations": [], "misc": []}
    # for ent in all_entities:
    #     word = ent["word"].strip()
    #     label = ent["entity_group"]
    #     if label == "PER" and word not in results["persons"]:
    #         results["persons"].append(word)
    #     elif label == "ORG" and word not in results["organizations"]:
    #         results["organizations"].append(word)
    #     elif label == "LOC" and word not in results["locations"]:
    #         results["locations"].append(word)
    #     elif label == "MISC" and word not in results["misc"]:
    #         results["misc"].append(word)
    # return results
    
    # NER disabled temporarily
    return {"persons": [], "organizations": [], "locations": [], "misc": []}

def extract_features(cv_text, sections, found_skills):
    return {
        "num_skills": len(found_skills),
        "has_education": sections["Education"],
        "has_experience": sections["Experience"],
        "has_projects": sections["Projects"],
        "has_skills_section": sections["Skills"],
        "has_courses_certifications": sections["Courses_Certifications"],
        "has_activities": sections["Activities"],
        "cv_word_count": len(cv_text.split()),
    }

def score_cv(features):
    score = 0
    if features["has_education"]: score += 20
    if features["has_experience"]: score += 25
    if features["has_projects"]: score += 30
    if features["has_courses_certifications"]: score += 10
    if features["has_activities"]: score += 5
    score += features["num_skills"] * 5
    return min(score, 100)

def level_label(score):
    if score >= 80: return "Strong CV"
    if score >= 50: return "Average CV"
    return "Weak CV"

def generate_suggestions(features):
    suggestions = []
    if not features["has_projects"]: suggestions.append("Add a projects section")
    if features["num_skills"] < 5: suggestions.append("Add more technical skills")
    if not features["has_experience"]: suggestions.append("Add a work experience section")
    if not features["has_education"]: suggestions.append("Add education details")
    if not features["has_courses_certifications"]: suggestions.append("Add courses or certifications")
    if not features["has_activities"]: suggestions.append("Add extracurricular or volunteer activities")
    return suggestions
@app.route('/analyze-user', methods=['POST'])
def analyze_user_endpoint():
    if 'cv_file' not in request.files:
        return jsonify({"error": "برجاء رفع ملف السيرة الذاتية بصيغة cv_file"}), 400
    file = request.files['cv_file']
    if file.filename == '':
        return jsonify({"error": "الملف المرفوع فارغ"}), 400
    temp_path = "temp_user_cv" + os.path.splitext(file.filename)[1]
    file.save(temp_path)
    try:
        cv_text = load_cv(temp_path)
        if not cv_text.strip():
            return jsonify({"error": "الملف فارغ أو لا يحتوي على نص مقروء"}), 400
        sections = detect_cv_sections_and_GPA(cv_text)
        found_skills = detect_skills(cv_text)
        ner_results = run_ner(cv_text)
        features = extract_features(cv_text, sections, found_skills)
        score = score_cv(features)
        label = level_label(score)
        suggestions = generate_suggestions(features)
        gpa_status = sections.get("GPA Status", "")
        gpa_match = re.search(r"\((.+?)\)", gpa_status)
        gpa_classification = classify_gpa(gpa_match.group(1)) if gpa_match else "N/A"
        return jsonify({
            "score": score,
            "label": label,
            "detected_skills": found_skills,
            "entities": ner_results,
            "gpa_status": gpa_status,
            "gpa_classification": gpa_classification,
            "suggestions": suggestions
        }), 200
    except Exception as e:
        return jsonify({"error": f"حدث خطأ أثناء معالجة الملف: {str(e)}"}), 500
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

if __name__ == "__main__":
    app.run(port=5001, debug=True)
