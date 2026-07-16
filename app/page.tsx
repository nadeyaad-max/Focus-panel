import { sql } from "@/lib/db";
import { Task, Note } from "@/lib/types";
import TaskList from "@/components/TaskList";
import HabitGrid from "@/components/HabitGrid";
import NotesPanel from "@/components/NotesPanel";
import TodayFocus from "@/components/TodayFocus";

export const dynamic = "force-dynamic"; // always read fresh data, this is a personal dashboard

async function getData() {
  const [tasks, habitsRaw, logsRaw, notes] = await Promise.all([
    sql`select * from tasks order by done asc, priority asc, created_at desc`,
    sql`select * from habits where archived = false order by created_at asc`,
    sql`select habit_id, log_date from habit_logs where log_date >= current_date - interval '70 days' order by log_date asc`,
    sql`select * from notes order by pinned desc, updated_at desc limit 50`,
  ]);

  const logsByHabit: Record<string, string[]> = {};
  for (const row of logsRaw as any[]) {
    (logsByHabit[row.habit_id] ??= []).push(row.log_date);
  }
  const habits = (habitsRaw as any[]).map((h) => ({ ...h, logs: logsByHabit[h.id] ?? [] }));

  return { tasks: tasks as unknown as Task[], habits, notes: notes as unknown as Note[] };
}

export default async function Home() {
  const { tasks, habits, notes } = await getData();
  const openTasks = tasks.filter((t) => !t.done);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <header className="mb-10 flex items-baseline justify-between border-b border-panel-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal">Home</p>
          <h1 className="mt-1 font-display text-3xl font-medium italic text-panel-text">
            Your instrument panel
          </h1>
        </div>
        <p className="hidden font-mono text-xs text-panel-muted sm:block">
          {openTasks.length} open · {habits.length} habits tracked
        </p>
      </header>

      <TodayFocus tasks={openTasks} />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <TaskList initialTasks={tasks} />
        </section>
        <section className="lg:col-span-2">
          <NotesPanel initialNotes={notes} />
        </section>
      </div>

      <div className="mt-6">
        <HabitGrid initialHabits={habits} />
      </div>
    </main>
  );
}
