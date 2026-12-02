import { NextResponse } from "next/server";
import { DEFAULT_QUESTIONS } from "@/lib/questions-data";
import { QuestionItem, RoleType, Difficulty } from "@/lib/types";
import { getSupabaseClient } from "@/lib/db/supabase";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") as RoleType | null;
  const difficulty = searchParams.get("difficulty") as Difficulty | null;
  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;

  const supabase = getSupabaseClient({ url, anonKey });
  let results: QuestionItem[] = [...DEFAULT_QUESTIONS];
  let source: "supabase" | "local" = "local";

  if (supabase) {
    let query = supabase.from("question_bank").select("*").order("created_at", { ascending: false });
    if (role) query = query.eq("role", role);
    if (difficulty) query = query.eq("difficulty", difficulty);
    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      source = "supabase";
      results = data.map((row) => ({
        id: String(row.id),
        role: row.role as RoleType,
        difficulty: row.difficulty as Difficulty,
        category: String(row.category || "Core Concept"),
        prompt: String(row.prompt),
        hints: Array.isArray(row.hints) ? (row.hints as string[]) : [],
        expectedKeyPoints: Array.isArray(row.expected_key_points)
          ? (row.expected_key_points as string[])
          : [],
        modelAnswer: String(row.model_answer || ""),
      }));
    }
  }

  if (source === "local") {
    if (role) results = results.filter((q) => q.role === role);
    if (difficulty) results = results.filter((q) => q.difficulty === difficulty);
  }

  return NextResponse.json({ success: true, source, count: results.length, questions: results });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const url = req.headers.get("x-supabase-url") || undefined;
    const anonKey = req.headers.get("x-supabase-key") || undefined;

    const newQuestion: QuestionItem = {
      id: body.id || `q_${Date.now()}`,
      role: body.role || "FULLSTACK",
      difficulty: body.difficulty || "MID",
      category: body.category || "Custom Engineering",
      prompt: body.prompt,
      hints: body.hints || [],
      expectedKeyPoints: body.expectedKeyPoints || [],
      modelAnswer: body.modelAnswer || "",
    };

    const supabase = getSupabaseClient({ url, anonKey });
    if (supabase) {
      const { error } = await supabase.from("question_bank").upsert(
        {
          id: newQuestion.id,
          role: newQuestion.role,
          difficulty: newQuestion.difficulty,
          category: newQuestion.category,
          prompt: newQuestion.prompt,
          hints: newQuestion.hints,
          expected_key_points: newQuestion.expectedKeyPoints,
          model_answer: newQuestion.modelAnswer,
        },
        { onConflict: "id" }
      );
      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
      return NextResponse.json({ success: true, source: "supabase", question: newQuestion });
    }

    return NextResponse.json({ success: true, source: "local", question: newQuestion });
  } catch (err: unknown) {
    console.error("Failed to add question:", err);
    return NextResponse.json({ success: false, error: "Invalid question data" }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "Missing question id" }, { status: 400 });
  }

  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  const supabase = getSupabaseClient({ url, anonKey });

  if (supabase) {
    const { error } = await supabase.from("question_bank").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, source: "supabase" });
  }

  return NextResponse.json({ success: true, source: "local" });
}
