import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const habits = await sql`
    select * from habits where archived = false order by created_at asc
  `;

  // last 70 days of logs for all habits, used to render the punch-card grid
  const logs = await sql`
    select habit_id, log_date
    from habit_logs
    where log_date >= current_date - interval '70 days'
    order by log_date asc
  `;

  const logsByHabit: Record<string, string[]> = {};
  for (const row of logs as { habit_id: string; log_date: string }[]) {
    (logsByHabit[row.habit_id] ??= []).push(row.log_date);
  }

  const withLogs = habits.map((h: any) => ({
    ...h,
    logs: logsByHabit[h.id] ?? [],
  }));

  return NextResponse.json(withLogs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const color = typeof body.color === "string" ? body.color : "#E8A33D";
  const targetPerWeek = Number.isInteger(body.target_per_week) ? body.target_per_week : 7;

  const [habit] = await sql`
    insert into habits (name, color, target_per_week)
    values (${name}, ${color}, ${targetPerWeek})
    returning *
  `;
  return NextResponse.json({ ...habit, logs: [] }, { status: 201 });
}
