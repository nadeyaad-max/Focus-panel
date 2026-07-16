import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();

  // Build the update from whichever fields were sent. Keeping this explicit
  // (rather than a dynamic query builder) avoids SQL injection entirely.
  if (typeof body.done === "boolean") {
    const [task] = await sql`
      update tasks
      set done = ${body.done},
          completed_at = case when ${body.done} then now() else null end
      where id = ${params.id}
      returning *
    `;
    if (!task) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(task);
  }

  if (typeof body.title === "string" && body.title.trim()) {
    const [task] = await sql`
      update tasks set title = ${body.title.trim()} where id = ${params.id} returning *
    `;
    if (!task) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(task);
  }

  if ([1, 2, 3].includes(body.priority)) {
    const [task] = await sql`
      update tasks set priority = ${body.priority} where id = ${params.id} returning *
    `;
    if (!task) return NextResponse.json({ error: "not found" }, { status: 404 });
    return NextResponse.json(task);
  }

  return NextResponse.json({ error: "no valid fields to update" }, { status: 400 });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await sql`delete from tasks where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
