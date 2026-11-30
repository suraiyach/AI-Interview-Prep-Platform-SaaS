import { NextResponse } from "next/server";
import { generateQuestionsForSession } from "@/lib/ai/interviewer";
import { InterviewSession, RoleType, Difficulty } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role: RoleType = body.role || "FULLSTACK";
    const difficulty: Difficulty = body.difficulty || "MID";
    const questionCount = body.questionCount || 3;
    const resumeContext = body.resumeContext;
    const language = body.language || "en-US";
    const llmConfig = body.llmConfig;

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

    return NextResponse.json({ success: true, session });
  } catch (err: unknown) {
    console.error("Error creating interview:", err);
    return NextResponse.json({ success: false, error: "Failed to initialize interview session" }, { status: 500 });
  }
}
