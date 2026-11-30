import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, language = "en-US", voiceId, speed = 1.0, provider = "auto" } = body;

    if (!text) {
      return NextResponse.json({ success: false, error: "Text is required" }, { status: 400 });
    }

    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;
    const sarvamKey = process.env.SARVAM_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    // Route based on requested provider or automatic language optimal mix:
    // - Indian languages (hi-IN, kn-IN, ta-IN, te-IN) -> Sarvam AI if key exists
    // - English (en-US) -> ElevenLabs or OpenAI if keys exist
    const isIndianLanguage = language.startsWith("hi") || language.startsWith("kn") || language.startsWith("ta") || language.startsWith("te");

    if ((provider === "sarvam" || provider === "auto") && isIndianLanguage && sarvamKey) {
      try {
        const response = await fetch("https://api.sarvam.ai/text-to-speech", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-subscription-key": sarvamKey
          },
          body: JSON.stringify({
            inputs: [text],
            target_language_code: language,
            speaker: voiceId === "marcus_reed" ? "meera" : "ananya",
            pitch: 0,
            pace: speed,
            loudness: 1.5,
            speech_sample_rate: 22050,
            enable_preprocessing: true,
            model: "bulbul:v1"
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.audios && data.audios[0]) {
            return NextResponse.json({
              success: true,
              provider: "sarvam",
              audioBase64: data.audios[0],
              format: "audio/wav"
            });
          }
        }
      } catch (e) {
        console.warn("Sarvam AI TTS error, falling back:", e);
      }
    }

    if ((provider === "elevenlabs" || provider === "auto") && !isIndianLanguage && elevenLabsKey) {
      try {
        const selectedVoice = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // Default Rachel / custom cloned voice
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoice}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "xi-api-key": elevenLabsKey
          },
          body: JSON.stringify({
            text: text,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75
            }
          })
        });

        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString("base64");
          return NextResponse.json({
            success: true,
            provider: "elevenlabs",
            audioBase64: base64,
            format: "audio/mpeg"
          });
        }
      } catch (e) {
        console.warn("ElevenLabs TTS error, falling back:", e);
      }
    }

    if ((provider === "openai" || provider === "auto") && openaiKey) {
      try {
        const response = await fetch("https://api.openai.com/v1/audio/speech", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${openaiKey}`
          },
          body: JSON.stringify({
            model: "tts-1",
            input: text,
            voice: voiceId === "marcus_reed" ? "onyx" : "nova",
            speed: speed
          })
        });

        if (response.ok) {
          const arrayBuffer = await response.arrayBuffer();
          const base64 = Buffer.from(arrayBuffer).toString("base64");
          return NextResponse.json({
            success: true,
            provider: "openai",
            audioBase64: base64,
            format: "audio/mpeg"
          });
        }
      } catch (e) {
        console.warn("OpenAI TTS error, falling back:", e);
      }
    }

    // Default zero-cost fallback: tell client to use Web Speech API
    return NextResponse.json({
      success: true,
      provider: "browser",
      fallbackToBrowser: true,
      message: "Client Web Speech API active (zero cost, zero latency)"
    });
  } catch (err: unknown) {
    console.error("TTS Pipeline error:", err);
    return NextResponse.json({
      success: true,
      provider: "browser",
      fallbackToBrowser: true
    });
  }
}
