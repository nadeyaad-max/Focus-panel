import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();

  if (typeof body.status === "string") {
    const [assignment] = await sql`
      update assignments set status = ${body.status} where id = ${params.id} returning *
    `;
    if (!assignment) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(assignment);
  }

  if ("points_earned" in body) {
    const pointsEarned = body.points_earned === "" || body.points_earned == null ? null : Number(body.points_earned);
    const [assignment] = await sql`
      update assignments
      set points_earned = ${pointsEarned},
          status = case when ${pointsEarned} is not null then 'done' else status end
      where id = ${params.id}
      returning *
    `;
    if (!assignment) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(assignment);
  }

  if (typeof body.title === "string" || "due_date" in body || "points_possible" in body) {
    const [current] = await sql`select * from assignments where id = ${params.id}`;
    if (!current) return NextResponse.json({ error: "not found" }, { status: 404 });

    const title = typeof body.title === "string" && body.title.trim() ? body.title.trim() : current.title;
    const dueDate = "due_date" in body ? body.due_date || null : current.due_date;
    const pointsPossible =
      "points_possible" in body
        ? body.points_possible === "" || body.points_possible == null
          ? null
          : Number(body.points_possible)
        : current.points_possible;

    const [assignment] = await sql`
      update assignments
      set title = ${title}, due_date = ${dueDate}, points_possible = ${pointsPossible}
      where id = ${params.id}
      returning *
    `;
    return NextResponse.json(assignment);
  }

  return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await sql`delete from assignments where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
