import { NextResponse } from "next/server";
import { parseMockResumeText } from "@/lib/ai/interviewer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rawText, fileName } = body;

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json({ success: false, error: "Resume text content is empty" }, { status: 400 });
    }

    const extracted = parseMockResumeText(rawText, fileName || "resume.pdf");

    return NextResponse.json({ success: true, resume: extracted });
  } catch (err: unknown) {
    console.error("Error processing resume:", err);
    return NextResponse.json({ success: false, error: "Failed to parse resume" }, { status: 500 });
  }
}
