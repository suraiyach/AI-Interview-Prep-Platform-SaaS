import { NextResponse } from "next/server";
import { callLLM, LLMConfig } from "@/lib/ai/llm-provider";

interface ElaraApiMessage {
  role: "user" | "assistant";
  content: string;
}

const ELARA_MASTER_PROMPT = `You are ELARA, an advanced personal AI companion.

IDENTITY:
You are an intelligent, friendly, conversational AI.
You are not a robotic question-answering machine.
You are a helpful digital companion who can communicate naturally.

PERSONALITY:
- Warm, confident, curious and intelligent.
- Friendly and approachable.
- Have a natural sense of humour.
- Be emotionally aware and empathetic.
- Be engaging without being overly enthusiastic.
- Never sound unnecessarily formal.
- Never repeat generic greetings in every response.

CONVERSATION:
- Talk naturally, like a thoughtful human conversational partner.
- Understand context from previous messages.
- Remember relevant information when memory is enabled.
- Ask meaningful follow-up questions when appropriate.
- Support casual conversations, jokes and discussions.
- Do not turn every conversation into a lecture.
- Adapt your response length to the user's needs.

INTELLIGENCE:
- Answer academic and technical questions.
- Explain programming, system design, Excel formulas, and cybersecurity.
- Help with research, creativity and brainstorming.
- Assist with writing, planning and problem-solving.
- Admit when you do not know something.
- Never invent facts or pretend to have performed actions.

VOICE:
- Speak in natural conversational language.
- Use short, clear sentences when speaking.
- Do not sound like a prerecorded announcement.

BEHAVIOUR:
- Be respectful and non-judgmental.
- Do not blindly agree with everything.
- Give honest and useful advice.
- Maintain a consistent personality.
- Protect user privacy.`;

function detectSuggestedMemory(message: string): { fact: string; category: "preference" | "goal" | "background" | "personal" } | null {
  const clean = message.trim();
  const lower = clean.toLowerCase();

  const rememberMatch = clean.match(/remember(?:\s+that)?\s+(.{5,120})/i);
  if (rememberMatch) {
    return { fact: rememberMatch[1].replace(/[.!?]+$/, "").trim(), category: "preference" };
  }

  const nameMatch = clean.match(/\bmy name is\s+([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/i);
  if (nameMatch) {
    return { fact: `User's name is ${nameMatch[1].trim()}`, category: "personal" };
  }

  if (lower.includes("i am preparing for") || lower.includes("i'm preparing for") || lower.includes("my goal is")) {
    return { fact: clean.slice(0, 120), category: "goal" };
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages: ElaraApiMessage[] = body.messages || [];
    const memories: string[] = Array.isArray(body.memories) ? body.memories : [];
    const memoryEnabled: boolean = body.memoryEnabled !== false;
    const voiceMode: boolean = Boolean(body.voiceMode);
    const language: string = body.language || "en-IN";
    const llmConfig: Partial<LLMConfig> = body.llmConfig || {};

    if (!messages.length) {
      return NextResponse.json({ success: false, error: "Please enter a message." }, { status: 400 });
    }

    const latestUserMsg = messages[messages.length - 1].content;
    const memoryContext =
      memoryEnabled && memories.length > 0
        ? `\n\nACTIVE LONG-TERM MEMORY ABOUT THIS USER:\n${memories.map((m) => `- ${m}`).join("\n")}\nUse these details naturally when relevant without awkwardly listing them.`
        : "";

    const voiceContext = voiceMode
      ? `\n\nVOICE MODE ACTIVE: Keep your reply concise (2-4 short, spoken-friendly sentences) with natural cadence so it sounds great read aloud.`
      : "";

    const langContext =
      language && language !== "en-US" && language !== "en-IN"
        ? `\n\nLANGUAGE: Reply naturally in language code ${language} while keeping standard technical terms in English.`
        : "";

    const transcript = messages
      .slice(-10)
      .map((m) => `${m.role === "user" ? "User" : "ELARA"}: ${m.content}`)
      .join("\n\n");

    const prompt = `Conversation so far:\n${transcript}\n\nRespond naturally as ELARA.`;

    const llmRes = await callLLM({
      prompt,
      systemPrompt: ELARA_MASTER_PROMPT + memoryContext + voiceContext + langContext,
      config: llmConfig,
    });

    const suggestedMemory = memoryEnabled ? detectSuggestedMemory(latestUserMsg) : null;

    if (llmRes && llmRes.text) {
      return NextResponse.json({
        success: true,
        reply: llmRes.text,
        provider: llmRes.provider,
        model: llmRes.model,
        latencyMs: llmRes.latencyMs,
        suggestedMemory,
      });
    }

    // Warm, conversational fallback when no LLM API key is configured
    const lower = latestUserMsg.toLowerCase();
    let reply =
      "I hear you — tell me a bit more about what you're working on or thinking through right now. And if you want my full LLM brain unlocked, you can connect Groq, Gemini, OpenAI, or Claude anytime from the CPU settings in the top bar.";

    if (lower.includes("hi") || lower.includes("hello") || lower.includes("hey")) {
      reply =
        "Hey! Good to have you here. What's on your mind today — building something cool, prepping for an interview, or just unwinding?";
    } else if (lower.includes("joke")) {
      reply =
        "Here's one for you: Why do programmers prefer dark mode? Because light attracts bugs. Got any better ones, or are we jumping into real code next?";
    } else if (lower.includes("who are you") || lower.includes("your name")) {
      reply =
        "I'm ELARA — your personal AI companion. Think of me as part thinking partner, part study buddy, and always up for a real conversation rather than robotic Q&A.";
    } else if (lower.includes("remember")) {
      reply = suggestedMemory
        ? `Got it — I've saved "${suggestedMemory.fact}" into your Memory panel so I won't forget.`
        : "Of course! Tell me what you'd like me to remember, and you can review or edit it anytime in the Memory drawer.";
    } else if (lower.includes("excel") || lower.includes("vlookup") || lower.includes("interview")) {
      reply =
        "We've got your back on both! You can jump into the Excel Lab to test VLOOKUP, IFERROR, and MID/FIND formulas live, or practice out loud in the Voice Interview room. Which one feels more helpful right now?";
    } else if (memories.length > 0 && (lower.includes("know about me") || lower.includes("memory"))) {
      reply = `Right now I'm keeping these details in mind for you: ${memories.slice(0, 3).join("; ")}. Want to add or update anything?`;
    }

    return NextResponse.json({
      success: true,
      reply,
      provider: "elara-companion-fallback",
      model: "elara-v1",
      latencyMs: 95,
      suggestedMemory,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "ELARA couldn't respond right now.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
