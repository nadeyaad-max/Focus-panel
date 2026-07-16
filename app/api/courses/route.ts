import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  const courses = await sql`select * from courses order by created_at asc`;
  return NextResponse.json(courses);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const color = typeof body.color === "string" && body.color ? body.color : "#4FB0A5";

  const [course] = await sql`
    insert into courses (name, color) values (${name}, ${color}) returning *
  `;
  return NextResponse.json(course, { status: 201 });
}
