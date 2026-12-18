import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Sparkles,
  Loader2,
  CheckCircle2,
  XCircle,
  Trash2,
  HelpCircle,
  Lightbulb,
  BookmarkCheck,
  Award,
  Layers,
  MapPin,
  MessageSquare,
  RotateCw,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Bot,
  User,
} from "lucide-react";
import {
  generateStudyNotes,
  generateQuiz,
  generateFlashcards,
  generateStudyRoadmap,
  solveDoubt,
  chatWithTutor,
} from "../services/gemini";
import { speakText, stopSpeaking, startListening } from "../utils/speech";
import { db } from "../services/firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";

const QUICK_CHAT_PROMPTS = [
  "DBMS Normalization kya hota hai?",
  "Explain React useState vs useEffect",
  "Java OOPs ke 4 pillars short mein batao",
  "Viva mein confidence kaise badhayein?",
];

export default function StudentHub({ user }) {
  const [topic, setTopic] = useState("");
  const [activeTab, setActiveTab] = useState("chatbot"); // "chatbot" | "notes" | "quiz" | "flashcards" | "roadmap" | "doubt" | "saved"
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // AI Voice Chatbot state
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "ai",
      text: "Hi! Main aapka AI Voice Tutor hoon. Koi bhi study, coding ya exam doubt type karein ya Mic dabakar poochhein — main text aur voice dono mein jawab dunga.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  // Notes state
  const [notes, setNotes] = useState(null);
  const [savedNotes, setSavedNotes] = useState([]);

  // Quiz state
  const [quiz, setQuiz] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Flashcards state
  const [flashcards, setFlashcards] = useState([]);
  const [flippedCards, setFlippedCards] = useState({});

  // Roadmap state
  const [roadmapDays, setRoadmapDays] = useState(7);
  const [roadmap, setRoadmap] = useState([]);
  const [checkedTasks, setCheckedTasks] = useState({});

  // Doubt solver state
  const [doubtInput, setDoubtInput] = useState("");
  const [doubtMode, setDoubtMode] = useState("Simple");
  const [doubtAnswer, setDoubtAnswer] = useState("");

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeTab === "chatbot") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  // Stop speech when leaving StudentHub
  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  // Load saved notes from Firestore when user logs in
  useEffect(() => {
    if (!user) {
      setSavedNotes([]);
      return;
    }
    const fetchNotes = async () => {
      try {
        const q = query(
          collection(db, "student_notes"),
          where("uid", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        setSavedNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Error loading notes:", err);
      }
    };
    fetchNotes();
  }, [user]);

  const handleSendChat = async (customText) => {
    const queryText = (customText ?? chatInput).trim();
    if (!queryText || loading) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      text: queryText,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setChatInput("");
    setError("");
    setLoading(true);
    setActiveTab("chatbot");

    try {
      const replyText = await chatWithTutor(queryText, nextHistory);
      const aiMsg = {
        id: `a-${Date.now()}`,
        role: "ai",
        text: replyText.trim(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      if (autoSpeak) {
        setSpeakingMsgId(aiMsg.id);
        speakText(aiMsg.text);
      }
    } catch (err) {
      console.error(err);
      setError("AI Tutor abhi busy hai. Please thodi der baad dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const toggleChatMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    setError("");
    stopSpeaking();
    const rec = startListening(
      (spokenText) => {
        setChatInput((prev) => (prev ? `${prev} ${spokenText}` : spokenText));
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

  const handleSpeakMessage = (msg) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    stopSpeaking();
    setSpeakingMsgId(msg.id);
    speakText(msg.text);
  };

  const handleClearChat = () => {
    stopSpeaking();
    setSpeakingMsgId(null);
    setMessages([
      {
        id: "welcome-reset",
        role: "ai",
        text: "Chat clear ho gayi! Ab aap apna naya sawal type ya voice se poochh sakte hain.",
      },
    ]);
  };

  const handleGenerateNotes = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setActiveTab("notes");
    try {
      const data = await generateStudyNotes(topic.trim());
      setNotes(data);
    } catch (err) {
      console.error(err);
      setError("Notes generate karne mein error aaya. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    if (!notes || !user) {
      setError("Notes save karne ke liye pehle Google se Login karein.");
      return;
    }
    try {
      const docRef = await addDoc(collection(db, "student_notes"), {
        uid: user.uid,
        title: notes.title,
        summary: notes.summary,
        keyPoints: notes.keyPoints,
        example: notes.example,
        vivaTips: notes.vivaTips,
        createdAt: Date.now(),
      });
      setSavedNotes((prev) => [
        { id: docRef.id, ...notes, createdAt: Date.now() },
        ...prev,
      ]);
    } catch (err) {
      console.error(err);
      setError("Note save nahi hua. Firestore rules check karein.");
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await deleteDoc(doc(db, "student_notes", id));
      setSavedNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setQuiz([]);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setActiveTab("quiz");
    try {
      const data = await generateQuiz(topic.trim());
      setQuiz(data);
    } catch (err) {
      console.error(err);
      setError("Quiz generate karne mein error aaya. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setFlashcards([]);
    setFlippedCards({});
    setActiveTab("flashcards");
    try {
      const data = await generateFlashcards(topic.trim());
      setFlashcards(data);
    } catch (err) {
      console.error(err);
      setError("Flashcards generate nahi hue. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    setRoadmap([]);
    setCheckedTasks({});
    setActiveTab("roadmap");
    try {
      const data = await generateStudyRoadmap(topic.trim(), roadmapDays);
      setRoadmap(data);
    } catch (err) {
      console.error(err);
      setError("Roadmap generate nahi hua. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleSolveDoubt = async () => {
    if (!doubtInput.trim()) return;
    setLoading(true);
    setError("");
    setDoubtAnswer("");
    try {
      const ans = await solveDoubt(doubtInput.trim(), doubtMode);
      setDoubtAnswer(ans);
    } catch (err) {
      console.error(err);
      setError("Doubt solve karne mein problem aayi. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const quizScore = quiz.reduce((acc, q, idx) => {
    return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const totalRoadmapTasks = roadmap.reduce(
    (sum, d) => sum + (d.tasks?.length || 0),
    0
  );
  const completedRoadmapTasks = Object.values(checkedTasks).filter(Boolean).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/15 border border-violet-400/30 text-violet-300">
          <Sparkles className="w-3.5 h-3.5" />
          AI Student Hub v3.0 • Voice & Text Tutor
        </span>
        <h2 className="text-2xl md:text-4xl font-extrabold">
          Smart Notes, Quiz, Roadmap & Voice Chatbot
        </h2>
        <p className="text-slate-400 text-sm">
          Bolkar ya type karke sawal poochhein — text + voice mein turant explanation paayein.
        </p>
      </div>

      {/* Topic Input + Action Tabs */}
      <div className="p-5 md:p-6 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic likhein Notes/Quiz/Flashcards/Roadmap ke liye (e.g., DBMS Normalization)"
            className="flex-1 px-4 py-3 rounded-2xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm"
          />
          <select
            value={roadmapDays}
            onChange={(e) => setRoadmapDays(Number(e.target.value))}
            title="Study Roadmap Days"
            className="px-4 py-3 rounded-2xl bg-[#070d1d]/90 border border-white/10 text-xs font-semibold text-slate-200 focus:outline-none"
          >
            <option value={3}>3 Days Plan</option>
            <option value={7}>7 Days Plan</option>
            <option value={14}>14 Days Plan</option>
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          <button
            onClick={() => setActiveTab("chatbot")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition border ${
              activeTab === "chatbot"
                ? "bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] border-transparent"
                : "bg-white/5 border-white/10 text-cyan-300 hover:bg-white/10"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            AI Chatbot
          </button>

          <button
            onClick={handleGenerateNotes}
            disabled={loading || !topic.trim()}
            className="py-2.5 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
          >
            {loading && activeTab === "notes" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <BookOpen className="w-3.5 h-3.5" />
            )}
            Notes
          </button>

          <button
            onClick={handleGenerateQuiz}
            disabled={loading || !topic.trim()}
            className="py-2.5 px-3 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/30 text-violet-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
          >
            {loading && activeTab === "quiz" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <HelpCircle className="w-3.5 h-3.5" />
            )}
            MCQ Quiz
          </button>

          <button
            onClick={handleGenerateFlashcards}
            disabled={loading || !topic.trim()}
            className="py-2.5 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
          >
            {loading && activeTab === "flashcards" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Layers className="w-3.5 h-3.5" />
            )}
            Flashcards
          </button>

          <button
            onClick={handleGenerateRoadmap}
            disabled={loading || !topic.trim()}
            className="py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-50"
          >
            {loading && activeTab === "roadmap" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MapPin className="w-3.5 h-3.5" />
            )}
            Roadmap
          </button>

          <button
            onClick={() => setActiveTab("doubt")}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeTab === "doubt"
                ? "bg-white/15 border-white/30 text-white"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
            Doubt Solver
          </button>

          <button
            onClick={() => setActiveTab("saved")}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 cursor-pointer transition ${
              activeTab === "saved"
                ? "bg-white/15 border-white/30 text-white"
                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
            Saved ({savedNotes.length})
          </button>
        </div>

        {error && (
          <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}
      </div>

      {/* AI VOICE & TEXT CHATBOT TAB */}
      {activeTab === "chatbot" && (
        <div className="rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 overflow-hidden flex flex-col">
          {/* Chatbot Top Bar */}
          <div className="px-5 py-3.5 border-b border-white/10 bg-[#080e21]/60 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-none">
                  AI Voice & Text Tutor
                </h3>
                <p className="text-[11px] text-emerald-400 mt-0.5">
                  Online • Mic & Audio Ready
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (autoSpeak) {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                  }
                  setAutoSpeak((prev) => !prev);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                  autoSpeak
                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                    : "bg-white/5 border-white/10 text-slate-400"
                }`}
              >
                {autoSpeak ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Auto-Voice ON
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    Auto-Voice OFF
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClearChat}
                title="Clear Chat"
                className="p-2 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 text-slate-400 hover:text-red-300 cursor-pointer transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="p-4 md:p-6 space-y-4 max-h-[420px] overflow-y-auto">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="shrink-0 p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/25 text-cyan-300">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed space-y-2 ${
                      isUser
                        ? "bg-gradient-to-r from-cyan-500/25 to-violet-500/25 border border-cyan-400/30 text-white"
                        : "bg-[#070d1d]/90 border border-white/10 text-slate-200"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleSpeakMessage(msg)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        {speakingMsgId === msg.id ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" />
                            Stop Audio
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            Listen
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {isUser && (
                    <div className="shrink-0 p-2 rounded-xl bg-violet-500/15 border border-violet-400/25 text-violet-300">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && activeTab === "chatbot" && (
              <div className="flex items-center gap-2 text-xs text-cyan-300 pl-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                AI Tutor soch raha hai...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Suggested Prompts */}
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {QUICK_CHAT_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSendChat(prompt)}
                disabled={loading}
                className="px-3 py-1 rounded-full bg-white/5 hover:bg-cyan-500/15 border border-white/10 text-[11px] text-slate-300 hover:text-cyan-200 cursor-pointer transition disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar with Mic + Send */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="p-4 border-t border-white/10 bg-[#080e21]/60 flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={toggleChatMic}
              title={isListening ? "Stop Mic" : "Speak Question"}
              className={`shrink-0 p-3 rounded-xl font-semibold transition cursor-pointer ${
                isListening
                  ? "bg-red-500 hover:bg-red-400 text-white animate-pulse"
                  : "bg-white/10 hover:bg-white/15 text-cyan-300 border border-cyan-400/30"
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                isListening
                  ? "Sun raha hoon... boliye"
                  : "Koi bhi sawal type karein ya Mic button dabayein..."
              }
              className="flex-1 px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:outline-none text-sm"
            />

            <button
              type="submit"
              disabled={loading || !chatInput.trim()}
              className="shrink-0 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}

      {/* NOTES TAB */}
      {activeTab === "notes" && notes && (
        <div className="p-6 md:p-8 rounded-3xl bg-white/[0.04] border border-white/10 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold text-cyan-300">{notes.title}</h3>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">{notes.summary}</p>
            </div>
            <button
              onClick={handleSaveNote}
              className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <BookmarkCheck className="w-4 h-4" />
              Save to Cloud
            </button>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
              Key Concepts
            </h4>
            <ul className="space-y-2 text-sm text-slate-200 list-disc pl-5">
              {notes.keyPoints?.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          </div>

          {notes.example && (
            <div className="p-4 rounded-2xl bg-[#070d1d]/90 border border-white/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-violet-300 mb-1.5">
                Practical Example
              </h4>
              <p className="text-sm text-slate-200 whitespace-pre-wrap">{notes.example}</p>
            </div>
          )}

          {notes.vivaTips?.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" /> Viva Tips
              </h4>
              <ul className="space-y-1.5 text-sm text-amber-100 list-disc pl-5">
                {notes.vivaTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* QUIZ TAB */}
      {activeTab === "quiz" && quiz.length > 0 && (
        <div className="space-y-4">
          {quizSubmitted && (
            <div className="p-5 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Award className="w-6 h-6 text-cyan-300" />
                <span className="font-bold text-lg">
                  Your Score: {quizScore} / {quiz.length}
                </span>
              </div>
              <span className="text-xs text-cyan-200">
                {Math.round((quizScore / quiz.length) * 100)}% Accuracy
              </span>
            </div>
          )}

          {quiz.map((q, qIdx) => (
            <div
              key={qIdx}
              className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3"
            >
              <p className="font-semibold text-sm md:text-base">
                Q{qIdx + 1}. {q.question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, oIdx) => {
                  const isSelected = selectedAnswers[qIdx] === oIdx;
                  const isCorrect = q.correctIndex === oIdx;
                  let style = "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10";
                  if (quizSubmitted) {
                    if (isCorrect) style = "bg-emerald-500/20 border-emerald-400 text-emerald-200";
                    else if (isSelected && !isCorrect)
                      style = "bg-red-500/20 border-red-400 text-red-200";
                  } else if (isSelected) {
                    style = "bg-cyan-500/20 border-cyan-400 text-cyan-200";
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={quizSubmitted}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                      }
                      className={`p-3 rounded-xl border text-left text-xs md:text-sm flex items-center justify-between gap-2 cursor-pointer transition ${style}`}
                    >
                      <span>{opt}</span>
                      {quizSubmitted && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                      )}
                      {quizSubmitted && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 shrink-0 text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>
              {quizSubmitted && (
                <p className="text-xs text-slate-300 bg-[#070d1d]/80 p-3 rounded-xl border border-white/5">
                  <span className="font-semibold text-cyan-300">Explanation: </span>
                  {q.explanation}
                </p>
              )}
            </div>
          ))}

          {!quizSubmitted && (
            <button
              onClick={() => setQuizSubmitted(true)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-extrabold text-sm cursor-pointer transition"
            >
              Submit Quiz & View Score
            </button>
          )}
        </div>
      )}

      {/* FLASHCARDS TAB */}
      {activeTab === "flashcards" && flashcards.length > 0 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-400 text-center">
            Answer dekhne ke liye kisi bhi card par click karein.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashcards.map((card, idx) => {
              const isFlipped = !!flippedCards[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }))
                  }
                  className={`min-h-[160px] p-5 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition ${
                    isFlipped
                      ? "bg-emerald-500/15 border-emerald-400/40"
                      : "bg-white/[0.04] border-white/10 hover:border-cyan-400/40"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold">
                    <span className={isFlipped ? "text-emerald-300" : "text-cyan-300"}>
                      {isFlipped ? "Answer" : `Card ${idx + 1} • Question`}
                    </span>
                    <RotateCw className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <p className="text-sm font-medium text-slate-100 mt-3 leading-relaxed">
                    {isFlipped ? card.back : card.front}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STUDY ROADMAP TAB */}
      {activeTab === "roadmap" && roadmap.length > 0 && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-300">
                Progress: {completedRoadmapTasks} / {totalRoadmapTasks} Tasks Completed
              </span>
              <span className="text-slate-300">
                {totalRoadmapTasks > 0
                  ? Math.round((completedRoadmapTasks / totalRoadmapTasks) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
                style={{
                  width: `${
                    totalRoadmapTasks > 0
                      ? (completedRoadmapTasks / totalRoadmapTasks) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roadmap.map((dayObj) => (
              <div
                key={dayObj.day}
                className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs font-bold">
                    Day {dayObj.day}
                  </span>
                  <h4 className="font-bold text-sm">{dayObj.title}</h4>
                </div>
                <div className="space-y-2">
                  {dayObj.tasks?.map((task, tIdx) => {
                    const key = `${dayObj.day}-${tIdx}`;
                    const done = !!checkedTasks[key];
                    return (
                      <label
                        key={key}
                        className="flex items-start gap-2.5 text-xs md:text-sm text-slate-200 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() =>
                            setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="mt-1 accent-emerald-400 cursor-pointer"
                        />
                        <span className={done ? "line-through text-slate-500" : ""}>
                          {task}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOUBT SOLVER TAB */}
      {activeTab === "doubt" && (
        <div className="p-6 rounded-3xl bg-white/[0.04] border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-cyan-300">AI Doubt Solver</h3>
            <div className="flex gap-2">
              {["Simple", "ELI5"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDoubtMode(mode)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                    doubtMode === mode
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                      : "bg-white/5 border-white/10 text-slate-300"
                  }`}
                >
                  {mode === "ELI5" ? "Super Simple (Analogy)" : "Exam / Tech Mode"}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={4}
            value={doubtInput}
            onChange={(e) => setDoubtInput(e.target.value)}
            placeholder="Apna doubt ya koi mushkil concept/code snippet yahan paste karein..."
            className="w-full px-4 py-3 rounded-2xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:outline-none text-sm resize-none"
          />

          <button
            onClick={handleSolveDoubt}
            disabled={loading || !doubtInput.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-bold text-sm flex items-center gap-2 cursor-pointer transition disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Explain My Doubt
          </button>

          {doubtAnswer && (
            <div className="p-5 rounded-2xl bg-[#070d1d]/90 border border-cyan-500/25 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
              {doubtAnswer}
            </div>
          )}
        </div>
      )}

      {/* SAVED NOTES TAB */}
      {activeTab === "saved" && (
        <div className="space-y-4">
          {!user ? (
            <div className="p-8 rounded-3xl bg-white/[0.04] border border-white/10 text-center text-sm text-slate-400">
              Saved cloud notes dekhne ke liye upar navbar se **Login** karein.
            </div>
          ) : savedNotes.length === 0 ? (
            <div className="p-8 rounded-3xl bg-white/[0.04] border border-white/10 text-center text-sm text-slate-400">
              Abhi tak koi note saved nahi hai. Topic generate karke **Save to Cloud** dabayein!
            </div>
          ) : (
            savedNotes.map((n) => (
              <div
                key={n.id}
                className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-cyan-300">{n.title}</h4>
                  <button
                    onClick={() => handleDeleteNote(n.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-300">{n.summary}</p>
                <button
                  onClick={() => {
                    setNotes(n);
                    setActiveTab("notes");
                  }}
                  className="text-xs text-cyan-400 hover:underline font-medium cursor-pointer"
                >
                  Open full notes →
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </motion.div>
  );
}