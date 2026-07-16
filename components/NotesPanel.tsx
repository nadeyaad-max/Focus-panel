"use client";

import { useState, useTransition } from "react";
import { Note } from "@/lib/types";

export default function NotesPanel({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [body, setBody] = useState("");
  const [, startTransition] = useTransition();

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    setBody("");
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: trimmed }),
    });
    const created: Note = await res.json();
    setNotes((prev) => [created, ...prev]);
  }

  function togglePin(note: Note) {
    setNotes((prev) => {
      const updated = prev.map((n) => (n.id === note.id ? { ...n, pinned: !n.pinned } : n));
      return updated.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    });
    startTransition(async () => {
      await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pinned: !note.pinned }),
      });
    });
  }

  function removeNote(id: string) {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    startTransition(async () => {
      await fetch(`/api/notes/${id}`, { method: "DELETE" });
    });
  }

  return (
    <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
      <h2 className="font-display text-lg font-medium italic text-panel-text">Notes</h2>

      <form onSubmit={addNote} className="mt-4">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Jot something down…"
          rows={2}
          className="w-full resize-none rounded-md border border-panel-border bg-panel-surface2 px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
        />
        <button
          type="submit"
          className="mt-2 rounded-md bg-teal px-4 py-2 text-sm font-medium text-panel-bg transition hover:bg-teal/90"
        >
          Save note
        </button>
      </form>

      <ul className="mt-5 space-y-2">
        {notes.length === 0 && (
          <li className="py-6 text-center text-sm text-panel-muted">No notes yet.</li>
        )}
        {notes.map((note) => (
          <li
            key={note.id}
            className="group rounded-md border border-panel-border bg-panel-surface2 p-3"
          >
            <p className="whitespace-pre-wrap text-sm text-panel-text">{note.body}</p>
            <div className="mt-2 flex items-center justify-between">
              <span className="font-mono text-[10px] text-panel-muted">
                {new Date(note.updated_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <div className="flex gap-3 opacity-0 transition group-hover:opacity-100">
                <button
                  onClick={() => togglePin(note)}
                  className={`font-mono text-xs ${note.pinned ? "text-amber" : "text-panel-muted hover:text-amber"}`}
                >
                  {note.pinned ? "pinned" : "pin"}
                </button>
                <button
                  onClick={() => removeNote(note.id)}
                  className="font-mono text-xs text-panel-muted hover:text-amber"
                >
                  remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
