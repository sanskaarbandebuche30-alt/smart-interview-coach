import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

// Helper: Auto-retry agar server 503 (busy) ho to
async function callGeminiWithRetry(prompt, retries = 3, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
      });
      return response.text.trim();
    } catch (err) {
      const isBusy =
        err?.status === 503 ||
        err?.message?.includes("503") ||
        err?.message?.includes("UNAVAILABLE") ||
        err?.message?.includes("high demand");

      if (isBusy && attempt < retries) {
        console.warn(`Server busy (attempt ${attempt}/${retries}). Retrying in ${delayMs / 1000}s...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        delayMs *= 1.5; // next retry thoda zyada wait karega
      } else {
        throw err;
      }
    }
  }
}

// 1. Resume aur Role se 5 Interview Questions generate karna
export async function generateQuestions(resumeText, jobRole, difficulty) {
  const prompt = `
You are an expert technical interviewer.
Based on the following resume text and target job role, generate exactly 5 realistic interview questions.

Job Role: ${jobRole}
Difficulty: ${difficulty}
Resume Text: ${resumeText || "No resume provided, ask general role-based questions."}

Return ONLY a valid JSON array of 5 strings. Example:
["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]
`;

  const rawText = await callGeminiWithRetry(prompt);
  const cleanJson = rawText.replace(/```json|```/g, "").trim();
  return JSON.parse(cleanJson);
}

// 2. User ke Answers evaluate karke Score & Feedback dena
export async function evaluateAnswers(jobRole, qaList) {
  const prompt = `
You are an expert interviewer evaluating a candidate for the role of "${jobRole}".
Here are the questions and the candidate's answers:

${JSON.stringify(qaList, null, 2)}

Evaluate carefully and return ONLY a valid JSON object in this exact structure:
{
  "overallScore": 75,
  "technicalScore": 70,
  "communicationScore": 80,
  "strengths": ["point 1", "point 2"],
  "weaknesses": ["point 1", "point 2"],
  "feedback": [
    {
      "question": "original question",
      "userAnswer": "user's answer",
      "score": 7,
      "betterAnswer": "A strong, concise sample answer."
    }
  ]
}
`;

  const rawText = await callGeminiWithRetry(prompt);
  const cleanJson = rawText.replace(/```json|```/g, "").trim();
  return JSON.parse(cleanJson);
}