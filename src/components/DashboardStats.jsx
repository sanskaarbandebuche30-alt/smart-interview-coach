import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import {
  Flame,
  Trophy,
  Target,
  BarChart3,
  BookOpen,
  Play,
  Sparkles,
  TrendingUp,
  Briefcase,
  Award,
  GraduationCap,
  Bot,
  ArrowRight,
  Compass,
} from "lucide-react";

function calculateStreak(historyList) {
  if (!historyList || historyList.length === 0) return 0;

  const uniqueDays = new Set(
    historyList
      .map((item) => {
        if (item.createdAt) {
          return new Date(item.createdAt).toISOString().split("T")[0];
        }
        return item.date || null;
      })
      .filter(Boolean)
  );

  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() - i);
    const key = checkDate.toISOString().split("T")[0];
    if (uniqueDays.has(key)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

export default function DashboardStats({
  user,
  historyList = [],
  savedNotesCount = 0,
  onNavigate,
}) {
  const totalInterviews = historyList.length;

  const avgScore =
    totalInterviews > 0
      ? Math.round(
          historyList.reduce(
            (sum, item) => sum + (Number(item.overallScore) || 0),
            0
          ) / totalInterviews
        )
      : 0;

  const avgTech =
    totalInterviews > 0
      ? Math.round(
          historyList.reduce(
            (sum, item) => sum + (Number(item.technicalScore) || 0),
            0
          ) / totalInterviews
        )
      : 0;

  const avgComm =
    totalInterviews > 0
      ? Math.round(
          historyList.reduce(
            (sum, item) => sum + (Number(item.communicationScore) || 0),
            0
          ) / totalInterviews
        )
      : 0;

  const bestItem =
    totalInterviews > 0
      ? historyList.reduce((best, curr) =>
          (Number(curr.overallScore) || 0) > (Number(best.overallScore) || 0)
            ? curr
            : best
        )
      : null;

  const streak = calculateStreak(historyList);
  const firstName = user?.displayName
    ? user.displayName.split(" ")[0]
    : "Champion";

  // Session-by-session line chart data
  const progressData = [...historyList]
    .reverse()
    .slice(-10)
    .map((item, idx) => ({
      session: `#${idx + 1}`,
      Overall: Number(item.overallScore) || 0,
      Technical: Number(item.technicalScore) || 0,
      Communication: Number(item.communicationScore) || 0,
    }));

  // Role-wise average bar chart data
  const roleMap = {};
  historyList.forEach((item) => {
    const role = item.jobRole || "General";
    if (!roleMap[role]) {
      roleMap[role] = { total: 0, count: 0 };
    }
    roleMap[role].total += Number(item.overallScore) || 0;
    roleMap[role].count += 1;
  });

  const barColors = ["#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899"];
  const roleChartData = Object.entries(roleMap)
    .map(([name, val], idx) => ({
      name: name.length > 14 ? `${name.slice(0, 12)}…` : name,
      avg: Math.round(val.total / val.count),
      color: barColors[idx % barColors.length],
    }))
    .slice(0, 5);

  const readinessLevel =
    avgScore >= 80
      ? "Interview Ready"
      : avgScore >= 60
      ? "Strong Progress"
      : totalInterviews > 0
      ? "Keep Practicing"
      : "Just Starting";

  const stats = [
    {
      label: "Total Interviews",
      value: totalInterviews,
      sub: totalInterviews === 0 ? "Start your first one!" : "Sessions completed",
      icon: BarChart3,
      accent: "text-cyan-300 bg-cyan-500/15 border-cyan-400/30",
    },
    {
      label: "Average Score",
      value: `${avgScore}%`,
      sub: `Tech: ${avgTech}% • Comm: ${avgComm}%`,
      icon: Target,
      accent: "text-violet-300 bg-violet-500/15 border-violet-400/30",
    },
    {
      label: "Best Score",
      value: bestItem ? `${bestItem.overallScore}%` : "--",
      sub: bestItem ? bestItem.jobRole : "No record yet",
      icon: Trophy,
      accent: "text-amber-300 bg-amber-500/15 border-amber-400/30",
    },
    {
      label: "Practice Streak",
      value: `${streak} ${streak === 1 ? "Day" : "Days"}`,
      sub: `${savedNotesCount} cloud notes saved`,
      icon: Flame,
      accent: "text-orange-300 bg-orange-500/15 border-orange-400/30",
    },
  ];

  const trainingModules = [
    {
      title: "Interactive AI Coach Mode",
      desc: "Hints, Retry, WPM speaking speed, filler-word tracker & ideal answer comparison.",
      badge: "New • Coach",
      icon: GraduationCap,
      color: "from-amber-500/20 to-orange-500/10 border-amber-400/30 text-amber-300",
      action: () => onNavigate("coach"),
    },
    {
      title: "Live AI Interviewer Bot",
      desc: "Real-time voice & text conversational mock interview practice.",
      badge: "Voice + Text",
      icon: Bot,
      color: "from-violet-500/20 to-fuchsia-500/10 border-violet-400/30 text-violet-300",
      action: () => onNavigate("bot"),
    },
    {
      title: "Custom Mock Interview",
      desc: "Role, difficulty & company-style questions with detailed scorecard.",
      badge: "Scorecard",
      icon: Play,
      color: "from-cyan-500/20 to-teal-500/10 border-cyan-400/30 text-cyan-300",
      action: () => onNavigate("setup"),
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-5xl mx-auto mb-8 space-y-6"
    >
      {/* Welcome Banner */}
      <div className="p-5 md:p-6 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Performance Command Center
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold">
            Welcome back,{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
              {firstName}
            </span>
          </h2>
          <p className="text-xs text-slate-400">
            Status:{" "}
            <span className="text-emerald-300 font-semibold">
              {readinessLevel}
            </span>{" "}
            • Cloud Sync Active
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate("setup")}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Interview
          </button>
          <button
            onClick={() => onNavigate("coach")}
            className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer transition"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Coach Mode
          </button>
          <button
            onClick={() => onNavigate("bot")}
            className="px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/30 text-xs font-bold text-violet-300 flex items-center gap-1.5 cursor-pointer transition"
          >
            <Bot className="w-3.5 h-3.5" />
            Live Bot
          </button>
          <button
            onClick={() => onNavigate("jobs")}
            className="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-xs font-bold text-emerald-300 flex items-center gap-1.5 cursor-pointer transition"
          >
            <Briefcase className="w-3.5 h-3.5" />
            Jobs
          </button>
          <button
            onClick={() => onNavigate("student")}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
            Hub
          </button>
        </div>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-4 md:p-5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {item.label}
                </span>
                <div className={`p-2 rounded-xl border ${item.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {item.value}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {item.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Training & Coaching Modules */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm md:text-base font-bold text-slate-100">
            Interview Training Modules
          </h3>
          <button
            onClick={() => onNavigate("features")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 hover:underline cursor-pointer transition"
          >
            <Compass className="w-3.5 h-3.5" />
            Explore all platform features →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {trainingModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.title}
                onClick={mod.action}
                className={`text-left p-5 rounded-3xl bg-gradient-to-br ${mod.color} backdrop-blur-xl border hover:scale-[1.015] transition cursor-pointer flex flex-col justify-between gap-3`}
              >
                <div className="flex items-center justify-between">
                  <div className="p-2.5 rounded-xl bg-black/25">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/30 text-white/90">
                    {mod.badge}
                  </span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm md:text-base">
                    {mod.title}
                  </h4>
                  <p className="text-xs text-slate-200/80 mt-1 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-white/90 mt-1">
                  Start Training <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Analytics Graphs Grid */}
      {totalInterviews > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Line Chart: Progress Over Time */}
          <div className="p-5 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Score Progress Over Time
              </h3>
              <span className="text-[11px] text-slate-400">
                Last {progressData.length} sessions
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progressData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.06)"
                  />
                  <XAxis dataKey="session" stroke="#94a3b8" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Overall"
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Technical"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Communication"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart: Role-wise Average */}
          <div className="p-5 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-violet-300 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Role-wise Average Score
              </h3>
              <span className="text-[11px] text-slate-400">
                Top {roleChartData.length} roles
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roleChartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.06)"
                  />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="avg" radius={[8, 8, 0, 0]} barSize={36}>
                    {roleChartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Skill Readiness Breakdown */}
      <div className="p-5 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200">
            Skill Readiness Breakdown
          </h3>
          <button
            onClick={() => onNavigate("jobs")}
            className="text-xs font-semibold text-emerald-400 hover:underline cursor-pointer"
          >
            Browse Open Vacancies →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Overall Readiness", val: avgScore, color: "from-cyan-400 to-teal-400" },
            { label: "Technical Depth", val: avgTech, color: "from-violet-500 to-purple-400" },
            { label: "Communication", val: avgComm, color: "from-emerald-400 to-green-400" },
          ].map((bar) => (
            <div key={bar.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{bar.label}</span>
                <span className="font-bold text-white">{bar.val}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-all duration-500`}
                  style={{ width: `${bar.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Practices */}
      {historyList.length > 0 && (
        <div className="p-5 md:p-6 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base md:text-lg font-bold">Recent Practices</h3>
            <button
              onClick={() => onNavigate("history")}
              className="text-xs font-semibold text-cyan-400 hover:underline cursor-pointer"
            >
              View All ({historyList.length}) →
            </button>
          </div>

          <div className="space-y-2.5">
            {historyList.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#070d1d]/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-semibold text-sm text-white">
                    {item.jobRole}
                  </p>
                  <p className="text-xs text-slate-400">
                    {item.difficulty} Level • {item.date}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-400/20">
                    Overall: {item.overallScore}%
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                    Tech: {item.technicalScore}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.section>
  );
}