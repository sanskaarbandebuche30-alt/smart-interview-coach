import { motion } from "framer-motion";
import {
  Sparkles,
  Bot,
  Play,
  BookOpen,
  Briefcase,
  ShieldCheck,
  ArrowRight,
  History,
  CheckCircle2,
  Mic,
  TrendingUp,
  Users,
  GraduationCap,
  Gauge,
} from "lucide-react";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Interactive AI Coach Mode",
    desc: "Answer ke beech mein Coach Hints, Retry option, aur Side-by-Side Ideal Answer comparison ke saath step-by-step sikhein.",
    badge: "New • Coach",
    color: "from-amber-400 to-orange-500",
  },
  {
    icon: Gauge,
    title: "Speaking & WPM Analytics",
    desc: "Real-time voice answers mein filler words ('um', 'uh', 'like') count karein aur apni Words Per Minute (WPM) speed track karein.",
    badge: "Speech Coach",
    color: "from-teal-400 to-emerald-500",
  },
  {
    icon: Bot,
    title: "Live AI Interviewer Bot",
    desc: "Real-time voice & call-style interview jisme AI bolkar sawal puchegi — aap Voice ya Text dono se answer de sakte hain.",
    badge: "Voice + Text",
    color: "from-cyan-400 to-blue-500",
  },
  {
    icon: Play,
    title: "Custom Mock Interviews",
    desc: "Role, difficulty aur company style (TCS, Product-Based, Startup) ke hisaab se har baar naye non-repeating questions.",
    badge: "Gemini AI",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: BookOpen,
    title: "Student Notes Hub",
    desc: "Interview preparation notes, formulas aur imp topics ek jagah safe save karein — hamesha Cloud par synced.",
    badge: "Cloud Sync",
    color: "from-sky-400 to-indigo-500",
  },
  {
    icon: Briefcase,
    title: "Job Board & Practice",
    desc: "Latest tech roles dekhein aur seedha usi job role ke liye 1-click mein mock interview start karein.",
    badge: "Career Hub",
    color: "from-emerald-400 to-teal-500",
  },
];

const TEAM_MEMBERS = [
  {
    name: "Sanskar Bandebuche",
    initials: "SB",
    role: "Lead & Full-Stack",
    gradient: "from-cyan-400 to-blue-500",
  },
  {
    name: "Yogita Samargade",
    initials: "YS",
    role: "UI/UX & Frontend",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    name: "Ayushi Parbate",
    initials: "AP",
    role: "AI Coach & Analytics",
    gradient: "from-teal-400 to-emerald-500",
  },
  {
    name: "Vaishnavi Parbate",
    initials: "VP",
    role: "Hub & Testing",
    gradient: "from-amber-400 to-orange-500",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 240, damping: 22 },
  },
};

export default function LandingPage({
  historyCount = 0,
  onStart,
  onOpenHistory,
}) {
  return (
    <div className="space-y-14 pb-8">
      {/* HERO SECTION */}
      <section className="text-center max-w-3xl mx-auto pt-4 md:pt-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold backdrop-blur-xl"
        >
          <Sparkles className="w-3.5 h-3.5" />
          NextStep AI • Interactive Interview Coach
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight"
        >
          Level Up With{" "}
          <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-violet-400 bg-clip-text text-transparent">
            NextStep AI
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
        >
          Interactive AI Interview Coach & Placement Training Platform. Practice
          live voice interviews with real-time coaching hints, WPM & filler-word
          tracking, and cloud-synced progress analytics.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2"
        >
          <button
            onClick={onStart}
            className="btn-shimmer w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#030712] font-extrabold text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25 cursor-pointer transition"
          >
            Start Free Practice
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenHistory}
            className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <History className="w-4 h-4 text-violet-400" />
            View History {historyCount > 0 ? `(${historyCount})` : ""}
          </button>
        </motion.div>

        {/* Quick Trust Highlights */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-cyan-400" /> Voice + Text AI Bot
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Secure
            Firebase Cloud
          </span>
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-violet-400" /> WPM & Score
            Analytics
          </span>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="text-xl md:text-3xl font-bold">
            Everything You Need to Crack Your Next Interview
          </h2>
          <p className="text-xs md:text-sm text-slate-400">
            Login karein aur yeh sabhi AI-powered coaching tools use karein.
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                variants={cardVariants}
                whileHover={{ y: -5 }}
                onClick={onStart}
                className="glass-modern p-6 rounded-3xl cursor-pointer flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/5 border border-white/10 text-slate-300">
                      {item.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 opacity-80 group-hover:opacity-100 transition">
                  Try Feature{" "}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* SIMPLE 3-STEP WORKFLOW */}
      <section className="glass-modern rounded-3xl p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <CheckCircle2 className="w-4 h-4" /> Step 1
            </span>
            <h4 className="font-bold text-sm md:text-base">
              Google Se Login Karein
            </h4>
            <p className="text-xs text-slate-400">
              Aapka data, notes aur interview history securely Firebase
              Firestore mein save hoti hai.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400">
              <CheckCircle2 className="w-4 h-4" /> Step 2
            </span>
            <h4 className="font-bold text-sm md:text-base">
              Coach Mode & Mock Practice
            </h4>
            <p className="text-xs text-slate-400">
              Hints ke saath answer dein, Retry karein, aur Live Bot se real-time
              voice interview practice karein.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Step 3
            </span>
            <h4 className="font-bold text-sm md:text-base">
              Speaking & Score Track Karein
            </h4>
            <p className="text-xs text-slate-400">
              Har session ke baad WPM, filler words, aur Technical/Communication
              score graph dekhkar improve karein.
            </p>
          </div>
        </div>
      </section>

      {/* PROJECT TEAM MEMBERS SECTION */}
      <section className="space-y-6">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-400/25 text-violet-300 text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            Our Team
          </span>
          <h2 className="text-xl md:text-3xl font-bold">
            Project Team Members
          </h2>
          <p className="text-xs md:text-sm text-slate-400">
            Final Year Polytechnic IT Group Project — NextStep AI
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {TEAM_MEMBERS.map((member) => (
            <motion.div
              key={member.name}
              variants={cardVariants}
              whileHover={{ y: -5 }}
              className="glass-modern p-5 rounded-3xl text-center flex flex-col items-center gap-3"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${member.gradient} flex items-center justify-center text-white font-extrabold text-lg shadow-lg`}
              >
                {member.initials}
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">{member.name}</h3>
                <p className="text-xs font-semibold text-cyan-300">
                  {member.role}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}