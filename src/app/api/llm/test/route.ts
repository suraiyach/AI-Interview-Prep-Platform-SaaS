import { NextResponse } from "next/server";
import { callLLM, LLMConfig } from "@/lib/ai/llm-provider";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const config: Partial<LLMConfig> = body.config || {};

    const response = await callLLM({
      prompt: "Respond with the single word 'CONNECTED' and nothing else.",
      systemPrompt: "You are a test ping agent. Answer only 'CONNECTED'.",
      config
    });

    if (response && response.text) {
      return NextResponse.json({
        success: true,
        message: "LLM handshake successful!",
        provider: response.provider,
        model: response.model,
        latencyMs: response.latencyMs,
        preview: response.text
      });
    }

    return NextResponse.json({
      success: false,
      error: `Failed to connect to ${config.provider || "selected"} LLM. Please verify your API key and network permissions.`
    }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({
      success: false,
      error: err?.message || "Internal LLM connection error"
    }, { status: 500 });
  }
}
