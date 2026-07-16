import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  if (typeof body.pinned === "boolean") {
    const [note] = await sql`
      update notes set pinned = ${body.pinned}, updated_at = now()
      where id = ${params.id}
      returning *
    `;
    if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(note);
  }
  return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await sql`delete from notes where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
