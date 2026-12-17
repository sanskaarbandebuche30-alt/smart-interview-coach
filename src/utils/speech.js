// AI Question ko bolkar sunana (Text-to-Speech)
export function speakText(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-IN"; // Indian English accent (ya "en-US" kar sakte hain)
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

// Mic se bolkar answer likhna (Speech-to-Text)
export function startListening(onResult, onEnd, onError) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError("Aapke browser mein Voice Input supported nahi hai. Chrome use karein.");
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript + " ";
    }
    onResult(transcript.trim());
  };

  recognition.onerror = (err) => onError(err.error || "Mic error");
  recognition.onend = () => onEnd();

  recognition.start();
  return recognition;
}