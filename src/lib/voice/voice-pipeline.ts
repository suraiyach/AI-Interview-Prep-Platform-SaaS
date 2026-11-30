import { getCachedAudioUrl, setCachedAudioUrl } from "./tts-provider";

export interface SpeakOptions {
  language?: string;
  voiceId?: string;
  speed?: number; // 0.8 - 1.3
  pitch?: number;
  provider?: "auto" | "browser" | "sarvam" | "elevenlabs" | "openai";
  onSentenceStart?: (sentence: string) => void;
  onComplete?: () => void;
}

export class MultilingualAudioPlayer {
  private queue: string[] = [];
  private isPlaying: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private language: string = "en-US";
  private isMuted: boolean = false;
  private speed: number = 1.0;
  private voiceId: string = "evelyn_vance";

  constructor(language: string = "en-US") {
    this.language = language;
  }

  public setLanguage(lang: string) {
    this.language = lang;
  }

  public setSpeed(speed: number) {
    this.speed = Math.max(0.7, Math.min(1.5, speed));
  }

  public setVoiceId(id: string) {
    this.voiceId = id;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stop();
    }
  }

  public stop() {
    this.queue = [];
    this.isPlaying = false;
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Unified speak function putting all providers behind one interface:
   * 1. Checks cache for repeated audio lines (e.g. fillers, greetings)
   * 2. Tries cloud TTS if configured via /api/tts
   * 3. Falls back seamlessly to streaming sentence-by-sentence browser speech synthesis
   */
  public async speak(text: string, options?: SpeakOptions) {
    if (this.isMuted || !text.trim()) {
      options?.onComplete?.();
      return;
    }

    this.stop();

    const lang = options?.language || this.language;
    const speed = options?.speed || this.speed;
    const voiceId = options?.voiceId || this.voiceId;
    const cacheKey = `${lang}_${voiceId}_${speed}_${text.trim()}`;

    // 1. Check audio cache
    const cachedUrl = getCachedAudioUrl(cacheKey);
    if (cachedUrl) {
      this.playAudioUrl(cachedUrl, text, options);
      return;
    }

    // 2. For short phrases (< 120 chars) and non-browser provider, try cloud pipeline API
    if (options?.provider !== "browser" && text.length < 250) {
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            language: lang,
            voiceId,
            speed,
            provider: options?.provider || "auto"
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.audioBase64) {
            const audioUrl = `data:${data.format || "audio/mpeg"};base64,${data.audioBase64}`;
            setCachedAudioUrl(cacheKey, audioUrl);
            this.playAudioUrl(audioUrl, text, options);
            return;
          }
        }
      } catch (err) {
        console.warn("Cloud TTS route attempt notice, using browser stream:", err);
      }
    }

    // 3. Fallback: Streaming sentence-by-sentence browser Web Speech API
    this.playTextStreamed(text, options?.onSentenceStart, options?.onComplete);
  }

  private playAudioUrl(url: string, captionText: string, options?: SpeakOptions) {
    if (typeof window === "undefined") return;
    this.isPlaying = true;
    options?.onSentenceStart?.(captionText);

    const audio = new Audio(url);
    audio.playbackRate = options?.speed || this.speed;
    this.currentAudioElement = audio;

    audio.onended = () => {
      this.isPlaying = false;
      this.currentAudioElement = null;
      options?.onComplete?.();
    };

    audio.onerror = () => {
      this.isPlaying = false;
      this.currentAudioElement = null;
      // Fallback to browser synthesis if audio failed
      this.playTextStreamed(captionText, options?.onSentenceStart, options?.onComplete);
    };

    audio.play().catch(() => {
      this.playTextStreamed(captionText, options?.onSentenceStart, options?.onComplete);
    });
  }

  /**
   * Splits text into natural sentence chunks and begins playback immediately.
   * This achieves ultra-low latency (<1.5s) by speaking the first sentence
   * while the rest is buffered in queue.
   */
  public playTextStreamed(
    text: string,
    onSentenceStart?: (sentence: string) => void,
    onComplete?: () => void
  ) {
    if (this.isMuted || typeof window === "undefined" || !("speechSynthesis" in window)) {
      onComplete?.();
      return;
    }

    this.stop();

    // Sentence splitting regex matching English, Hindi, Kannada, Tamil, Telugu punctuation
    const rawSentences = text
      .split(/(?<=[.?!।॥\n])\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (rawSentences.length === 0) {
      onComplete?.();
      return;
    }

    this.queue = [...rawSentences];
    this.playNextSentence(onSentenceStart, onComplete);
  }

  private playNextSentence(
    onSentenceStart?: (sentence: string) => void,
    onComplete?: () => void
  ) {
    if (this.queue.length === 0) {
      this.isPlaying = false;
      onComplete?.();
      return;
    }

    const sentence = this.queue.shift()!;
    this.isPlaying = true;
    onSentenceStart?.(sentence);

    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.lang = this.language;
    utterance.rate = this.speed;
    utterance.pitch = 1.0;

    // Pick best matching native voice if available
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = this.language.split("-")[0];
    const matchedVoice = voices.find(v => v.lang.startsWith(this.language)) ||
                         voices.find(v => v.lang.startsWith(langPrefix)) ||
                         voices.find(v => v.name.toLowerCase().includes(langPrefix));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => {
      this.playNextSentence(onSentenceStart, onComplete);
    };

    utterance.onerror = (e) => {
      console.warn("Speech synthesis notice:", e);
      this.playNextSentence(onSentenceStart, onComplete);
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }
}
