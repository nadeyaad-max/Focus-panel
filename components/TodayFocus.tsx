import { Task } from "@/lib/types";

const priorityLabel: Record<number, string> = {
  1: "high",
  2: "medium",
  3: "low",
};

export default function TodayFocus({ tasks }: { tasks: Task[] }) {
  const top = [...tasks].sort((a, b) => a.priority - b.priority).slice(0, 3);
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <section className="rounded-panel border border-panel-border bg-panel-surface p-6 lg:p-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-panel-muted">{today}</p>
      {top.length === 0 ? (
        <p className="mt-3 font-display text-xl italic text-panel-muted">
          Nothing queued. Add a task to set today&apos;s focus.
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {top.map((t, i) => (
            <li key={t.id} className="flex items-baseline gap-3">
              <span className="font-mono text-sm text-amber">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-xl font-medium text-panel-text">{t.title}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-panel-muted">
                {priorityLabel[t.priority]}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
