# InterviewPulse AI — Real SaaS AI Mock Interview Platform 🚀

**InterviewPulse AI** is a production-grade, fullstack SaaS platform designed for software engineers targeting offers at FAANG, unicorns, and high-growth tech startups. Built with a modern Linear/Vercel aesthetic, it features real-time voice & text mock interviews, AI resume parsing, candidate skill radar charts, shareable viral result cards, and an admin management console.

---

## 🌟 Key Features

### 1. 🎙️ Multilingual Voice Interviewer & Neural TTS Architecture
- **Unified `speak(text, language, options)` Router**:
  - Automatically routes Indian languages (**Hindi, Kannada, Tamil, Telugu**) to **Sarvam AI / Google Cloud TTS**, and English to **ElevenLabs / OpenAI TTS**, with automatic fallback to zero-latency **Web Speech API**.
- **Low-Latency Streaming Audio**:
  - LLM response is streamed and synthesized sentence-by-sentence (`.`, `?`, `!`, `।`, `॥`), beginning spoken audio in **< 1.5 seconds**.
- **Conversational Thinking Filler Audio**:
  - When candidate submits or pauses, the interviewer immediately speaks natural thinking fillers (e.g., *"Hmm, interesting approach... let me analyze the trade-offs you mentioned."* / *"हम्म, अच्छा पॉइंट... आइए आपके आर्किटेक्चरल ट्रेड-ऑफ्स का विश्लेषण करते हैं।"*) while the LLM completes grading.
- **Voice Personas & Cadence Controls**:
  - Select between **Dr. Evelyn Vance**, **Ananya Sharma** (Bilingual), and **Marcus Reed**.
  - Adjust speaking pace via a speed slider (**0.8x** measured, **1.0x** natural, **1.3x** brisk).
- **Speech-to-Text (STT) & Barge-In**:
  - Microphone dictation in native languages with animated waveforms, live dual captions, auto-detect silence (VAD), and instant interruption (barge-in).
- **Voice Delivery Analytics**:
  - Automatically measures **Speaking Pace (WPM)**, **Filler Words** ("um", "like", "मतलब", "ಅಂದರೆ"), and overall **Fluency %**.

### 2. 📄 AI Resume Scanner & ATS Auditor
- Upload PDF, DOCX, or TXT resumes (or test with sample FAANG resume).
- Automatically extracts technical skills, years of experience, and past project architectures.
- Computes an **ATS Readiness Score (0-100)** with recruiter optimization recommendations.
- **Resume-Driven Questions**: Extracted skills directly inject customized questions into your mock interviews (e.g. testing your past Redis or Kafka architecture).

### 3. 📊 Analytics Dashboard & Skill Radar
- **Radar Chart**: Evaluates candidate competencies across 5 dimensions:
  1. *System Architecture*
  2. *Core Tech Foundations*
  3. *Problem Solving*
  4. *Communication Clarity*
  5. *Production Best Practices*
- **Historical Score Trajectory**: Visual progression chart tracking growth session-over-session.
- **Streak Tracker**: Flame badges (🔥) and milestones to build daily interview stamina.
- **Strengths & Focus Areas**: Automatic synthesis of strongest skills and areas needing improvement.

### 4. 🏆 Global Leaderboard & Shareable Scorecards
- **Top 3 Podium**: Gold, Silver, and Bronze badges for top community engineers.
- **Verified Result Card**: Raycast/Linear-style viral scorecard displaying overall score, hiring recommendation, and radar metrics.
- **Instant Sharing**: 1-click sharing to Twitter / X, LinkedIn, and clipboard link copying with celebration confetti.
- **Portfolio & Resume Bullet Generator**:
  > *"Integrated neural TTS with a custom cloned interviewer voice across 4 languages, with streaming audio for sub-second response start."*

### 5. 🛡️ Admin Management Console
- Platform-wide statistics (total sessions, average score, token efficiency).
- **Question Bank Authoring**: Add, filter, and curate technical questions across all 8 disciplines and 4 difficulty levels.
- System engine status monitoring.

### 6. 🔐 Complete Authentication Flow & 1-Click Demos
- Email/password authentication, Google OAuth ready, and password reset flows.
- **1-Click Demo Login**: Instantly test as a candidate ("Alex Morgan") or as an administrator with zero friction.
- Dark & Light mode toggle with seamless theme persistence.
- **Command Palette (`⌘K`)**: Quick navigation anywhere in the application.

---

## 🛠️ TTS Cloud Pipeline & Architecture

| Provider | Best For | Languages Supported | Role in Pipeline |
|---|---|---|---|
| **Google Cloud TTS (Neural2 / Chirp)** | Indian languages & English | Hindi, Kannada, Tamil, Telugu, English | High naturalness, Assistant quality |
| **Sarvam AI (Bulbul)** | Indian languages & regional accents | Hindi, Kannada, Tamil, Telugu | Built specifically for Indian accents |
| **ElevenLabs** | Human-like English & Voice Cloning | English & Global | Custom cloned interviewer voice |
| **OpenAI TTS (`tts-1`)** | Natural English | English | Simple drop-in API setup |
| **Web Speech API (`speechSynthesis`)** | Zero-latency, zero-cost fallback | All browser-supported voices | Works offline without API keys |

### Voice Cloning Consent Policy
*In accordance with voice cloning ethics, custom interviewer voices should only be created from recordings of yourself or an agreed collaborator with explicit consent. Never clone unauthorized voices.*

---

## 📁 Project Architecture

```
src/
├── app/
│   ├── layout.tsx                    # Root layout with font, Navbar, Footer & Command Palette
│   ├── globals.css                   # Theme variables, glassmorphic styles, scrollbars
│   ├── page.tsx                      # SaaS landing page with live interactive hero demo
│   ├── (auth)/                       # Login, signup & password reset flows
│   ├── dashboard/page.tsx            # Candidate dashboard (Streaks, Radar, History, Strengths)
│   ├── interview/
│   │   ├── new/page.tsx              # Setup room (Track, Difficulty, Language, Duration, Resume)
│   │   ├── [id]/page.tsx             # Live voice room (Dual captions, barge-in, VAD, thinking fillers)
│   │   └── result/[id]/page.tsx      # Comprehensive scorecard, model answers & resume bullet
│   ├── resume/page.tsx               # Resume scanner, ATS score & skill extraction
│   ├── leaderboard/page.tsx          # Community leaderboard with Top 3 podium
│   ├── admin/page.tsx                # Admin management panel & question bank editor
│   ├── pricing/page.tsx              # Subscription pricing (Free, Pro, Campus) + simulated upgrade
│   └── api/
│       ├── interview/route.ts        # Interview generator API
│       ├── evaluate/route.ts         # AI evaluation rubric & voice analytics API
│       ├── tts/route.ts              # Unified Cloud TTS pipeline (Sarvam, ElevenLabs, OpenAI)
│       ├── resume/route.ts           # Resume parsing API
│       └── questions/route.ts        # Question bank API
├── components/
│   ├── Navbar.tsx                    # Header with responsive mobile menu & streak badge
│   ├── Footer.tsx                    # SaaS footer with status indicator
│   ├── ThemeToggle.tsx               # Dark/Light mode switcher
│   ├── AudioVisualizer.tsx           # Animated speech waveforms
│   ├── ShareCard.tsx                 # Viral shareable result scorecard
│   └── CommandMenu.tsx               # ⌘K quick search & jump modal
├── lib/
│   ├── voice/
│   │   ├── languages.ts              # Supported language configs & voice analytics
│   │   ├── voice-pipeline.ts         # MultilingualAudioPlayer (Streaming sentence TTS & barge-in)
│   │   └── tts-provider.ts           # Unified provider router, voice choices & thinking fillers
│   ├── ai/interviewer.ts             # AI generation & evaluation engine (Gemini + Heuristic)
│   ├── db/mock-store.ts              # LocalStorage & mock database synchronization
│   ├── questions-data.ts             # Extensive curated technical question bank
│   ├── types.ts                      # TypeScript definitions (VoiceMetrics, Evaluation)
│   └── utils.ts                      # Formatting, cn(), role configurations
└── prisma/
    └── schema.prisma                 # Production PostgreSQL Prisma schema
```

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone <repository-url>
cd ai-interview-prep
npm install
```

### 2. Environment Variables (Optional)
The platform operates **100% out of the box** using the built-in browser engine and heuristic rubrics.

To enable live LLM grading and cloud neural TTS providers, create a `.env.local` file:
```env
# AI Evaluation & Question Generation
GEMINI_API_KEY=your_gemini_api_key_here

# Neural TTS Cloud Providers (Optional)
SARVAM_API_KEY=your_sarvam_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
ELEVENLABS_VOICE_ID=your_custom_cloned_voice_id_here
OPENAI_API_KEY=your_openai_key_here

# Database (PostgreSQL / Supabase / Neon)
DATABASE_URL="postgresql://user:password@localhost:5432/interviewpulse"
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 📜 License
MIT License. Created for software engineers leveling up their technical interview skills.
