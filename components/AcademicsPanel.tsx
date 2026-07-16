"use client";

import { useMemo, useState } from "react";
import { Assignment, AssignmentStatus, Course } from "@/lib/types";

const statusLabel: Record<AssignmentStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  done: "Done",
};

function letterGrade(pct: number): string {
  if (pct >= 93) return "A";
  if (pct >= 90) return "A-";
  if (pct >= 87) return "B+";
  if (pct >= 83) return "B";
  if (pct >= 80) return "B-";
  if (pct >= 77) return "C+";
  if (pct >= 73) return "C";
  if (pct >= 70) return "C-";
  if (pct >= 67) return "D+";
  if (pct >= 60) return "D";
  return "F";
}

function courseGrade(courseId: string, assignments: Assignment[]): number | null {
  const graded = assignments.filter(
    (a) => a.course_id === courseId && a.points_earned != null && a.points_possible
  );
  if (graded.length === 0) return null;
  const earned = graded.reduce((sum, a) => sum + Number(a.points_earned), 0);
  const possible = graded.reduce((sum, a) => sum + Number(a.points_possible), 0);
  return possible > 0 ? (earned / possible) * 100 : null;
}

export default function AcademicsPanel({
  initialCourses,
  initialAssignments,
}: {
  initialCourses: Course[];
  initialAssignments: Assignment[];
}) {
  const [courses, setCourses] = useState(initialCourses);
  const [assignments, setAssignments] = useState(initialAssignments);

  const [courseForm, setCourseForm] = useState({ name: "", color: "#4FB0A5" });
  const [showCourseForm, setShowCourseForm] = useState(courses.length === 0);

  const [assignmentForm, setAssignmentForm] = useState({
    course_id: "",
    title: "",
    due_date: "",
    points_possible: "",
  });
  const [filterCourse, setFilterCourse] = useState<string>("all");

  const coursesById = useMemo(() => {
    const map: Record<string, Course> = {};
    for (const c of courses) map[c.id] = c;
    return map;
  }, [courses]);

  async function addCourse(e: React.FormEvent) {
    e.preventDefault();
    const name = courseForm.name.trim();
    if (!name) return;
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(courseForm),
    });
    const created: Course = await res.json();
    setCourses((prev) => [...prev, created]);
    setCourseForm({ name: "", color: "#4FB0A5" });
    setAssignmentForm((f) => ({ ...f, course_id: f.course_id || created.id }));
  }

  async function removeCourse(id: string) {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setAssignments((prev) => prev.filter((a) => a.course_id !== id));
    await fetch(`/api/courses/${id}`, { method: "DELETE" });
  }

  async function addAssignment(e: React.FormEvent) {
    e.preventDefault();
    const title = assignmentForm.title.trim();
    if (!title || !assignmentForm.course_id) return;
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(assignmentForm),
    });
    const created: Assignment = await res.json();
    setAssignments((prev) => [...prev, created]);
    setAssignmentForm((f) => ({ ...f, title: "", due_date: "", points_possible: "" }));
  }

  async function removeAssignment(id: string) {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    await fetch(`/api/assignments/${id}`, { method: "DELETE" });
  }

  function updateStatus(assignment: Assignment, status: AssignmentStatus) {
    setAssignments((prev) => prev.map((a) => (a.id === assignment.id ? { ...a, status } : a)));
    fetch(`/api/assignments/${assignment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  function updatePoints(assignment: Assignment, value: string) {
    const pointsEarned = value === "" ? null : Number(value);
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === assignment.id
          ? { ...a, points_earned: pointsEarned, status: pointsEarned != null ? "done" : a.status }
          : a
      )
    );
    fetch(`/api/assignments/${assignment.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ points_earned: pointsEarned }),
    });
  }

  const visibleAssignments =
    filterCourse === "all" ? assignments : assignments.filter((a) => a.course_id === filterCourse);

  return (
    <div className="space-y-6">
      {/* Grade tracker */}
      <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-medium italic text-panel-text">Courses & grades</h2>
          <button
            onClick={() => setShowCourseForm((s) => !s)}
            className="rounded-md border border-panel-border px-3 py-1.5 font-mono text-xs text-panel-muted hover:text-teal"
          >
            + Add course
          </button>
        </div>

        {showCourseForm && (
          <form onSubmit={addCourse} className="mt-4 flex flex-wrap items-center gap-2">
            <input
              value={courseForm.name}
              onChange={(e) => setCourseForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Course name (e.g. Biology 101)"
              className="min-w-[12rem] flex-1 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
            />
            <input
              type="color"
              value={courseForm.color}
              onChange={(e) => setCourseForm((f) => ({ ...f, color: e.target.value }))}
              className="h-9 w-11 rounded-md border border-panel-border bg-panel-surface2"
              aria-label="Course color"
            />
            <button type="submit" className="rounded-md bg-amber px-4 py-2 text-sm font-medium text-panel-bg hover:bg-amber/90">
              Add
            </button>
          </form>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {courses.length === 0 && (
            <p className="col-span-full py-4 text-center text-sm text-panel-muted">
              Add a course to start tracking assignments and grades.
            </p>
          )}
          {courses.map((course) => {
            const pct = courseGrade(course.id, assignments);
            return (
              <div key={course.id} className="group rounded-md border border-panel-border bg-panel-surface2 p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: course.color }} />
                    <span className="text-sm text-panel-text">{course.name}</span>
                  </div>
                  <button
                    onClick={() => removeCourse(course.id)}
                    className="font-mono text-xs text-panel-muted opacity-0 transition hover:text-amber group-hover:opacity-100"
                  >
                    remove
                  </button>
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-medium text-panel-text">
                    {pct == null ? "—" : `${pct.toFixed(1)}%`}
                  </span>
                  {pct != null && <span className="font-mono text-xs text-amber">{letterGrade(pct)}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Assignment tracker */}
      <div className="rounded-panel border border-panel-border bg-panel-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-medium italic text-panel-text">Assignments</h2>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="rounded-md border border-panel-border bg-panel-surface2 px-2 py-1.5 text-xs text-panel-muted"
          >
            <option value="all">All courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <form onSubmit={addAssignment} className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={assignmentForm.course_id}
            onChange={(e) => setAssignmentForm((f) => ({ ...f, course_id: e.target.value }))}
            className="rounded-md border border-panel-border bg-panel-surface2 px-2 py-2 text-sm text-panel-text"
          >
            <option value="">Course…</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            value={assignmentForm.title}
            onChange={(e) => setAssignmentForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Assignment title"
            className="min-w-[10rem] flex-1 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2 text-sm text-panel-text placeholder:text-panel-muted focus:border-teal"
          />
          <input
            type="date"
            value={assignmentForm.due_date}
            onChange={(e) => setAssignmentForm((f) => ({ ...f, due_date: e.target.value }))}
            className="rounded-md border border-panel-border bg-panel-surface2 px-2 py-2 text-sm text-panel-text"
          />
          <input
            type="number"
            min={0}
            value={assignmentForm.points_possible}
            onChange={(e) => setAssignmentForm((f) => ({ ...f, points_possible: e.target.value }))}
            placeholder="Pts"
            className="w-20 rounded-md border border-panel-border bg-panel-surface2 px-2 py-2 text-sm text-panel-text placeholder:text-panel-muted"
          />
          <button
            type="submit"
            disabled={courses.length === 0}
            className="rounded-md bg-teal px-4 py-2 text-sm font-medium text-panel-bg transition hover:bg-teal/90 disabled:opacity-40"
          >
            Add
          </button>
        </form>

        <ul className="mt-5 space-y-1.5">
          {visibleAssignments.length === 0 && (
            <li className="py-6 text-center text-sm text-panel-muted">No assignments yet.</li>
          )}
          {visibleAssignments.map((a) => {
            const course = coursesById[a.course_id];
            return (
              <li
                key={a.id}
                className="group flex flex-wrap items-center gap-3 rounded-md border border-panel-border bg-panel-surface2 px-3 py-2.5"
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: course?.color ?? "#8B93A1" }} />
                <span className="min-w-[10rem] flex-1 text-sm text-panel-text">{a.title}</span>
                <span className="font-mono text-[10px] uppercase text-panel-muted">{course?.name ?? "—"}</span>
                {a.due_date && (
                  <span className="font-mono text-[10px] text-panel-muted">
                    due {new Date(a.due_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                )}
                <select
                  value={a.status}
                  onChange={(e) => updateStatus(a, e.target.value as AssignmentStatus)}
                  className={`rounded-md border border-panel-border bg-panel-bg px-2 py-1 font-mono text-[10px] uppercase ${
                    a.status === "done" ? "text-teal" : "text-panel-muted"
                  }`}
                >
                  {(Object.keys(statusLabel) as AssignmentStatus[]).map((s) => (
                    <option key={s} value={s}>{statusLabel[s]}</option>
                  ))}
                </select>
                {a.points_possible != null && (
                  <span className="flex items-center gap-1 font-mono text-xs text-panel-muted">
                    <input
                      type="number"
                      min={0}
                      defaultValue={a.points_earned ?? ""}
                      onBlur={(e) => updatePoints(a, e.target.value)}
                      placeholder="—"
                      className="w-14 rounded-md border border-panel-border bg-panel-bg px-1.5 py-1 text-right text-panel-text"
                    />
                    / {a.points_possible}
                  </span>
                )}
                <button
                  onClick={() => removeAssignment(a.id)}
                  className="font-mono text-xs text-panel-muted opacity-0 transition hover:text-amber group-hover:opacity-100"
                >
                  remove
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
