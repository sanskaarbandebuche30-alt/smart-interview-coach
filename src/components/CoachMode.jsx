import React, { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Gauge,
  Volume2,
  BookOpen,
} from "lucide-react";

const COACH_QUESTIONS = [
  {
    id: 1,
    role: "General / HR",
    question: "Tell me about a time you faced a difficult challenge in a project and how you solved it.",
    hint: "Use the STAR method: Situation (what happened), Task (your responsibility), Action (steps you took), and Result (what improved).",
    idealAnswer:
      "During our final-year project, our Firebase login failed on the live Vercel URL. As the lead, I checked the browser console, found an unauthorized domain error, added our Vercel domain inside Firebase Auth settings, and re-tested. This fixed the login issue before our demo and made our deployment stable.",
    keywords: ["problem", "action", "result", "fixed", "team", "project"],
  },
  {
    id: 2,
    role: "Frontend / React",
    question: "What is the difference between state and props in React?",
    hint: "Explain who owns the data, whether it can be changed (mutable vs immutable), and give one simple example.",
    idealAnswer:
      "Props are read-only inputs passed from a parent component to a child component, similar to function arguments. State is local, mutable data managed inside a component that triggers a re-render whenever it changes using hooks like useState. For example, a button's label can be a prop, while a counter's value is state.",
    keywords: ["parent", "child", "immutable", "read-only", "mutable", "re-render", "usestate"],
  },
  {
    id: 3,
    role: "Backend / Database",
    question: "Why would you choose Firebase Firestore over a traditional SQL database for a student project?",
    hint: "Mention NoSQL structure, real-time sync, easy setup with Google Auth, and scaling.",
    idealAnswer:
      "Firestore is a serverless NoSQL document database that integrates seamlessly with Firebase Authentication and offers real-time data syncing out of the box. For a student web app built with React and Vite, it eliminates the need to host a separate backend server, speeds up development, and scales automatically.",
    keywords: ["nosql", "real-time", "serverless", "sync", "auth", "scale"],
  },
  {
    id: 4,
    role: "HR / Behavioral",
    question: "Why should we hire you as a fresher?",
    hint: "Combine 2–3 strengths: fast learner, hands-on project experience, and eagerness to contribute to the team.",
    idealAnswer:
      "As a final-year IT student, I bring strong fundamentals in React, JavaScript, and cloud tools, backed by a live deployed capstone project. I learn new technologies quickly, work well in a team, and am eager to apply my practical skills to contribute effectively to your organization from day one.",
    keywords: ["project", "learn", "team", "skills", "contribute", "fundamentals"],
  },
];

const FILLER_WORDS = ["um", "uh", "like", "basically", "actually", "literally", "matlab", "er", "ah"];

export default function CoachMode() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const currentQ = COACH_QUESTIONS[index];

  // Timer for WPM calculation
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive]);

  // Text-to-Speech (Read question aloud)
  const speakQuestion = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentQ.question);
    utter.lang = "en-IN";
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  };

  // Speech-to-Text (Microphone input)
  const toggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is best supported in Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTimerActive(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + " ";
        }
      }
      if (finalTranscript) {
        setAnswer((prev) => (prev + " " + finalTranscript).trimStart());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setTimerActive(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setTimerActive(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setTimerActive(true);
  };

  // Analyze Answer (Filler words, WPM, Keywords, Coach Tips)
  const evaluateAnswer = () => {
    const trimmed = answer.trim();
    if (!trimmed) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTimerActive(false);
    }

    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const lowerText = trimmed.toLowerCase();

    // Filler word count
    let fillerCount = 0;
    const foundFillers = [];
    FILLER_WORDS.forEach((fw) => {
      const regex = new RegExp(`\\b${fw}\\b`, "gi");
      const matches = lowerText.match(regex);
      if (matches) {
        fillerCount += matches.length;
        foundFillers.push(`${fw} (${matches.length})`);
      }
    });

    // WPM (Words Per Minute)
    const minutes = elapsedSec > 5 ? elapsedSec / 60 : Math.max(wordCount / 130, 0.25);
    const wpm = Math.round(wordCount / minutes);

    // Keyword match score
    const matchedKeywords = currentQ.keywords.filter((k) => lowerText.includes(k));
    const keywordPct = Math.round((matchedKeywords.length / currentQ.keywords.length) * 100);

    // Overall coaching score
    let score = Math.min(100, Math.round(keywordPct * 0.65 + (wordCount >= 25 ? 25 : (wordCount / 25) * 25) + (fillerCount <= 1 ? 10 : Math.max(0, 10 - fillerCount * 2))));

    let paceTip = "Good speaking pace (clear and confident).";
    if (wpm > 165) paceTip = "Slightly fast — pause briefly between points for clarity.";
    if (wpm < 95 && elapsedSec > 10) paceTip = "A bit slow — practice speaking with smoother flow.";

    const tips = [];
    if (wordCount < 20) tips.push("Expand your answer to at least 25–40 words with a concrete example.");
    if (fillerCount > 0) tips.push(`Reduce filler words detected: ${foundFillers.join(", ")}.`);
    if (matchedKeywords.length < currentQ.keywords.length) {
      const missing = currentQ.keywords.filter((k) => !lowerText.includes(k)).slice(0, 3);
      tips.push(`Try including key terms like: ${missing.join(", ")}.`);
    }
    if (tips.length === 0) tips.push("Strong answer! Clear structure, relevant keywords, and minimal fillers.");

    setFeedback({
      score,
      wordCount,
      wpm,
      paceTip,
      fillerCount,
      foundFillers,
      tips,
    });
  };

  const handleRetry = () => {
    setAnswer("");
    setFeedback(null);
    setElapsedSec(0);
    setShowHint(true);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % COACH_QUESTIONS.length);
    setAnswer("");
    setFeedback(null);
    setShowHint(false);
    setElapsedSec(0);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 text-white">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Interactive AI Coach Mode
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Practice with Real-Time Coaching
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Get hints, track filler words & speaking speed (WPM), compare with ideal answers, and retry.
          </p>
        </div>
        <div className="text-sm text-slate-300 bg-white/5 border border-white/10 px-4 py-2 rounded-xl self-start">
          Question <span className="font-bold text-white">{index + 1}</span> / {COACH_QUESTIONS.length}
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 mb-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs uppercase tracking-wider font-semibold text-violet-300 bg-violet-500/15 border border-violet-500/30 px-2.5 py-1 rounded-md">
            {currentQ.role}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={speakQuestion}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
            >
              <Volume2 className="w-3.5 h-3.5" /> Listen
            </button>
            <button
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition"
            >
              <Lightbulb className="w-3.5 h-3.5" /> {showHint ? "Hide Hint" : "Show Coach Hint"}
            </button>
          </div>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold leading-relaxed">
          {currentQ.question}
        </h2>

        {showHint && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-100 text-sm">
            <strong className="text-amber-300">Coach Hint:</strong> {currentQ.hint}
          </div>
        )}
      </div>

      {/* Answer Input Card */}
      <div className="rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-6 mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-slate-200">Your Answer (Voice or Text)</label>
          <span className="text-xs text-slate-400">
            Timer: {elapsedSec}s {isListening && "• Listening..."}
          </span>
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={5}
          placeholder="Click 'Speak Answer' to talk or type your answer here..."
          className="w-full rounded-xl bg-slate-900/70 border border-white/10 p-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 resize-none"
        />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            onClick={toggleMic}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              isListening
                ? "bg-rose-500 hover:bg-rose-600 text-white"
                : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {isListening ? "Stop Mic" : "Speak Answer"}
          </button>

          <button
            onClick={evaluateAnswer}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-violet-600 hover:opacity-90 text-white transition"
          >
            <Sparkles className="w-4 h-4" /> Analyze with Coach
          </button>

          {feedback && (
            <>
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-500/20 text-amber-200 border border-amber-500/30 hover:bg-amber-500/30 transition"
              >
                <RotateCcw className="w-4 h-4" /> Retry Answer
              </button>
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 hover:bg-emerald-500/30 transition ml-auto"
              >
                Next Question <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Coach Feedback Panel */}
      {feedback && (
        <div className="space-y-5">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs text-slate-400 mb-1">Coach Score</div>
              <div className="text-3xl font-bold text-cyan-300">{feedback.score}%</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <Gauge className="w-3.5 h-3.5" /> Speaking Speed
              </div>
              <div className="text-2xl font-bold text-white">{feedback.wpm} WPM</div>
              <div className="text-xs text-slate-300 mt-1">{feedback.paceTip}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Filler Words
              </div>
              <div className={`text-2xl font-bold ${feedback.fillerCount > 2 ? "text-amber-300" : "text-emerald-300"}`}>
                {feedback.fillerCount}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {feedback.foundFillers.length > 0 ? feedback.foundFillers.join(", ") : "Clean delivery!"}
              </div>
            </div>
          </div>

          {/* Coaching Tips */}
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Actionable Coach Feedback
            </h3>
            <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
              {feedback.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>

          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-2">
                Your Answer ({feedback.wordCount} words)
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed">{answer}</p>
            </div>
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-5">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-emerald-300 flex items-center gap-1.5 mb-2">
                <BookOpen className="w-3.5 h-3.5" /> Ideal Coach Answer
              </h4>
              <p className="text-sm text-emerald-50 leading-relaxed">{currentQ.idealAnswer}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}