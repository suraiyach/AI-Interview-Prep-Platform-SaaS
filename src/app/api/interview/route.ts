import { NextResponse } from "next/server";
import { generateQuestionsForSession } from "@/lib/ai/interviewer";
import { InterviewSession, RoleType, Difficulty } from "@/lib/types";
import { getSupabaseClient } from "@/lib/db/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role: RoleType = body.role || "FULLSTACK";
    const difficulty: Difficulty = body.difficulty || "MID";
    const questionCount = body.questionCount || 3;
    const resumeContext = body.resumeContext;
    const language = body.language || "en-US";
    const llmConfig = body.llmConfig;

    const url = req.headers.get("x-supabase-url") || undefined;
    const anonKey = req.headers.get("x-supabase-key") || undefined;

    const questions = await generateQuestionsForSession(role, difficulty, questionCount, resumeContext, language, llmConfig);

    const session: InterviewSession = {
      id: `int_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: body.userId || "usr_demo_1",
      role,
      difficulty,
      selectedLanguage: language,
      status: "IN_PROGRESS",
      durationMinutes: questionCount * 6,
      totalQuestions: questions.length,
      currentQuestionIndex: 0,
      questions,
      answers: [],
      createdAt: new Date().toISOString()
    };

    const supabase = getSupabaseClient({ url, anonKey });
    if (supabase) {
      await supabase.from("interview_sessions").upsert(
        {
          id: session.id,
          user_email: body.userEmail || "alex.engineer@example.com",
          role: session.role,
          difficulty: session.difficulty,
          selected_language: session.selectedLanguage,
          questions: session.questions,
          answers: session.answers,
        },
        { onConflict: "id" }
      );
    }

    return NextResponse.json({ success: true, session });
  } catch (err: unknown) {
    console.error("Error creating interview:", err);
    return NextResponse.json({ success: false, error: "Failed to initialize interview session" }, { status: 500 });
  }
}
