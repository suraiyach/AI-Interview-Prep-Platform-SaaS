import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/db/supabase";
import { INITIAL_EXCEL_TESTS, ExcelPracticeTest } from "@/lib/excel/excel-tests-data";

function mapRowToTest(row: Record<string, unknown>): ExcelPracticeTest {
  return {
    id: String(row.id),
    title: String(row.title),
    level: (row.level as ExcelPracticeTest["level"]) || "Intermediate",
    sourceRef: row.source_ref ? String(row.source_ref) : undefined,
    description: String(row.description || ""),
    functionsTested: Array.isArray(row.functions_tested) ? (row.functions_tested as string[]) : [],
    gridRows: Number(row.grid_rows || 9),
    gridCols: Number(row.grid_cols || 8),
    initialCells: (row.initial_cells as ExcelPracticeTest["initialCells"]) || {},
    tasks: Array.isArray(row.tasks) ? (row.tasks as ExcelPracticeTest["tasks"]) : [],
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

export async function GET(req: Request) {
  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  const supabase = getSupabaseClient({ url, anonKey });

  if (supabase) {
    const { data, error } = await supabase
      .from("excel_practice_tests")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      return NextResponse.json({
        success: true,
        source: "supabase",
        tests: data.map(mapRowToTest),
      });
    }
  }

  return NextResponse.json({
    success: true,
    source: "local",
    tests: INITIAL_EXCEL_TESTS,
  });
}

export async function POST(req: Request) {
  try {
    const url = req.headers.get("x-supabase-url") || undefined;
    const anonKey = req.headers.get("x-supabase-key") || undefined;
    const body = await req.json();

    const newTest: ExcelPracticeTest = {
      id: body.id || `excel_${Date.now()}`,
      title: body.title,
      level: body.level || "Intermediate",
      sourceRef: body.sourceRef || "Custom Practice Lab",
      description: body.description || "Custom Excel formula assessment",
      functionsTested: Array.isArray(body.functionsTested) ? body.functionsTested : [],
      gridRows: Number(body.gridRows || 9),
      gridCols: Number(body.gridCols || 8),
      initialCells: body.initialCells || {},
      tasks: body.tasks || [],
    };

    if (!newTest.title) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }

    const supabase = getSupabaseClient({ url, anonKey });
    if (supabase) {
      const { error } = await supabase.from("excel_practice_tests").upsert(
        {
          id: newTest.id,
          title: newTest.title,
          level: newTest.level,
          source_ref: newTest.sourceRef,
          description: newTest.description,
          functions_tested: newTest.functionsTested,
          grid_rows: newTest.gridRows,
          grid_cols: newTest.gridCols,
          initial_cells: newTest.initialCells,
          tasks: newTest.tasks,
        },
        { onConflict: "id" }
      );

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }

      return NextResponse.json({ success: true, source: "supabase", test: newTest });
    }

    return NextResponse.json({ success: true, source: "local", test: newTest });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save Excel test";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "Missing test id" }, { status: 400 });
  }

  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  const supabase = getSupabaseClient({ url, anonKey });

  if (supabase) {
    const { error } = await supabase.from("excel_practice_tests").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, source: "supabase" });
  }

  return NextResponse.json({ success: true, source: "local" });
}
