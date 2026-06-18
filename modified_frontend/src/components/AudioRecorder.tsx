import { useState, useRef, useEffect } from "react";

interface AudioRecorderProps {
  onTranscript: (transcript: string) => void;
  questionIndex: number;
  recordSeconds?: number;
}

type RecordingStatus = "idle" | "recording" | "processing" | "done";

interface TranscribeResponse {
  transcript: string;
  success: boolean;
  error?: string;
}

const AudioRecorder = ({
  onTranscript,
  questionIndex,
  recordSeconds = 40,
}: AudioRecorderProps) => {
  const [status, setStatus]         = useState<RecordingStatus>("idle");
  const [timeLeft, setTimeLeft]     = useState<number>(recordSeconds);
  const [transcript, setTranscript] = useState<string>("");
  const [error, setError]           = useState<string>("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef   = useRef<Blob[]>([]);
  const timerRef         = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async (): Promise<void> => {
    setError("");
    setTranscript("");
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        await sendAudioToFlask();
      };

      mediaRecorder.start(1000);
      setStatus("recording");
      setTimeLeft(recordSeconds);

      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            stopRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err) {
      setError("❌ Microphone access denied. Please allow mic permission.");
      setStatus("idle");
    }
  };

  const stopRecording = (): void => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      setStatus("processing");
    }
  };

  const sendAudioToFlask = async (): Promise<void> => {
    try {
      const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      const formData  = new FormData();
      formData.append("audio", audioBlob, "answer.webm");
      formData.append("question_index", String(questionIndex));

      // ✅ الـ URL الصح — بيروح للـ Flask على port 5003
      const response = await fetch("/ai/interview/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        // لو فشل الـ transcribe — نبلغ المستخدم يكتب يدوي
        if (response.status === 422) {
          setError("🎤 Voice transcription unavailable. Please type your answer below.");
          setStatus("idle");
          return;
        }
        throw new Error(`Server error: ${response.status}`);
      }

      const data: TranscribeResponse = await response.json();
      if (!data.success) throw new Error(data.error ?? "Transcription failed");

      setTranscript(data.transcript);
      setStatus("done");
      onTranscript(data.transcript);

    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      setError(`❌ Failed to process audio: ${msg}`);
      setStatus("idle");
    }
  };

  const progress = ((recordSeconds - timeLeft) / recordSeconds) * 100;

  return (
    <div style={styles.container}>
      {status === "idle" && (
        <button style={styles.btnStart} onClick={startRecording}>
          🎙️ Start Recording
        </button>
      )}

      {status === "recording" && (
        <div style={styles.recordingBox}>
          <div style={styles.recIndicator}>
            <span style={styles.recDot} />
            REC — {timeLeft}s remaining
          </div>
          <div style={styles.progressBg}>
            <div style={{ ...styles.progressFill, width: `${progress}%` }} />
          </div>
          <button style={styles.btnStop} onClick={stopRecording}>
            ⏹ Stop Early
          </button>
        </div>
      )}

      {status === "processing" && (
        <div style={styles.processing}>
          <span style={styles.spinner} />
          🔄 Transcribing your answer...
        </div>
      )}

      {status === "done" && transcript && (
        <div style={styles.transcriptBox}>
          <div style={styles.transcriptLabel}>📝 Recorded Answer:</div>
          <div style={styles.transcriptText}>{transcript}</div>
          <button
            style={styles.btnRetry}
            onClick={() => { setStatus("idle"); setTranscript(""); }}
          >
            🔁 Record Again
          </button>
        </div>
      )}

      {error && <div style={styles.error}>{error}</div>}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: "16px", borderRadius: "10px",
    background: "#f0fdf4", border: "1px solid #86efac", marginBottom: "12px",
  },
  btnStart: {
    width: "100%", padding: "12px", fontSize: "15px", fontWeight: "bold",
    background: "#16a34a", color: "white", border: "none",
    borderRadius: "8px", cursor: "pointer",
  },
  btnStop: {
    width: "100%", padding: "10px", fontSize: "14px",
    background: "#dc2626", color: "white", border: "none",
    borderRadius: "8px", cursor: "pointer", marginTop: "8px",
  },
  btnRetry: {
    padding: "8px 16px", fontSize: "13px", background: "#2563eb",
    color: "white", border: "none", borderRadius: "6px",
    cursor: "pointer", marginTop: "8px",
  },
  recordingBox: { display: "flex", flexDirection: "column", gap: "8px" },
  recIndicator: {
    display: "flex", alignItems: "center", gap: "8px",
    color: "#dc2626", fontWeight: "bold", fontSize: "14px",
  },
  recDot: {
    display: "inline-block", width: "10px", height: "10px",
    borderRadius: "50%", background: "#dc2626",
  },
  progressBg: {
    height: "6px", background: "#fca5a5",
    borderRadius: "3px", overflow: "hidden",
  },
  progressFill: {
    height: "100%", background: "#dc2626",
    borderRadius: "3px", transition: "width 0.5s ease",
  },
  processing: { display: "flex", alignItems: "center", gap: "10px", color: "#2563eb", fontSize: "14px" },
  spinner: {
    display: "inline-block", width: "16px", height: "16px",
    border: "2px solid #bfdbfe", borderTop: "2px solid #2563eb",
    borderRadius: "50%",
  },
  transcriptBox: { display: "flex", flexDirection: "column", gap: "6px" },
  transcriptLabel: { color: "#166534", fontSize: "12px", fontWeight: "bold" },
  transcriptText: {
    color: "#14532d", fontSize: "13px", lineHeight: "1.5",
    padding: "8px", background: "#dcfce7",
    borderRadius: "6px", border: "1px solid #86efac",
  },
  error: { color: "#dc2626", fontSize: "12px", marginTop: "6px" },
};

export default AudioRecorder;
