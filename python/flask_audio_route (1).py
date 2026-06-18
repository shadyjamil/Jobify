ute · PY
# ╔══════════════════════════════════════════════════════════╗
# ║           flask_audio_route.py                           ║
# ║   Add this route to your existing Flask app              ║
# ╚══════════════════════════════════════════════════════════╝
 
import os, tempfile, json
import whisper
from flask import Flask, request, jsonify
from flask_cors import CORS

 
app = Flask(_name_)
CORS(app)  # Allow React frontend to call Flask
 
# Load Whisper once at startup
print("📥 Loading Whisper model...")
whisper_model = whisper.load_model("base")
print("✅ Whisper ready!")
 
 
# ══════════════════════════════════════════════════════
# POST /api/transcribe
# Receives audio file from React, returns transcript
# ══════════════════════════════════════════════════════
@app.route("/api/transcribe", methods=["POST"])
def transcribe():
    if "audio" not in request.files:
        return jsonify({"error": "No audio file received"}), 400
 
    audio_file = request.files["audio"]
 
    # Save to temp file
    with tempfile.NamedTemporaryFile(
        suffix=".webm", delete=False
    ) as tmp:
        audio_file.save(tmp.name)
        tmp_path = tmp.name
 
    try:
        # Transcribe with Whisper
        result = whisper_model.transcribe(tmp_path, language="en")
        transcript = result["text"].strip()
 
        return jsonify({
            "transcript": transcript,
            "success": True
        })
 
    except Exception as e:
        return jsonify({
            "error": str(e),
            "transcript": "",
            "success": False
        }), 500
 
    finally:
        # Clean up temp file
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
 
 
# ══════════════════════════════════════════════════════
# POST /api/evaluate
# Receives transcript + behavioral data, returns evaluation
# ══════════════════════════════════════════════════════
@app.route("/api/evaluate", methods=["POST"])
def evaluate():
    import anthropic
 
    data = request.get_json()
 
    question      = data.get("question", "")
    answer_text   = data.get("answer_text", "")
    field         = data.get("field", "")
    candidate     = data.get("candidate", "")
    emotion       = data.get("emotion", "neutral")
    gaze          = data.get("gaze", "center")
    attention     = data.get("attention", 50)
    reaction_data = data.get("reaction_summary", {})
 
    ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
 
    react_info = ""
    if reaction_data:
        react_info = f"""
Candidate reactions during answer:
- Dominant: {reaction_data.get('dominant_reaction','N/A')}
- Positive: {reaction_data.get('positive_pct',0)}%
- Negative: {reaction_data.get('negative_pct',0)}%"""
 
    prompt = f"""You are an expert interview evaluator for: {field}
Candidate: {candidate}
 
Question: {question}
Answer: {answer_text if answer_text else "No answer given"}
 
Behavioral data:
- Expression: {emotion}
- Eye contact: {"direct" if gaze == "center" else "averted"}
- Attention: {attention}%
{react_info}
 
Reply with JSON only:
{{
  "correctness_percent": <0-100>,
  "field_relevance": <0-100>,
  "stress_assessment": "<low/medium/high>",
  "face_language_assessment": "<assessment>",
  "reaction_assessment": "<assessment>",
  "teamwork_score": <0-100 or null>,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "brief_feedback": "short feedback"
}}"""
 
    try:
        response = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}]
        )
        raw    = response.content[0].text.strip()
        raw    = raw.replace("json","").replace("","").strip()
        result = json.loads(raw)
        return jsonify(result)
 
    except Exception as e:
        return jsonify({"error": str(e)}), 500
 
 
if _name_ == "_main_":
    app.run(debug=True, port=5000)