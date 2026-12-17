import { motion } from "framer-motion";
import {
  Play,
  History,
  FileText,
  Mic,
  BarChart3,
  Printer,
  Cpu,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Zap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "Resume PDF Analyzer",
    desc: "Apna PDF resume upload karein—AI automatically aapke skills aur projects se customized questions banata hai.",
    color: "text-cyan-300 bg-cyan-500/10 border-cyan-400/25",
  },
  {
    icon: Mic,
    title: "Voice Mode (Mic + TTS)",
    desc: "Questions bolkar sunein aur Mic button se seedha voice mein answer record karein—bilkul real interview jaisa.",
    color: "text-violet-300 bg-violet-500/10 border-violet-400/25",
  },
  {
    icon: BarChart3,
    title: "AI Score & Analytics",
    desc: "Overall, Technical aur Communication scores ke sath interactive Bar Chart aur better sample answers paayein.",
    color: "text-emerald-300 bg-emerald-500/10 border-emerald-400/25",
  },
  {
    icon: Printer,
    title: "PDF Report & History",
    desc: "Apni performance report ek click mein PDF mein save karein aur pichle interviews ki history track karein.",
    color: "text-teal-300 bg-teal-500/10 border-teal-400/25",
  },
];

const steps = [
  {
    num: "01",
    title: "Choose Role & Upload Resume",
    desc: "Target job role, difficulty level select karein aur optional PDF resume upload karein.",
  },
  {
    num: "02",
    title: "Answer via Voice or Text",
    desc: "Live timer ke sath 5 AI-generated questions ke jawab type karke ya Mic se bolkar dein.",
  },
  {
    num: "03",
    title: "Get Instant Score Card",
    desc: "Detailed evaluation, strengths, areas to improve aur sample answers dekhein.",
  },
];

const team = [
  { name: "Sanskaar Bandebuche", role: "Team Lead & AI Integration", badge: "Lead" },
  { name: "Yogita Samargade", role: "Frontend & UI/UX Design", badge: "UI/UX" },
  { name: "Ayushi Parbate", role: "Testing & Quality Assurance", badge: "QA" },
  { name: "Vaishnavi Parbate", role: "Documentation & Presentation", badge: "Docs" },
];

const techStack = [
  "React (Vite)",
  "Tailwind CSS",
  "Framer Motion",
  "Google Gemini AI",
  "Recharts",
  "Web Speech API",
  "PDF.js",
];

const stats = [
  { label: "AI Powered Questions", value: "5 / Session", icon: Zap },
  { label: "Evaluation Metrics", value: "3 Core Scores", icon: TrendingUp },
  { label: "Mode Support", value: "Voice + Text", icon: Mic },
  { label: "Privacy", value: "Local History", icon: ShieldCheck },
];

export default function LandingPage({ onStart, onOpenHistory, historyCount }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="space-y-20"
    >
      {/* HERO SECTION */}
      <section className="relative pt-4 md:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 shadow-sm shadow-cyan-500/20"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Polytechnic IT Final Year Project
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
            >
              Practice Smarter.{" "}
              <span className="animate-gradient-text bg-gradient-to-r from-cyan-400 via-teal-300 to-violet-400 bg-clip-text text-transparent">
                Crack Every Interview.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-300 text-sm md:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              AI-Based Smart Interview Coach aapke PDF resume se real-world questions
              banata hai, voice mein answers sunta hai aur instant score card ke sath
              better sample answers deta hai.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1"
            >
              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onStart}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814] font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25 cursor-pointer transition"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Mock Interview
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenHistory}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-100 font-semibold text-sm md:text-base flex items-center justify-center gap-2 cursor-pointer transition backdrop-blur-md"
              >
                <History className="w-4 h-4 text-cyan-400" />
                Past History {historyCount > 0 ? `(${historyCount})` : ""}
              </motion.button>
            </motion.div>
          </div>

          {/* Right Animated Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="lg:col-span-5"
          >
            <div className="relative p-6 rounded-3xl bg-white/[0.05] backdrop-blur-2xl border border-white/15 shadow-2xl shadow-cyan-950/40">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Live AI Evaluation Preview
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/20">
                  Sample Report
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-5">
                <div className="p-3 rounded-2xl bg-[#070d1d]/90 border border-cyan-500/30 text-center">
                  <div className="text-xl font-extrabold text-cyan-400">86%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Overall</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#070d1d]/90 border border-violet-500/30 text-center">
                  <div className="text-xl font-extrabold text-violet-400">82%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Technical</div>
                </div>
                <div className="p-3 rounded-2xl bg-[#070d1d]/90 border border-emerald-500/30 text-center">
                  <div className="text-xl font-extrabold text-emerald-400">90%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Comm.</div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#070d1d]/80 border border-white/10">
                  <p className="text-slate-400 mb-1">AI Question:</p>
                  <p className="text-slate-100 font-medium">
                    "Explain how React hooks improve component reusability."
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Clear explanation with practical custom hook example!</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.06 }}
              className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl flex items-center gap-3"
            >
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-400/20">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">{s.value}</div>
                <div className="text-[11px] text-slate-400">{s.label}</div>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* KEY FEATURES */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h3 className="text-2xl md:text-4xl font-extrabold">
            Everything You Need to{" "}
            <span className="text-cyan-400">Get Hired</span>
          </h3>
          <p className="text-slate-400 text-sm mt-2">
            Real interview simulation ke liye design kiye gaye smart modules
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="p-6 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/10 hover:border-cyan-400/35 hover:bg-white/[0.06] transition shadow-lg shadow-black/20"
              >
                <div
                  className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-4 ${f.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-bold mb-1.5">{f.title}</h4>
                <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="p-7 md:p-10 rounded-3xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/10 backdrop-blur-2xl">
        <div className="text-center mb-9">
          <h3 className="text-2xl md:text-3xl font-bold">How It Works</h3>
          <p className="text-slate-400 text-sm mt-1">
            Sirf 3 simple steps mein apni preparation track karein
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {steps.map((s) => (
            <div key={s.num} className="space-y-2.5 p-4 rounded-2xl bg-[#070d1d]/50 border border-white/5">
              <span className="text-3xl font-extrabold bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                {s.num}
              </span>
              <h4 className="text-base font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                {s.title}
              </h4>
              <p className="text-sm text-slate-400 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TECH STACK */}
      <section className="text-center space-y-5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Cpu className="w-4 h-4 text-violet-400" />
          Powered By Modern Tech Stack
        </div>
        <div className="flex flex-wrap justify-center gap-2.5">
          {techStack.map((tech) => (
            <span
              key={tech}
              className="px-4 py-2 rounded-full text-xs font-semibold bg-white/[0.05] border border-white/10 text-slate-200 hover:border-cyan-400/30 transition"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* TEAM SECTION */}
      <section className="space-y-7 pb-4">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" /> Project Team
          </div>
          <h3 className="text-2xl md:text-3xl font-bold">Meet Our Team</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {team.map((member) => (
            <motion.div
              key={member.name}
              whileHover={{ y: -3 }}
              className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 text-center hover:border-violet-400/40 transition backdrop-blur-xl"
            >
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/25 mb-3">
                {member.badge}
              </span>
              <h4 className="font-bold text-sm text-white">{member.name}</h4>
              <p className="text-xs text-slate-400 mt-1">{member.role}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}