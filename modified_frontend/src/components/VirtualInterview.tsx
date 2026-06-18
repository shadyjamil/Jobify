import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import {
  Video, Mic, MicOff, VideoOff, Play, SkipForward,
  CheckCircle2, Clock, TrendingUp, MessageSquare, Brain,
  ArrowLeft, PhoneOff, Loader2, Send, AlertCircle,
} from "lucide-react";
import { AuthDialog } from "./AuthDialog";
import axios from "axios";
import AudioRecorder from "./AudioRecorder";

// ── MediaPipe ──
import {
  FaceLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

interface VirtualInterviewProps {
  isAuthenticated: boolean;
  onNavigate: (section: string) => void;
}
interface Question {
  id: number;
  question: string;
  category: "technical" | "behavioral";
}
interface Evaluation {
  correctness_percent: number;
  field_relevance: number;
  stress_level: number;
  stress_assessment: string;
  teamwork_score: number | null;
  strengths: string[];
  improvements: string[];
  brief_feedback: string;
  reaction_assessment: string;
}
interface Report {
  candidate: string;
  field: string;
  summary: {
    avg_correctness: number;
    avg_field_relevance: number;
    avg_stress: number;
    avg_attention: number;
    avg_teamwork: number | null;
    final_score: number;
    verdict: string;
  };
  details: any[];
}

// ── emotion من blendshapes ──
function blendshapesToEmotion(blendshapes: any[]): string {
  if (!blendshapes || blendshapes.length === 0) return "neutral";
  const bs: Record<string, number> = {};
  blendshapes.forEach((b: any) => { bs[b.categoryName] = b.score; });
  const smile    = ((bs["mouthSmileLeft"] ?? 0) + (bs["mouthSmileRight"] ?? 0)) / 2;
  const frown    = ((bs["mouthFrownLeft"] ?? 0) + (bs["mouthFrownRight"] ?? 0)) / 2;
  const browDown = ((bs["browDownLeft"]   ?? 0) + (bs["browDownRight"]   ?? 0)) / 2;
  const browUp   = ((bs["browInnerUp"]    ?? 0) + (bs["browOuterUpLeft"] ?? 0)) / 2;
  const eyeWide  = ((bs["eyeWideLeft"]    ?? 0) + (bs["eyeWideRight"]    ?? 0)) / 2;
  const jawOpen  =   bs["jawOpen"] ?? 0;
  const scores: Record<string, number> = {
    happy:    smile * 1.5,
    sad:      frown * 1.3 + browDown * 0.5,
    angry:    browDown * 1.4 + frown * 0.6,
    surprise: browUp * 1.2 + eyeWide + jawOpen * 0.8,
    neutral:  0.3,
  };
  const dominant = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return dominant[1] < 0.15 ? "neutral" : dominant[0];
}

// ── gaze من landmarks ──
function landmarksToGaze(landmarks: any[]): string {
  try {
    const lx = landmarks[468].x - landmarks[33].x;
    const rx = landmarks[473].x - landmarks[263].x;
    const avg = (lx + rx) / 2;
    if (avg < -0.02) return "left";
    if (avg >  0.02) return "right";
    return "center";
  } catch { return "center"; }
}

const interviewApi = axios.create({ baseURL: "/ai/interview" });

export function VirtualInterview({ isAuthenticated, onNavigate }: VirtualInterviewProps) {
  // ── Setup ──
  const [candidateName, setCandidateName]   = useState("");
  const [jobField, setJobField]             = useState("");
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  // ── Session ──
  const [sessionId, setSessionId]                       = useState<string | null>(null);
  const [questions, setQuestions]                       = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer]                     = useState("");
  const [isInterviewActive, setIsInterviewActive]       = useState(false);
  const [interviewComplete, setInterviewComplete]       = useState(false);

  // ── Loading / error ──
  const [loadingStart, setLoadingStart]   = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [loadingEnd, setLoadingEnd]       = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  // ── Evaluation ──
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);
  const [report, setReport]     = useState<Report | null>(null);

  // ── Timer ──
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Camera ──
  const [stream, setStream]             = useState<MediaStream | null>(null);
  const [micEnabled, setMicEnabled]     = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [cameraError, setCameraError]   = useState<string | null>(null);
  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // ── Face Analysis ──
  const [faceLandmarker, setFaceLandmarker] = useState<FaceLandmarker | null>(null);
  const [faceReady, setFaceReady]           = useState(false);
  const [emotion, setEmotion]               = useState("neutral");
  const [gaze, setGaze]                     = useState("center");
  const [attention, setAttention]           = useState(75);
  const analysisRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─────────────────────────────────────────
  // Load MediaPipe FaceLandmarker
  // ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    async function loadModel() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        const landmarker = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "GPU",
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1,
        });
        if (!cancelled) {
          setFaceLandmarker(landmarker);
          setFaceReady(true);
        }
      } catch (e) {
        console.warn("MediaPipe load failed:", e);
      }
    }
    loadModel();
    return () => { cancelled = true; };
  }, []);

  // ─────────────────────────────────────────
  // Face analysis loop
  // ─────────────────────────────────────────
  useEffect(() => {
    if (!isInterviewActive || !faceReady || !faceLandmarker) return;

    analysisRef.current = setInterval(() => {
      const video  = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width  = video.videoWidth  || 640;
      canvas.height = video.videoHeight || 480;

      try {
        const results = faceLandmarker.detectForVideo(video, performance.now());

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.scale(-1, 1);
        ctx.translate(-canvas.width, 0);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        if (results.faceLandmarks && results.faceLandmarks.length > 0) {
          const landmarks   = results.faceLandmarks[0];
          const blendshapes = results.faceBlendshapes?.[0]?.categories ?? [];

          const detectedEmotion = blendshapesToEmotion(blendshapes);
          setEmotion(detectedEmotion);

          const detectedGaze = landmarksToGaze(landmarks);
          setGaze(detectedGaze);

          const gazeScore    = detectedGaze === "center" ? 100 : 40;
          const emotionScore = ({ neutral:90, happy:80, surprise:60, sad:40, angry:30, fear:30 } as Record<string,number>)[detectedEmotion] ?? 50;
          setAttention(Math.round(gazeScore * 0.5 + emotionScore * 0.5));

          const drawUtils = new DrawingUtils(ctx);
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-canvas.width, 0);
          drawUtils.drawConnectors(
            landmarks,
            FaceLandmarker.FACE_LANDMARKS_TESSELATION,
            { color: "#00FF0055", lineWidth: 1 }
          );
          ctx.restore();

          ctx.fillStyle = "rgba(0,0,0,0.5)";
          ctx.fillRect(8, 8, 220, 70);
          ctx.fillStyle = "#00FF88";
          ctx.font = "14px monospace";
          ctx.fillText(`😊 Emotion  : ${detectedEmotion}`, 14, 28);
          ctx.fillText(`👁️  Gaze     : ${detectedGaze}`,   14, 48);
          ctx.fillText(`🎯 Attention: ${Math.round(gazeScore * 0.5 + emotionScore * 0.5)}%`, 14, 68);
        } else {
          ctx.save();
          ctx.scale(-1, 1);
          ctx.translate(-canvas.width, 0);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          ctx.restore();
          setEmotion("neutral");
          setGaze("center");
          setAttention(50);
        }
      } catch (e) {
        // ignore frame errors
      }
    }, 300);

    return () => { if (analysisRef.current) clearInterval(analysisRef.current); };
  }, [isInterviewActive, faceReady, faceLandmarker]);

  // ─────────────────────────────────────────
  // Timer
  // ─────────────────────────────────────────
  const startTimer = () => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
  };
  const stopTimer = () => { if (timerRef.current) clearInterval(timerRef.current); };
  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // ─────────────────────────────────────────
  // Camera
  // ─────────────────────────────────────────
  const startCamera = async () => {
    setCameraError(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err: any) {
      let msg = "Unable to access camera.";
      if (err.name === "NotAllowedError") msg = "Camera access denied.";
      else if (err.name === "NotFoundError") msg = "No camera found.";
      setCameraError(msg);
      setVideoEnabled(false);
    }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
    if (analysisRef.current) clearInterval(analysisRef.current);
  };

  useEffect(() => {
    if (isInterviewActive) startCamera();
    return stopCamera;
  }, [isInterviewActive]);

  useEffect(() => {
    if (stream) stream.getVideoTracks().forEach((t) => (t.enabled = videoEnabled));
  }, [videoEnabled, stream]);

  useEffect(() => {
    if (stream) stream.getAudioTracks().forEach((t) => (t.enabled = micEnabled));
  }, [micEnabled, stream]);

  // ─────────────────────────────────────────
  // 1. Start Interview
  // ─────────────────────────────────────────
  const handleStartInterview = async () => {
    if (!isAuthenticated) { setShowAuthDialog(true); return; }
    if (!candidateName.trim() || !jobField.trim()) {
      setError("من فضلك ادخل اسمك والمجال الوظيفي."); return;
    }
    setError(null);
    setLoadingStart(true);
    try {
      const res = await interviewApi.post("/start", {
        name: candidateName.trim(),
        field: jobField.trim(),
        jobSeekerId: 1,
      });
      setSessionId(res.data.session_id);
      setQuestions(res.data.questions);
      setCurrentQuestionIndex(0);
      setLastEval(null);
      setIsInterviewActive(true);
      startTimer();
    } catch (err: any) {
      setError(err?.response?.data?.error || "مقدرناش نبدأ المقابلة. تأكد إن الـ Interview API شغال على port 5003.");
    } finally {
      setLoadingStart(false);
    }
  };

  // ─────────────────────────────────────────
  // 2. Submit Answer
  // ─────────────────────────────────────────
  const handleSubmitAnswer = async () => {
    if (!sessionId || !userAnswer.trim()) return;
    setLoadingSubmit(true);
    setError(null);
    try {
      const currentQ = questions[currentQuestionIndex];
      const res = await interviewApi.post("/submit-answer", {
        session_id: sessionId,
        question_id: currentQ.id,
        answer: userAnswer.trim(),
        camera_data: { emotion, gaze, attention },
      });
      setLastEval(res.data.evaluation);
      setUserAnswer("");
    } catch (err: any) {
      setError(err?.response?.data?.error || "حصل error في تقييم الإجابة.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  // ─────────────────────────────────────────
  // 3. Next Question
  // ─────────────────────────────────────────
  const handleNextQuestion = () => {
    setLastEval(null);
    setUserAnswer("");
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((i) => i + 1);
    } else {
      handleEndInterview();
    }
  };

  // ─────────────────────────────────────────
  // 4. End Interview
  // ─────────────────────────────────────────
  const handleEndInterview = async () => {
    if (!sessionId) return;
    setLoadingEnd(true);
    stopTimer();
    stopCamera();
    try {
      const res = await interviewApi.post("/end", { session_id: sessionId });
      setReport(res.data.report);
      setIsInterviewActive(false);
      setInterviewComplete(true);
    } catch (err: any) {
      setError(err?.response?.data?.error || "حصل error في إنهاء المقابلة.");
      setIsInterviewActive(false);
      setInterviewComplete(true);
    } finally {
      setLoadingEnd(false);
      setSessionId(null);
    }
  };

  const handleGoBack = () => {
    stopCamera();
    stopTimer();
    setIsInterviewActive(false);
    setInterviewComplete(false);
    setReport(null);
    setLastEval(null);
    setSessionId(null);
    setQuestions([]);
    setUserAnswer("");
  };

  const currentQ = questions[currentQuestionIndex];
  const progress = questions.length > 0 ? ((currentQuestionIndex + 1) / questions.length) * 100 : 0;

  const emotionColor: Record<string, string> = {
    happy: "text-green-400", neutral: "text-blue-400",
    sad: "text-gray-400", angry: "text-red-400", surprise: "text-yellow-400",
  };

  // ═══════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════
  return (
    <div className="min-h-screen bg-gray-50 py-12 w-full">
      <AuthDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        onLogin={() => { setShowAuthDialog(false); onNavigate("login"); }}
        onSignup={() => { setShowAuthDialog(false); onNavigate("signup"); }}
      />

      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl mb-4">Virtual AI Interview</h1>
          <p className="text-xl text-gray-600">Practice your interview skills with AI-powered feedback</p>
        </div>

        {/* Error Banner */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-4 pb-4 flex gap-3 items-start">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-800">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* ══ SETUP SCREEN ══ */}
        {!isInterviewActive && !interviewComplete && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Interview Setup</CardTitle>
                <CardDescription>Configure your AI-powered practice session</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Your Name</label>
                  <Input placeholder="e.g. Ahmed Mohamed" value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Job Field / Role</label>
                  <Input placeholder="e.g. Software Engineering, Data Science"
                    value={jobField} onChange={(e) => setJobField(e.target.value)} />
                </div>
                <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                  <strong>3 technical + 2 behavioral</strong> questions — AI-generated for your field.<br />
                  {faceReady
                    ? <span className="text-green-700">✅ Face analysis ready (emotion, gaze, attention)</span>
                    : <span className="text-gray-500">⏳ Loading face analysis model...</span>}
                </div>
                <Button className="w-full bg-green-600 hover:bg-green-700"
                  onClick={handleStartInterview} disabled={loadingStart}>
                  {loadingStart
                    ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating Questions...</>
                    : <><Play className="h-4 w-4 mr-2" />Start Interview</>}
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader><CardTitle>What to Expect</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { icon: Brain,      color: "green",  title: "AI-Powered Questions", desc: "Questions tailored to your role by Claude AI" },
                    { icon: Video,      color: "blue",   title: "Face Analysis",         desc: "Real-time emotion, gaze & attention tracking" },
                    { icon: TrendingUp, color: "purple", title: "Final Report",           desc: "Overall score, verdict, and detailed breakdown" },
                  ].map(({ icon: Icon, color, title, desc }) => (
                    <div key={title} className="flex gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-${color}-100`}>
                        <Icon className={`h-5 w-5 text-${color}-600`} />
                      </div>
                      <div>
                        <p className="font-medium">{title}</p>
                        <p className="text-sm text-gray-600">{desc}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Tips for Success</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {[
                    "Find a quiet space with good lighting",
                    "Look directly at the camera",
                    "Answer in English for best AI evaluation",
                    "Be specific — use real examples",
                  ].map((tip) => (
                    <div key={tip} className="flex items-start gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm">{tip}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* ══ ACTIVE INTERVIEW ══ */}
        {isInterviewActive && currentQ && (
          <>
            <div className="mb-6 flex gap-3">
              <Button variant="outline" onClick={handleGoBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />Back
              </Button>
              <Button variant="destructive" onClick={handleEndInterview} disabled={loadingEnd}>
                {loadingEnd
                  ? <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  : <PhoneOff className="h-4 w-4 mr-2" />}
                End Interview
              </Button>
            </div>

            {cameraError && (
              <Card className="mb-6 border-orange-200 bg-orange-50">
                <CardContent className="pt-4 pb-4 flex gap-3">
                  <VideoOff className="h-5 w-5 text-orange-600 flex-shrink-0" />
                  <p className="text-sm text-orange-800">{cameraError}</p>
                </CardContent>
              </Card>
            )}

            <div className="grid lg:grid-cols-3 gap-6 items-start">
              {/* Left: Camera + Question + Answer */}
              <div className="lg:col-span-2 space-y-6">
                <div className="lg:sticky lg:top-4">
                  <Card>
                    <CardContent className="p-0">
                      <div className="aspect-video bg-gray-900 rounded-t-lg relative overflow-hidden">
                        <video ref={videoRef} autoPlay playsInline muted
                          className="absolute inset-0 w-full h-full object-cover"
                          style={{ transform: "scaleX(-1)" }} />
                        <canvas ref={canvasRef}
                          className="absolute inset-0 w-full h-full object-cover" />
                        <div className="absolute top-4 left-4 flex gap-2">
                          <Badge variant="destructive" className="animate-pulse">● Live</Badge>
                          <Badge variant="secondary">
                            <Clock className="h-3 w-3 mr-1" />{formatTime(elapsed)}
                          </Badge>
                        </div>
                        <div className="absolute top-4 right-4">
                          <Badge variant="secondary">Q {currentQuestionIndex + 1} / {questions.length}</Badge>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-4 py-2 flex gap-6 text-xs">
                          <span className={emotionColor[emotion] ?? "text-white"}>😊 {emotion}</span>
                          <span className={gaze === "center" ? "text-green-400" : "text-yellow-400"}>👁️ {gaze}</span>
                          <span className={attention >= 70 ? "text-green-400" : attention >= 40 ? "text-yellow-400" : "text-red-400"}>
                            🎯 {attention}%
                          </span>
                        </div>
                      </div>
                      <div className="p-4 flex justify-center gap-3">
                        <Button variant={micEnabled ? "default" : "destructive"} size="icon"
                          className="rounded-full h-12 w-12" onClick={() => setMicEnabled((v) => !v)}>
                          {micEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                        </Button>
                        <Button variant={videoEnabled ? "default" : "destructive"} size="icon"
                          className="rounded-full h-12 w-12" onClick={() => setVideoEnabled((v) => !v)}>
                          {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Current Question */}
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Current Question</CardTitle>
                      <Badge variant={currentQ.category === "technical" ? "default" : "secondary"}>
                        {currentQ.category === "technical" ? "🔧 Technical" : "🤝 Behavioral"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-lg leading-relaxed">{currentQ.question}</p>
                    <Progress value={progress} className="h-2" />
                    <p className="text-xs text-gray-500">Question {currentQuestionIndex + 1} of {questions.length}</p>
                  </CardContent>
                </Card>

                {/* ══ Answer Card ══ */}
                <Card>
                  <CardHeader>
                    <CardTitle>Your Answer</CardTitle>
                    <CardDescription>Record your voice or type your answer</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">

                    {/* ── AudioRecorder ── */}
                    {!lastEval && (
                      <AudioRecorder
                        questionIndex={currentQuestionIndex}
                        recordSeconds={40}
                        onTranscript={(text: string) => setUserAnswer(text)}
                      />
                    )}

                    {/* ── Text Area ── */}
                    <textarea
                      className="w-full min-h-[120px] p-3 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Your answer will appear here after recording, or type directly..."
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      disabled={loadingSubmit || !!lastEval}
                    />

                    {/* ── Submit / Next ── */}
                    {!lastEval ? (
                      <Button
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={handleSubmitAnswer}
                        disabled={loadingSubmit || !userAnswer.trim()}
                      >
                        {loadingSubmit
                          ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Evaluating...</>
                          : <><Send className="h-4 w-4 mr-2" />Submit Answer</>}
                      </Button>
                    ) : (
                      <Button className="w-full" variant="outline" onClick={handleNextQuestion}>
                        {currentQuestionIndex < questions.length - 1
                          ? <><SkipForward className="h-4 w-4 mr-2" />Next Question</>
                          : <><CheckCircle2 className="h-4 w-4 mr-2" />Finish Interview</>}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Right: Live Feedback */}
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle>Face Analysis</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Emotion</span>
                      <Badge variant="outline" className={emotionColor[emotion] ?? ""}>{emotion}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Gaze</span>
                      <Badge variant="outline" className={gaze === "center" ? "text-green-600" : "text-yellow-600"}>
                        {gaze}
                      </Badge>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">Attention</span>
                        <span className="text-sm font-medium">{attention}%</span>
                      </div>
                      <Progress value={attention} className="h-2" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:sticky lg:top-24">
                  <CardHeader>
                    <CardTitle>{lastEval ? "Answer Evaluation" : "Live Feedback"}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!lastEval ? (
                      <div className="text-center py-8 text-gray-400">
                        <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Submit your answer to get AI feedback</p>
                      </div>
                    ) : (
                      <>
                        {[
                          { label: "Accuracy",  val: lastEval.correctness_percent },
                          { label: "Relevance", val: lastEval.field_relevance },
                          { label: "Stress",    val: lastEval.stress_level },
                        ].map(({ label, val }) => (
                          <div key={label}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm">{label}</span>
                              <span className="text-sm font-medium">{val}%</span>
                            </div>
                            <Progress value={val} className="h-2" />
                          </div>
                        ))}
                        {lastEval.teamwork_score !== null && lastEval.teamwork_score !== undefined && (
                          <div>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm">Teamwork</span>
                              <span className="text-sm font-medium">{lastEval.teamwork_score}%</span>
                            </div>
                            <Progress value={lastEval.teamwork_score} className="h-2" />
                          </div>
                        )}
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="text-sm text-green-800">{lastEval.brief_feedback}</p>
                        </div>
                        {lastEval.strengths?.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-gray-600 mb-1">✅ Strengths</p>
                            {lastEval.strengths.slice(0, 2).map((s, i) => (
                              <p key={i} className="text-xs text-gray-700 mb-1">• {s}</p>
                            ))}
                          </div>
                        )}
                        {lastEval.improvements?.length > 0 && (
                          <div>
                            <p className="text-xs font-medium text-gray-600 mb-1">💡 Improve</p>
                            {lastEval.improvements.slice(0, 2).map((s, i) => (
                              <p key={i} className="text-xs text-gray-700 mb-1">• {s}</p>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}

        {/* ══ RESULTS SCREEN ══ */}
        {interviewComplete && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                Interview Complete!
              </CardTitle>
              <CardDescription>Here's your detailed performance analysis</CardDescription>
            </CardHeader>
            <CardContent>
              {report ? (
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="strengths">Strengths</TabsTrigger>
                    <TabsTrigger value="improvements">Improvements</TabsTrigger>
                    <TabsTrigger value="details">All Questions</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6 mt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader><CardTitle>Final Score</CardTitle></CardHeader>
                        <CardContent>
                          <div className="text-5xl font-bold mb-2 text-green-600">
                            {report.summary.final_score.toFixed(1)}
                            <span className="text-2xl text-gray-400">/100</span>
                          </div>
                          <Progress value={report.summary.final_score} className="h-3 mb-3" />
                          <Badge className={
                            report.summary.final_score >= 80 ? "bg-green-100 text-green-800" :
                            report.summary.final_score >= 65 ? "bg-yellow-100 text-yellow-800" :
                            report.summary.final_score >= 50 ? "bg-orange-100 text-orange-800" :
                            "bg-red-100 text-red-800"}>
                            {report.summary.verdict}
                          </Badge>
                        </CardContent>
                      </Card>
                      <div className="space-y-3">
                        {[
                          { label: "Avg Accuracy",  val: report.summary.avg_correctness },
                          { label: "Avg Relevance", val: report.summary.avg_field_relevance },
                          { label: "Avg Attention", val: report.summary.avg_attention },
                          ...(report.summary.avg_teamwork !== null
                            ? [{ label: "Avg Teamwork", val: report.summary.avg_teamwork! }] : []),
                        ].map(({ label, val }) => (
                          <div key={label}>
                            <div className="flex justify-between mb-1">
                              <span className="text-sm">{label}</span>
                              <span className="text-sm font-medium">{val?.toFixed(1)}%</span>
                            </div>
                            <Progress value={val} className="h-2" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="strengths" className="space-y-3 mt-6">
                    {report.details
                      .flatMap((d: any) => d.eval?.strengths || [])
                      .filter(Boolean)
                      .filter((v, i, a) => a.indexOf(v) === i)
                      .map((s: string, i: number) => (
                        <div key={i} className="flex gap-3 p-4 bg-green-50 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <p>{s}</p>
                        </div>
                      ))}
                  </TabsContent>

                  <TabsContent value="improvements" className="space-y-3 mt-6">
                    {report.details
                      .flatMap((d: any) => d.eval?.improvements || [])
                      .filter(Boolean)
                      .filter((v, i, a) => a.indexOf(v) === i)
                      .map((s: string, i: number) => (
                        <div key={i} className="flex gap-3 p-4 bg-orange-50 rounded-lg">
                          <TrendingUp className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                          <p>{s}</p>
                        </div>
                      ))}
                  </TabsContent>

                  <TabsContent value="details" className="space-y-4 mt-6">
                    {report.details.map((d: any, i: number) => (
                      <Card key={i}>
                        <CardContent className="pt-4 space-y-2">
                          <div className="flex gap-2 items-start">
                            <Badge variant={d.eval.question_type === "technical" ? "default" : "secondary"}>
                              {d.eval.question_type === "technical" ? "🔧 Tech" : "🤝 Behavioral"}
                            </Badge>
                            <p className="text-sm font-medium">{d.question}</p>
                          </div>
                          <p className="text-sm text-gray-600 italic">"{d.answer || "No answer"}"</p>
                          <div className="flex gap-4 text-sm text-gray-500">
                            <span>Accuracy: <strong>{d.eval.correctness_percent}%</strong></span>
                            <span>Stress: <strong>{d.eval.stress_level}%</strong></span>
                            {d.eval.teamwork_score !== null && (
                              <span>Teamwork: <strong>{d.eval.teamwork_score}%</strong></span>
                            )}
                          </div>
                          <p className="text-sm bg-gray-50 p-2 rounded">{d.eval.brief_feedback}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Interview completed but report unavailable.</p>
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <Button className="bg-green-600 hover:bg-green-700" onClick={handleGoBack}>
                  Practice Again
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
