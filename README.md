# Focus Panel

A personal productivity dashboard — tasks, habits (as a 70-day punch-card streak
grid), quick notes, a full calendar (month/week/day views with tags and a
legend), and an assignment + grade tracker. Next.js 14 (App Router), Neon
Postgres, deployed on Vercel.

## What's inside

```
app/
  page.tsx                 Home: today's focus, tasks, notes, habits
  calendar/page.tsx         Calendar: month / week / day views
  academics/page.tsx        Academics: courses, assignments, grades
  api/tasks/...              CRUD for tasks
  api/habits/...             CRUD for habits + daily check-ins
  api/notes/...               CRUD for notes
  api/categories/...          CRUD for calendar tags (Holiday, Birthday, Work, etc.)
  api/events/...               CRUD for calendar events, filtered by date range
  api/courses/...              CRUD for courses
  api/assignments/...          CRUD for assignments + grade entry
components/                 client components (TaskList, HabitGrid, NotesPanel,
                             TodayFocus, CalendarView, AcademicsPanel, TopNav)
lib/db.ts                    Neon connection helper
db/schema.sql                table definitions (safe to re-run — uses
                              "create table if not exists")
db/init.mjs                   script that applies schema.sql to your database
```

### Calendar

- Switch between month, week, and day views from the top of the panel.
- Tags (Holiday, Birthday, Meeting, Work, School, Personal by default) show as
  a color-coded legend; click **+ tag** to add your own.
- Click any day in month view to jump to its day view; click **+ Add event**
  or a day's **+** to create an event; click an existing event to edit or
  delete it.

### Academics

- Add courses with a color, then log assignments against them (title, due
  date, points possible).
- Enter points earned on an assignment and it's automatically marked done;
  each course card shows a live percentage and letter grade computed from
  graded assignments.

No auth is built in — it's meant for personal, single-user use. If you'll be the
only one with the URL that's fine; see "Adding a password gate" below if you want
one anyway.

## 1. Create the database (Neon)

1. Go to https://neon.tech, sign up (free tier is enough), and create a new project.
2. In the project dashboard, open **Connection Details** and copy the **pooled**
   connection string (the host contains `-pooler`). It looks like:
   `postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`

## 2. Apply the schema

You need Node.js installed locally for this one-time step.

```bash
cd focus-panel
npm install
DATABASE_URL="paste-your-connection-string-here" npm run db:init
```

This creates all the tables (`tasks`, `habits`, `habit_logs`, `notes`,
`event_categories`, `events`, `courses`, `assignments`) and seeds six default
calendar tags. It's safe to re-run any time — every statement uses
`create table if not exists` / `on conflict do nothing`, so existing data is
never touched. If you're adding these features to a database you already set
up before, just re-run this command once.

## 3. Push the code to GitHub

1. Create a new empty repository on https://github.com/new
2. From inside the `focus-panel` folder:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## 4. Deploy on Vercel

1. Go to https://vercel.com, sign up/log in (GitHub login is easiest).
2. Click **Add New… → Project**, select the repo you just pushed.
3. Framework preset should auto-detect as **Next.js** — leave build settings as default.
4. Before clicking deploy, open **Environment Variables** and add:
   - Key: `DATABASE_URL`
   - Value: the same pooled connection string from step 1
5. Click **Deploy**. After the build finishes you'll get a live `*.vercel.app` URL.

That's it — every push to `main` will auto-redeploy.

## Local development

```bash
npm install
cp .env.example .env.local   # then paste your DATABASE_URL in
npm run dev
```

Visit http://localhost:3000.

## Adding a password gate (optional)

Since there's no auth, anyone with the URL can see and edit your data. The
simplest fix: in the Vercel project settings, enable **Deployment Protection →
Password Protection** (available on Vercel's paid tiers), or add HTTP Basic
Auth via `middleware.ts` — ask me if you want that added.

## Extending it

- Priorities, due dates, and streaks are already modeled in the schema — the UI
  only surfaces a subset. `lib/types.ts` has the full shape of each table if you
  want to add fields like tags or reminders.
- All writes go through the API routes in `app/api/`, so adding a new field is:
  add the column in `db/schema.sql`, wire it into the relevant route, then the
  component.
