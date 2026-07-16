export type Task = {
  id: string;
  title: string;
  done: boolean;
  priority: 1 | 2 | 3;
  due_date: string | null;
  created_at: string;
  completed_at: string | null;
};

export type Habit = {
  id: string;
  name: string;
  color: string;
  target_per_week: number;
  archived: boolean;
  created_at: string;
};

export type HabitLog = {
  id: string;
  habit_id: string;
  log_date: string;
  created_at: string;
};

export type Note = {
  id: string;
  body: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  category_id: string | null;
  category_name: string | null;
  category_color: string | null;
  category_icon: string | null;
  event_date: string; // YYYY-MM-DD
  start_time: string | null; // HH:MM:SS
  end_time: string | null;
  all_day: boolean;
  notes: string | null;
  created_at: string;
};

export type Course = {
  id: string;
  name: string;
  color: string;
  created_at: string;
};

export type AssignmentStatus = "not_started" | "in_progress" | "done";

export type Assignment = {
  id: string;
  course_id: string;
  title: string;
  due_date: string | null;
  status: AssignmentStatus;
  points_possible: number | null;
  points_earned: number | null;
  created_at: string;
};
