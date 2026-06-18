# ╔══════════════════════════════════════════════════════════╗
# ║           Interview AI System — V5                       ║
# ║   Camera opens DURING each answer for real-time data    ║
# ║   Run: python interview_v5.py                           ║
# ╚══════════════════════════════════════════════════════════╝

import sys, types, os, time, json, threading, csv, urllib.request
import numpy as np
import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from collections import defaultdict
from flask_audio_route import transcribe, evaluate
import sounddevice as sd
import soundfile as sf
import librosa
import whisper
import anthropic

# ════════════════════════════════════════════════════════
# ⚙️  Settings — Edit here only
ANTHROPIC_API_KEY = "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"   # ← API Key here
NUM_TECHNICAL     = 3
NUM_BEHAVIORAL    = 2
RECORD_SECONDS    = 40
SAMPLE_RATE       = 16000
# ════════════════════════════════════════════════════════

# Fix mediapipe audio bug
mock = types.ModuleType("mediapipe.tasks.python.audio.audio_classifier")
mock.AudioClassifier = None
sys.modules["mediapipe.tasks.python.audio.audio_classifier"] = mock
sys.modules["mediapipe.tasks.python.audio"] = types.ModuleType("mediapipe.tasks.python.audio")

# Download face model
model_path = "face_landmarker.task"
if not os.path.exists(model_path):
    print("📥 Downloading face model...")
    urllib.request.urlretrieve(
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        model_path)
    print("✅ Downloaded!")


# ══════════════════════════════════════════════════════
# 1. FACE DETECTOR
# ══════════════════════════════════════════════════════
class FaceDetector:
    def _init_(self):
        base_options = python.BaseOptions(model_asset_path=model_path)
        options = vision.FaceLandmarkerOptions(
            base_options=base_options,
            output_face_blendshapes=True,
            output_facial_transformation_matrixes=False,
            num_faces=1
        )
        self.detector = vision.FaceLandmarker.create_from_options(options)

    def detect(self, frame):
        h, w = frame.shape[:2]
        rgb  = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        result   = self.detector.detect(mp_image)
        landmarks, face_box, blendshapes = None, None, None
        if result.face_landmarks:
            landmarks   = result.face_landmarks[0]
            blendshapes = result.face_blendshapes[0] if result.face_blendshapes else None
            xs = [l.x * w for l in landmarks]
            ys = [l.y * h for l in landmarks]
            pad_x = int((max(xs) - min(xs)) * 0.15)
            pad_y = int((max(ys) - min(ys)) * 0.15)
            x1 = max(0, int(min(xs)) - pad_x)
            y1 = max(0, int(min(ys)) - pad_y)
            x2 = min(w, int(max(xs)) + pad_x)
            y2 = min(h, int(max(ys)) + pad_y)
            face_box = (x1, y1, x2, y2)
            cv2.rectangle(frame, (x1,y1), (x2,y2), (0,255,0), 1)
        return frame, landmarks, face_box, blendshapes


# ══════════════════════════════════════════════════════
# 2. EYE TRACKER
# ══════════════════════════════════════════════════════
LEFT_EYE  = [362, 385, 387, 263, 373, 380]
RIGHT_EYE = [33,  160, 158, 133, 153, 144]

class EyeTracker:
    def _init_(self):
        self.blink_threshold = 0.25
        self.blink_count     = 0
        self.closed_frames   = 0
        self.gaze_zone       = "center"

    def _ear(self, landmarks, indices, w, h):
        pts = [(int(landmarks[i].x*w), int(landmarks[i].y*h)) for i in indices]
        A = np.linalg.norm(np.array(pts[1]) - np.array(pts[5]))
        B = np.linalg.norm(np.array(pts[2]) - np.array(pts[4]))
        C = np.linalg.norm(np.array(pts[0]) - np.array(pts[3]))
        return (A+B)/(2.0*C) if C > 0 else 0

    def _gaze(self, landmarks):
        try:
            lx = landmarks[468].x - landmarks[33].x
            rx = landmarks[473].x - landmarks[263].x
            avg_x = (lx+rx)/2
            if avg_x < -0.02:  return "left"
            elif avg_x > 0.02: return "right"
            else:              return "center"
        except:
            return "center"

    def analyze(self, frame, landmarks):
        if landmarks is None:
            return frame, 0, "unknown", False
        h, w = frame.shape[:2]
        ear  = (self._ear(landmarks, LEFT_EYE,  w, h) +
                self._ear(landmarks, RIGHT_EYE, w, h)) / 2.0
        is_blink = ear < self.blink_threshold
        if is_blink:
            self.closed_frames += 1
        else:
            if self.closed_frames >= 2: self.blink_count += 1
            self.closed_frames = 0
        self.gaze_zone = self._gaze(landmarks)
        cv2.putText(frame, f"EAR:{ear:.2f} Gaze:{self.gaze_zone} Blinks:{self.blink_count}",
                    (10,90), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255,200,0), 1)
        return frame, ear, self.gaze_zone, is_blink


# ══════════════════════════════════════════════════════
# 3. EMOTION TRACKER
# ══════════════════════════════════════════════════════
class EmotionTracker:
    def _init_(self):
        self.last_emotion = "neutral"
        self.last_scores  = {}
        self.history      = []
        self.history_size = 5
        self.frame_skip   = 2
        self.frame_count  = 0

    def _blendshapes_to_emotion(self, blendshapes):
        if not blendshapes:
            return "neutral", {}
        bs = {b.category_name: b.score for b in blendshapes}
        smile      = (bs.get("mouthSmileLeft",0)  + bs.get("mouthSmileRight",0)) / 2
        frown      = (bs.get("mouthFrownLeft",0)  + bs.get("mouthFrownRight",0)) / 2
        brow_down  = (bs.get("browDownLeft",0)    + bs.get("browDownRight",0))   / 2
        brow_up    = (bs.get("browInnerUp",0)     + bs.get("browOuterUpLeft",0)) / 2
        eye_wide   = (bs.get("eyeWideLeft",0)     + bs.get("eyeWideRight",0))    / 2
        jaw_open   =  bs.get("jawOpen",0)
        mouth_open =  bs.get("mouthOpen",0)
        cheek_puff =  bs.get("cheekPuff",0)
        scores = {
            "happy":   smile * 1.5,
            "sad":     frown * 1.3 + brow_down * 0.5,
            "angry":   brow_down * 1.4 + frown * 0.6,
            "surprise":brow_up * 1.2 + eye_wide * 1.0 + jaw_open * 0.8,
            "fear":    brow_up * 0.8 + eye_wide * 1.2 + mouth_open * 0.5,
            "disgust": frown * 0.8 + cheek_puff * 0.5,
            "neutral": 0.3
        }
        dominant = max(scores, key=scores.get)
        if scores[dominant] < 0.15:
            dominant = "neutral"
        return dominant, scores

    def analyze(self, frame, face_box, blendshapes):
        self.frame_count += 1
        if self.frame_count % self.frame_skip != 0:
            return self.last_emotion, self.last_scores
        if face_box is None or blendshapes is None:
            return "no_face", {}
        dominant, scores = self._blendshapes_to_emotion(blendshapes)
        self.history.append(dominant)
        if len(self.history) > self.history_size: self.history.pop(0)
        self.last_emotion = max(set(self.history), key=self.history.count)
        self.last_scores  = scores
        return self.last_emotion, self.last_scores

    def draw(self, frame, emotion, scores):
        color = {"happy":(0,255,100),"sad":(255,100,0),"angry":(0,0,255),
                 "surprise":(0,200,255),"fear":(180,0,255),"neutral":(200,200,200),
                 "disgust":(0,165,255)}.get(emotion,(255,255,255))
        cv2.putText(frame, f"Emotion: {emotion}",
                    (10,30), cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
        return frame


# ══════════════════════════════════════════════════════
# 4. REACTION TRACKER
# ══════════════════════════════════════════════════════
class ReactionTracker:
    REACTIONS = {
        "confident_smile": "😊 Confident",
        "confused":        "🤔 Confused",
        "stressed":        "😟 Stressed",
        "surprised":       "😮 Surprised",
        "thinking":        "💭 Thinking",
        "disengaged":      "😐 Disengaged",
        "nervous":         "😬 Nervous",
        "focused":         "🎯 Focused",
    }

    def _init_(self):
        self.reaction_history = []
        self.reaction_counts  = defaultdict(int)
        self.current_reaction = "focused"
        self.frame_skip       = 3
        self.frame_count      = 0
        self.timeline         = []
        self.start_time       = None

    def reset(self):
        """Reset for each new question"""
        self.reaction_history = []
        self.reaction_counts  = defaultdict(int)
        self.current_reaction = "focused"
        self.frame_count      = 0
        self.timeline         = []
        self.start_time       = None

    def _detect_reaction(self, blendshapes, gaze, ear, attention):
        if not blendshapes:
            return "disengaged"
        bs = {b.category_name: b.score for b in blendshapes}
        smile      = (bs.get("mouthSmileLeft",0)  + bs.get("mouthSmileRight",0)) / 2
        frown      = (bs.get("mouthFrownLeft",0)  + bs.get("mouthFrownRight",0)) / 2
        brow_down  = (bs.get("browDownLeft",0)    + bs.get("browDownRight",0))   / 2
        brow_up    = (bs.get("browInnerUp",0)     + bs.get("browOuterUpLeft",0)) / 2
        eye_wide   = (bs.get("eyeWideLeft",0)     + bs.get("eyeWideRight",0))    / 2
        jaw_open   =  bs.get("jawOpen",0)
        cheek_puff =  bs.get("cheekPuff",0)
        mouth_press= (bs.get("mouthPressLeft",0)  + bs.get("mouthPressRight",0)) / 2
        lip_tight  = (bs.get("mouthStretchLeft",0)+ bs.get("mouthStretchRight",0))/ 2

        if smile > 0.25 and attention > 50:                                    return "confident_smile"
        elif brow_down > 0.3 and frown > 0.2:                                  return "stressed"
        elif cheek_puff > 0.2 or (mouth_press > 0.3 and lip_tight > 0.2):     return "nervous"
        elif brow_up > 0.25 and jaw_open > 0.2:                                return "surprised"
        elif brow_up > 0.2 and jaw_open < 0.1:                                 return "thinking"
        elif brow_down > 0.25 and not frown > 0.2:                             return "confused"
        elif gaze != "center" or attention < 40:                               return "disengaged"
        else:                                                                   return "focused"

    def analyze(self, frame, blendshapes, gaze, ear, attention):
        if self.start_time is None:
            self.start_time = time.time()
        self.frame_count += 1
        if self.frame_count % self.frame_skip != 0:
            return self.current_reaction
        reaction = self._detect_reaction(blendshapes, gaze, ear, attention)
        self.current_reaction = reaction
        self.reaction_history.append(reaction)
        self.reaction_counts[reaction] += 1
        elapsed = round(time.time() - self.start_time, 1)
        if len(self.timeline) == 0 or self.timeline[-1][1] != reaction:
            self.timeline.append((elapsed, reaction))
        return reaction

    def draw(self, frame, reaction, recording=False):
        label  = self.REACTIONS.get(reaction, reaction)
        colors = {
            "confident_smile":(0,255,100), "focused":(0,200,255),
            "thinking":(255,200,0),        "confused":(0,165,255),
            "surprised":(0,200,200),       "stressed":(0,100,255),
            "nervous":(0,50,255),          "disengaged":(150,150,150),
        }
        color = colors.get(reaction, (255,255,255))
        cv2.rectangle(frame, (10,215), (300,245), (30,30,30), -1)
        cv2.putText(frame, f"Reaction: {label}",
                    (12,237), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
        # مؤشر التسجيل
        if recording:
            cv2.circle(frame, (frame.shape[1]-20, 20), 10, (0,0,255), -1)
            cv2.putText(frame, "REC", (frame.shape[1]-60, 25),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,0,255), 1)
        return frame

    def get_summary(self):
        if not self.reaction_history:
            return {}
        total    = len(self.reaction_history)
        summary  = {}
        for reaction, count in self.reaction_counts.items():
            label = self.REACTIONS.get(reaction, reaction)
            summary[label] = round(count / total * 100, 1)
        dominant  = max(self.reaction_counts, key=self.reaction_counts.get)
        positive  = ["confident_smile", "focused", "thinking"]
        negative  = ["stressed", "nervous", "disengaged", "confused"]
        pos_pct   = round(sum(self.reaction_counts.get(r,0) for r in positive) / total * 100, 1)
        neg_pct   = round(sum(self.reaction_counts.get(r,0) for r in negative) / total * 100, 1)
        return {
            "breakdown":         summary,
            "dominant_reaction": self.REACTIONS.get(dominant, dominant),
            "positive_pct":      pos_pct,
            "negative_pct":      neg_pct,
            "timeline":          self.timeline[:20]
        }


# ══════════════════════════════════════════════════════
# 5. ATTENTION SCORER
# ══════════════════════════════════════════════════════
class AttentionScorer:
    def _init_(self):
        self.score_history = []
        self.history_size  = 30

    def reset(self):
        self.score_history = []

    def _head_pose_score(self, landmarks):
        if landmarks is None: return 0.0
        try:
            nose  = landmarks[1]
            l_ear = landmarks[234]
            r_ear = landmarks[454]
            offset_x = abs(nose.x - (l_ear.x+r_ear.x)/2)
            tilt     = abs(nose.y - (l_ear.y+r_ear.y)/2)
            return float(np.clip(1.0 - offset_x*4 - tilt*2, 0, 1))
        except: return 0.5

    def compute(self, landmarks, gaze_zone, emotion, ear, w, h):
        head  = self._head_pose_score(landmarks)
        gaze  = 1.0 if gaze_zone == "center" else 0.4
        emo   = {"neutral":0.9,"happy":0.8,"surprise":0.6,"sad":0.4,
                 "angry":0.3,"fear":0.3,"disgust":0.2,"no_face":0.0}.get(emotion, 0.5)
        ear_s = 0.1 if ear < 0.2 else 0.6 if ear < 0.28 else 1.0
        score = float(np.clip(head*0.35 + gaze*0.30 + emo*0.15 + ear_s*0.20, 0, 1)) * 100
        self.score_history.append(score)
        if len(self.score_history) > self.history_size: self.score_history.pop(0)
        return round(np.mean(self.score_history), 1)

    def draw(self, frame, score):
        color = (0,255,0) if score>=70 else (0,200,255) if score>=40 else (0,0,255)
        label = "High" if score>=70 else "Medium" if score>=40 else "Low"
        cv2.rectangle(frame, (10,155), (210,180), (50,50,50), -1)
        cv2.rectangle(frame, (10,155), (10+int(score/100*200),180), color, -1)
        cv2.putText(frame, f"Attention: {score:.0f}% ({label})",
                    (10,200), cv2.FONT_HERSHEY_SIMPLEX, 0.55, color, 2)
        return frame


# ══════════════════════════════════════════════════════
# 6. RECORD AUDIO + CAMERA SIMULTANEOUSLY
# ══════════════════════════════════════════════════════
def record_with_camera(seconds, sample_rate, question_num, total_questions):
    """
    يسجّل الصوت والكاميرا في نفس الوقت
    بيرجع: audio_path, reaction_summary, avg_attention, last_emotion, last_gaze
    """
    face_det      = FaceDetector()
    emo_track     = EmotionTracker()
    eye_track     = EyeTracker()
    att_score     = AttentionScorer()
    react_tracker = ReactionTracker()

    audio_chunks  = []
    stop_event    = threading.Event()

    # Audio callback
    def audio_callback(indata, frames, time_info, status):
        if not stop_event.is_set():
            audio_chunks.append(indata.copy())

    # فتح الكاميرا
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("❌ Camera not available — recording audio only")
        # سجّل صوت بس
        print(f"🎙️ Recording for {seconds} seconds... Speak now!")
        audio = sd.rec(int(seconds * sample_rate),
                       samplerate=sample_rate, channels=1, dtype='float32')
        for i in range(seconds):
            remaining = seconds - i
            bar = "█" * int((i/seconds)*45) + "░" * (45 - int((i/seconds)*45))
            print(f"\r  [{bar}] {remaining:2d}s ", end="", flush=True)
            time.sleep(1)
        sd.wait()
        print("\n✅ Recording done!")
        path = "temp_answer.wav"
        sf.write(path, audio, sample_rate)
        return path, {}, 50, "neutral", "center"

    start_time = time.time()

    # شغّل تسجيل الصوت في thread منفصل
    audio_stream = sd.InputStream(
        samplerate=sample_rate, channels=1,
        dtype="float32", callback=audio_callback
    )
    audio_stream.start()

    print(f"\n🎙️🎥 Recording + Camera active for {seconds}s — Speak now!")
    print(f"   Question {question_num} of {total_questions}")

    # حلقة الكاميرا + عداد الوقت
    while True:
        elapsed   = time.time() - start_time
        remaining = seconds - int(elapsed)

        if elapsed >= seconds:
            break

        ret, frame = cap.read()
        if not ret:
            time.sleep(0.03)
            continue

        frame = cv2.flip(frame, 1)
        h, w  = frame.shape[:2]

        # تحليل الوجه
        frame, landmarks, face_box, blendshapes = face_det.detect(frame)
        emotion, emo_scores = emo_track.analyze(frame, face_box, blendshapes)
        frame, ear, gaze, _ = eye_track.analyze(frame, landmarks)
        score    = att_score.compute(landmarks, gaze, emotion, ear, w, h)
        reaction = react_tracker.analyze(frame, blendshapes, gaze, ear, score)

        frame = emo_track.draw(frame, emotion, emo_scores)
        frame = att_score.draw(frame, score)
        frame = react_tracker.draw(frame, reaction, recording=True)

        # عداد الوقت على الشاشة
        bar  = "█" * int((elapsed/seconds)*30) + "░" * (30 - int((elapsed/seconds)*30))
        cv2.rectangle(frame, (0, h-40), (w, h), (20,20,20), -1)
        cv2.putText(frame, f"[{bar}] {remaining}s remaining",
                    (10, h-12), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255,255,255), 1)

        cv2.imshow(f"Interview AI — Q{question_num}/{total_questions} — Recording...", frame)
        cv2.waitKey(1)

    # إيقاف كل حاجة
    stop_event.set()
    audio_stream.stop()
    audio_stream.close()
    cap.release()
    cv2.destroyAllWindows()

    print("\n✅ Recording done!")

    # حفظ الصوت
    audio_path = None
    if audio_chunks:
        audio = np.concatenate(audio_chunks, axis=0)
        audio_path = "temp_answer.wav"
        sf.write(audio_path, audio, sample_rate)

    # ملخص الـ reactions
    react_summary = react_tracker.get_summary()
    avg_attention = np.mean(att_score.score_history) if att_score.score_history else 50
    last_emotion  = emo_track.last_emotion  if emo_track.last_emotion  else "neutral"
    last_gaze     = eye_track.gaze_zone     if eye_track.gaze_zone     else "center"

    # عرض ملخص سريع
    if react_summary:
        print(f"  🎭 Dominant reaction : {react_summary.get('dominant_reaction','N/A')}")
        print(f"  ✅ Positive          : {react_summary.get('positive_pct',0)}%")
        print(f"  ⚠️  Negative          : {react_summary.get('negative_pct',0)}%")
        print(f"  👁️  Avg Attention     : {avg_attention:.1f}%")

    return audio_path, react_summary, avg_attention, last_emotion, last_gaze


# ══════════════════════════════════════════════════════
# 7. GENERATE QUESTIONS
# ══════════════════════════════════════════════════════
def generate_questions(client, name, field, num_tech, num_beh):
    print(f"\n🤖 Generating questions for {name} in {field}...")
    prompt = f"""You are an expert HR interviewer specialized in: {field}
Candidate name: {name}

Create exactly {num_tech} technical questions and {num_beh} behavioral questions suitable for {field}.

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
      "id": 1,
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
    raw  = response.content[0].text.strip().replace("json","").replace("","").strip()
    data = json.loads(raw)

    questions = []
    for q in data.get("technical", []):
        q["category"] = "technical"
        questions.append(q)
    for q in data.get("behavioral", []):
        q["category"] = "behavioral"
        questions.append(q)

    print(f"✅ Generated {len(questions)} questions\n")
    print("─"*57)
    print("📋 Interview Questions:")
    print("─"*57)
    for i, q in enumerate(questions, 1):
        icon = "🔧" if q["category"] == "technical" else "🤝"
        cat  = "Technical" if q["category"] == "technical" else "Behavioral"
        print(f"  {icon} {i}. [{cat}] {q['question']}")
    print("─"*57)
    return questions


# ══════════════════════════════════════════════════════
# 8. EVALUATE ANSWER
# ══════════════════════════════════════════════════════
def evaluate_answer(client, question, answer_text, field, name,
                    emotion, gaze, attention, reaction_summary):
    cat      = question.get("category", "technical")
    keywords = question.get("expected_keywords", [])
    hint     = question.get("correct_answer_hint", "")
    signals  = question.get("good_answer_signals", [])
    teamwork = question.get("teamwork_aspect", "")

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
- Dominant reaction: {reaction_summary.get('dominant_reaction','N/A')}
- Positive reactions: {reaction_summary.get('positive_pct',0)}%
- Negative reactions: {reaction_summary.get('negative_pct',0)}%
- Breakdown: {reaction_summary.get('breakdown',{})}"""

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
  "stress_assessment": "<low/medium/high and its effect on answer quality>",
  "face_language_assessment": "<assessment of real-time facial expressions during answer>",
  "reaction_assessment": "<what the reactions reveal about candidate confidence and knowledge>",
  "teamwork_score": <0-100 or null>,
  "teamwork_notes": "<notes or null>",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "brief_feedback": "short overall feedback combining answer quality and behavioral signals"
}}"""

    response = client.messages.create(
        model="claude-sonnet-4-5",
        max_tokens=1000,
        messages=[{"role": "user", "content": prompt}]
    )
    raw    = response.content[0].text.strip().replace("json","").replace("","").strip()
    result = json.loads(raw)
    result["stress_level"]  = stress
    result["question_type"] = cat
    return result


# ══════════════════════════════════════════════════════
# 9. FINAL REPORT
# ══════════════════════════════════════════════════════
def generate_report(results, name, field):
    print("\n" + "╔" + "═"*55 + "╗")
    print("║              📊  Final Interview Report         ║")
    print(f"║  👤  Candidate : {name:<38}║")
    print(f"║  💼  Field     : {field:<38}║")
    print("╚" + "═"*55 + "╝")

    if not results:
        print("❌ No results.")
        return

    beh_r = [r for r in results if r["eval"]["question_type"] == "behavioral"]

    avg_correct   = np.mean([r["eval"]["correctness_percent"] for r in results])
    avg_field_rel = np.mean([r["eval"]["field_relevance"]     for r in results])
    avg_stress    = np.mean([r["eval"]["stress_level"]        for r in results])
    avg_attention = np.mean([r["attention"]                   for r in results])

    tw_scores    = [r["eval"]["teamwork_score"] for r in beh_r
                    if r["eval"].get("teamwork_score") is not None]
    avg_teamwork = np.mean(tw_scores) if tw_scores else None

    # متوسط الـ reactions على كل الأسئلة
    all_pos = [r["reaction_summary"].get("positive_pct",0) for r in results if r.get("reaction_summary")]
    all_neg = [r["reaction_summary"].get("negative_pct",0) for r in results if r.get("reaction_summary")]
    avg_positive = np.mean(all_pos) if all_pos else 0
    avg_negative = np.mean(all_neg) if all_neg else 0

    stress_inv   = max(0, 100 - avg_stress)
    teamwork_val = avg_teamwork if avg_teamwork else 70
    final_score  = (avg_correct   * 0.35 +
                    avg_field_rel * 0.20 +
                    avg_attention * 0.20 +
                    stress_inv    * 0.15 +
                    teamwork_val  * 0.10)

    # Reactions
    print("\n🎭  Real-time Reaction Analysis (during answers):")
    print("─"*57)
    print(f"  ✅ Avg Positive Reactions : {avg_positive:.1f}%")
    print(f"  ⚠️  Avg Negative Reactions : {avg_negative:.1f}%")

    # Personal
    print("\n🧠  Personal & Behavioral:")
    print("─"*57)
    print(f"  😰  Stress     : {avg_stress:.1f}%  ", end="")
    print("Low ✅" if avg_stress < 30 else "Medium ⚠️" if avg_stress < 60 else "High ❌")
    print(f"  👁️   Attention  : {avg_attention:.1f}%  ", end="")
    print("Excellent ✅" if avg_attention >= 70 else "Acceptable ⚠️" if avg_attention >= 45 else "Weak ❌")
    if avg_teamwork is not None:
        print(f"  🤝  Teamwork   : {avg_teamwork:.1f}%  ", end="")
        print("Excellent ✅" if avg_teamwork >= 75 else "Good ⚠️" if avg_teamwork >= 50 else "Weak ❌")

    # Technical
    print("\n🔧  Technical:")
    print("─"*57)
    print(f"  ✅  Accuracy   : {avg_correct:.1f}%")
    print(f"  🎯  Relevance  : {avg_field_rel:.1f}%  ({field})")

    print("\n" + "─"*57)
    print(f"  🏆  Overall    : {final_score:.1f}%\n")

    if final_score >= 80:   verdict = "🟢  Excellent — Highly qualified"
    elif final_score >= 65: verdict = "🟡  Good — Promising candidate"
    elif final_score >= 50: verdict = "🟠  Acceptable — Needs development"
    else:                   verdict = "🔴  Weak — Not recommended"
    print(f"  🎯  Verdict    : {verdict}")

    print("\n" + "─"*57)
    print("📋  Question Details:")
    for i, r in enumerate(results, 1):
        ev   = r["eval"]
        icon = "🔧" if ev["question_type"] == "technical" else "🤝"
        cat  = "Technical" if ev["question_type"] == "technical" else "Behavioral"
        rs   = r.get("reaction_summary", {})
        print(f"\n  {icon} Q{i} [{cat}]: {r['question'][:52]}...")
        print(f"     Answer    : {r['answer'][:65] if r['answer'] else '(No answer)'}")
        print(f"     Accuracy  : {ev['correctness_percent']}%  |  Stress: {ev['stress_level']}%", end="")
        if ev.get("teamwork_score") is not None:
            print(f"  |  Teamwork: {ev['teamwork_score']}%", end="")
        print()
        if rs:
            print(f"     Reactions : {rs.get('dominant_reaction','N/A')}  "
                  f"(+{rs.get('positive_pct',0)}% / -{rs.get('negative_pct',0)}%)")
        if ev.get("reaction_assessment"):
            print(f"     React.Eval: {ev['reaction_assessment'][:65]}")
        print(f"     Feedback  : {ev['brief_feedback'][:65]}")
        if ev.get("strengths"):    print(f"     Strengths : {ev['strengths'][0]}")
        if ev.get("improvements"): print(f"     Improve   : {ev['improvements'][0]}")

    os.makedirs("logs", exist_ok=True)
    report_path = f"logs/report_{name.replace(' ','')}{int(time.time())}.json"
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump({
            "candidate": name, "field": field,
            "summary": {
                "avg_correctness":  avg_correct,
                "avg_field_rel":    avg_field_rel,
                "avg_stress":       avg_stress,
                "avg_attention":    avg_attention,
                "avg_teamwork":     avg_teamwork,
                "avg_positive_rxn": avg_positive,
                "avg_negative_rxn": avg_negative,
                "final_score":      final_score,
                "verdict":          verdict
            },
            "details": results
        }, f, ensure_ascii=False, indent=2)
    print(f"\n  💾  Report saved: {report_path}")
    print("═"*57)


# ══════════════════════════════════════════════════════
# 🚀 MAIN
# ══════════════════════════════════════════════════════
def main():
    print("╔" + "═"*55 + "╗")
    print("║       🎤  Interview AI System — V5              ║")
    print("║   Camera + Audio recorded simultaneously        ║")
    print("╚" + "═"*55 + "╝\n")

    name  = input("👤  Candidate Name  : ").strip()
    field = input("💼  Job Field       : ").strip()
    print(f"\n  Starting interview for {name} — {field}\n")

    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

    # توليد الأسئلة
    questions = generate_questions(client, name, field, NUM_TECHNICAL, NUM_BEHAVIORAL)

    # تحميل Whisper
    print("\n📥 Loading Whisper model...")
    whisper_mdl = whisper.load_model("base")
    print("✅ Whisper ready!\n")

    results = []

    for i, q in enumerate(questions):
        cat    = q.get("category", "technical")
        icon   = "🔧" if cat == "technical" else "🤝"
        cat_en = "Technical" if cat == "technical" else "Behavioral"

        print(f"\n╔" + "═"*55 + "╗")
        print(f"║  {icon}  Question {i+1} of {len(questions)} — {cat_en:<44}║")
        print(f"╚" + "═"*55 + "╝")
        print(f"\n❓ {q['question']}\n")
        print("─"*57)
        print("  SKIP_QUESTION = False  ← Set True to skip")
        print("  END_INTERVIEW = False  ← Set True to end & get report")
        print("─"*57)

        SKIP_QUESTION = False
        END_INTERVIEW = False

        if END_INTERVIEW:
            print("\n🛑 Interview ended...")
            break
        if SKIP_QUESTION:
            print("⏭️ Question skipped")
            continue

        input("\n  Press Enter when ready to answer...")

        # ── تسجيل الصوت والكاميرا معاً ──
        audio_path, react_summary, avg_attention, last_emotion, last_gaze = \
            record_with_camera(RECORD_SECONDS, SAMPLE_RATE, i+1, len(questions))

        # Transcribe
        print("\n🔄 Transcribing audio...")
        answer_text = ""
        if audio_path and os.path.exists(audio_path):
            audio_np, _ = librosa.load(audio_path, sr=16000)
            result      = whisper_mdl.transcribe(audio_np, language="en")
            answer_text = result["text"].strip()
        print(f"📝 Answer: {answer_text[:100] if answer_text else '(No speech detected)'}")

        # Evaluate
        print("🤖 Claude is evaluating...")
        eval_result = evaluate_answer(
            client, q,
            answer_text if answer_text else "No answer given",
            field, name,
            last_emotion, last_gaze, avg_attention,
            react_summary
        )

        print(f"\n  ✅ Accuracy  : {eval_result['correctness_percent']}%")
        print(f"  😰 Stress    : {eval_result['stress_level']}%  ({eval_result['stress_assessment']})")
        if eval_result.get("teamwork_score") is not None:
            print(f"  🤝 Teamwork  : {eval_result['teamwork_score']}%")
        if eval_result.get("reaction_assessment"):
            print(f"  🎭 Reactions : {eval_result['reaction_assessment'][:60]}")
        print(f"  💬 {eval_result['brief_feedback']}")

        results.append({
            "question"        : q["question"],
            "answer"          : answer_text,
            "attention"       : avg_attention,
            "emotion"         : last_emotion,
            "gaze"            : last_gaze,
            "reaction_summary": react_summary,
            "eval"            : eval_result
        })

    if results:
        generate_report(results, name, field)
    else:
        print("\n⚠️ No answers recorded.")


if _name_ == "_main_":
    main()