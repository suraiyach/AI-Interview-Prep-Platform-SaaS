export interface LanguageConfig {
  code: string;           // BCP-47 language tag for Web Speech API
  name: string;           // Display name
  nativeName: string;     // Native script name
  flag: string;           // Country / Region flag or icon
  welcomePrompt: string;  // Agent intro in target language
  placeholder: string;    // Input placeholder
  commonFillers: string[];
}

export const SUPPORTED_LANGUAGES: Record<string, LanguageConfig> = {
  "en-US": {
    code: "en-US",
    name: "English",
    nativeName: "English (US/Global)",
    flag: "🇺🇸",
    welcomePrompt: "Hello! I am Dr. Evelyn Vance, your technical interviewer today. Let's begin.",
    placeholder: "Speak or type your answer in English...",
    commonFillers: ["um", "uh", "like", "you know", "actually", "basically", "literally", "sort of", "kind of"]
  },
  "hi-IN": {
    code: "hi-IN",
    name: "Hindi",
    nativeName: "हिन्दी",
    flag: "🇮🇳",
    welcomePrompt: "नमस्ते! मैं डॉ. एवलिन वेंस हूँ, आपकी टेक्निकल इंटरव्यूअर। चलिए शुरू करते हैं।",
    placeholder: "बोलें या हिन्दी में अपना उत्तर टाइप करें...",
    commonFillers: ["मतलब", "यानी", "जैसे कि", "अम्म्म", "अहह", "तो", "Basically", "Like", "You know"]
  },
  "kn-IN": {
    code: "kn-IN",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    flag: "🇮🇳",
    welcomePrompt: "ನಮಸ್ಕಾರ! ನಾನು ಡಾ. ಎವೆಲಿನ್ ವ್ಯಾನ್ಸ್, ನಿಮ್ಮ ತಾಂತ್ರಿಕ ಸಂದರ್ಶಕಿ. ಪ್ರಾರಂಭಿಸೋಣ.",
    placeholder: "ಮಾತನಾಡಿ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಟೈಪ್ ಮಾಡಿ...",
    commonFillers: ["ಅಂದರೆ", "ಹಾಗೆ", "ಉಮ್", "ಆಕ್ಚುಲಿ", "ಲೈಕ್", "ಗೊತ್ತಾ"]
  },
  "ta-IN": {
    code: "ta-IN",
    name: "Tamil",
    nativeName: "தமிழ்",
    flag: "🇮🇳",
    welcomePrompt: "வணக்கம்! நான் டாக்டர் எவ்லின் வான்ஸ், உங்கள் தொழில்நுட்ப நேர்காணலாளர். ஆரம்பிக்கலாம்.",
    placeholder: "பேசுங்கள் அல்லது தமிழில் பதில் டைப் செய்யுங்கள்...",
    commonFillers: ["அதாவது", "வந்து", "உம்", "ஆக்சுவலி", "லைக்", "தெரியுமா"]
  },
  "te-IN": {
    code: "te-IN",
    name: "Telugu",
    nativeName: "తెలుగు",
    flag: "🇮🇳",
    welcomePrompt: "నమస్కారం! నేను డాక్టర్ ఎవెలిన్ వాన్స్, మీ టెక్నికల్ ఇంటర్వ్యూయర్. ప్రారంభిద్దాం.",
    placeholder: "మాట్లాడండి లేదా మీ సమాధానాన్ని తెలుగులో టైప్ చేయండి...",
    commonFillers: ["అంటే", "వచ్చేసి", "ఉమ్", "యాక్చువల్లీ", "లైక్", "తెలుసా"]
  }
};

export interface VoiceAnalyticsResult {
  wordCount: number;
  durationSeconds: number;
  wpm: number;
  paceRating: "too_slow" | "ideal" | "too_fast";
  paceMessage: string;
  fillersCount: number;
  detectedFillers: string[];
  fluencyScore: number;
}

export function analyzeVoiceResponse(
  transcript: string,
  durationSeconds: number,
  langCode: string = "en-US"
): VoiceAnalyticsResult {
  const words = transcript.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const safeDuration = Math.max(5, durationSeconds);
  const minutes = safeDuration / 60;
  const wpm = Math.round(wordCount / minutes);

  // Pace assessment (ideal 110 - 160 WPM)
  let paceRating: "too_slow" | "ideal" | "too_fast" = "ideal";
  let paceMessage = "Optimal speaking pace for technical clarity.";
  if (wpm < 100 && wordCount > 10) {
    paceRating = "too_slow";
    paceMessage = "Speaking pace is on the slower side. Try to maintain consistent momentum.";
  } else if (wpm > 175) {
    paceRating = "too_fast";
    paceMessage = "Fast pace detected. Pause between key architectural points so interviewers absorb details.";
  }

  // Detect filler words
  const config = SUPPORTED_LANGUAGES[langCode] || SUPPORTED_LANGUAGES["en-US"];
  const fillersList = config.commonFillers;
  const textLower = transcript.toLowerCase();

  const detectedFillers: string[] = [];
  let fillersCount = 0;

  fillersList.forEach((filler) => {
    const regex = new RegExp(`\\b${filler.toLowerCase()}\\b`, "gi");
    const matches = textLower.match(regex);
    if (matches && matches.length > 0) {
      fillersCount += matches.length;
      detectedFillers.push(`${filler} (${matches.length}x)`);
    }
  });

  // Calculate fluency score (0 - 100)
  // Penalize high filler frequency (>5% of words), reward ideal pace & substance
  let fluency = 90;
  if (fillersCount > 3) fluency -= Math.min(25, fillersCount * 3);
  if (paceRating !== "ideal") fluency -= 8;
  if (wordCount < 15) fluency -= 15;
  fluency = Math.max(40, Math.min(98, fluency));

  return {
    wordCount,
    durationSeconds: safeDuration,
    wpm,
    paceRating,
    paceMessage,
    fillersCount,
    detectedFillers,
    fluencyScore: fluency
  };
}
