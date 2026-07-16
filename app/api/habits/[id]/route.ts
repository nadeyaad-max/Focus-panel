import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  // Soft delete so historical logs stay intact.
  await sql`update habits set archived = true where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
