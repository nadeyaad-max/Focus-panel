import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const assignments = await sql`
    select * from assignments order by (due_date is null), due_date asc, created_at desc
  `;
  return NextResponse.json(assignments);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const courseId = body.course_id;
  if (!title || !courseId) {
    return NextResponse.json({ error: "title and course_id are required" }, { status: 400 });
  }
  const pointsPossible =
    body.points_possible === "" || body.points_possible == null ? null : Number(body.points_possible);

  const [assignment] = await sql`
    insert into assignments (course_id, title, due_date, points_possible)
    values (${courseId}, ${title}, ${body.due_date || null}, ${pointsPossible})
    returning *
  `;
  return NextResponse.json(assignment, { status: 201 });
}
