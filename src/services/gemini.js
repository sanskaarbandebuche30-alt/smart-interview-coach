import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

const MODEL = "gemini-3.5-flash-lite";

// Auto-retry helper agar server temporary busy ho
async function callGeminiWithRetry(prompt, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
      });
      return response.text;
    } catch (err) {
      if (i === retries) throw err;
      await new Promise((res) => setTimeout(res, 1500));
    }
  }
}

// Clean JSON parser (removes ```json fences if AI adds them)
function parseJsonSafe(rawText) {
  const cleaned = rawText
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  return JSON.parse(cleaned);
}

// 1. REAL & NON-REPEATING INTERVIEW QUESTIONS
export async function generateQuestions(
  resumeText,
  jobRole,
  difficulty,
  companyStyle = "General Tech",
  previousQuestions = []
) {
  const avoidBlock =
    previousQuestions.length > 0
      ? `\nDO NOT repeat or rephrase any of these previously asked questions:\n${previousQuestions
          .slice(-20)
          .map((q, i) => `${i + 1}. ${q}`)
          .join("\n")}\n`
      : "";

  const randomSeed = Math.floor(Math.random() * 100000);

  const prompt = `
You are a senior technical interviewer conducting a real mock interview.
Generate exactly 5 UNIQUE, practical, real-world interview questions.

Job Role: ${jobRole}
Difficulty: ${difficulty}
Company Style: ${companyStyle}
Session Seed: ${randomSeed} (use this to vary topics freshly)
Resume Context: ${resumeText || "No resume provided — ask core role-based questions."}
${avoidBlock}
Rules:
- Mix conceptual, scenario-based, and practical problem-solving questions.
- Return ONLY a valid JSON array of 5 strings. No markdown, no extra text.
Example: ["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 2. INTERVIEW ANSWER EVALUATION
export async function evaluateAnswers(jobRole, qaPairs) {
  const formatted = qaPairs
    .map(
      (item, idx) =>
        `Q${idx + 1}: ${item.question}\nCandidate Answer: ${item.answer}`
    )
    .join("\n\n");

  const prompt = `
You are an expert technical interviewer evaluating a candidate for the role: ${jobRole}.
Evaluate the following answers strictly and constructively.

${formatted}

Return ONLY valid JSON in this exact format:
{
  "overallScore": 78,
  "technicalScore": 75,
  "communicationScore": 82,
  "strengths": ["point 1", "point 2"],
  "weaknesses": ["point 1", "point 2"],
  "feedback": [
    {
      "question": "original question",
      "userAnswer": "candidate answer",
      "score": 8,
      "betterAnswer": "clear, concise ideal answer"
    }
  ]
}
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 3. AI SMART NOTES GENERATOR (Student Hub)
export async function generateStudyNotes(topic, level = "Diploma / College") {
  const prompt = `
You are an expert IT tutor helping a ${level} student prepare for exams and viva.
Create concise, exam-ready smart study notes on the topic: "${topic}".

Return ONLY valid JSON in this exact format:
{
  "title": "${topic}",
  "summary": "2-3 sentence easy overview",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "example": "A short practical real-world or code example",
  "vivaTips": ["likely viva question + crisp 1-line answer 1", "likely viva question + crisp 1-line answer 2"]
}
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 4. INSTANT 5-MCQ PRACTICE QUIZ GENERATOR (Student Hub)
export async function generateQuiz(topic) {
  const prompt = `
Generate exactly 5 multiple-choice questions (MCQs) to test a student's understanding of: "${topic}".

Return ONLY a valid JSON array of 5 objects in this exact format:
[
  {
    "question": "Question text?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Short 1-line reason why this option is correct"
  }
]
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 5. AI RESUME ATS SCORE CHECKER
export async function analyzeResumeATS(resumeText, targetRole) {
  const prompt = `
You are an expert ATS (Applicant Tracking System) & Senior Tech Recruiter.
Analyze this resume for the target job role: "${targetRole}".

Resume Text:
"""
${resumeText}
"""

Return ONLY valid JSON in this exact format:
{
  "atsScore": 76,
  "verdict": "Good Match — needs stronger project metrics and keywords",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "missingKeywords": ["keyword 1", "keyword 2", "keyword 3", "keyword 4"],
  "improvements": [
    "Specific actionable tip 1",
    "Specific actionable tip 2",
    "Specific actionable tip 3"
  ],
  "rewrittenSummary": "A crisp, ATS-friendly 2-3 line professional summary tailored to ${targetRole}"
}
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 6. AI COMPANY-STYLE RESUME BUILDER
export async function generateResumeContent(formData) {
  const {
    fullName,
    targetRole,
    companyStyle,
    skills,
    projects,
    education,
    experience,
  } = formData;

  const prompt = `
You are an expert technical recruiter and resume writer.
Build a crisp, ATS-friendly, ${companyStyle} style professional resume for:

Name: ${fullName}
Target Role: ${targetRole}
Skills: ${skills}
Projects: ${projects}
Education: ${education}
Experience / Internships: ${experience || "Fresher — no prior full-time experience"}

Return ONLY valid JSON in this exact format:
{
  "headline": "Short 4-6 word role headline",
  "summary": "Impactful 2-3 sentence professional summary tailored to ${companyStyle}",
  "categorizedSkills": {
    "technical": ["skill 1", "skill 2", "skill 3"],
    "tools": ["tool 1", "tool 2"],
    "soft": ["soft skill 1", "soft skill 2"]
  },
  "projects": [
    {
      "title": "Project Name",
      "techStack": "React, Firebase, Tailwind CSS",
      "bullets": [
        "Action-oriented bullet point with impact",
        "Second crisp bullet point"
      ]
    }
  ],
  "experience": [
    {
      "role": "Role or Internship Title (or 'Academic Project Work' if fresher)",
      "duration": "Duration / Year",
      "bullets": ["Strong bullet point 1", "Strong bullet point 2"]
    }
  ],
  "education": [
    {
      "degree": "Degree / Diploma Name",
      "institution": "College Name",
      "year": "Year / Score"
    }
  ]
}
`;

  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 7. AI FLASHCARDS GENERATOR (Student Hub)
export async function generateFlashcards(topic) {
  const prompt = `
Create exactly 6 concise revision flashcards on the topic: "${topic}".
Return ONLY a valid JSON array of 6 objects in this exact format:
[
  {
    "front": "Short question or key term?",
    "back": "Crisp 1-2 sentence answer"
  }
]
`;
  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 8. AI STUDY ROADMAP GENERATOR (Student Hub)
export async function generateStudyRoadmap(goal, days = 7) {
  const prompt = `
Create a practical ${days}-day study roadmap for a college student aiming to learn: "${goal}".
Return ONLY a valid JSON array of ${days} objects in this exact format:
[
  {
    "day": 1,
    "title": "Short focus title",
    "tasks": ["Specific task 1", "Specific task 2", "Specific task 3"]
  }
]
`;
  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 9. AI DOUBT SOLVER / SIMPLE EXPLAINER (Student Hub)
export async function solveDoubt(doubtText, mode = "Simple") {
  const prompt = `
You are a friendly senior IT mentor explaining a concept to a college student.
Explain the following doubt in ${
    mode === "ELI5"
      ? "extremely simple everyday language with an analogy"
      : "clear, structured technical points with a short example"
  }:

"${doubtText}"

Keep the response concise, well-formatted with clean lines, and easy to understand. Do not return JSON, return plain readable text.
`;
  return await callGeminiWithRetry(prompt);
}

// 10. AI VOICE & TEXT TUTOR CHATBOT (Student Hub)
export async function chatWithTutor(question, chatHistory = []) {
  const recentHistory = chatHistory
    .slice(-6)
    .map((msg) => `${msg.role === "user" ? "Student" : "Tutor"}: ${msg.text}`)
    .join("\n");

  const prompt = `
You are a friendly, smart AI Study Tutor for college IT students.
Answer the student's question clearly, naturally, and concisely (3-6 sentences max so it is easy to listen to via voice as well as read).
If the student asks in Hinglish/Hindi, reply in easy Hinglish. If they ask in English, reply in clear simple English.

${recentHistory ? `Recent Conversation:\n${recentHistory}\n` : ""}
Student: ${question}
Tutor:`;

  return await callGeminiWithRetry(prompt);
}

// 11. LIVE AI INTERVIEWER BOT (Question + Instant Communication Check)
export async function evaluateLiveAnswer({
  jobRole,
  difficulty,
  companyStyle,
  question,
  answer,
  askedQuestions = [],
}) {
  const prompt = `
You are a realistic, polite Indian HR & Technical Interviewer for the role: ${jobRole} (${difficulty}, ${companyStyle}).
You just asked: "${question}"
Candidate answered: "${answer}"

Already asked questions (do not repeat): ${JSON.stringify(askedQuestions)}

Do TWO things:
1. Evaluate this single answer quickly (communication, clarity, technical accuracy).
2. Ask the NEXT natural interview question (can be a follow-up or a new role-related question).

Return ONLY valid JSON in this exact format:
{
  "communicationScore": 82,
  "technicalScore": 75,
  "clarityFeedback": "1 crisp sentence on grammar, confidence, and structure",
  "quickTip": "1 short actionable improvement tip",
  "nextQuestion": "Your next realistic interview question?"
}
`;
  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}

// 12. AI RESUME AUTO-ENHANCER (Rough Idea -> Professional Resume Data)
export async function enhanceResumeWithAI(rawInfo, targetRole, companyStyle) {
  const prompt = `
You are a senior executive resume writer.
Take the candidate's rough details below and craft a crisp, metric-driven, ATS-friendly ${companyStyle} style professional resume for the role: "${targetRole}".

Candidate Rough Details:
"""
${rawInfo}
"""

Return ONLY valid JSON in this exact format:
{
  "headline": "Sharp 4-6 word role headline",
  "summary": "Impactful 2-3 sentence professional summary",
  "categorizedSkills": {
    "technical": ["skill 1", "skill 2", "skill 3", "skill 4"],
    "tools": ["tool 1", "tool 2", "tool 3"],
    "soft": ["soft skill 1", "soft skill 2"]
  },
  "projects": [
    {
      "title": "Project Name",
      "techStack": "React, Tailwind, Firebase",
      "bullets": [
        "Action-verb bullet with measurable impact",
        "Second technical highlight bullet"
      ]
    }
  ],
  "experience": [
    {
      "role": "Role / Internship or Academic Project Work",
      "duration": "2024 – 2026",
      "bullets": ["Strong bullet 1", "Strong bullet 2"]
    }
  ],
  "education": [
    {
      "degree": "Degree / Diploma",
      "institution": "College Name",
      "year": "Year / Score"
    }
  ]
}
`;
  const text = await callGeminiWithRetry(prompt);
  return parseJsonSafe(text);
}