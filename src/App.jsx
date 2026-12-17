import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import { generateQuestions, evaluateAnswers } from "./services/gemini";
import { extractTextFromPDF } from "./services/pdfReader";
import { speakText, stopSpeaking, startListening } from "./utils/speech";
import {
  getHistory,
  saveInterview,
  deleteHistoryItem,
  clearHistory,
} from "./utils/history";
import LandingPage from "./components/LandingPage";
import {
  Sparkles,
  Play,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Award,
  Mic,
  MicOff,
  Volume2,
  Upload,
  Printer,
  Briefcase,
  History,
  Home,
  Clock,
  Trash2,
} from "lucide-react";

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: "easeOut" },
  },
  exit: { opacity: 0, y: -15, scale: 0.98, transition: { duration: 0.2 } },
};

const QUICK_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Python Intern",
  "Full Stack Developer",
  "HR / General Fresher",
];

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function App() {
  const [step, setStep] = useState("home"); // "home" | "setup" | "interview" | "result" | "history"
  const [jobRole, setJobRole] = useState("Frontend Developer");
  const [difficulty, setDifficulty] = useState("Medium");
  const [resumeText, setResumeText] = useState("");
  const [pdfName, setPdfName] = useState("");

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const [result, setResult] = useState(null);
  const [historyList, setHistoryList] = useState(() => getHistory());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Live question timer during interview
  useEffect(() => {
    if (step !== "interview") return;
    setSecondsElapsed(0);
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [step, currentIndex]);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const text = await extractTextFromPDF(file);
      setResumeText(text);
      setPdfName(file.name);
    } catch (err) {
      console.error(err);
      setError("PDF read karne mein problem aayi. Aap text direct paste bhi kar sakte hain.");
    }
  };

  const handleStart = async () => {
    setError("");
    setLoading(true);
    try {
      const qs = await generateQuestions(resumeText, jobRole, difficulty);
      setQuestions(qs);
      setCurrentIndex(0);
      setAnswers([]);
      setCurrentAnswer("");
      setStep("interview");
    } catch (err) {
      console.error(err);
      setError("Questions generate nahi hue. Please 10 sec baad dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    setError("");
    const rec = startListening(
      (spokenText) => {
        setCurrentAnswer((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
      },
      () => setIsListening(false),
      (errMsg) => {
        setError(`Mic issue: ${errMsg}`);
        setIsListening(false);
      }
    );
    if (rec) {
      recognitionRef.current = rec;
      setIsListening(true);
    }
  };

  const handleNext = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    stopSpeaking();

    const updatedAnswers = [
      ...answers,
      {
        question: questions[currentIndex],
        answer: currentAnswer.trim() || "No answer provided.",
      },
    ];
    setAnswers(updatedAnswers);
    setCurrentAnswer("");

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setLoading(true);
      setError("");
      try {
        const evalData = await evaluateAnswers(jobRole, updatedAnswers);
        setResult(evalData);
        const updatedHist = saveInterview({
          jobRole,
          difficulty,
          overallScore: evalData.overallScore,
          technicalScore: evalData.technicalScore,
          communicationScore: evalData.communicationScore,
        });
        setHistoryList(updatedHist);
        setStep("result");
      } catch (err) {
        console.error(err);
        setError("Evaluation mein server busy tha. Please dobara click karein.");
      } finally {
        setLoading(false);
      }
    }
  };

  const goHome = () => {
    stopSpeaking();
    setError("");
    setStep("home");
  };

  const chartData = result
    ? [
        { name: "Overall", score: result.overallScore, color: "#06b6d4" },
        { name: "Technical", score: result.technicalScore, color: "#8b5cf6" },
        { name: "Communication", score: result.communicationScore, color: "#10b981" },
      ]
    : [];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#050814] text-white font-sans overflow-hidden">
      {/* Ambient Background Glow Orbs + Cyber Grid */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-grid-pattern">
        <div className="animate-float-slow absolute -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="animate-float-delayed absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 w-80 h-80 rounded-full bg-teal-500/15 blur-[110px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080e21]/80 backdrop-blur-xl px-4 md:px-8 py-3.5 flex items-center justify-between">
        <button onClick={goHome} className="flex items-center gap-2.5 cursor-pointer text-left">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 shadow-lg shadow-cyan-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base md:text-lg font-bold tracking-tight leading-none">
              AI Smart{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                Interview Coach
              </span>
            </h1>
            <p className="hidden sm:block text-[11px] text-slate-400 mt-0.5">
              Personalized Mock Interview Platform
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-2">
          <button
            onClick={goHome}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
              step === "home"
                ? "bg-white/15 text-white"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Home</span>
          </button>
          <button
            onClick={() => {
              stopSpeaking();
              setError("");
              setStep("setup");
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
              step === "setup"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Start</span>
          </button>
          <button
            onClick={() => {
              stopSpeaking();
              setError("");
              setStep("history");
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer transition ${
              step === "history"
                ? "bg-violet-500/20 text-violet-300 border border-violet-400/30"
                : "text-slate-300 hover:bg-white/10"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
          </button>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error-banner"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-center gap-2.5 text-sm backdrop-blur"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {/* LANDING / HOME PAGE */}
          {step === "home" && (
            <LandingPage
              key="home"
              historyCount={historyList.length}
              onStart={() => setStep("setup")}
              onOpenHistory={() => setStep("history")}
            />
          )}

          {/* SETUP PAGE */}
          {step === "setup" && (
            <motion.div
              key="setup"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6 max-w-4xl mx-auto"
            >
              <div className="text-center">
                <h2 className="text-2xl md:text-4xl font-extrabold">
                  Configure Your Mock Interview
                </h2>
                <p className="text-slate-400 text-sm mt-2">
                  Target role select karein aur optional PDF resume upload karein.
                </p>
              </div>

              <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
                {/* Quick Role Chips */}
                <div className="mb-5">
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    Quick Select Role
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setJobRole(role)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition ${
                          jobRole === role
                            ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                            : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-2">
                      <Briefcase className="w-4 h-4 text-cyan-400" /> Target Job Role
                    </label>
                    <input
                      type="text"
                      value={jobRole}
                      onChange={(e) => setJobRole(e.target.value)}
                      placeholder="e.g., Web Developer, Python Intern"
                      className="w-full px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-200 mb-2">
                      Difficulty Level
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm transition"
                    >
                      <option value="Easy">Easy (Fresher / Beginner)</option>
                      <option value="Medium">Medium (Intermediate)</option>
                      <option value="Hard">Hard (Advanced)</option>
                    </select>
                  </div>
                </div>

                <div className="mb-5">
                  <motion.label
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full py-4 px-4 rounded-2xl border border-dashed border-cyan-400/40 bg-cyan-500/5 hover:bg-cyan-500/10 cursor-pointer text-sm text-cyan-300 transition"
                  >
                    <Upload className="w-5 h-5" />
                    <span className="font-medium">
                      {pdfName ? `Uploaded: ${pdfName}` : "Upload Resume (PDF) — Optional"}
                    </span>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                  </motion.label>
                </div>

                <div className="mb-7">
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Resume Skills / Summary (Optional)
                  </label>
                  <textarea
                    rows={4}
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="PDF upload karne par text auto-fill ho jayega, ya khud skills/projects paste karein..."
                    className="w-full px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm resize-none transition"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={handleStart}
                  disabled={loading || !jobRole.trim()}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814] font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Start Interview Now
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* INTERVIEW ROOM */}
          {step === "interview" && (
            <motion.div
              key="interview"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-4xl mx-auto bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-4">
                <span className="font-semibold text-cyan-400 tracking-wide uppercase">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-slate-200 font-mono">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    {formatTime(secondsElapsed)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/25 text-violet-200">
                    {jobRole} • {difficulty}
                  </span>
                </div>
              </div>

              <div className="w-full bg-white/10 h-2 rounded-full mb-7 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="bg-gradient-to-r from-cyan-400 to-violet-500 h-full rounded-full"
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start justify-between gap-4 mb-6"
                >
                  <h2 className="text-xl md:text-2xl font-semibold leading-snug">
                    {questions[currentIndex]}
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => speakText(questions[currentIndex])}
                    title="Listen Question"
                    className="shrink-0 p-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/25 text-cyan-300 cursor-pointer transition"
                  >
                    <Volume2 className="w-5 h-5" />
                  </motion.button>
                </motion.div>
              </AnimatePresence>

              <textarea
                rows={6}
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Apna answer type karein ya neeche Mic button dabakar bolein..."
                className="w-full px-4 py-3.5 rounded-2xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm mb-5 resize-none transition"
              />

              <div className="flex flex-col sm:flex-row gap-3">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={toggleMic}
                  type="button"
                  className={`px-6 py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                    isListening
                      ? "bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/30 animate-pulse"
                      : "bg-white/5 hover:bg-white/10 text-cyan-300 border border-cyan-400/30"
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Speak Answer
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNext}
                  disabled={loading}
                  className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814] font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Evaluating Answers...
                    </>
                  ) : currentIndex + 1 === questions.length ? (
                    <>
                      <Award className="w-5 h-5" />
                      Finish & View Score Card
                    </>
                  ) : (
                    <>
                      Next Question
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* RESULT & ANALYTICS */}
          {step === "result" && result && (
            <motion.div
              key="result"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6 max-w-4xl mx-auto"
            >
              <div className="print-card bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl p-6 md:p-8 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold">Interview Score Card</h2>
                    <p className="text-sm text-slate-400 mt-0.5">
                      {jobRole} • {difficulty} Level
                    </p>
                  </div>
                  <div className="no-print flex items-center gap-2">
                    <button
                      onClick={() => window.print()}
                      className="px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 text-sm font-medium flex items-center gap-2 cursor-pointer transition"
                    >
                      <Printer className="w-4 h-4" />
                      Print / PDF
                    </button>
                    <button
                      onClick={() => setStep("setup")}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium flex items-center gap-2 cursor-pointer transition"
                    >
                      <RotateCcw className="w-4 h-4" />
                      New
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-7">
                  <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-cyan-500/30 text-center">
                    <div className="text-3xl md:text-4xl font-extrabold text-cyan-400">
                      {result.overallScore}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">Overall Score</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-violet-500/30 text-center">
                    <div className="text-3xl md:text-4xl font-extrabold text-violet-400">
                      {result.technicalScore}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">Technical</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#070d1d]/80 border border-emerald-500/30 text-center">
                    <div className="text-3xl md:text-4xl font-extrabold text-emerald-400">
                      {result.communicationScore}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1">Communication</div>
                  </div>
                </div>

                <div className="h-52 w-full mb-7 p-4 rounded-2xl bg-[#070d1d]/70 border border-white/10">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "10px",
                          color: "#fff",
                        }}
                      />
                      <Bar dataKey="score" radius={[8, 8, 0, 0]} barSize={46}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                    <h3 className="text-sm font-semibold text-emerald-400 mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Strengths
                    </h3>
                    <ul className="text-sm text-slate-200 list-disc pl-5 space-y-1">
                      {result.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                    <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Areas to Improve
                    </h3>
                    <ul className="text-sm text-slate-200 list-disc pl-5 space-y-1">
                      {result.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold px-1">Detailed Question Feedback</h3>
                {result.feedback.map((item, idx) => (
                  <div
                    key={idx}
                    className="print-card bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-semibold text-sm md:text-base">
                        Q{idx + 1}. {item.question}
                      </p>
                      <span className="shrink-0 text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/20">
                        {item.score}/10
                      </span>
                    </div>
                    <div className="text-xs md:text-sm text-slate-300 bg-[#070d1d]/80 p-3.5 rounded-xl border border-white/5">
                      <span className="font-semibold text-slate-200">Your Answer: </span>
                      {item.userAnswer}
                    </div>
                    <div className="text-xs md:text-sm text-emerald-100 bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl">
                      <span className="font-semibold text-emerald-400">Better Sample Answer: </span>
                      {item.betterAnswer}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* HISTORY DASHBOARD */}
          {step === "history" && (
            <motion.div
              key="history"
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6 max-w-4xl mx-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold">Interview History</h2>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Aapke pichle completed mock interviews ke scores
                  </p>
                </div>
                {historyList.length > 0 && (
                  <button
                    onClick={() => setHistoryList(clearHistory())}
                    className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear All
                  </button>
                )}
              </div>

              {historyList.length === 0 ? (
                <div className="p-12 rounded-3xl bg-white/[0.04] border border-white/10 text-center space-y-4">
                  <History className="w-10 h-10 text-slate-500 mx-auto" />
                  <p className="text-slate-400 text-sm">
                    Abhi tak koi interview record nahi hai. Apna pehla mock interview start karein!
                  </p>
                  <button
                    onClick={() => setStep("setup")}
                    className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#050814] font-bold text-sm cursor-pointer transition"
                  >
                    Start Interview
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {historyList.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-base">{item.jobRole}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {item.difficulty} Level • {item.date}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-bold border border-cyan-400/20">
                          Overall: {item.overallScore}%
                        </span>
                        <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-violet-500/15 text-violet-300 text-xs font-medium">
                          Tech: {item.technicalScore}%
                        </span>
                        <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-medium">
                          Comm: {item.communicationScore}%
                        </span>
                        <button
                          onClick={() => setHistoryList(deleteHistoryItem(item.id))}
                          title="Delete entry"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="no-print border-t border-white/10 bg-[#080e21]/60 py-5 px-4 text-center text-xs text-slate-400">
        AI-Based Smart Interview Coach • Developed by{" "}
        <span className="text-slate-200 font-medium">
          Sanskaar Bandebuche, Yogita Samargade, Ayushi Parbate & Vaishnavi Parbate
        </span>
      </footer>
    </div>
  );
}