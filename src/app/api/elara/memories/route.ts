import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/db/supabase";

export async function GET(req: Request) {
  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  const supabase = getSupabaseClient({ url, anonKey });

  if (!supabase) {
    return NextResponse.json({ success: true, source: "local", memories: [] });
  }

  const { data, error } = await supabase
    .from("elara_memories")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ success: true, source: "local", memories: [] });
  }

  return NextResponse.json({
    success: true,
    source: "supabase",
    memories: (data || []).map((m) => ({
      id: String(m.id),
      fact: String(m.fact),
      category: String(m.category || "preference"),
      createdAt: String(m.created_at),
    })),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const url = req.headers.get("x-supabase-url") || undefined;
    const anonKey = req.headers.get("x-supabase-key") || undefined;
    const supabase = getSupabaseClient({ url, anonKey });

    const memory = {
      id: body.id || `mem_${Date.now()}`,
      user_email: body.userEmail || "alex.engineer@example.com",
      fact: String(body.fact || "").trim(),
      category: body.category || "preference",
    };

    if (!memory.fact) {
      return NextResponse.json({ success: false, error: "Memory fact cannot be empty" }, { status: 400 });
    }

    if (supabase) {
      const { error } = await supabase.from("elara_memories").upsert(memory, { onConflict: "id" });
      if (!error) {
        return NextResponse.json({ success: true, source: "supabase", memory });
      }
    }

    return NextResponse.json({ success: true, source: "local", memory });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to save memory";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ success: false, error: "Missing memory id" }, { status: 400 });
  }

  const url = req.headers.get("x-supabase-url") || undefined;
  const anonKey = req.headers.get("x-supabase-key") || undefined;
  const supabase = getSupabaseClient({ url, anonKey });

  if (supabase) {
    await supabase.from("elara_memories").delete().eq("id", id);
    return NextResponse.json({ success: true, source: "supabase" });
  }

  return NextResponse.json({ success: true, source: "local" });
}
