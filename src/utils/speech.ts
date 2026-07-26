/**
 * Web Speech API wrapper for English pronunciation TTS
 */
export function speakEnglish(text: string, rate: number = 0.9) {
  if (!("speechSynthesis" in window)) {
    alert("이 브라우저는 음성합성(TTS) 기능을 지원하지 않습니다.");
    return;
  }

  window.speechSynthesis.cancel(); // Stop any currently playing audio

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate; // Slightly relaxed pace for high school learners

  // Pick a natural US English voice if available
  const voices = window.speechSynthesis.getVoices();
  const usVoice = voices.find(
    (v) => (v.lang === "en-US" || v.lang === "en_US") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"))
  ) || voices.find((v) => v.lang.startsWith("en"));

  if (usVoice) {
    utterance.voice = usVoice;
  }

  window.speechSynthesis.speak(utterance);
}
