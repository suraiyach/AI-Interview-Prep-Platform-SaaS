import { RoleType, Difficulty, QuestionItem, AnswerEvaluation, ExtractedResume } from "../types";
import { DEFAULT_QUESTIONS } from "../questions-data";
import { analyzeVoiceResponse, SUPPORTED_LANGUAGES } from "../voice/languages";
import { callLLM, LLMConfig } from "./llm-provider";

export interface EvaluationInput {
  questionText: string;
  category: string;
  candidateAnswer: string;
  role: RoleType;
  difficulty: Difficulty;
  expectedKeyPoints?: string[];
  language?: string;
  timeSpentSec?: number;
  llmConfig?: Partial<LLMConfig>;
}

const NATIVE_QUESTION_TRANSLATIONS: Record<string, Record<string, string>> = {
  "hi-IN": {
    "fe-1": "React का virtual DOM reconciliation और fiber reconciler अंदरूनी रूप से कैसे काम करता है? समझाइए कि React 18/19 की concurrent rendering और startTransition सामान्य re-rendering की तुलना में यूजर अनुभव (UX) को कैसे बेहतर बनाते हैं?",
    "fe-2": "एक Next.js e-commerce एप्लिकेशन में Core Web Vitals काफी खराब हैं: LCP 4.2s, INP 380ms और CLS 0.25 है। आप प्रत्येक मेट्रिक को स्टेप-बाय-स्टेप कैसे प्रोफाइल और ऑप्टिमाइज़ करेंगे?",
    "be-1": "आप एक फ्लैश-सेल के लिए इन्वेंट्री रिज़र्वेशन सिस्टम डिज़ाइन कर रहे हैं जहाँ 10,000 यूज़र्स एक ही सेकंड में उपलब्ध केवल 50 आइटम्स खरीदना चाहते हैं। हाई थ्रूपुट बनाए रखते हुए आप ओवरसेलिंग को कैसे रोकेंगे?",
    "sd-1": "Bitly या TinyURL जैसी URL शॉर्टनर सर्विस डिज़ाइन कीजिए जो प्रति माह 10 बिलियन क्लिक्स और 500 मिलियन एक्टिव URLs संभाल सके। URL encoding, storage layer, और CDN caching पर ध्यान दें।"
  },
  "kn-IN": {
    "fe-1": "React ನ virtual DOM reconciliation ಮತ್ತು fiber reconciler ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ? React 18/19 ರ concurrent rendering ಮತ್ತು startTransition ಬಳಕೆದಾರರ ಅನುಭವವನ್ನು (UX) ಹೇಗೆ ಸುಧಾರಿಸುತ್ತದೆ ಎಂದು ವಿವರಿಸಿ?",
    "be-1": "ಫ್ಲ್ಯಾಶ್ ಸೇಲ್‌ಗಾಗಿ 10,000 ಬಳಕೆದಾರರು ಕೇವಲ 50 ಐಟಂಗಳನ್ನು ಒಂದೇ ಸೆಕೆಂಡಿನಲ್ಲಿ ಖರೀದಿಸಲು ಪ್ರಯತ್ನಿಸುತ್ತಿರುವಾಗ ನೀವು ಓವರ್‌ಸೆಲ್ಲಿಂಗ್ ಅನ್ನು ಹೇಗೆ ತಡೆಯುತ್ತೀರಿ ಮತ್ತು ಹೈ ಥ್ರೂಪುಟ್ ಅನ್ನು ಹೇಗೆ ಕಾಪಾಡಿಕೊಳ್ಳುತ್ತೀರಿ?",
    "sd-1": "Bitly ತರಹದ URL shortening ಸೇವೆಯನ್ನು ತಿಂಗಳಿಗೆ 10 ಬಿಲಿಯನ್ ಕ್ಲಿಕ್‌ಗಳನ್ನು ನಿಭಾಯಿಸಲು ಹೇಗೆ ವಿನ್ಯಾಸಗೊಳಿಸುತ್ತೀರಿ? Storage layer ಮತ್ತು caching ತಂತ್ರದ ಮೇಲೆ ಗಮನಹರಿಸಿ."
  },
  "ta-IN": {
    "fe-1": "React-ன் virtual DOM reconciliation மற்றும் fiber reconciler எவ்வாறு செயல்படுகிறது? React 18/19 concurrent rendering மற்றும் startTransition பயனர் அனுபவத்தை (UX) எவ்வாறு மேம்படுத்துகிறது என்பதை விளக்குங்கள்?",
    "be-1": "ஒரு ஃபிளாஷ் விற்பனையில் 10,000 பயனர்கள் ஒரே நேரத்தில் 50 பொருட்களை வாங்க முயலும் போது, அதிக செயல்திறனுடன் overselling-ஐ எவ்வாறு தடுப்பீர்கள்?",
    "sd-1": "Bitly போன்ற URL shortening சேவையை மாதத்திற்கு 10 பில்லியன் கிளிக்குகளை கையாளும் வகையில் எவ்வாறு வடிவமைப்பீர்கள்? சேமிப்பு மற்றும் caching உத்தியை விவரியுங்கள்."
  },
  "te-IN": {
    "fe-1": "React యొక్క virtual DOM reconciliation మరియు fiber reconciler అంతర్గతంగా ఎలా పనిచేస్తాయి? React 18/19 concurrent rendering మరియు startTransition యూజర్ అనుభవాన్ని (UX) ఎలా మెరుగుపరుస్తాయో వివరించండి?",
    "be-1": "ఫ్లాష్ సేల్‌లో 10,000 మంది వినియోగదారులు ఒకే సెకనులో 50 వస్తువులను కొనుగోలు చేయడానికి ప్రయత్నిస్తున్నప్పుడు, మీరు ఓవర్‌సెల్లింగ్‌ను ఎలా నిరోధిస్తారు?",
    "sd-1": "నెలకు 10 బిలియన్ క్లిక్‌లను నిర్వహించగల Bitly వంటి URL షార్ట్‌నర్ సేవను ఎలా డిజైన్ చేస్తారు? Storage layer మరియు caching స్ట్రాటజీని వివరించండి."
  }
};

export async function generateQuestionsForSession(
  role: RoleType,
  difficulty: Difficulty,
  count: number = 3,
  resumeContext?: Partial<ExtractedResume>,
  language: string = "en-US",
  llmConfig?: Partial<LLMConfig>
): Promise<QuestionItem[]> {
  const isMultilingual = language && language !== "en-US";
  const langConfig = SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES["en-US"];

  const prompt = `You are a Principal Engineering Hiring Manager at a top tech company (FAANG / Stripe).
Generate ${count} technical interview questions for a candidate interviewing for the role: ${role} at experience level: ${difficulty}.
${resumeContext ? `The candidate has the following background skills: ${resumeContext.skills?.join(", ")} and past projects: ${JSON.stringify(resumeContext.topProjects || [])}. Make at least 1 question reference or test one of their specific skills/projects.` : ""}
${isMultilingual ? `CRITICAL MULTILINGUAL INSTRUCTION: The candidate is conducting this interview in ${langConfig.name} (${langConfig.nativeName}). Output the question prompt, hints, and modelAnswer in ${langConfig.name} (${langConfig.nativeName} script), while keeping core standard technical terms (e.g. React, Next.js, Redis, Kafka, Distributed Systems, Sharding) in standard English/Latin characters as spoken in technical workplaces.` : ""}

Return ONLY a valid JSON array of objects with keys:
- id: string
- role: "${role}"
- difficulty: "${difficulty}"
- category: string (e.g. "Architecture", "Performance", "Concurrency")
- prompt: string (the interview question in ${langConfig.name})
- hints: array of 2-3 hint strings
- expectedKeyPoints: array of 3-4 key points a strong engineer must mention
- modelAnswer: string (a concise 3-4 sentence exemplary answer)
Do NOT include markdown formatting or extra text. Output strictly valid JSON.`;

  const response = await callLLM({
    prompt,
    systemPrompt: "You are an elite Principal Technical Hiring Manager generating deep technical interview questions. You output strictly JSON.",
    jsonMode: true,
    config: llmConfig
  });

  if (response?.text) {
    try {
      const parsed = JSON.parse(response.text);
      const list = Array.isArray(parsed) ? parsed : parsed.questions;
      if (Array.isArray(list) && list.length > 0) {
        return list.slice(0, count);
      }
    } catch (e) {
      console.warn("AI generation JSON parse error, falling back to curated bank:", e);
    }
  }

  // Fallback: Smart bank filtering + customized resume question
  const matching = DEFAULT_QUESTIONS.filter(q => q.role === role);
  const otherQuestions = DEFAULT_QUESTIONS.filter(q => q.role !== role);
  const pool = matching.length > 0 ? matching : otherQuestions;

  // Clone and select
  const selected: QuestionItem[] = [...pool].sort(() => 0.5 - Math.random()).slice(0, count);

  // Apply localized native translations if available for Indian languages
  if (language && language !== "en-US" && NATIVE_QUESTION_TRANSLATIONS[language]) {
    const dict = NATIVE_QUESTION_TRANSLATIONS[language];
    selected.forEach(q => {
      if (dict[q.id]) {
        q.prompt = dict[q.id];
      }
    });
  }

  // If candidate uploaded resume skills, dynamically personalize question #1
  if (resumeContext && resumeContext.skills && resumeContext.skills.length > 0) {
    const topSkill = resumeContext.skills[0];
    let resumePrompt = `According to your resume, you have deep hands-on experience with ${topSkill}. Walk me through a challenging architectural bottleneck or production outage you diagnosed involving ${topSkill}, how you isolated the root cause, and the quantifiable trade-offs of your final fix.`;

    if (language === "hi-IN") {
      resumePrompt = `आपके रेज़्यूमे के अनुसार, आपको ${topSkill} पर गहरा अनुभव है। ${topSkill} से जुड़े किसी ऐसे कठिन architectural bottleneck या प्रोडक्शन इश्यू के बारे में बताइए जिसे आपने डायग्नोज़ किया हो और उस समस्या को हल करने में आपने क्या trade-offs लिए?`;
    } else if (language === "kn-IN") {
      resumePrompt = `ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಪ್ರಕಾರ, ನೀವು ${topSkill} ಜೊತೆಗೆ ಕೆಲಸ ಮಾಡಿದ ಅನುಭವವನ್ನು ಹೊಂದಿದ್ದೀರಿ. ${topSkill} ನಲ್ಲಿ ನೀವು ಎದುರಿಸಿದ ತಾಂತ್ರಿಕ ಸವಾಲು ಅಥವಾ architectural trade-off ಬಗ್ಗೆ ವಿವರಿಸಿ?`;
    } else if (language === "ta-IN") {
      resumePrompt = `உங்கள் ரெஸ்யூமின்படி, உங்களுக்கு ${topSkill} உடன் பணிபுரிந்த அனுபவம் உள்ளது. ${topSkill} இல் நீங்கள் எதிர்கொண்ட தொழில்நுட்ப சிக்கல் அல்லது trade-off பற்றி விவரிக்க முடியுமா?`;
    } else if (language === "te-IN") {
      resumePrompt = `మీ రెజ్యూమ్ ప్రకారం, మీకు ${topSkill} తో పనిచేసిన అనుభవం ఉంది. ${topSkill} తో పనిచేస్తున్నప్పుడు మీరు ఎదుర్కొన్న సాంకేతిక సమస్య లేదా trade-off గురించి వివరించగలరా?`;
    }

    selected[0] = {
      id: `resume-custom-${Date.now()}`,
      role: role,
      difficulty: difficulty,
      category: `${topSkill} Deep Dive & Architecture`,
      prompt: resumePrompt,
      hints: [
        `Focus on root cause analysis in ${topSkill}`,
        "Explain quantifiable metrics (latency reduction, memory usage, throughput)",
        "Highlight alternative solutions considered"
      ],
      expectedKeyPoints: [
        "Identifies concrete technical limitation or bottleneck",
        "Explains debugging methodology, profiling tools, or metrics observed",
        "Evaluates trade-offs of the chosen solution vs alternatives",
        "Demonstrates measurable business or performance impact"
      ],
      modelAnswer: `In my project utilizing ${topSkill}, we encountered significant contention under high concurrent workloads. By profiling with tracing and memory heap dumps, we discovered the bottleneck stemmed from unindexed lookups and synchronous blocking calls. We refactored to an asynchronous non-blocking pipeline with connection pooling and caching. This reduced p99 latency by 72% and eliminated timeouts during traffic spikes.`
    };
  }

  return selected;
}

export async function evaluateCandidateAnswer(input: EvaluationInput): Promise<AnswerEvaluation> {
  const langCode = input.language || "en-US";
  const durationSec = input.timeSpentSec || 60;

  // Compute voice-specific metrics (WPM, filler words, speaking pace, fluency)
  const voiceMetrics = analyzeVoiceResponse(input.candidateAnswer, durationSec, langCode);

  const isMultilingual = langCode && langCode !== "en-US";
  const langConfig = SUPPORTED_LANGUAGES[langCode] || SUPPORTED_LANGUAGES["en-US"];

  const prompt = `You are a Principal Tech Interviewer evaluating a candidate's answer.
Role: ${input.role} (${input.difficulty} Level)
Language: ${langConfig.name} (${langConfig.nativeName})
Question: "${input.questionText}"
Expected Key Points: ${JSON.stringify(input.expectedKeyPoints || [])}
Candidate Answer: "${input.candidateAnswer}"
Candidate Voice Metrics: Speaking Pace: ${voiceMetrics.wpm} WPM (${voiceMetrics.paceRating}), Filler Words: ${voiceMetrics.fillersCount} (${voiceMetrics.detectedFillers.join(", ")})

Analyze the candidate's answer critically and objectively. Return ONLY a valid JSON object matching:
{
  "score": number between 20 and 100,
  "accuracyScore": number between 20 and 100,
  "clarityScore": number between 20 and 100,
  "depthScore": number between 20 and 100,
  "relevanceScore": number between 20 and 100,
  "critique": "2-3 sentences of constructive feedback${isMultilingual ? ` in ${langConfig.name}` : ""}",
  "strengths": ["string", "string"],
  "improvements": ["string", "string"],
  "modelAnswer": "An ideal, industry-grade response that would earn an offer at FAANG${isMultilingual ? ` in ${langConfig.name} (with English technical terms)` : ""}",
  "followUpQuestion": "A probing follow-up question digging deeper into their trade-offs"
}
Do NOT include markdown backticks or commentary outside the JSON.`;

  const response = await callLLM({
    prompt,
    systemPrompt: "You are a Principal Tech Interviewer evaluating a candidate's answer with rigorous criteria. You output strictly JSON.",
    jsonMode: true,
    config: input.llmConfig
  });

  if (response?.text) {
    try {
      const parsed = JSON.parse(response.text);
      parsed.voiceMetrics = {
        ...voiceMetrics,
        language: langCode
      };
      return parsed;
    } catch (e) {
      console.warn("AI evaluation fallback activated:", e);
    }
  }

  // Intelligent heuristic rubric evaluator
  const words = input.candidateAnswer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let accuracy = 70;
  let clarity = 75;
  let depth = 65;
  let relevance = 75;

  const keyPoints = input.expectedKeyPoints || [];
  let hitPoints = 0;
  keyPoints.forEach(kp => {
    const terms = kp.toLowerCase().split(/\s+/).filter(t => t.length > 4);
    const hasHit = terms.some(t => input.candidateAnswer.toLowerCase().includes(t));
    if (hasHit) hitPoints++;
  });

  if (wordCount > 60) depth += 15;
  if (wordCount > 120) depth += 10;
  if (hitPoints >= 2) accuracy += 15;
  if (hitPoints >= 3) accuracy += 10;

  if (voiceMetrics.fillersCount > 3) {
    clarity = Math.max(50, clarity - 10);
  } else {
    clarity += 10;
  }

  accuracy = Math.min(98, Math.max(35, accuracy));
  clarity = Math.min(98, Math.max(40, clarity));
  depth = Math.min(98, Math.max(30, depth));
  relevance = Math.min(98, Math.max(40, relevance));

  const overall = Math.round((accuracy * 0.35) + (clarity * 0.25) + (depth * 0.25) + (relevance * 0.15));

  let critique = `Solid technical articulation in ${langConfig.name}. You addressed the core mechanics with reasonable trade-off analysis.`;
  if (overall >= 85) {
    critique = `Outstanding senior-level response in ${langConfig.name}. Clear architectural reasoning, precise trade-off evaluation, and natural speaking cadence.`;
  } else if (overall < 70) {
    critique = `The response covers foundational concepts in ${langConfig.name}, but lacks depth regarding edge-case mitigation, quantifiable metrics, and alternative designs.`;
  }

  if (langCode === "hi-IN") {
    critique = overall >= 85
      ? "शानदार तकनीकी उत्तर। आपने सिस्टम के कोर आर्किटेक्चर और trade-offs को बहुत स्पष्ट रूप से समझाया।"
      : "बुनियादी बातें सही हैं, लेकिन p99 latency और failure scenarios पर और गहरा विवरण देने की आवश्यकता है।";
  } else if (langCode === "kn-IN") {
    critique = overall >= 85
      ? "ಅತ್ಯುತ್ತಮ ತಾಂತ್ರಿಕ ವಿವರಣೆ. ನೀವು ಆರ್ಕಿಟೆಕ್ಚರಲ್ ಟ್ರೇಡ್-ಆಫ್‌ಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿದ್ದೀರಿ."
      : "ಮೂಲ ಪರಿಕಲ್ಪನೆಗಳು ಸರಿಯಾಗಿವೆ, ಆದರೆ ಹೆಚ್ಚಿನ ತಾಂತ್ರಿಕ ಆಳ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ ಅಗತ್ಯವಿದೆ.";
  } else if (langCode === "ta-IN") {
    critique = overall >= 85
      ? "சிறந்த தொழில்நுட்ப விளக்கம். நீங்கள் trade-offs-ஐ மிக தெளிவாக விளக்கியுள்ளீர்கள்."
      : "அடிப்படை கருத்துக்கள் சரியாக உள்ளன, ஆனால் ஆழமான தொழில்நுட்ப விளக்கம் தேவை.";
  } else if (langCode === "te-IN") {
    critique = overall >= 85
      ? "అద్భుతమైన సాంకేతిక సమాధానం. మీరు trade-offs ని చాలా స్పష్టంగా వివరించారు."
      : "ప్రాథమిక అంశాలు బాగున్నాయి, కానీ లోతైన సాంకేతిక విశ్లేషణ అవసరం.";
  }

  return {
    score: overall,
    accuracyScore: accuracy,
    clarityScore: clarity,
    depthScore: depth,
    relevanceScore: relevance,
    critique,
    strengths: [
      `Demonstrated solid command of ${input.category}`,
      `Speech delivery maintained a steady pace (${voiceMetrics.wpm} WPM)`,
      hitPoints > 0 ? "Directly referenced expected architectural criteria" : "Articulated logical problem-solving workflow"
    ],
    improvements: [
      "Quantify impact with explicit metrics (e.g. p99 latency targets, cache hit ratios, memory overhead)",
      "Proactively outline failure modes and degradation strategies",
      voiceMetrics.fillersCount > 2 ? `Reduce conversational fillers ("${voiceMetrics.detectedFillers.slice(0, 2).join('", "')}") by embracing deliberate pauses` : "Discuss alternative distributed primitives considered"
    ],
    modelAnswer: `A comprehensive answer for this ${input.difficulty} question must clearly explain the foundational principles, discuss horizontal scaling trade-offs, detail caching/indexing strategies, and quantify resilience targets (e.g., SLAs, idempotent retry loops, and telemetry).`,
    followUpQuestion: `How would your proposed design behave during a catastrophic network partition where 40% of read replicas become unreachable?`,
    voiceMetrics: {
      ...voiceMetrics,
      language: langCode
    }
  };
}

export async function parseResumeWithLLM(
  rawText: string,
  fileName: string = "resume.pdf",
  llmConfig?: Partial<LLMConfig>
): Promise<ExtractedResume> {
  const prompt = `You are an expert Technical Recruiter and ATS parser for FAANG engineering roles.
Analyze this resume text and extract technical skills, estimated years of experience, target role fit, top 2 projects, ATS score (out of 100), key strengths, and constructive improvements.

Resume Text:
"""
${rawText.slice(0, 4000)}
"""

Return ONLY a valid JSON object matching:
{
  "name": "Candidate Name (or Alex Morgan if not found)",
  "email": "email or candidate@example.com",
  "skills": ["Array", "of", "concrete", "technical", "skills"],
  "targetRole": "FRONTEND" | "BACKEND" | "FULLSTACK" | "SYSTEM_DESIGN" | "DATA_ENGINEERING" | "DEVOPS_CLOUD" | "BEHAVIORAL",
  "yearsExperience": number,
  "atsScore": number between 60 and 98,
  "summary": "1-2 sentence professional executive summary",
  "topProjects": [
    {
      "title": "Project Name",
      "description": "What was built and the technical impact",
      "technologies": ["tech1", "tech2"]
    }
  ],
  "strengths": ["strength 1", "strength 2"],
  "resumeImprovements": ["improvement 1", "improvement 2"]
}
Output strictly JSON without markdown formatting.`;

  const response = await callLLM({
    prompt,
    systemPrompt: "You are an elite ATS and Tech Recruiter JSON parser.",
    jsonMode: true,
    config: llmConfig
  });

  if (response?.text) {
    try {
      const parsed = JSON.parse(response.text);
      return {
        id: `res-${Date.now()}`,
        fileName,
        name: parsed.name || "Alex Morgan",
        email: parsed.email || "candidate@example.com",
        skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : ["TypeScript", "React", "Next.js"],
        targetRole: parsed.targetRole || "FULLSTACK",
        yearsExperience: parsed.yearsExperience || 3,
        atsScore: parsed.atsScore || 85,
        summary: parsed.summary || "Fullstack Software Engineer with experience architecting modern web platforms.",
        topProjects: parsed.topProjects || [],
        strengths: parsed.strengths || ["Clean technical coverage", "Quantified achievements"],
        resumeImprovements: parsed.resumeImprovements || ["Add more numerical metrics to earlier roles"],
        uploadedAt: new Date().toISOString()
      };
    } catch (e) {
      console.warn("LLM resume parse error, using heuristic fallback:", e);
    }
  }

  return parseMockResumeText(rawText, fileName);
}

export function parseMockResumeText(rawText: string, fileName: string = "resume.pdf"): ExtractedResume {
  const textLower = rawText.toLowerCase();

  const commonSkills = [
    "TypeScript", "JavaScript", "React", "Next.js", "Node.js", "Python",
    "PostgreSQL", "Redis", "Kafka", "Docker", "Kubernetes", "AWS",
    "GraphQL", "REST APIs", "Tailwind CSS", "Microservices", "CI/CD",
    "MongoDB", "Go", "Java", "System Design", "SQL"
  ];

  const detectedSkills = commonSkills.filter(skill => 
    textLower.includes(skill.toLowerCase())
  );

  const skills = detectedSkills.length > 0 
    ? detectedSkills 
    : ["TypeScript", "React", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker", "REST APIs"];

  let targetRole: RoleType = "FULLSTACK";
  if (textLower.includes("data engineer") || textLower.includes("spark") || textLower.includes("etl")) {
    targetRole = "DATA_ENGINEERING";
  } else if (textLower.includes("devops") || textLower.includes("cloud") || textLower.includes("kubernetes")) {
    targetRole = "DEVOPS_CLOUD";
  } else if (textLower.includes("frontend") || (textLower.includes("react") && !textLower.includes("backend"))) {
    targetRole = "FRONTEND";
  } else if (textLower.includes("backend") || textLower.includes("microservices")) {
    targetRole = "BACKEND";
  }

  let atsScore = 72;
  if (textLower.includes("%") || textLower.includes("reduced") || textLower.includes("improved")) {
    atsScore += 12;
  }
  if (skills.length > 5) atsScore += 8;
  atsScore = Math.min(96, atsScore);

  return {
    id: `res-${Date.now()}`,
    fileName: fileName,
    name: "Alex Morgan",
    email: "alex.morgan@example.com",
    skills: skills,
    targetRole: targetRole,
    yearsExperience: 3,
    atsScore: atsScore,
    summary: "Fullstack Software Engineer with experience architecting modern web applications, high-throughput APIs, and responsive design systems.",
    topProjects: [
      {
        title: "Distributed Caching & Realtime Messaging Platform",
        description: "Architected a real-time event streaming service supporting 50k concurrent WebSockets using Redis Pub/Sub and Node.js.",
        technologies: ["Node.js", "Redis", "TypeScript", "Docker"]
      },
      {
        title: "Enterprise SaaS Analytics Dashboard",
        description: "Built high-performance interactive dashboards with Next.js App Router, SSR caching, and automated Core Web Vitals optimization.",
        technologies: ["Next.js", "React", "Tailwind CSS", "PostgreSQL"]
      }
    ],
    strengths: [
      "Strong tech stack coverage across both modern frontend and backend infrastructure",
      "Contains quantifiable metrics and business impact statements",
      "Clean formatting compatible with standard ATS keyword scanners"
    ],
    resumeImprovements: [
      "Add more numerical impact to earlier roles (e.g. '% latency cut', '$ saved on cloud bill')",
      "Include a direct GitHub or portfolio link with live production demos",
      "Tailor your summary headline directly to your dream tier (e.g. 'Senior Systems & Fullstack Engineer')"
    ],
    uploadedAt: "2026-11-28T12:00:00.000Z"
  };
}
