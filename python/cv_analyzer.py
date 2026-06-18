from flask import Flask, request, jsonify
from flask_cors import CORS
import pdfplumber
import re
import json
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

# ══════════════════════════════════════════════════════
#  CONFIGURATION
# ══════════════════════════════════════════════════════

SKILLS = {
    "Programming Languages": ["python","java","javascript","typescript","c++","c#","php","ruby","swift","kotlin","go","r","matlab"],
    "Frontend":              ["react","angular","vue","html","css","sass","tailwind","bootstrap","next.js","figma"],
    "Backend":               ["node.js","django","flask","fastapi","spring","asp.net","laravel","express","rest api","graphql"],
    "Databases":             ["sql","mysql","postgresql","mongodb","redis","sqlite","oracle","firebase","elasticsearch"],
    "DevOps & Cloud":        ["docker","kubernetes","aws","azure","gcp","git","linux","ci/cd","jenkins","terraform"],
    "AI & ML":               ["machine learning","deep learning","tensorflow","pytorch","scikit-learn","pandas","numpy","nlp","opencv","keras"],
    "Soft Skills":           ["teamwork","leadership","communication","problem solving","agile","scrum","project management"],
}

ADVICE = {
    "Programming Languages": "Core skill required in almost every tech job",
    "Frontend":              "High demand in the market right now",
    "Backend":               "Opens a wide range of job opportunities",
    "Databases":             "Fundamental skill for all developers",
    "DevOps & Cloud":        "Cloud skills significantly increase salary",
    "AI & ML":               "Fastest growing field in tech",
    "Soft Skills":           "Often the deciding factor in hiring",
}


def extract_text(file):
    text = ""
    with pdfplumber.open(file) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t:
                text += t + "\n"
    return text.strip()

def split_sections(text):
    keywords = {
        "contact":        ["contact","email","phone","linkedin"],
        "summary":        ["summary","objective","profile","about"],
        "experience":     ["experience","work","employment","career"],
        "education":      ["education","academic","university","degree"],
        "skills":         ["skills","technologies","tools","competencies"],
        "projects":       ["projects","portfolio"],
        "languages":      ["languages"],
        "certifications": ["certifications","certificates","courses"],
    }
    lines = text.split("\n")
    secs  = {k: [] for k in keywords}
    secs["other"] = []
    cur = "other"
    for line in lines:
        ll = line.lower().strip()
        found = False
        for sec, kws in keywords.items():
            if any(k in ll for k in kws) and len(ll) < 50:
                cur = sec
                found = True
                break
        if not found and line.strip():
            secs[cur].append(line.strip())
    return {k: "\n".join(v) for k, v in secs.items() if v}

def extract_contact(text):
    c = {}
    em = re.findall(r"[\w\.-]+@[\w\.-]+\.\w+", text)
    if em: c["email"] = em[0]
    ph = re.findall(r"(\+?\d[\d\s\-\(\)]{8,15}\d)", text)
    if ph: c["phone"] = ph[0].strip()
    li = re.findall(r"linkedin\.com/in/[\w\-]+", text.lower())
    if li: c["linkedin"] = li[0]
    gh = re.findall(r"github\.com/[\w\-]+", text.lower())
    if gh: c["github"] = gh[0]
    return c


def find_skills(text):
    tl  = text.lower()
    out = {}
    for cat, skills in SKILLS.items():
        matched = [s for s in skills if re.search(r"\b" + re.escape(s) + r"\b", tl)]
        if matched:
            out[cat] = matched
    return out

def extract_skill_set(text):
    tl    = text.lower()
    found = set()
    for skills in SKILLS.values():
        for skill in skills:
            if re.search(r"\b" + re.escape(skill) + r"\b", tl):
                found.add(skill)
    return found

def recommend(found):
    all_found = [s for lst in found.values() for s in lst]
    recs = {}
    for cat, skills in SKILLS.items():
        have    = found.get(cat, [])
        missing = [s for s in skills if s not in all_found][:3]
        if missing and len(have) < 3:
            recs[cat] = {
                "have":  have or ["none"],
                "learn": missing,
                "why":   ADVICE.get(cat, "")
            }
    return recs


def find_weaknesses(cv, found):
    secs    = cv.get("sections", {})
    contact = cv.get("contact_info", {})
    words   = cv.get("total_words", 0)
    checks  = [
        (not contact.get("email"),     "HIGH",   "Missing email address",      "Add a professional email at the top of your CV"),
        (not contact.get("phone"),     "HIGH",   "Missing phone number",       "Add your phone number with country code"),
        (not contact.get("linkedin"),  "MEDIUM", "Missing LinkedIn profile",   "Add your LinkedIn URL to increase visibility"),
        (not contact.get("github"),    "MEDIUM", "Missing GitHub profile",     "Add your GitHub URL to showcase your work"),
        ("summary" not in secs,        "HIGH",   "Missing personal summary",   "Write 3-4 lines about your experience and career goal"),
        ("experience" not in secs,     "HIGH",   "Missing experience section", "Add internships, freelance, or any work experience"),
        ("projects" not in secs,       "MEDIUM", "Missing projects section",   "Add 2-3 projects with descriptions and GitHub links"),
        ("certifications" not in secs, "LOW",    "Missing certifications",     "Add relevant courses from Coursera, Udemy, etc."),
        (words < 200,                  "HIGH",   "CV is too short (" + str(words) + " words)", "Expand your CV — ideal length is 400-700 words"),
        (words > 1000,                 "MEDIUM", "CV is too long (" + str(words) + " words)",  "Trim unnecessary content — keep it to 1-2 pages"),
        ("Programming Languages" not in found and "Frontend" not in found,
                                       "HIGH",   "Technical skills not visible","Add a dedicated Skills section with all your tech stack"),
    ]
    result = []
    for cond, sev, title, fix in checks:
        if cond:
            result.append({"severity": sev, "title": title, "fix": fix})
    return result


def calc_cv_score(weak, found):
    s = 100
    for w in weak:
        s -= {"HIGH": 15, "MEDIUM": 8, "LOW": 3}.get(w["severity"], 5)
    bonus = min(sum(len(v) for v in found.values()) * 2, 20)
    s = max(0, min(100, s + bonus))
    if s >= 80:   grade, msg = "Excellent", "Your CV is strong and well-structured."
    elif s >= 60: grade, msg = "Good",      "Solid CV with room for improvement."
    elif s >= 40: grade, msg = "Fair",      "Several key areas need attention."
    else:         grade, msg = "Weak",      "Major gaps detected — follow all recommendations."
    return s, grade, msg


def jaccard_similarity(set_a, set_b):
    if not set_a and not set_b:
        return 0.0
    return len(set_a & set_b) / len(set_a | set_b)

def cosine_sim(text_a, text_b):
    vectorizer = TfidfVectorizer(stop_words="english")
    try:
        tfidf = vectorizer.fit_transform([text_a, text_b])
        score = cosine_similarity(tfidf[0], tfidf[1])[0][0]
        return round(float(score), 4)
    except:
        return 0.0


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/analyze", methods=["POST"])
def analyze():

    if "cv_file" not in request.files or "job_file" not in request.files:
        return jsonify({"error": "cv_file and job_file are required"}), 400

    cv_file  = request.files["cv_file"]
    job_file = request.files["job_file"]

    cv_raw  = extract_text(cv_file)
    job_raw = extract_text(job_file)

    if not cv_raw:
        return jsonify({"error": "Could not extract text from CV"}), 400
    if not job_raw:
        return jsonify({"error": "Could not extract text from job file"}), 400

    sections = split_sections(cv_raw)
    contact  = extract_contact(cv_raw)

    cv_data = {
        "raw_text":       cv_raw,
        "sections":       sections,
        "contact_info":   contact,
        "total_words":    len(cv_raw.split()),
        "sections_found": list(sections.keys()),
    }

    found             = find_skills(cv_raw)
    weak              = find_weaknesses(cv_data, found)
    recs              = recommend(found)
    cv_score, grade, cv_msg = calc_cv_score(weak, found)

    cv_skills     = extract_skill_set(cv_raw)
    job_skills    = extract_skill_set(job_raw)
    jaccard_score = jaccard_similarity(cv_skills, job_skills)
    matching      = cv_skills & job_skills
    missing       = job_skills - cv_skills
    extra         = cv_skills - job_skills
    jaccard_pct   = round(jaccard_score * 100, 1)
    cosine_score  = cosine_sim(cv_raw, job_raw)
    cosine_pct    = round(cosine_score * 100, 1)
    combined      = round((jaccard_pct + cosine_pct) / 2, 1)

    if jaccard_pct >= 60:   verdict = "Strong Match"
    elif jaccard_pct >= 35: verdict = "Partial Match"
    else:                   verdict = "Weak Match"

    return jsonify({
        "cv_score":        cv_score,
        "grade":           grade,
        "message":         cv_msg,
        "found_skills":    found,
        "weaknesses":      weak,
        "recommendations": recs,
        "contact_info":    contact,
        "total_words":     cv_data["total_words"],
        "sections_found":  cv_data["sections_found"],
        "jaccard_pct":     jaccard_pct,
        "cosine_pct":      cosine_pct,
        "combined":        combined,
        "verdict":         verdict,
        "matching":        list(matching),
        "missing":         list(missing),
        "extra":           list(extra),
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)