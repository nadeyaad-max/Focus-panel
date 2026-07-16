import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

// Toggles a habit's log entry for a given date (defaults to today).
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json().catch(() => ({}));
  const logDate = body.date ?? new Date().toISOString().slice(0, 10);

  const existing = await sql`
    select id from habit_logs where habit_id = ${params.id} and log_date = ${logDate}
  `;

  if (existing.length > 0) {
    await sql`delete from habit_logs where habit_id = ${params.id} and log_date = ${logDate}`;
    return NextResponse.json({ logged: false, date: logDate });
  }

  await sql`
    insert into habit_logs (habit_id, log_date) values (${params.id}, ${logDate})
  `;
  return NextResponse.json({ logged: true, date: logDate });
}
