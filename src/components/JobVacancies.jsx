import { useState } from "react";
import { motion } from "framer-motion";
import {
  Briefcase,
  Search,
  MapPin,
  Building2,
  ExternalLink,
  CheckCircle2,
  Play,
  Sparkles,
  IndianRupee,
} from "lucide-react";

const APPLIED_KEY = "ai_interview_applied_jobs_v1";

const VACANCIES = [
  {
    id: "tcs-ninja",
    company: "TCS",
    role: "Graduate Engineer Trainee / Assistant System Engineer",
    location: "Pune / Mumbai / Pan India",
    type: "Full-Time",
    ctc: "₹3.36 – ₹7.0 LPA",
    skills: ["Java", "Python", "SQL", "Aptitude"],
    applyUrl: "https://www.tcs.com/careers/india",
  },
  {
    id: "infosys-sp",
    company: "Infosys",
    role: "System Engineer / Frontend Developer",
    location: "Pune / Bengaluru / Hybrid",
    type: "Full-Time",
    ctc: "₹3.6 – ₹6.5 LPA",
    skills: ["React", "JavaScript", "DBMS", "OOPs"],
    applyUrl: "https://www.infosys.com/careers/",
  },
  {
    id: "wipro-wilp",
    company: "Wipro",
    role: "Project Engineer / WILP Trainee",
    location: "Nagpur / Pune / Remote",
    type: "Full-Time",
    ctc: "₹3.5 – ₹5.0 LPA",
    skills: ["HTML/CSS", "JavaScript", "Java", "Networking"],
    applyUrl: "https://careers.wipro.com/",
  },
  {
    id: "cognizant-genc",
    company: "Cognizant",
    role: "GenC Software Developer",
    location: "Pune / Hyderabad / Chennai",
    type: "Full-Time",
    ctc: "₹4.0 – ₹6.75 LPA",
    skills: ["C++", "Java", "SQL", "Problem Solving"],
    applyUrl: "https://careers.cognizant.com/india-en/",
  },
  {
    id: "zoho-dev",
    company: "Zoho",
    role: "Software Developer Intern / Fresher",
    location: "Chennai / Salem / Hybrid",
    type: "Internship",
    ctc: "₹20K – ₹30K / month",
    skills: ["JavaScript", "React", "DSA", "APIs"],
    applyUrl: "https://www.zoho.com/careers/",
  },
  {
    id: "razorpay-fe",
    company: "Razorpay",
    role: "Frontend Developer Intern",
    location: "Bengaluru / Remote",
    type: "Internship",
    ctc: "₹25K – ₹40K / month",
    skills: ["React", "Tailwind CSS", "TypeScript", "Git"],
    applyUrl: "https://razorpay.com/jobs/",
  },
  {
    id: "accenture-ase",
    company: "Accenture",
    role: "Associate Software Engineer",
    location: "Mumbai / Pune / Pan India",
    type: "Full-Time",
    ctc: "₹4.5 – ₹6.5 LPA",
    skills: ["Python", "SQL", "Cloud Basics", "Communication"],
    applyUrl: "https://www.accenture.com/in-en/careers",
  },
  {
    id: "swiggy-intern",
    company: "Swiggy",
    role: "Full Stack / Backend Intern",
    location: "Bengaluru / Hybrid",
    type: "Internship",
    ctc: "₹30K – ₹45K / month",
    skills: ["Node.js", "React", "MongoDB", "REST API"],
    applyUrl: "https://careers.swiggy.com/",
  },
];

function loadApplied() {
  try {
    return JSON.parse(localStorage.getItem(APPLIED_KEY) || "[]");
  } catch {
    return [];
  }
}

export default function JobVacancies({ onPracticeRole }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [appliedIds, setAppliedIds] = useState(() => loadApplied());

  const handleApply = (job) => {
    window.open(job.applyUrl, "_blank", "noopener,noreferrer");
    if (!appliedIds.includes(job.id)) {
      const updated = [...appliedIds, job.id];
      setAppliedIds(updated);
      try {
        localStorage.setItem(APPLIED_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
    }
  };

  const filteredJobs = VACANCIES.filter((job) => {
    const matchesType = typeFilter === "All" || job.type === typeFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      job.company.toLowerCase().includes(q) ||
      job.role.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q)) ||
      job.location.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
          <Sparkles className="w-3.5 h-3.5" />
          Career Opportunities Hub
        </span>
        <h2 className="text-2xl md:text-4xl font-extrabold">
          Available Company Vacancies
        </h2>
        <p className="text-slate-400 text-sm">
          Official career portals par seedha apply karein ya us role ke liye 1-click mock interview practice karein.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="p-4 md:p-5 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Company, role, location ya skill search karein (e.g., React, TCS, Pune)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:outline-none text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          {["All", "Full-Time", "Internship"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                typeFilter === type
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredJobs.map((job) => {
          const isApplied = appliedIds.includes(job.id);
          return (
            <div
              key={job.id}
              className="p-5 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 hover:border-cyan-400/35 flex flex-col justify-between gap-4 transition"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                      <Building2 className="w-3.5 h-3.5" />
                      {job.company}
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5">
                      {job.role}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      job.type === "Internship"
                        ? "bg-violet-500/15 border-violet-400/30 text-violet-300"
                        : "bg-emerald-500/15 border-emerald-400/30 text-emerald-300"
                    }`}
                  >
                    {job.type}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300/90 font-medium">
                    <IndianRupee className="w-3.5 h-3.5" />
                    {job.ctc.replace("₹", "")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
                <button
                  onClick={() => handleApply(job)}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    isApplied
                      ? "bg-emerald-500/20 border border-emerald-400/30 text-emerald-300"
                      : "bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814]"
                  }`}
                >
                  {isApplied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Applied (Open Portal)
                    </>
                  ) : (
                    <>
                      Apply Now
                      <ExternalLink className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <button
                  onClick={() => onPracticeRole(job.role)}
                  className="py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/30 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Play className="w-3.5 h-3.5 text-violet-300" />
                  Practice
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredJobs.length === 0 && (
        <div className="p-10 rounded-3xl bg-white/[0.04] border border-white/10 text-center space-y-2">
          <Briefcase className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-400">
            Is filter ke liye koi vacancy nahi mili. Search clear karke dobara try karein.
          </p>
        </div>
      )}

      <p className="text-[11px] text-center text-slate-500">
        Curated fresher & intern roles — live openings aur application deadlines official career portal par verify karein.
      </p>
    </motion.div>
  );
}