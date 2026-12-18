import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileSearch,
  Upload,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Briefcase,
} from "lucide-react";
import { extractTextFromPDF } from "../services/pdfReader";
import { analyzeResumeATS } from "../services/gemini";

export default function ResumeATS() {
  const [targetRole, setTargetRole] = useState("Frontend Developer");
  const [resumeText, setResumeText] = useState("");
  const [pdfName, setPdfName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [copied, setCopied] = useState(false);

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
      setError("PDF read nahi ho paya. Aap resume text direct paste kar sakte hain.");
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !targetRole.trim()) {
      setError("Please pehle Target Role aur Resume PDF/Text provide karein.");
      return;
    }
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const data = await analyzeResumeATS(resumeText, targetRole);
      setAnalysis(data);
    } catch (err) {
      console.error(err);
      setError("ATS analysis fail ho gaya. Please 10 sec baad dobara try karein.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!analysis?.rewrittenSummary) return;
    navigator.clipboard.writeText(analysis.rewrittenSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scoreColor =
    analysis?.atsScore >= 80
      ? "text-emerald-400 border-emerald-400/40 bg-emerald-500/10"
      : analysis?.atsScore >= 60
      ? "text-cyan-300 border-cyan-400/40 bg-cyan-500/10"
      : "text-amber-400 border-amber-400/40 bg-amber-500/10";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
          <Sparkles className="w-3.5 h-3.5" />
          AI Resume Analyzer
        </span>
        <h2 className="text-2xl md:text-4xl font-extrabold">
          ATS Score Checker & Optimizer
        </h2>
        <p className="text-slate-400 text-sm">
          Apna PDF resume upload karein — AI score, missing keywords aur improved summary dega.
        </p>
      </div>

      {/* Input Card */}
      <div className="p-6 md:p-8 rounded-3xl bg-white/[0.04] backdrop-blur-2xl border border-white/10 space-y-5">
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-200 mb-2">
            <Briefcase className="w-4 h-4 text-cyan-400" /> Target Job Role
          </label>
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Full Stack Developer, Python Intern"
            className="w-full px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm"
          />
        </div>

        <label className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full py-4 px-4 rounded-2xl border border-dashed border-cyan-400/40 bg-cyan-500/5 hover:bg-cyan-500/10 cursor-pointer text-sm text-cyan-300 transition">
          <Upload className="w-5 h-5" />
          <span className="font-medium">
            {pdfName ? `Uploaded: ${pdfName}` : "Upload Resume PDF"}
          </span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handlePdfUpload}
            className="hidden"
          />
        </label>

        <textarea
          rows={5}
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="PDF upload karne par text auto-fill ho jayega, ya direct yahan paste karein..."
          className="w-full px-4 py-3 rounded-xl bg-[#070d1d]/90 border border-white/10 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 focus:outline-none text-sm resize-none"
        />

        {error && (
          <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-[#050814] font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer transition disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing Resume...
            </>
          ) : (
            <>
              <FileSearch className="w-5 h-5" />
              Check ATS Score
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {analysis && (
        <div className="space-y-5">
          {/* Score Card */}
          <div className="p-6 md:p-8 rounded-3xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row items-center gap-6">
            <div
              className={`w-28 h-28 shrink-0 rounded-full border-4 flex flex-col items-center justify-center ${scoreColor}`}
            >
              <span className="text-3xl font-extrabold">{analysis.atsScore}</span>
              <span className="text-[10px] uppercase tracking-wider opacity-80">/ 100</span>
            </div>
            <div className="text-center sm:text-left space-y-1.5">
              <h3 className="text-xl font-bold">ATS Compatibility Verdict</h3>
              <p className="text-sm text-slate-300">{analysis.verdict}</p>
            </div>
          </div>

          {/* Missing Keywords */}
          <div className="p-6 rounded-3xl bg-white/[0.04] border border-white/10 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" /> Missing Keywords to Add
            </h4>
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords?.map((kw, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-400/30 text-amber-200"
                >
                  + {kw}
                </span>
              ))}
            </div>
          </div>

          {/* Strengths & Improvements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
              <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Strong Points
              </h4>
              <ul className="text-sm text-slate-200 list-disc pl-5 space-y-1">
                {analysis.strengths?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-violet-500/10 border border-violet-500/20 space-y-2">
              <h4 className="text-sm font-bold text-violet-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Actionable Improvements
              </h4>
              <ul className="text-sm text-slate-200 list-disc pl-5 space-y-1">
                {analysis.improvements?.map((imp, i) => (
                  <li key={i}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Rewritten Summary */}
          <div className="p-6 rounded-3xl bg-[#070d1d]/90 border border-cyan-500/25 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                AI-Rewritten Professional Summary
              </h4>
              <button
                onClick={handleCopySummary}
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200 flex items-center gap-1.5 cursor-pointer transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {analysis.rewrittenSummary}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}