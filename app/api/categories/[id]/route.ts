import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Events referencing this tag keep their row; category_id just becomes null
  // (see the "on delete set null" foreign key in the schema).
  await sql`delete from event_categories where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
