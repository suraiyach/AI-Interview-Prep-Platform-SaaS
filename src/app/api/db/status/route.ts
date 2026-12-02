import { NextResponse } from "next/server";
import { getSupabaseClient, resolveSupabaseCredentials } from "@/lib/db/supabase";
import { INITIAL_EXCEL_TESTS } from "@/lib/excel/excel-tests-data";
import { DEFAULT_QUESTIONS } from "@/lib/questions-data";
import { INITIAL_LEADERBOARD } from "@/lib/db/mock-store";

export async function GET(req: Request) {
  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  return checkStatus(url, anonKey);
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { url, anonKey, action } = body;

    if (action === "seed") {
      const supabase = getSupabaseClient({ url, anonKey });
      if (!supabase) {
        return NextResponse.json(
          { success: false, error: "Supabase API key not configured. Paste your Anon Key above or set NEXT_PUBLIC_SUPABASE_ANON_KEY." },
          { status: 400 }
        );
      }

      const excelRows = INITIAL_EXCEL_TESTS.map((t) => ({
        id: t.id,
        title: t.title,
        level: t.level,
        source_ref: t.sourceRef || "Excel Practice Online",
        description: t.description,
        functions_tested: t.functionsTested,
        grid_rows: t.gridRows,
        grid_cols: t.gridCols,
        initial_cells: t.initialCells,
        tasks: t.tasks,
      }));

      const { error: excelErr } = await supabase
        .from("excel_practice_tests")
        .upsert(excelRows, { onConflict: "id" });

      if (excelErr) {
        return NextResponse.json({ success: false, error: excelErr.message }, { status: 400 });
      }

      const qRows = DEFAULT_QUESTIONS.map((q) => ({
        id: q.id,
        role: q.role,
        difficulty: q.difficulty,
        category: q.category,
        prompt: q.prompt,
        hints: q.hints || [],
        expected_key_points: q.expectedKeyPoints || [],
        model_answer: q.modelAnswer || "",
      }));

      const { error: qErr } = await supabase
        .from("question_bank")
        .upsert(qRows, { onConflict: "id" });

      if (qErr) {
        return NextResponse.json({ success: false, error: qErr.message }, { status: 400 });
      }

      const lbRows = INITIAL_LEADERBOARD.map((l) => ({
        id: l.id,
        name: l.name,
        avatar_url: l.avatarUrl,
        target_role: l.targetRole,
        difficulty: l.difficulty,
        score: l.score,
        interviews_completed: l.interviewsCompleted,
        streak_days: l.streakDays,
        badge: l.badge,
        company_target: l.companyTarget || "",
      }));

      await supabase.from("leaderboard_entries").upsert(lbRows, { onConflict: "id" });

      await supabase.from("elara_memories").upsert(
        [
          {
            id: "mem_1",
            fact: "Prefers minimal white & lavender studio vibe and natural conversational replies",
            category: "preference",
          },
          {
            id: "mem_2",
            fact: "Practicing technical interviews & Excel formula mastery on InterviewPulse",
            category: "goal",
          },
        ],
        { onConflict: "id" }
      );

      return NextResponse.json({
        success: true,
        message: `Seeded ${excelRows.length} Excel tests, ${qRows.length} questions, ${lbRows.length} leaderboard entries, and ELARA memories into Supabase SQL!`,
      });
    }

    return checkStatus(url, anonKey);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to inspect database";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

async function checkStatus(url?: string, anonKey?: string) {
  const creds = resolveSupabaseCredentials({ url, anonKey });
  if (creds.source === "none") {
    return NextResponse.json({
      connected: false,
      source: "local-fallback",
      projectUrl: creds.url,
      message: "Supabase URL is configured; paste your Supabase Anon/Publishable Key to connect.",
      excelCount: INITIAL_EXCEL_TESTS.length,
      questionCount: DEFAULT_QUESTIONS.length,
    });
  }

  const supabase = getSupabaseClient({ url, anonKey });
  if (!supabase) {
    return NextResponse.json({
      connected: false,
      source: "error",
      message: "Invalid Supabase URL or Key format.",
    });
  }

  const [excelRes, questionRes] = await Promise.all([
    supabase.from("excel_practice_tests").select("id", { count: "exact", head: true }),
    supabase.from("question_bank").select("id", { count: "exact", head: true }),
  ]);

  if (excelRes.error || questionRes.error) {
    const errMsg = excelRes.error?.message || questionRes.error?.message || "Tables missing";
    return NextResponse.json({
      connected: true,
      tablesReady: false,
      source: creds.source,
      message: `Connected to Supabase, but SQL tables need setup: ${errMsg}`,
    });
  }

  return NextResponse.json({
    connected: true,
    tablesReady: true,
    source: creds.source,
    excelCount: excelRes.count ?? 0,
    questionCount: questionRes.count ?? 0,
    message: "Connected to Supabase PostgreSQL",
  });
}
