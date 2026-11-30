import { SUPPORTED_LANGUAGES } from "./languages";

export type TTSProviderType = "browser" | "sarvam" | "google_cloud" | "elevenlabs" | "openai";

export interface VoiceOption {
  id: string;
  name: string;
  gender: "female" | "male";
  accent: string;
  recommendedLanguages: string[];
  description: string;
}

export const INTERVIEWER_VOICES: VoiceOption[] = [
  {
    id: "evelyn_vance",
    name: "Dr. Evelyn Vance",
    gender: "female",
    accent: "US / Neutral Tech",
    recommendedLanguages: ["en-US"],
    description: "Principal Systems Hiring Manager. Calm, articulate, and authoritative."
  },
  {
    id: "ananya_sharma",
    name: "Ananya Sharma",
    gender: "female",
    accent: "Indian Tech / Bilingual",
    recommendedLanguages: ["hi-IN", "kn-IN", "ta-IN", "te-IN", "en-US"],
    description: "Senior Engineering Director. Natural bilingual delivery for Indian languages."
  },
  {
    id: "marcus_reed",
    name: "Marcus Reed",
    gender: "male",
    accent: "Global Senior Architect",
    recommendedLanguages: ["en-US", "hi-IN"],
    description: "Staff Infrastructure Architect. Deep, measured cadence."
  }
];

// Conversational filler phrases played while the LLM processes candidate's response
export const THINKING_FILLERS: Record<string, string[]> = {
  "en-US": [
    "Hmm, interesting approach... let me analyze the trade-offs you mentioned.",
    "Got it. Reviewing your system breakdown and edge-case coverage...",
    "That makes sense. Let's look at how this scales under concurrent load..."
  ],
  "hi-IN": [
    "हम्म, अच्छा पॉइंट... आइए आपके आर्किटेक्चरल ट्रेड-ऑफ्स का विश्लेषण करते हैं।",
    "समझ गया। आपके सिस्टम डिज़ाइन और फ़ेल्योर मोड्स की समीक्षा कर रही हूँ...",
    "रोचक समाधान। चलिए देखते हैं कि यह हाई कॉन्करेंसी में कैसे काम करेगा..."
  ],
  "kn-IN": [
    "ಹ್ಮ್, ಒಳ್ಳೆಯ ವಿಷಯ... ನಿಮ್ಮ ಸಿಸ್ಟಮ್ ವಿನ್ಯಾಸವನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತಿದ್ದೇನೆ.",
    "ಅರ್ಥವಾಯಿತು. ನಿಮ್ಮ ಪರಿಹಾರ ಮತ್ತು trade-offs ಅನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇನೆ..."
  ],
  "ta-IN": [
    "ம்ம், நல்ல யோசனை... உங்கள் அணுகுமுறையை மதிப்பீடு செய்கிறேன்.",
    "புரிந்தது. உங்கள் கணினி வடிவமைப்பின் வர்த்தக பரிமாற்றங்களை ஆய்வு செய்கிறேன்..."
  ],
  "te-IN": [
    "హ్మ్, మంచి పాయింట్... మీ సమాధానాన్ని మరియు ట్రేడ్-ఆఫ్స్‌ను పరిశీలిస్తున్నాను.",
    "అర్థమైంది. మీ సిస్టమ్ ఆర్కిటెక్చర్‌ను విశ్లేషిస్తున్నాను..."
  ]
};

export function getRandomThinkingFiller(language: string = "en-US"): string {
  const fillers = THINKING_FILLERS[language] || THINKING_FILLERS["en-US"];
  return fillers[Math.floor(Math.random() * fillers.length)];
}

// In-memory audio cache for repeated lines (greetings, thinking fillers, outro)
const audioMemoryCache = new Map<string, string>();

export function getCachedAudioUrl(key: string): string | undefined {
  return audioMemoryCache.get(key);
}

export function setCachedAudioUrl(key: string, url: string) {
  audioMemoryCache.set(key, url);
}
