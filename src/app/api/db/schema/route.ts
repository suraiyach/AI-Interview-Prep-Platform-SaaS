import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const schemaPath = path.join(process.cwd(), "supabase", "schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");
    return new NextResponse(sql, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return NextResponse.json({ error: "Schema file not found" }, { status: 404 });
  }
}
