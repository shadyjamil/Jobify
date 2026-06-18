# ╔══════════════════════════════════════════════════════════════╗
# ║           Interview AI System — Flask API Wrapper            ║
# ║   Wraps interview_ai_system_v5.py as a REST API              ║
# ║   Port: 5003                                                 ║
# ║   Run: python interview_api.py                              ║
# ╚══════════════════════════════════════════════════════════════╝

import sys, types, os, time, json, threading, logging
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

# ════════════════════════════════════════════════════════
# ⚙️  إعدادات — غيّر هنا بس
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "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")
NUM_TECHNICAL     = 3
NUM_BEHAVIORAL    = 2
RECORD_SECONDS    = 40
SAMPLE_RATE       = 16000
# ════════════════════════════════════════════════════════

app = Flask(__name__)
CORS(app)

# ── Logging ──
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("interview_api.log", encoding="utf-8"),
        logging.StreamHandler(sys.stdout)
    ]
)
logger = logging.getLogger(__name__)

# ── Fix mediapipe audio bug ──
mock = types.ModuleType("mediapipe.tasks.python.audio.audio_classifier")
mock.AudioClassifier = None
sys.modules["mediapipe.tasks.python.audio.audio_classifier"] = mock
sys.modules["mediapipe.tasks.python.audio"] = types.ModuleType("mediapipe.tasks.python.audio")

# ════════════════════════════════════════════════════════
# ── Imports (مع fallback لو package مش موجود) ──
# ════════════════════════════════════════════════════════
try:
    import anthropic
    ANTHROPIC_AVAILABLE = True
except ImportError:
    ANTHROPIC_AVAILABLE = False
    logger.warning("anthropic not installed — install it: pip install anthropic")

try:
    import cv2
    import mediapipe as mp
    from mediapipe.tasks import python as mp_python
    from mediapipe.tasks.python import vision
    CAMERA_AVAILABLE = True
except ImportError:
    CAMERA_AVAILABLE = False
    logger.warning("cv2/mediapipe not installed — camera analysis disabled")

try:
    import sounddevice as sd
    import soundfile as sf
    AUDIO_AVAILABLE = True
except ImportError:
    AUDIO_AVAILABLE = False
    logger.warning("sounddevice/soundfile not installed — audio recording disabled")

try:
    import librosa
    import whisper
    WHISPER_AVAILABLE = False   # Whisper ثقيل — هنستخدم text input من الـ frontend بدله
except ImportError:
    WHISPER_AVAILABLE = False
    logger.info("whisper not installed — using text input from frontend")

# ════════════════════════════════════════════════════════
# ── In-Memory Session Store ──
# sessions = { session_id: { interview_data } }
# ════════════════════════════════════════════════════════
sessions = {}

# ════════════════════════════════════════════════════════
# ── Helper: Generate Questions via Claude ──
# ════════════════════════════════════════════════════════
def generate_questions_api(client, name: str, field: str) -> list:
    """يولّد أسئلة المقابلة عبر Claude API"""
    prompt = f"""You are an expert HR interviewer specialized in: {field}
Candidate name: {name}

Create exactly {NUM_TECHNICAL} technical questions and {NUM_BEHAVIORAL} behavioral questions suitable for {field}.

Behavioral questions should assess:
- Teamwork and collaboration ability
- Handling pressure and conflicts
- Communication and leadership skills

Reply with JSON only, no extra text:
{{
  "technical": [
    {{
      "id": 1,
      "question": "...",
      "expected_keywords": ["keyword1", "keyword2", "keyword3"],
      "correct_answer_hint": "Key points of the correct answer"
    }}
  ],
  "behavioral": [
    {{
      "id": 4,
      "question": "...",
      "teamwork_aspect": "Which teamwork aspect this question measures",
      "good_answer_signals": ["positive signal 1", "positive signal 2"]
    }}
  ]
}}"""

    response = client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}]
    )

    raw  = response.content[0].text.strip()
    raw  = raw.replace("```json", "").replace("```", "").strip()
    data = json.loads(raw)

    questions = []
    for i, q in enumerate(data.get("technical", []), 1):
        questions.append({
            "id": i,
            "question": q["question"],
            "category": "technical",
            "expected_keywords": q.get("expected_keywords", []),
            "correct_answer_hint": q.get("correct_answer_hint", "")
        })
    for i, q in enumerate(data.get("behavioral", []), len(questions) + 1):
        questions.append({
            "id": i,
            "question": q["question"],
            "category": "behavioral",
            "teamwork_aspect": q.get("teamwork_aspect", ""),
            "good_answer_signals": q.get("good_answer_signals", [])
        })

    return questions


# ════════════════════════════════════════════════════════
# ── Helper: Evaluate Answer via Claude ──
# ════════════════════════════════════════════════════════
def evaluate_answer_api(client, question: dict, answer_text: str,
                         field: str, name: str,
                         emotion: str = "neutral",
                         gaze: str = "center",
                         attention: float = 75.0,
                         reaction_summary: dict = None) -> dict:
    """يقيّم إجابة المرشح عبر Claude API"""

    cat      = question.get("category", "technical")
    keywords = question.get("expected_keywords", [])
    hint     = question.get("correct_answer_hint", "")
    signals  = question.get("good_answer_signals", [])
    teamwork = question.get("teamwork_aspect", "")

    # حساب الـ stress من بيانات الكاميرا
    stress = 0
    if emotion in ["fear", "angry"]:    stress += 40
    elif emotion in ["sad", "disgust"]: stress += 25
    elif emotion == "surprise":         stress += 15
    if attention < 40:                  stress += 20
    elif attention < 60:                stress += 10
    stress = min(100, stress)

    react_info = ""
    if reaction_summary:
        react_info = f"""
Candidate reaction analysis DURING this answer:
- Dominant reaction: {reaction_summary.get('dominant_reaction', 'N/A')}
- Positive reactions: {reaction_summary.get('positive_pct', 0)}%
- Negative reactions: {reaction_summary.get('negative_pct', 0)}%"""

    if cat == "technical":
        eval_part = f"""Evaluate the technical answer:
- Expected keywords: {", ".join(keywords)}
- Correct answer hint: {hint}
- teamwork_score: null
- teamwork_notes: null"""
    else:
        eval_part = f"""This is a Behavioral question measuring: {teamwork}
Positive answer signals: {", ".join(signals)}
- teamwork_score: teamwork ability percentage (0-100)
- teamwork_notes: detailed teamwork notes"""

    prompt = f"""You are an expert interview evaluator for: {field}
Candidate: {name}

Question ({cat}): {question["question"]}
Candidate's answer: {answer_text if answer_text else "No answer given"}

Real-time behavioral data captured WHILE candidate was answering:
- Facial expression: {emotion}
- Eye contact: {"direct" if gaze == "center" else "averted"}
- Attention level: {attention:.1f}%
- Stress level: {stress}%
{react_info}

{eval_part}

Reply with JSON only, no extra text:
{{
  "correctness_percent": <0-100>,
  "field_relevance": <0-100>,
  "stress_assessment": "<low/medium/high and effect on answer quality>",
  "face_language_assessment": "<assessment of facial expressions>",
  "reaction_assessment": "<what reactions reveal about confidence>",
  "teamwork_score": <0-100 or null>,
  "teamwork_notes": "<notes or null>",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "brief_feedback": "short overall feedback"
}}"""

    response = client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1000,
        messages=[{"role": "user", "content": prompt}]
    )

    raw    = response.content[0].text.strip().replace("```json", "").replace("```", "").strip()
    result = json.loads(raw)
    result["stress_level"]  = stress
    result["question_type"] = cat
    return result


# ════════════════════════════════════════════════════════
# ── Helper: Generate Final Report ──
# ════════════════════════════════════════════════════════
def build_report(results: list, name: str, field: str) -> dict:
    """يبني التقرير النهائي"""
    if not results:
        return {}

    beh_r = [r for r in results if r["eval"]["question_type"] == "behavioral"]

    avg_correct   = np.mean([r["eval"]["correctness_percent"] for r in results])
    avg_field_rel = np.mean([r["eval"]["field_relevance"]     for r in results])
    avg_stress    = np.mean([r["eval"]["stress_level"]        for r in results])
    avg_attention = np.mean([r.get("attention", 75)           for r in results])

    tw_scores    = [r["eval"]["teamwork_score"] for r in beh_r
                    if r["eval"].get("teamwork_score") is not None]
    avg_teamwork = float(np.mean(tw_scores)) if tw_scores else None

    all_pos = [r.get("reaction_summary", {}).get("positive_pct", 0) for r in results]
    all_neg = [r.get("reaction_summary", {}).get("negative_pct", 0) for r in results]
    avg_positive = float(np.mean(all_pos)) if all_pos else 0
    avg_negative = float(np.mean(all_neg)) if all_neg else 0

    stress_inv   = max(0, 100 - avg_stress)
    teamwork_val = avg_teamwork if avg_teamwork is not None else 70
    final_score  = (avg_correct   * 0.35 +
                    avg_field_rel * 0.20 +
                    avg_attention * 0.20 +
                    stress_inv    * 0.15 +
                    teamwork_val  * 0.10)

    if final_score >= 80:   verdict = "Excellent — Highly qualified"
    elif final_score >= 65: verdict = "Good — Promising candidate"
    elif final_score >= 50: verdict = "Acceptable — Needs development"
    else:                   verdict = "Weak — Not recommended"

    return {
        "candidate": name,
        "field": field,
        "summary": {
            "avg_correctness":    round(float(avg_correct), 1),
            "avg_field_relevance": round(float(avg_field_rel), 1),
            "avg_stress":         round(float(avg_stress), 1),
            "avg_attention":      round(float(avg_attention), 1),
            "avg_teamwork":       round(float(avg_teamwork), 1) if avg_teamwork else None,
            "avg_positive_reactions": round(avg_positive, 1),
            "avg_negative_reactions": round(avg_negative, 1),
            "final_score":        round(float(final_score), 1),
            "verdict":            verdict
        },
        "details": results
    }


# ════════════════════════════════════════════════════════
# ── ENDPOINTS ──
# ════════════════════════════════════════════════════════

@app.route("/health")
def health():
    return jsonify({
        "status": "ok",
        "service": "Interview AI API",
        "camera_available": CAMERA_AVAILABLE,
        "audio_available": AUDIO_AVAILABLE,
        "anthropic_available": ANTHROPIC_AVAILABLE
    })


# ── 1. Start Interview ──────────────────────────────────
# POST /interview/start
# Body: { "name": "Ahmed", "field": "Software Engineering", "jobSeekerId": 1 }
# Returns: { "session_id": "...", "questions": [...] }
@app.route("/interview/start", methods=["POST"])
def start_interview():
    try:
        data       = request.json
        name       = data.get("name", "Candidate")
        field      = data.get("field", "Software Engineering")
        job_seeker_id = data.get("jobSeekerId", 0)

        if not ANTHROPIC_AVAILABLE:
            return jsonify({"success": False, "error": "anthropic package not installed"}), 500

        client    = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        logger.info(f"Generating questions for {name} in {field}")
        questions = generate_questions_api(client, name, field)

        # إنشاء session
        session_id = f"{job_seeker_id}_{int(time.time())}"
        sessions[session_id] = {
            "name":          name,
            "field":         field,
            "job_seeker_id": job_seeker_id,
            "questions":     questions,
            "results":       [],
            "current_q":     0,
            "started_at":    time.time()
        }

        logger.info(f"Session {session_id} created with {len(questions)} questions")

        return jsonify({
            "success":    True,
            "session_id": session_id,
            "total_questions": len(questions),
            "questions":  [
                {
                    "id":       q["id"],
                    "question": q["question"],
                    "category": q["category"]
                }
                for q in questions
            ]
        })

    except Exception as e:
        logger.error(f"Error starting interview: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


# ── 2. Submit Answer ────────────────────────────────────
# POST /interview/submit-answer
# Body: {
#   "session_id": "...",
#   "question_id": 1,
#   "answer": "My answer text...",
#   "camera_data": {          ← optional (from frontend camera analysis)
#     "emotion": "neutral",
#     "gaze": "center",
#     "attention": 80.0,
#     "reaction_summary": {}
#   }
# }
# Returns: { "success": true, "evaluation": {...} }
@app.route("/interview/submit-answer", methods=["POST"])
def submit_answer():
    try:
        data       = request.json
        session_id = data.get("session_id")
        question_id = data.get("question_id")
        answer_text = data.get("answer", "")
        camera_data = data.get("camera_data", {})

        if session_id not in sessions:
            return jsonify({"success": False, "error": "Session not found"}), 404

        session  = sessions[session_id]
        name     = session["name"]
        field    = session["field"]

        # إيجاد السؤال
        question = next((q for q in session["questions"] if q["id"] == question_id), None)
        if not question:
            return jsonify({"success": False, "error": "Question not found"}), 404

        # بيانات الكاميرا (اختياري)
        emotion          = camera_data.get("emotion", "neutral")
        gaze             = camera_data.get("gaze", "center")
        attention        = camera_data.get("attention", 75.0)
        reaction_summary = camera_data.get("reaction_summary", {})

        logger.info(f"Evaluating answer for session {session_id}, Q{question_id}")

        client     = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        evaluation = evaluate_answer_api(
            client, question, answer_text, field, name,
            emotion, gaze, attention, reaction_summary
        )

        # حفظ النتيجة في الـ session
        session["results"].append({
            "question":         question["question"],
            "answer":           answer_text,
            "attention":        attention,
            "emotion":          emotion,
            "gaze":             gaze,
            "reaction_summary": reaction_summary,
            "eval":             evaluation
        })

        return jsonify({
            "success":    True,
            "evaluation": {
                "correctness_percent":    evaluation.get("correctness_percent", 0),
                "field_relevance":        evaluation.get("field_relevance", 0),
                "stress_level":           evaluation.get("stress_level", 0),
                "stress_assessment":      evaluation.get("stress_assessment", ""),
                "teamwork_score":         evaluation.get("teamwork_score"),
                "teamwork_notes":         evaluation.get("teamwork_notes"),
                "strengths":              evaluation.get("strengths", []),
                "improvements":           evaluation.get("improvements", []),
                "brief_feedback":         evaluation.get("brief_feedback", ""),
                "reaction_assessment":    evaluation.get("reaction_assessment", ""),
                "face_language_assessment": evaluation.get("face_language_assessment", "")
            }
        })

    except Exception as e:
        logger.error(f"Error submitting answer: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


# ── 3. End Interview ────────────────────────────────────
# POST /interview/end
# Body: { "session_id": "..." }
# Returns: { "success": true, "report": {...} }
@app.route("/interview/end", methods=["POST"])
def end_interview():
    try:
        data       = request.json
        session_id = data.get("session_id")

        if session_id not in sessions:
            return jsonify({"success": False, "error": "Session not found"}), 404

        session = sessions[session_id]
        results = session["results"]
        name    = session["name"]
        field   = session["field"]

        if not results:
            return jsonify({"success": False, "error": "No answers submitted yet"}), 400

        report = build_report(results, name, field)

        # حفظ التقرير في ملف
        os.makedirs("logs", exist_ok=True)
        report_path = f"logs/report_{name.replace(' ', '')}_{int(time.time())}.json"
        with open(report_path, "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)

        logger.info(f"Interview ended for session {session_id}. Score: {report['summary']['final_score']}")

        # احذف الـ session
        del sessions[session_id]

        return jsonify({
            "success": True,
            "report":  report
        })

    except Exception as e:
        logger.error(f"Error ending interview: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


# ── 4. Get Session Status ───────────────────────────────
# GET /interview/status/<session_id>
@app.route("/interview/status/<session_id>")
def get_status(session_id):
    if session_id not in sessions:
        return jsonify({"success": False, "error": "Session not found"}), 404

    session = sessions[session_id]
    return jsonify({
        "success":          True,
        "session_id":       session_id,
        "name":             session["name"],
        "field":            session["field"],
        "total_questions":  len(session["questions"]),
        "answered":         len(session["results"]),
        "remaining":        len(session["questions"]) - len(session["results"])
    })


# ════════════════════════════════════════════════════════
# ── 5. Transcribe Audio ────────────────────────────────
# POST /interview/transcribe
# Body: multipart/form-data { audio: <file>, question_index: <int> }
# Returns: { "success": true, "transcript": "..." }
@app.route("/interview/transcribe", methods=["POST"])
def transcribe_audio():
    try:
        if "audio" not in request.files:
            return jsonify({"success": False, "error": "No audio file provided"}), 400

        audio_file = request.files["audio"]

        # حفظ الملف مؤقتاً
        import tempfile
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
            audio_file.save(tmp.name)
            tmp_path = tmp.name

        # محاولة استخدام whisper لو متنصب
        try:
            import whisper
            model = whisper.load_model("base")
            result = model.transcribe(tmp_path)
            transcript = result["text"].strip()
        except ImportError:
            # لو whisper مش متنصب — نستخدم Claude لتحليل النص
            # بنرجع رسالة للـ user إنه يكتب يدوي
            transcript = ""

        # مسح الملف المؤقت
        import os
        try:
            os.unlink(tmp_path)
        except:
            pass

        if transcript:
            return jsonify({"success": True, "transcript": transcript})
        else:
            return jsonify({
                "success": False,
                "error": "Speech-to-text not available. Please type your answer manually."
            }), 422

    except Exception as e:
        logger.error(f"Transcribe error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    logger.info("🚀 Starting Interview AI API on http://0.0.0.0:5003")
    print("🚀 Interview AI API running on http://127.0.0.1:5003", flush=True)
    print("   Endpoints:", flush=True)
    print("   POST /interview/start", flush=True)
    print("   POST /interview/submit-answer", flush=True)
    print("   POST /interview/end", flush=True)
    print("   GET  /interview/status/<session_id>", flush=True)
    print("   GET  /health", flush=True)

    try:
        from waitress import serve
        serve(app, host="0.0.0.0", port=5003, threads=4)
    except ImportError:
        app.run(host="0.0.0.0", port=5003, debug=False)
