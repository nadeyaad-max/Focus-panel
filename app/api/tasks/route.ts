import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const tasks = await sql`
    select * from tasks
    order by done asc, priority asc, created_at desc
  `;
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  const priority = [1, 2, 3].includes(body.priority) ? body.priority : 2;
  const dueDate = body.due_date ?? null;

  const [task] = await sql`
    insert into tasks (title, priority, due_date)
    values (${title}, ${priority}, ${dueDate})
    returning *
  `;
  return NextResponse.json(task, { status: 201 });
}
