import { sql } from "@/lib/db";
import CalendarView from "@/components/CalendarView";

export const dynamic = "force-dynamic";

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function toISODate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function getData() {
  const categories = await sql`select * from event_categories order by name asc`;

  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  const events = await sql`
    select e.*, c.name as category_name, c.color as category_color, c.icon as category_icon
    from events e
    left join event_categories c on c.id = e.category_id
    where e.event_date between ${toISODate(start)} and ${toISODate(end)}
    order by e.event_date asc, e.all_day desc, e.start_time asc nulls first
  `;

  return { categories, events, todayISO: toISODate(today) };
}

export default async function CalendarPage() {
  const { categories, events, todayISO } = await getData();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <header className="mb-8 border-b border-panel-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal">Schedule</p>
        <h1 className="mt-1 font-display text-3xl font-medium italic text-panel-text">Calendar</h1>
      </header>

      <CalendarView
        initialCategories={categories as any}
        initialEvents={events as any}
        initialDate={todayISO}
      />
    </main>
  );
}
