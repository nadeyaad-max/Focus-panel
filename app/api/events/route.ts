import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");
  if (!start || !end) {
    return NextResponse.json({ error: "start and end query params are required" }, { status: 400 });
  }

  const events = await sql`
    select e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
    from events e
    left join event_categories c on c.id = e.category_id
    where e.event_date between ${start} and ${end}
    order by e.event_date asc, e.all_day desc, e.start_time asc nulls first
  `;
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = String(body.title ?? "").trim();
  const eventDate = body.event_date;
  if (!title || !eventDate) {
    return NextResponse.json({ error: "title and event_date are required" }, { status: 400 });
  }
  const allDay = body.all_day !== false;

  const [event] = await sql`
    insert into events (title, category_id, event_date, start_time, end_time, all_day, notes)
    values (
      ${title},
      ${body.category_id || null},
      ${eventDate},
      ${allDay ? null : body.start_time || null},
      ${allDay ? null : body.end_time || null},
      ${allDay},
      ${body.notes || null}
    )
    returning *
  `;

  // Re-select with the category joined so the client gets color/icon immediately.
  const [withCategory] = await sql`
    select e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
    from events e
    left join event_categories c on c.id = e.category_id
    where e.id = ${event.id}
  `;
  return NextResponse.json(withCategory, { status: 201 });
}
