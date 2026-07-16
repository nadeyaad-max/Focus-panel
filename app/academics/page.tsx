import { sql } from "@/lib/db";
import AcademicsPanel from "@/components/AcademicsPanel";

export const dynamic = "force-dynamic";

async function getData() {
  const [courses, assignments] = await Promise.all([
    sql`select * from courses order by created_at asc`,
    sql`select * from assignments order by (due_date is null), due_date asc, created_at desc`,
  ]);
  return { courses, assignments };
}

export default async function AcademicsPage() {
  const { courses, assignments } = await getData();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <header className="mb-8 border-b border-panel-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal">Coursework</p>
        <h1 className="mt-1 font-display text-3xl font-medium italic text-panel-text">Academics</h1>
      </header>

      <AcademicsPanel initialCourses={courses as any} initialAssignments={assignments as any} />
    </main>
  );
}
