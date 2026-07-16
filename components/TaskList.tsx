"use client";

import { useState, useTransition } from "react";
import { Task } from "@/lib/types";

const priorityDot: Record<number, string> = {
  1: "bg-amber",
  2: "bg-teal",
  3: "bg-panel-muted",
};

export default function TaskList({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<1 | 2 | 3>(2);
  const [isPending, startTransition] = useTransition();

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setTitle("");

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed, priority }),
    });
    const created: Task = await res.json();
    setTasks((prev) => [created, ...prev]);
  }

  function toggleDone(task: Task) {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
    );
    startTransition(async () => {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !task.done }),
      });
    });
  }

  function removeTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    startTransition(async () => {
      await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    });
  }

  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  return (
    <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
      <h2 className="font-display text-lg font-medium italic text-panel-text">Tasks</h2>

      <form onSubmit={addTask} className="mt-4 flex gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task…"
          className="flex-1 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(Number(e.target.value) as 1 | 2 | 3)}
          className="rounded-md border border-panel-border bg-panel-surface2 px-2 py-2 text-xs text-panel-muted"
          aria-label="Priority"
        >
          <option value={1}>High</option>
          <option value={2}>Medium</option>
          <option value={3}>Low</option>
        </select>
        <button
          type="submit"
          className="rounded-md bg-amber px-4 py-2 text-sm font-medium text-panel-bg transition hover:bg-amber/90"
        >
          Add
        </button>
      </form>

      <ul className="mt-5 space-y-1">
        {open.length === 0 && done.length === 0 && (
          <li className="py-6 text-center text-sm text-panel-muted">
            No tasks yet. What&apos;s on your mind?
          </li>
        )}
        {open.map((task) => (
          <li
            key={task.id}
            className="group flex items-center gap-3 rounded-md px-2 py-2 hover:bg-panel-surface2"
          >
            <button
              onClick={() => toggleDone(task)}
              aria-label={`Mark "${task.title}" done`}
              className="h-4 w-4 shrink-0 rounded-full border border-panel-border transition hover:border-teal"
            />
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityDot[task.priority]}`} />
            <span className="flex-1 text-sm text-panel-text">{task.title}</span>
            <button
              onClick={() => removeTask(task.id)}
              aria-label={`Delete "${task.title}"`}
              className="font-mono text-xs text-panel-muted opacity-0 transition hover:text-amber group-hover:opacity-100"
            >
              remove
            </button>
          </li>
        ))}
        {done.length > 0 && (
          <li className="pt-3 font-mono text-[10px] uppercase tracking-wider text-panel-muted">
            Completed ({done.length})
          </li>
        )}
        {done.map((task) => (
          <li
            key={task.id}
            className="group flex items-center gap-3 rounded-md px-2 py-2 opacity-50 hover:bg-panel-surface2 hover:opacity-80"
          >
            <button
              onClick={() => toggleDone(task)}
              aria-label={`Mark "${task.title}" not done`}
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal text-[10px] text-panel-bg"
            >
              ✓
            </button>
            <span className="flex-1 text-sm text-panel-text line-through">{task.title}</span>
            <button
              onClick={() => removeTask(task.id)}
              aria-label={`Delete "${task.title}"`}
              className="font-mono text-xs text-panel-muted opacity-0 transition hover:text-amber group-hover:opacity-100"
            >
              remove
            </button>
          </li>
        ))}
      </ul>
      {isPending && <p className="sr-only" aria-live="polite">Saving…</p>}
    </div>
  );
}
