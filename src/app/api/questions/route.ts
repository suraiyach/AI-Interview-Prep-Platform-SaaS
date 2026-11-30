import { NextResponse } from "next/server";
import { DEFAULT_QUESTIONS } from "@/lib/questions-data";
import { QuestionItem, RoleType, Difficulty } from "@/lib/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") as RoleType | null;
  const difficulty = searchParams.get("difficulty") as Difficulty | null;

  let results = [...DEFAULT_QUESTIONS];

  if (role) {
    results = results.filter(q => q.role === role);
  }
  if (difficulty) {
    results = results.filter(q => q.difficulty === difficulty);
  }

  return NextResponse.json({ success: true, count: results.length, questions: results });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newQuestion: QuestionItem = {
      id: `q_${Date.now()}`,
      role: body.role || "FULLSTACK",
      difficulty: body.difficulty || "MID",
      category: body.category || "Custom Engineering",
      prompt: body.prompt,
      hints: body.hints || [],
      expectedKeyPoints: body.expectedKeyPoints || [],
      modelAnswer: body.modelAnswer || ""
    };

    return NextResponse.json({ success: true, question: newQuestion });
  } catch (err: unknown) {
    console.error("Failed to add question:", err);
    return NextResponse.json({ success: false, error: "Invalid question data" }, { status: 400 });
  }
}
