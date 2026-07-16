"use client";

import { useState, useTransition } from "react";

type HabitWithLogs = {
  id: string;
  name: string;
  color: string;
  target_per_week: number;
  logs: string[]; // ISO date strings, last ~70 days
};

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function last70Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 69; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(toISODate(d));
  }
  return days;
}

function currentStreak(logSet: Set<string>): number {
  let streak = 0;
  const cursor = new Date();
  while (logSet.has(toISODate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function HabitGrid({ initialHabits }: { initialHabits: HabitWithLogs[] }) {
  const [habits, setHabits] = useState(initialHabits);
  const [name, setName] = useState("");
  const [, startTransition] = useTransition();
  const days = last70Days();
  const today = toISODate(new Date());

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setName("");
    const res = await fetch("/api/habits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    });
    const created = await res.json();
    setHabits((prev) => [...prev, created]);
  }

  function toggleToday(habit: HabitWithLogs) {
    const has = habit.logs.includes(today);
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id
          ? { ...h, logs: has ? h.logs.filter((d) => d !== today) : [...h.logs, today] }
          : h
      )
    );
    startTransition(async () => {
      await fetch(`/api/habits/${habit.id}/log`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today }),
      });
    });
  }

  function removeHabit(id: string) {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    startTransition(async () => {
      await fetch(`/api/habits/${id}`, { method: "DELETE" });
    });
  }

  return (
    <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-medium italic text-panel-text">Habits</h2>
        <p className="font-mono text-[10px] uppercase tracking-wider text-panel-muted">
          last 70 days
        </p>
      </div>

      <form onSubmit={addHabit} className="mt-4 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Track a new habit…"
          className="flex-1 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
        />
        <button
          type="submit"
          className="rounded-md bg-amber px-4 py-2 text-sm font-medium text-panel-bg transition hover:bg-amber/90"
        >
          Add
        </button>
      </form>

      <div className="mt-5 space-y-5">
        {habits.length === 0 && (
          <p className="py-6 text-center text-sm text-panel-muted">
            No habits tracked yet. Add one above to start the punch card.
          </p>
        )}
        {habits.map((habit) => {
          const logSet = new Set(habit.logs);
          const streak = currentStreak(logSet);
          const loggedToday = logSet.has(today);

          return (
            <div key={habit.id} className="group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: habit.color }}
                  />
                  <span className="text-sm text-panel-text">{habit.name}</span>
                  {streak > 0 && (
                    <span className="font-mono text-[10px] text-amber">
                      {streak}d streak
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleToday(habit)}
                    className={`rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-wide transition ${
                      loggedToday
                        ? "bg-teal text-panel-bg"
                        : "border border-panel-border text-panel-muted hover:border-teal hover:text-teal"
                    }`}
                  >
                    {loggedToday ? "done today" : "mark today"}
                  </button>
                  <button
                    onClick={() => removeHabit(habit.id)}
                    className="font-mono text-xs text-panel-muted opacity-0 transition hover:text-amber group-hover:opacity-100"
                  >
                    remove
                  </button>
                </div>
              </div>

              {/* Punch-card grid: one dot per day, most recent on the right */}
              <div className="mt-2 flex flex-wrap gap-[3px]">
                {days.map((day) => {
                  const logged = logSet.has(day);
                  return (
                    <span
                      key={day}
                      title={day}
                      className="h-2.5 w-2.5 rounded-[2px]"
                      style={{
                        backgroundColor: logged ? habit.color : "#2C323C",
                        opacity: logged ? 1 : 0.6,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
