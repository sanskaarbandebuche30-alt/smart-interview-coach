// Helper: Natural Indian Female voice select karne ke liye
function getIndianFemaleVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Priority 1: Exact Indian female voices (Edge / Chrome / Windows / Mac)
  const indianFemaleNames = [
    "microsoft neerja",
    "microsoft heera",
    "microsoft neha",
    "microsoft swara",
    "veena",
    "lekha",
    "google हिन्दी",
    "google hindi",
  ];

  for (const name of indianFemaleNames) {
    const found = voices.find((v) => v.name.toLowerCase().includes(name));
    if (found) return found;
  }

  // Priority 2: Koi bhi en-IN (Indian English) ya hi-IN voice
  const indianVoice =
    voices.find((v) => v.lang.toLowerCase() === "en-in") ||
    voices.find((v) => v.lang.toLowerCase() === "hi-in") ||
    voices.find((v) => v.name.toLowerCase().includes("india"));
  if (indianVoice) return indianVoice;

  // Fallback: Normal English voice
  return (
    voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("female")) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0]
  );
}

// Text-to-Speech (Indian style + slow clear speed)
export function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;

  window.speechSynthesis.cancel();

  const runSpeak = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getIndianFemaleVoice();

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-IN";
    } else {
      utterance.lang = "en-IN";
    }

    utterance.rate = 0.85; // Thodi slow aur clear speed
    utterance.pitch = 1.0; // Natural Indian tone (robotic nahi lagega)
    utterance.volume = 1;

    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      runSpeak();
      window.speechSynthesis.onvoiceschanged = null;
    };
  } else {
    runSpeak();
  }
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

// Speech-to-Text (Mic Input)
export function startListening(onResult, onEnd, onError) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError?.("Aapka browser Voice Recognition support nahi karta. Chrome ya Edge use karein.");
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.continuous = false;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || "";
    if (transcript) onResult?.(transcript);
  };

  recognition.onerror = (event) => {
    onError?.(event.error || "Voice capture failed");
  };

  recognition.onend = () => {
    onEnd?.();
  };

  recognition.start();
  return recognition;
}