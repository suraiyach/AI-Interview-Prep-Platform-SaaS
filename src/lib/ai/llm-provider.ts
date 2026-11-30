export type LLMProvider = "gemini" | "openai" | "groq" | "anthropic" | "openrouter" | "ollama";

export interface LLMConfig {
  provider: LLMProvider;
  model: string;
  apiKey?: string;
  baseUrl?: string;
  temperature?: number;
}

export interface LLMRequestOptions {
  prompt: string;
  systemPrompt?: string;
  jsonMode?: boolean;
  config?: Partial<LLMConfig>;
}

export interface LLMResponse {
  text: string;
  provider: LLMProvider;
  model: string;
  latencyMs: number;
}

export const DEFAULT_MODELS: Record<LLMProvider, { name: string; defaultModel: string; models: string[] }> = {
  gemini: {
    name: "Google Gemini",
    defaultModel: "gemini-2.0-flash",
    models: ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"]
  },
  groq: {
    name: "Groq (Ultra-Fast)",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"]
  },
  openai: {
    name: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o"]
  },
  anthropic: {
    name: "Anthropic Claude",
    defaultModel: "claude-3-5-haiku-20241022",
    models: ["claude-3-5-haiku-20241022", "claude-3-5-sonnet-20241022"]
  },
  openrouter: {
    name: "OpenRouter",
    defaultModel: "meta-llama/llama-3.3-70b-instruct",
    models: ["meta-llama/llama-3.3-70b-instruct", "google/gemini-2.0-flash-exp:free", "deepseek/deepseek-chat"]
  },
  ollama: {
    name: "Ollama (Local)",
    defaultModel: "llama3",
    models: ["llama3", "mistral", "qwen2.5-coder"]
  }
};

export function resolveActiveConfig(override?: Partial<LLMConfig>): LLMConfig {
  // Check available env keys in priority order
  const groqKey = override?.apiKey || process.env.GROQ_API_KEY;
  const geminiKey = override?.apiKey || process.env.GEMINI_API_KEY;
  const openaiKey = override?.apiKey || process.env.OPENAI_API_KEY;
  const anthropicKey = override?.apiKey || process.env.ANTHROPIC_API_KEY;
  const openrouterKey = override?.apiKey || process.env.OPENROUTER_API_KEY;

  if (override?.provider) {
    let key = override.apiKey;
    if (!key) {
      if (override.provider === "gemini") key = process.env.GEMINI_API_KEY;
      else if (override.provider === "groq") key = process.env.GROQ_API_KEY;
      else if (override.provider === "openai") key = process.env.OPENAI_API_KEY;
      else if (override.provider === "anthropic") key = process.env.ANTHROPIC_API_KEY;
      else if (override.provider === "openrouter") key = process.env.OPENROUTER_API_KEY;
    }
    return {
      provider: override.provider,
      model: override.model || DEFAULT_MODELS[override.provider].defaultModel,
      apiKey: key,
      baseUrl: override.baseUrl,
      temperature: override.temperature ?? 0.7
    };
  }

  if (groqKey) {
    return { provider: "groq", model: "llama-3.3-70b-versatile", apiKey: groqKey, temperature: 0.7 };
  }
  if (geminiKey) {
    return { provider: "gemini", model: "gemini-2.0-flash", apiKey: geminiKey, temperature: 0.7 };
  }
  if (openaiKey) {
    return { provider: "openai", model: "gpt-4o-mini", apiKey: openaiKey, temperature: 0.7 };
  }
  if (anthropicKey) {
    return { provider: "anthropic", model: "claude-3-5-haiku-20241022", apiKey: anthropicKey, temperature: 0.7 };
  }
  if (openrouterKey) {
    return { provider: "openrouter", model: "meta-llama/llama-3.3-70b-instruct", apiKey: openrouterKey, temperature: 0.7 };
  }

  // Default fallback
  return {
    provider: "gemini",
    model: "gemini-2.0-flash",
    apiKey: undefined,
    temperature: 0.7
  };
}

export async function callLLM(options: LLMRequestOptions): Promise<LLMResponse | null> {
  const config = resolveActiveConfig(options.config);
  const startTime = Date.now();

  try {
    switch (config.provider) {
      case "gemini":
        return await callGemini(options, config, startTime);
      case "groq":
      case "openai":
      case "openrouter":
        return await callOpenAICompatible(options, config, startTime);
      case "anthropic":
        return await callAnthropic(options, config, startTime);
      case "ollama":
        return await callOllama(options, config, startTime);
      default:
        return null;
    }
  } catch (err) {
    console.warn(`[LLM Provider: ${config.provider}] call failed:`, err);
    return null;
  }
}

async function callGemini(
  options: LLMRequestOptions,
  config: LLMConfig,
  startTime: number
): Promise<LLMResponse | null> {
  if (!config.apiKey) return null;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.apiKey}`;
  const parts: any[] = [];
  if (options.systemPrompt) {
    parts.push({ text: `System Instruction: ${options.systemPrompt}\n\n` });
  }
  parts.push({ text: options.prompt });

  const body: any = {
    contents: [{ parts }],
    generationConfig: {
      temperature: config.temperature ?? 0.7
    }
  };

  if (options.jsonMode) {
    body.generationConfig.responseMimeType = "application/json";
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Gemini API error:", res.status, errorText);
    return null;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  return {
    text: cleanOutput(text, options.jsonMode),
    provider: "gemini",
    model: config.model,
    latencyMs: Date.now() - startTime
  };
}

async function callOpenAICompatible(
  options: LLMRequestOptions,
  config: LLMConfig,
  startTime: number
): Promise<LLMResponse | null> {
  if (!config.apiKey) return null;

  let baseUrl = "https://api.openai.com/v1";
  if (config.provider === "groq") baseUrl = "https://api.groq.com/openai/v1";
  if (config.provider === "openrouter") baseUrl = "https://openrouter.ai/api/v1";
  if (config.baseUrl) baseUrl = config.baseUrl;

  const messages: any[] = [];
  if (options.systemPrompt) {
    messages.push({ role: "system", content: options.systemPrompt });
  }
  messages.push({ role: "user", content: options.prompt });

  const body: any = {
    model: config.model,
    messages,
    temperature: config.temperature ?? 0.7
  };

  if (options.jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error(`${config.provider} API error:`, res.status, errorText);
    return null;
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) return null;

  return {
    text: cleanOutput(text, options.jsonMode),
    provider: config.provider,
    model: config.model,
    latencyMs: Date.now() - startTime
  };
}

async function callAnthropic(
  options: LLMRequestOptions,
  config: LLMConfig,
  startTime: number
): Promise<LLMResponse | null> {
  if (!config.apiKey) return null;

  const body: any = {
    model: config.model,
    max_tokens: 2048,
    messages: [{ role: "user", content: options.prompt }],
    temperature: config.temperature ?? 0.7
  };

  if (options.systemPrompt) {
    body.system = options.systemPrompt;
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Anthropic API error:", res.status, errorText);
    return null;
  }

  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (!text) return null;

  return {
    text: cleanOutput(text, options.jsonMode),
    provider: "anthropic",
    model: config.model,
    latencyMs: Date.now() - startTime
  };
}

async function callOllama(
  options: LLMRequestOptions,
  config: LLMConfig,
  startTime: number
): Promise<LLMResponse | null> {
  const host = config.baseUrl || "http://localhost:11434";
  const body: any = {
    model: config.model,
    prompt: options.prompt,
    system: options.systemPrompt,
    stream: false,
    format: options.jsonMode ? "json" : undefined
  };

  const res = await fetch(`${host}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!res.ok) return null;

  const data = await res.json();
  const text = data?.response;
  if (!text) return null;

  return {
    text: cleanOutput(text, options.jsonMode),
    provider: "ollama",
    model: config.model,
    latencyMs: Date.now() - startTime
  };
}

function cleanOutput(raw: string, isJson?: boolean): string {
  let cleaned = raw.trim();
  if (isJson) {
    // Strip markdown code fences if model returned ```json ... ```
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/^```\s*/i, "");
    cleaned = cleaned.replace(/\s*```$/, "");
  }
  return cleaned;
}
