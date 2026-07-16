import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  // "on delete cascade" on assignments.course_id removes its assignments too.
  await sql`delete from courses where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
