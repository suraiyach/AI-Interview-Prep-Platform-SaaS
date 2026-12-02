import { NextResponse } from "next/server";
import { parseResumeWithLLM } from "@/lib/ai/interviewer";
import { getSupabaseClient } from "@/lib/db/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { rawText, fileName, llmConfig, userEmail } = body;

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json({ success: false, error: "Resume text content is empty" }, { status: 400 });
    }

    const extracted = await parseResumeWithLLM(rawText, fileName || "resume.pdf", llmConfig);

    const url = req.headers.get("x-supabase-url") || undefined;
    const anonKey = req.headers.get("x-supabase-key") || undefined;
    const supabase = getSupabaseClient({ url, anonKey });
    if (supabase) {
      await supabase.from("resumes").upsert(
        {
          id: extracted.id,
          user_email: userEmail || extracted.email || "alex.engineer@example.com",
          file_name: extracted.fileName,
          candidate_name: extracted.name,
          target_role: extracted.targetRole,
          years_experience: extracted.yearsExperience,
          ats_score: extracted.atsScore,
          skills: extracted.skills,
          summary: extracted.summary,
          strengths: extracted.strengths,
          improvements: extracted.resumeImprovements,
        },
        { onConflict: "id" }
      );
    }

    return NextResponse.json({ success: true, resume: extracted });
  } catch (err: unknown) {
    console.error("Error processing resume:", err);
    return NextResponse.json({ success: false, error: "Failed to parse resume" }, { status: 500 });
  }
}
