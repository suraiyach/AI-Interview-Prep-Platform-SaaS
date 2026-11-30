import { NextResponse } from "next/server";
import { callLLM, LLMConfig } from "@/lib/ai/llm-provider";

export interface BotChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: BotChatMessage[] = body.messages || [];
    const llmConfig: Partial<LLMConfig> = body.llmConfig || {};

    if (!messages || messages.length === 0) {
      return NextResponse.json({ success: false, error: "Messages array is empty" }, { status: 400 });
    }

    const latestUserMessage = messages[messages.length - 1].content;

    const systemPrompt = `You are "PulseBot", the premier AI Technical Interview Copilot embedded on the InterviewPulse AI platform.
Your mission:
1. Help candidates crack senior & staff software engineering interviews (System Design, Frontend React/Next.js, Backend Distributed Systems, Concurrency, Behavioral STAR format).
2. Explain InterviewPulse features:
   - Multilingual Voice Interviewer in 5 languages (English, Hindi, Kannada, Tamil, Telugu) with barge-in interruption.
   - Optical ATS Resume Scanner with keyword extraction & pass-rate benchmarking.
   - Competency Radar Dashboard tracking architectural depth, problem-solving, and communication pacing.
3. If the user asks for a mock question, give them one, ask them to answer, and evaluate their reply with an offer verdict (Strong Hire / Hire / Lean / No Hire).
4. If the user writes in Hindi, Kannada, Tamil, or Telugu, reply in that language naturally with English tech terms.
5. Format your replies with high-craft markdown, bold technical terms, and concise bullets. Keep answers under 150 words unless asked for an in-depth breakdown.`;

    // Construct conversation transcript for context
    const conversationTranscript = messages
      .slice(-6)
      .map(m => `${m.role === "user" ? "Candidate" : "PulseBot"}: ${m.content}`)
      .join("\n\n");

    const prompt = `Conversation history:\n${conversationTranscript}\n\nCandidate: ${latestUserMessage}\n\nPulseBot:`;

    const llmRes = await callLLM({
      prompt,
      systemPrompt,
      config: llmConfig
    });

    if (llmRes && llmRes.text) {
      return NextResponse.json({
        success: true,
        reply: llmRes.text,
        provider: llmRes.provider,
        model: llmRes.model,
        latencyMs: llmRes.latencyMs
      });
    }

    // Heuristic Fallback Responses if LLM is offline or no keys configured
    const query = latestUserMessage.toLowerCase();
    let fallbackReply = "I'm PulseBot, your AI Interview Copilot! Ask me any engineering interview question (e.g., 'How does Redis Pub/Sub compare to Kafka?', 'Give me a System Design question', or 'How does voice interview mode work?').";

    if (query.includes("voice") || query.includes("language") || query.includes("hindi") || query.includes("kannada")) {
      fallbackReply = "🎙️ **InterviewPulse Voice Engine:**\n- We support real-time speech-to-text and sub-second neural audio playback across **5 languages** (English, Hindi, Kannada, Tamil, Telugu).\n- Features **Barge-In (Press `Esc` to interrupt)**, conversational fillers (*'Hmm, interesting approach...'*) to eliminate dead air, and speaking pace analysis (WPM & filler words).\n- Try it now by clicking **'Mock Interview'** in the top navigation!";
    } else if (query.includes("system design") || query.includes("tinyurl") || query.includes("rate limit")) {
      fallbackReply = "📐 **System Design Framework:**\n1. **Scope Requirements**: Functional (write URL, redirect URL) vs Non-Functional (10k writes/sec, 100k reads/sec, <50ms p99 latency).\n2. **High-Level Arch**: DNS → Anycast CDN → API Gateway → App Cluster → Cache Layer (Redis cluster) → Persistent DB (PostgreSQL sharded by hash).\n3. **Deep Dives**: Hash collision strategies (Base62 vs KGS service), cache eviction policies (LRU with jittered TTLs), and read-replica replication lag mitigation.";
    } else if (query.includes("resume") || query.includes("ats")) {
      fallbackReply = "📄 **ATS Resume Auditor:**\n- Upload your PDF/DOCX on the **Resume page**.\n- Our optical parser scans for high-impact technical entities (e.g. Docker, Kafka, Redis, Next.js) and computes your **ATS Pass Rate**.\n- Bonus: Extracted skills automatically customize your mock interview questions!";
    } else if (query.includes("mock") || query.includes("question") || query.includes("ask me")) {
      fallbackReply = "🎯 **Quick Mock Challenge:**\n\n*\"Explain how React Fiber schedules work and how concurrent mode differentiates urgent user input (like typing into a search box) from non-urgent state updates via startTransition.\"*\n\nType your answer below and I'll grade your technical depth!";
    }

    return NextResponse.json({
      success: true,
      reply: fallbackReply,
      provider: "heuristic-fallback",
      model: "pulse-bot-v2",
      latencyMs: 120
    });
  } catch (err: any) {
    console.error("Bot API error:", err);
    return NextResponse.json({ success: false, error: err?.message || "Bot failed to respond" }, { status: 500 });
  }
}
