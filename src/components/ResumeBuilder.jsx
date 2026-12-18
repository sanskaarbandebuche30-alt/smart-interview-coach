import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Sparkles,
  Loader2,
  Printer,
  Mail,
  Phone,
  Globe,
  Code2,
  Wand2,
} from "lucide-react";
import { generateResumeContent, enhanceResumeWithAI } from "../services/gemini";

const COMPANY_STYLES = [
  "TCS / Infosys / Service-Based",
  "Product-Based (FAANG Style)",
  "Fast-Paced Startup",
  "Corporate / General Tech",
];

const TEMPLATES = [
  { id: "modern", label: "Modern Navy" },
  { id: "classic", label: "Classic Clean" },
  { id: "minimal", label: "Minimal Tech" },
];

export default function ResumeBuilder() {
  const [template, setTemplate] = useState("modern");
  const [aiRoughPrompt, setAiRoughPrompt] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    targetRole: "Frontend Developer",
    companyStyle: COMPANY_STYLES[0],
    skills: "",
    projects: "",
    education: "",
    experience: "",
  });

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.skills.trim() || !formData.education.trim()) {
      setError("Please kam se kam Name, Skills aur Education fill karein (ya upar AI Auto-Write use karein).");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await generateResumeContent(formData);
      setResume(data);
    } catch (err) {
      console.error(err);
      setError("Resume generate karne mein error aaya. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleAIEnhance = async () => {
    if (!aiRoughPrompt.trim()) {
      setError("Apni details rough mein likhein (e.g., Diploma IT, React project, Python, internship...).");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await enhanceResumeWithAI(
        aiRoughPrompt,
        formData.targetRole,
        formData.companyStyle
      );
      setResume(data);
    } catch (err) {
      console.error(err);
      setError("AI Auto-Write abhi busy hai. Dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const headerBg =
    template === "modern"
      ? "bg-[#0f172a] text-white p-6 rounded-xl"
      : template === "minimal"
      ? "border-l-4 border-cyan-600 pl-4 pb-2"
      : "border-b-2 border-slate-800 pb-4";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="no-print text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-400/30 text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          AI Pro Resume Builder v2.0
        </span>
        <h2 className="text-2xl md:text-4xl font-extrabold">
          Build a Recruiter-Ready Resume
        </h2>
        <p className="text-slate-400 text-sm">
          Template chunein, details bharein ya seedha AI ko rough notes dekar professional resume banwayein.
        </p>
      </div>

      {/* Quick AI Auto-Write Box */}
      <div className="no-print p-5 rounded-3xl bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border border-cyan-400/30 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
          <Wand2 className="w-4 h-4" />
          AI Auto-Write (Bas rough mein apni details likh do)
        </div>
        <textarea
          rows={2}
          value={aiRoughPrompt}
          onChange={(e) => setAiRoughPrompt(e.target.value)}
          placeholder="Example: Diploma in IT final year, made AI Interview Coach in React + Firebase, know HTML CSS JS Python, looking for Frontend Intern role..."
          className="w-full px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:outline-none text-sm resize-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplate(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  template === t.id
                    ? "bg-cyan-500/25 border-cyan-400 text-cyan-200"
                    : "bg-white/5 border-white/10 text-slate-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAIEnhance}
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-[#050814] font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            Generate with AI
          </button>
        </div>
      </div>

      {/* Standard Detailed Form */}
      <form
        onSubmit={handleGenerate}
        className="no-print p-6 md:p-8 rounded-3xl bg-white/[0.04] border border-white/10 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Full Name *" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm" />
          <select name="companyStyle" value={formData.companyStyle} onChange={handleChange} className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm">
            {COMPANY_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input name="targetRole" value={formData.targetRole} onChange={handleChange} placeholder="Target Job Role *" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm" />
          <input name="email" value={formData.email} onChange={handleChange} placeholder="Email ID" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm" />
          <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="LinkedIn URL" className="px-3 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-xs" />
            <input name="github" value={formData.github} onChange={handleChange} placeholder="GitHub URL" className="px-3 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-xs" />
          </div>
        </div>
        <input name="skills" value={formData.skills} onChange={handleChange} placeholder="Skills * (comma-separated)" className="w-full px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm" />
        <textarea rows={2} name="projects" value={formData.projects} onChange={handleChange} placeholder="Projects" className="w-full px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm resize-none" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea rows={2} name="education" value={formData.education} onChange={handleChange} placeholder="Education *" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm resize-none" />
          <textarea rows={2} name="experience" value={formData.experience} onChange={handleChange} placeholder="Experience / Internships (optional)" className="px-4 py-2.5 rounded-xl bg-[#070d1d]/90 border border-white/10 text-sm resize-none" />
        </div>

        {error && <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2.5">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          Generate From Detailed Form
        </button>
      </form>

      {/* Printable Preview */}
      {resume && (
        <div className="space-y-4">
          <div className="no-print flex items-center justify-between">
            <h3 className="text-lg font-bold text-cyan-300">Live Preview ({template.toUpperCase()})</h3>
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#050814] font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print / Save as PDF
            </button>
          </div>

          <div className="print-card bg-white text-slate-900 rounded-2xl p-8 md:p-10 shadow-2xl space-y-6">
            <div className={headerBg}>
              <h1 className="text-3xl font-extrabold">{formData.fullName || "Your Name"}</h1>
              <p className={`text-sm font-semibold mt-0.5 ${template === "modern" ? "text-cyan-300" : "text-cyan-700"}`}>
                {resume.headline || formData.targetRole}
              </p>
              <div className={`flex flex-wrap gap-x-5 gap-y-1 text-xs mt-2 ${template === "modern" ? "text-slate-300" : "text-slate-600"}`}>
                {formData.email && <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {formData.email}</span>}
                {formData.phone && <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {formData.phone}</span>}
                {formData.linkedin && <span className="inline-flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> {formData.linkedin}</span>}
                {formData.github && <span className="inline-flex items-center gap-1"><Code2 className="w-3.5 h-3.5" /> {formData.github}</span>}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">Professional Summary</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{resume.summary}</p>
            </div>

            {resume.categorizedSkills && (
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">Skills</h2>
                <div className="text-sm text-slate-700 space-y-1">
                  {resume.categorizedSkills.technical?.length > 0 && <p><strong>Technical:</strong> {resume.categorizedSkills.technical.join(", ")}</p>}
                  {resume.categorizedSkills.tools?.length > 0 && <p><strong>Tools:</strong> {resume.categorizedSkills.tools.join(", ")}</p>}
                  {resume.categorizedSkills.soft?.length > 0 && <p><strong>Soft Skills:</strong> {resume.categorizedSkills.soft.join(", ")}</p>}
                </div>
              </div>
            )}

            {resume.projects?.length > 0 && (
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">Projects</h2>
                <div className="space-y-3">
                  {resume.projects.map((p, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-bold text-sm">{p.title}</h3>
                        <span className="text-xs text-slate-600">{p.techStack}</span>
                      </div>
                      <ul className="list-disc pl-5 text-sm text-slate-700 mt-1 space-y-0.5">
                        {p.bullets?.map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.experience?.length > 0 && (
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">Experience</h2>
                <div className="space-y-2">
                  {resume.experience.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-bold text-sm">{exp.role}</h3>
                        <span className="text-xs text-slate-600">{exp.duration}</span>
                      </div>
                      <ul className="list-disc pl-5 text-sm text-slate-700 mt-1 space-y-0.5">
                        {exp.bullets?.map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resume.education?.length > 0 && (
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">Education</h2>
                {resume.education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span><strong>{edu.degree}</strong> — {edu.institution}</span>
                    <span className="text-xs text-slate-600">{edu.year}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}