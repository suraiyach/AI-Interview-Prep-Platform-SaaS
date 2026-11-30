import { NextResponse } from "next/server";
import { evaluateCandidateAnswer } from "@/lib/ai/interviewer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { questionText, category, candidateAnswer, role, difficulty, expectedKeyPoints, language, timeSpentSec, llmConfig } = body;

    if (!questionText || !candidateAnswer) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const evaluation = await evaluateCandidateAnswer({
      questionText,
      category: category || "Technical Concept",
      candidateAnswer,
      role: role || "FULLSTACK",
      difficulty: difficulty || "MID",
      expectedKeyPoints: expectedKeyPoints || [],
      language: language || "en-US",
      timeSpentSec: timeSpentSec || 60,
      llmConfig
    });

    return NextResponse.json({ success: true, evaluation });
  } catch (err: unknown) {
    console.error("Error evaluating answer:", err);
    return NextResponse.json({ success: false, error: "Evaluation engine failed" }, { status: 500 });
  }
}
