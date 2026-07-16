import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const notes = await sql`
    select * from notes order by pinned desc, updated_at desc limit 50
  `;
  return NextResponse.json(notes);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const text = String(body.body ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "body is required" }, { status: 400 });
  }
  const [note] = await sql`
    insert into notes (body) values (${text}) returning *
  `;
  return NextResponse.json(note, { status: 201 });
}
