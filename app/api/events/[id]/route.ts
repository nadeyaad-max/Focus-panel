import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const eventDate = body.event_date;
  if (!title || !eventDate) {
    return NextResponse.json({ error: "title and event_date are required" }, { status: 400 });
  }
  const allDay = body.all_day !== false;

  const [event] = await sql`
    update events set
      title = ${title},
      category_id = ${body.category_id || null},
      event_date = ${eventDate},
      start_time = ${allDay ? null : body.start_time || null},
      end_time = ${allDay ? null : body.end_time || null},
      all_day = ${allDay},
      notes = ${body.notes || null}
    where id = ${params.id}
    returning *
  `;
  if (!event) return NextResponse.json({ error: "not found" }, { status: 404 });

  const [withCategory] = await sql`
    select e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
    from events e
    left join event_categories c on c.id = e.category_id
    where e.id = ${event.id}
  `;
  return NextResponse.json(withCategory);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  await sql`delete from events where id = ${params.id}`;
  return NextResponse.json({ ok: true });
}
