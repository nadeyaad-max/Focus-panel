"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarEvent, Category } from "@/lib/types";

type ViewMode = "month" | "week" | "day";

type EventForm = {
  title: string;
  event_date: string;
  category_id: string;
  all_day: boolean;
  start_time: string;
  end_time: string;
  notes: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function todayISO() {
  return toISODate(new Date());
}

function formatTime(t: string | null): string {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

function getRange(mode: ViewMode, anchor: Date) {
  if (mode === "month") {
    const start = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const end = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    return { start: toISODate(start), end: toISODate(end) };
  }
  if (mode === "week") {
    const start = new Date(anchor);
    start.setDate(anchor.getDate() - anchor.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start: toISODate(start), end: toISODate(end) };
  }
  return { start: toISODate(anchor), end: toISODate(anchor) };
}

function monthGridDays(anchor: Date): Date[] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const gridStart = new Date(anchor.getFullYear(), anchor.getMonth(), 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
  });
}

function weekDays(anchor: Date): Date[] {
  const start = new Date(anchor);
  start.setDate(anchor.getDate() - anchor.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

const emptyForm = (dateStr: string): EventForm => ({
  title: "",
  event_date: dateStr,
  category_id: "",
  all_day: true,
  start_time: "",
  end_time: "",
  notes: "",
});

export default function CalendarView({
  initialCategories,
  initialEvents,
  initialDate,
}: {
  initialCategories: Category[];
  initialEvents: CalendarEvent[];
  initialDate: string;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("month");
  const [currentDate, setCurrentDate] = useState(() => parseISODate(initialDate));
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [loading, setLoading] = useState(false);

  const [showEventForm, setShowEventForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm(todayISO()));

  const [showTagForm, setShowTagForm] = useState(false);
  const [tagForm, setTagForm] = useState({ name: "", color: "#4FB0A5", icon: "✦" });

  useEffect(() => {
    const { start, end } = getRange(viewMode, currentDate);
    setLoading(true);
    fetch(`/api/events?start=${start}&end=${end}`)
      .then((r) => r.json())
      .then((data: CalendarEvent[]) => setEvents(data))
      .finally(() => setLoading(false));
  }, [viewMode, currentDate]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const e of events) (map[e.event_date] ??= []).push(e);
    return map;
  }, [events]);

  function step(delta: number) {
    const d = new Date(currentDate);
    if (viewMode === "month") d.setMonth(d.getMonth() + delta);
    else if (viewMode === "week") d.setDate(d.getDate() + 7 * delta);
    else d.setDate(d.getDate() + delta);
    setCurrentDate(d);
  }

  function rangeLabel(): string {
    if (viewMode === "month") {
      return currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    }
    if (viewMode === "week") {
      const { start, end } = getRange("week", currentDate);
      const s = parseISODate(start);
      const e = parseISODate(end);
      const startStr = s.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const endStr = e.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      return `${startStr} – ${endStr}`;
    }
    return currentDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function openNewEventForm(dateStr: string) {
    setEditingId(null);
    setForm(emptyForm(dateStr));
    setShowEventForm(true);
  }

  function openEditEventForm(ev: CalendarEvent) {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      event_date: ev.event_date,
      category_id: ev.category_id ?? "",
      all_day: ev.all_day,
      start_time: ev.start_time ? ev.start_time.slice(0, 5) : "",
      end_time: ev.end_time ? ev.end_time.slice(0, 5) : "",
      notes: ev.notes ?? "",
    });
    setShowEventForm(true);
  }

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const title = form.title.trim();
    if (!title || !form.event_date) return;

    const payload = {
      title,
      event_date: form.event_date,
      category_id: form.category_id || null,
      all_day: form.all_day,
      start_time: form.all_day ? null : form.start_time || null,
      end_time: form.all_day ? null : form.end_time || null,
      notes: form.notes.trim() || null,
    };

    if (editingId) {
      const res = await fetch(`/api/events/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const updated: CalendarEvent = await res.json();
      setEvents((prev) => prev.map((ev) => (ev.id === editingId ? updated : ev)));
    } else {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const created: CalendarEvent = await res.json();
      const { start, end } = getRange(viewMode, currentDate);
      if (created.event_date >= start && created.event_date <= end) {
        setEvents((prev) => [...prev, created]);
      }
    }
    setShowEventForm(false);
    setEditingId(null);
  }

  async function deleteEvent() {
    if (!editingId) return;
    const id = editingId;
    setEvents((prev) => prev.filter((ev) => ev.id !== id));
    setShowEventForm(false);
    setEditingId(null);
    await fetch(`/api/events/${id}`, { method: "DELETE" });
  }

  async function submitTag(e: React.FormEvent) {
    e.preventDefault();
    const name = tagForm.name.trim();
    if (!name) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tagForm),
    });
    const created: Category = await res.json();
    setCategories((prev) => [...prev.filter((c) => c.id !== created.id), created].sort((a, b) => a.name.localeCompare(b.name)));
    setTagForm({ name: "", color: "#4FB0A5", icon: "✦" });
    setShowTagForm(false);
  }

  async function removeTag(id: string) {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
  }

  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
      {/* Header: view switch + navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["month", "week", "day"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`rounded-md px-3 py-1.5 font-mono text-xs uppercase tracking-wide transition ${
                viewMode === mode
                  ? "bg-amber text-panel-bg"
                  : "border border-panel-border text-panel-muted hover:text-panel-text"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => step(-1)}
            aria-label="Previous"
            className="rounded-md border border-panel-border px-2 py-1 text-panel-muted hover:text-panel-text"
          >
            ‹
          </button>
          <span className="min-w-[10rem] text-center font-display text-lg italic text-panel-text">
            {rangeLabel()}
          </span>
          <button
            onClick={() => step(1)}
            aria-label="Next"
            className="rounded-md border border-panel-border px-2 py-1 text-panel-muted hover:text-panel-text"
          >
            ›
          </button>
          <button
            onClick={() => setCurrentDate(parseISODate(todayISO()))}
            className="rounded-md border border-panel-border px-2 py-1 font-mono text-[10px] uppercase text-panel-muted hover:text-teal"
          >
            Today
          </button>
        </div>
      </div>

      {/* Legend / tags */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-panel-border py-3">
        {categories.map((c) => (
          <span
            key={c.id}
            className="group flex items-center gap-1.5 rounded-full border border-panel-border px-2.5 py-1 text-xs text-panel-text"
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.color }} />
            <span>{c.icon}</span>
            <span>{c.name}</span>
            <button
              onClick={() => removeTag(c.id)}
              aria-label={`Remove ${c.name} tag`}
              className="ml-0.5 hidden text-panel-muted hover:text-amber group-hover:inline"
            >
              ×
            </button>
          </span>
        ))}
        <button
          onClick={() => setShowTagForm((s) => !s)}
          className="rounded-full border border-dashed border-panel-border px-2.5 py-1 font-mono text-xs text-panel-muted hover:border-teal hover:text-teal"
        >
          + tag
        </button>
        <button
          onClick={() => openNewEventForm(toISODate(currentDate))}
          className="ml-auto rounded-md bg-teal px-3 py-1.5 text-xs font-medium text-panel-bg hover:bg-teal/90"
        >
          + Add event
        </button>
      </div>

      {showTagForm && (
        <form onSubmit={submitTag} className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-panel-border bg-panel-surface2 p-3">
          <input
            value={tagForm.name}
            onChange={(e) => setTagForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Tag name (e.g. Family)"
            className="flex-1 rounded-md border border-panel-border bg-panel-bg px-2 py-1.5 text-sm text-panel-text placeholder:text-panel-muted"
          />
          <input
            type="color"
            value={tagForm.color}
            onChange={(e) => setTagForm((f) => ({ ...f, color: e.target.value }))}
            className="h-8 w-10 rounded-md border border-panel-border bg-panel-bg"
            aria-label="Tag color"
          />
          <input
            value={tagForm.icon}
            onChange={(e) => setTagForm((f) => ({ ...f, icon: e.target.value.slice(0, 2) }))}
            placeholder="✦"
            maxLength={2}
            className="w-14 rounded-md border border-panel-border bg-panel-bg px-2 py-1.5 text-center text-sm text-panel-text"
            aria-label="Tag icon"
          />
          <button type="submit" className="rounded-md bg-amber px-3 py-1.5 text-xs font-medium text-panel-bg hover:bg-amber/90">
            Save tag
          </button>
        </form>
      )}

      {/* Event form */}
      {showEventForm && (
        <form onSubmit={submitEvent} className="mt-4 space-y-3 rounded-md border border-panel-border bg-panel-surface2 p-4">
          <div className="flex flex-wrap gap-3">
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Event title"
              className="min-w-[12rem] flex-1 rounded-md border border-panel-border bg-panel-bg px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
            />
            <input
              type="date"
              value={form.event_date}
              onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))}
              className="rounded-md border border-panel-border bg-panel-bg px-2 py-2 text-sm text-panel-text"
            />
            <select
              value={form.category_id}
              onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
              className="rounded-md border border-panel-border bg-panel-bg px-2 py-2 text-sm text-panel-text"
            >
              <option value="">No tag</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.icon} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-panel-muted">
              <input
                type="checkbox"
                checked={form.all_day}
                onChange={(e) => setForm((f) => ({ ...f, all_day: e.target.checked }))}
              />
              All day
            </label>
            {!form.all_day && (
              <>
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}
                  className="rounded-md border border-panel-border bg-panel-bg px-2 py-1.5 text-sm text-panel-text"
                />
                <span className="text-panel-muted">to</span>
                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))}
                  className="rounded-md border border-panel-border bg-panel-bg px-2 py-1.5 text-sm text-panel-text"
                />
              </>
            )}
          </div>

          <textarea
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Notes (optional)"
            rows={2}
            className="w-full resize-none rounded-md border border-panel-border bg-panel-bg px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted"
          />

          <div className="flex items-center gap-2">
            <button type="submit" className="rounded-md bg-amber px-4 py-2 text-sm font-medium text-panel-bg hover:bg-amber/90">
              {editingId ? "Save changes" : "Add event"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowEventForm(false);
                setEditingId(null);
              }}
              className="rounded-md border border-panel-border px-4 py-2 text-sm text-panel-muted hover:text-panel-text"
            >
              Cancel
            </button>
            {editingId && (
              <button
                type="button"
                onClick={deleteEvent}
                className="ml-auto font-mono text-xs text-panel-muted hover:text-amber"
              >
                Delete event
              </button>
            )}
          </div>
        </form>
      )}

      {/* Views */}
      <div className="mt-5" aria-busy={loading}>
        {viewMode === "month" && (
          <div>
            <div className="grid grid-cols-7 gap-1 font-mono text-[10px] uppercase tracking-wide text-panel-muted">
              {weekdayLabels.map((w) => (
                <div key={w} className="px-1 pb-1 text-center">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthGridDays(currentDate).map((d) => {
                const dateStr = toISODate(d);
                const inMonth = d.getMonth() === currentDate.getMonth();
                const isToday = dateStr === todayISO();
                const dayEvents = eventsByDate[dateStr] ?? [];
                return (
                  <button
                    key={dateStr}
                    onClick={() => {
                      setCurrentDate(d);
                      setViewMode("day");
                    }}
                    className={`group min-h-[5.5rem] rounded-md border p-1.5 text-left align-top transition ${
                      inMonth ? "border-panel-border bg-panel-surface2" : "border-transparent opacity-40"
                    } ${isToday ? "ring-1 ring-teal" : ""} hover:border-teal`}
                  >
                    <span className={`font-mono text-xs ${isToday ? "text-teal" : "text-panel-muted"}`}>
                      {d.getDate()}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <div
                          key={ev.id}
                          className="truncate rounded px-1 py-0.5 text-[10px] text-panel-text"
                          style={{ backgroundColor: `${ev.category_color ?? "#4FB0A5"}33` }}
                        >
                          {ev.category_icon ?? ""} {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-[10px] text-panel-muted">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === "week" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-7">
            {weekDays(currentDate).map((d) => {
              const dateStr = toISODate(d);
              const isToday = dateStr === todayISO();
              const dayEvents = eventsByDate[dateStr] ?? [];
              return (
                <div key={dateStr} className={`rounded-md border p-2 ${isToday ? "border-teal" : "border-panel-border"}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-panel-muted">
                      {d.toLocaleDateString("en-US", { weekday: "short" })} {d.getDate()}
                    </span>
                    <button
                      onClick={() => openNewEventForm(dateStr)}
                      className="font-mono text-xs text-panel-muted hover:text-teal"
                      aria-label={`Add event on ${dateStr}`}
                    >
                      +
                    </button>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {dayEvents.map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => openEditEventForm(ev)}
                        className="block w-full truncate rounded px-1.5 py-1 text-left text-[11px] text-panel-text hover:opacity-80"
                        style={{ backgroundColor: `${ev.category_color ?? "#4FB0A5"}33` }}
                      >
                        {!ev.all_day && ev.start_time && (
                          <span className="mr-1 font-mono text-[9px] text-panel-muted">{formatTime(ev.start_time)}</span>
                        )}
                        {ev.category_icon} {ev.title}
                      </button>
                    ))}
                    {dayEvents.length === 0 && <p className="py-2 text-center text-[10px] text-panel-muted">—</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === "day" && (
          <div className="space-y-1.5">
            {(eventsByDate[toISODate(currentDate)] ?? []).length === 0 && (
              <p className="py-8 text-center text-sm text-panel-muted">
                Nothing scheduled. Use “+ Add event” to plan this day.
              </p>
            )}
            {(eventsByDate[toISODate(currentDate)] ?? []).map((ev) => (
              <button
                key={ev.id}
                onClick={() => openEditEventForm(ev)}
                className="flex w-full items-center gap-3 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2.5 text-left hover:border-teal"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: ev.category_color ?? "#8B93A1" }} />
                <span className="w-20 shrink-0 font-mono text-xs text-panel-muted">
                  {ev.all_day ? "All day" : formatTime(ev.start_time)}
                </span>
                <span className="flex-1 text-sm text-panel-text">
                  {ev.category_icon} {ev.title}
                </span>
                {ev.category_name && (
                  <span className="font-mono text-[10px] uppercase text-panel-muted">{ev.category_name}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
