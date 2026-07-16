import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const categories = await sql`select * from event_categories order by name asc`;
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const color = typeof body.color === "string" && body.color ? body.color : "#8B93A1";
  const icon = typeof body.icon === "string" && body.icon ? body.icon : "✦";

  const [category] = await sql`
    insert into event_categories (name, color, icon)
    values (${name}, ${color}, ${icon})
    on conflict (name) do update set color = excluded.color, icon = excluded.icon
    returning *
  `;
  return NextResponse.json(category, { status: 201 });
}
