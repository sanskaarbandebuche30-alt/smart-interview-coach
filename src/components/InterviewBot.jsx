import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  User,
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Volume2,
  Loader2,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
} from "lucide-react";
import { evaluateLiveAnswer } from "../services/gemini";
import { speakText, stopSpeaking, startListening } from "../utils/speech";

function formatCallTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function InterviewBot({
  jobRole = "Frontend Developer",
  difficulty = "Medium",
  companyStyle = "General Tech",
}) {
  const [callStarted, setCallStarted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [status, setStatus] = useState("idle"); // "idle" | "speaking" | "listening" | "thinking"
  const [seconds, setSeconds] = useState(0);

  const [currentQuestion, setCurrentQuestion] = useState(
    `Namaste! Welcome to your ${jobRole} interview. Let's begin. Please tell me about yourself and your strongest project.`
  );
  const [askedQuestions, setAskedQuestions] = useState([
    `Namaste! Welcome to your ${jobRole} interview. Let's begin. Please tell me about yourself and your strongest project.`,
  ]);
  const [textAnswer, setTextAnswer] = useState("");
  const [latestFeedback, setLatestFeedback] = useState(null);
  const [scoresHistory, setScoresHistory] = useState([]);
  const [error, setError] = useState("");

  // Optional live webcam for real interview feel
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recRef = useRef(null);

  // Call timer
  useEffect(() => {
    if (!callStarted || callEnded) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [callStarted, callEnded]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      recRef.current?.stop();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const toggleCamera = async () => {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraOn(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
    } catch {
      setError("Camera permission nahi mili. Aap bina camera ke bhi interview de sakte hain.");
    }
  };

  const speakQuestion = (text) => {
    setStatus("speaking");
    speakText(text);
    const estimatedMs = Math.max(2500, Math.min(9000, text.length * 65));
    setTimeout(() => {
      setStatus((prev) => (prev === "speaking" ? "idle" : prev));
    }, estimatedMs);
  };

  const handleStartCall = () => {
    setError("");
    setCallEnded(false);
    setCallStarted(true);
    setSeconds(0);
    speakQuestion(currentQuestion);
  };

  const handleEndCall = () => {
    stopSpeaking();
    recRef.current?.stop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
    setStatus("idle");
    setCallEnded(true);
  };

  const handleMicToggle = () => {
    if (status === "listening") {
      recRef.current?.stop();
      setStatus("idle");
      return;
    }
    if (status === "thinking") return;

    setError("");
    stopSpeaking();
    setStatus("listening");

    const rec = startListening(
      async (spokenAnswer) => {
        recRef.current?.stop();
        if (!spokenAnswer.trim()) {
          setStatus("idle");
          return;
        }
        await processAnswer(spokenAnswer.trim());
      },
      () => {
        setStatus((prev) => (prev === "listening" ? "idle" : prev));
      },
      (errMsg) => {
        setError(`Mic issue: ${errMsg}`);
        setStatus("idle");
      }
    );

    if (rec) {
      recRef.current = rec;
    } else {
      setStatus("idle");
    }
  };

  // Text answer submit handler
  const handleTextSubmit = async (e) => {
    e?.preventDefault();
    const cleaned = textAnswer.trim();
    if (!cleaned || status === "thinking") return;

    if (status === "listening") {
      recRef.current?.stop();
    }
    stopSpeaking();
    setTextAnswer("");
    await processAnswer(cleaned);
  };

  // Common processor for both Voice & Text answers
  const processAnswer = async (answerText) => {
    setStatus("thinking");
    setError("");
    try {
      const res = await evaluateLiveAnswer({
        jobRole,
        difficulty,
        companyStyle,
        question: currentQuestion,
        answer: answerText,
        askedQuestions,
      });

      setLatestFeedback(res);
      setScoresHistory((prev) => [
        ...prev,
        { comm: res.communicationScore, tech: res.technicalScore },
      ]);
      setCurrentQuestion(res.nextQuestion);
      setAskedQuestions((prev) => [...prev, res.nextQuestion]);

      // AI always replies in Voice
      const voiceReply = `${res.clarityFeedback} Next question: ${res.nextQuestion}`;
      speakQuestion(voiceReply);
    } catch (err) {
      console.error(err);
      setError("Network busy tha. Please dobara Mic se bolein ya Text send karein.");
      setStatus("idle");
    }
  };

  const avgComm =
    scoresHistory.length > 0
      ? Math.round(
          scoresHistory.reduce((sum, x) => sum + (Number(x.comm) || 0), 0) /
            scoresHistory.length
        )
      : 0;

  const avgTech =
    scoresHistory.length > 0
      ? Math.round(
          scoresHistory.reduce((sum, x) => sum + (Number(x.tech) || 0), 0) /
            scoresHistory.length
        )
      : 0;

  // PRE-CALL SCREEN
  if (!callStarted && !callEnded) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto p-8 md:p-12 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 text-center space-y-6"
      >
        <div className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-2xl shadow-cyan-500/30">
          <Bot className="w-11 h-11 text-white" />
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-400 border-4 border-[#050814]" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            Live AI Voice Interview (Voice + Text Input)
          </span>
          <h2 className="text-2xl md:text-4xl font-extrabold">
            Ready to Join the Call?
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            {jobRole} • {difficulty} • {companyStyle}. AI bot voice mein sawal puchegi — aap bolkar (Voice) ya type karke (Text) answer de sakte hain.
          </p>
        </div>

        <button
          onClick={handleStartCall}
          className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-[#050814] font-extrabold text-sm md:text-base shadow-xl shadow-emerald-500/25 cursor-pointer transition"
        >
          Join Live Interview Now
        </button>
      </motion.div>
    );
  }

  // POST-CALL SUMMARY
  if (callEnded) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto p-8 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 text-center space-y-6"
      >
        <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold">Interview Call Ended</h2>
          <p className="text-slate-400 text-sm mt-1">
            Duration: {formatCallTime(seconds)} • Questions Answered: {scoresHistory.length}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-cyan-500/30">
            <div className="text-3xl font-extrabold text-cyan-400">{avgComm}%</div>
            <div className="text-xs text-slate-400 mt-1">Avg Communication</div>
          </div>
          <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-violet-500/30">
            <div className="text-3xl font-extrabold text-violet-400">{avgTech}%</div>
            <div className="text-xs text-slate-400 mt-1">Avg Technical</div>
          </div>
        </div>

        <button
          onClick={() => {
            setScoresHistory([]);
            setLatestFeedback(null);
            setTextAnswer("");
            setCallEnded(false);
            setCallStarted(false);
          }}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-bold text-sm cursor-pointer"
        >
          Start New Call
        </button>
      </motion.div>
    );
  }

  // LIVE VIDEO/VOICE INTERVIEW CALL UI
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto rounded-3xl bg-[#070d1d]/90 border border-white/10 shadow-2xl overflow-hidden flex flex-col"
    >
      {/* Call Top Status Bar */}
      <div className="px-5 py-3.5 border-b border-white/10 bg-[#080e21]/90 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="font-bold text-white">Live Interview</span>
          <span className="hidden sm:inline text-slate-400">
            • {jobRole} ({difficulty})
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 font-mono text-slate-200 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            {formatCallTime(seconds)}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            Q{askedQuestions.length}
          </span>
        </div>
      </div>

      {/* Main Video Tiles Stage */}
      <div className="relative p-5 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-5 min-h-[360px] items-center">
        {/* AI Interviewer Tile */}
        <div className="relative h-72 md:h-80 rounded-2xl bg-gradient-to-br from-[#0f172a] to-[#081229] border border-cyan-500/25 flex flex-col items-center justify-center gap-4 overflow-hidden">
          {status === "speaking" && (
            <motion.div
              animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0.15, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="absolute w-40 h-40 rounded-full bg-cyan-400/25 blur-xl"
            />
          )}

          <div
            className={`relative z-10 w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-2xl transition ${
              status === "speaking" ? "ring-4 ring-cyan-400/50 scale-105" : ""
            }`}
          >
            <Bot className="w-12 h-12 text-white" />
          </div>

          <div className="relative z-10 text-center space-y-1">
            <p className="font-bold text-white text-sm">AI Interviewer</p>
            <p className="text-xs font-medium text-cyan-300">
              {status === "speaking"
                ? "Speaking..."
                : status === "thinking"
                ? "Evaluating your answer..."
                : status === "listening"
                ? "Listening to you..."
                : "Waiting for your answer (Voice or Text)"}
            </p>
          </div>

          {status === "speaking" && (
            <div className="flex items-end gap-1 h-5">
              {[0.4, 1, 0.6, 0.9, 0.5].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{ height: ["6px", `${h * 20}px`, "6px"] }}
                  transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.1 }}
                  className="w-1 rounded-full bg-cyan-400"
                />
              ))}
            </div>
          )}
        </div>

        {/* Candidate Tile */}
        <div className="relative h-72 md:h-80 rounded-2xl bg-[#0b1326] border border-white/10 flex flex-col items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
              cameraOn ? "opacity-100" : "opacity-0"
            }`}
          />

          {!cameraOn && (
            <div className="flex flex-col items-center gap-3 z-10">
              <div
                className={`w-24 h-24 rounded-full bg-white/10 border flex items-center justify-center transition ${
                  status === "listening"
                    ? "border-emerald-400 ring-4 ring-emerald-400/40 scale-105"
                    : "border-white/15"
                }`}
              >
                <User className="w-11 h-11 text-slate-300" />
              </div>
              <p className="text-sm font-semibold text-white">You (Candidate)</p>
              <p className="text-xs text-slate-400">
                {status === "listening" ? "Mic is ON — speak clearly" : "Camera Off"}
              </p>
            </div>
          )}

          {status === "listening" && (
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-500/90 text-[#050814] font-bold text-[11px] flex items-center gap-1 animate-pulse">
              <Mic className="w-3 h-3" /> Listening
            </span>
          )}
        </div>
      </div>

      {/* Unobtrusive Live Score Strip */}
      <AnimatePresence>
        {latestFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-5 mb-3 px-4 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-400/25 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="text-cyan-200 font-semibold">
              Last Answer — Communication: {latestFeedback.communicationScore}% • Tech:{" "}
              {latestFeedback.technicalScore}%
            </span>
            <span className="text-amber-200">Tip: {latestFeedback.quickTip}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="mx-5 mb-3 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2">
          {error}
        </p>
      )}

      {/* Optional Text Answer Input Bar */}
      <form
        onSubmit={handleTextSubmit}
        className="mx-5 mb-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={textAnswer}
          onChange={(e) => setTextAnswer(e.target.value)}
          disabled={status === "thinking"}
          placeholder="Type your answer here (ya neeche Mic button se bolein)..."
          className="flex-1 px-4 py-3 rounded-xl bg-[#050814]/90 border border-white/10 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-slate-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === "thinking" || !textAnswer.trim()}
          className="px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>

      {/* Bottom Video-Call Control Bar */}
      <div className="px-5 py-4 border-t border-white/10 bg-[#080e21]/95 flex items-center justify-center gap-3 md:gap-5">
        <button
          onClick={() => speakQuestion(currentQuestion)}
          disabled={status === "thinking"}
          title="Repeat Question"
          className="p-3.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer transition disabled:opacity-50"
        >
          <Volume2 className="w-5 h-5" />
        </button>

        <button
          onClick={handleMicToggle}
          disabled={status === "thinking"}
          title={status === "listening" ? "Stop & Submit Answer" : "Speak Answer"}
          className={`px-7 py-4 rounded-full font-bold text-sm flex items-center gap-2 shadow-xl cursor-pointer transition disabled:opacity-50 ${
            status === "listening"
              ? "bg-emerald-500 hover:bg-emerald-400 text-[#050814] ring-4 ring-emerald-400/40 animate-pulse"
              : "bg-cyan-500 hover:bg-cyan-400 text-[#050814]"
          }`}
        >
          {status === "thinking" ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Checking...
            </>
          ) : status === "listening" ? (
            <>
              <MicOff className="w-5 h-5" />
              Stop & Send
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              Speak Answer
            </>
          )}
        </button>

        <button
          onClick={toggleCamera}
          title={cameraOn ? "Turn Camera Off" : "Turn Camera On"}
          className={`p-3.5 rounded-full cursor-pointer transition ${
            cameraOn
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/40"
              : "bg-white/10 hover:bg-white/20 text-slate-200"
          }`}
        >
          {cameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          onClick={handleEndCall}
          title="End Interview"
          className="p-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/30 cursor-pointer transition"
        >
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}