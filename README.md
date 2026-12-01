# Student Records System

A Next.js student directory built for Web Engineering Assignment 1. It includes a validated student form, a local SQLite database, a sign-in page, and a searchable, sortable, paginated table with five export options.

## Run locally

1. Install dependencies with `npm install`.
2. Start the app with `npm run dev`, then visit `http://localhost:3001`.

The app creates `data/students.sqlite` automatically on first launch and inserts 12 sample records. The local login is `admin@campusly.local` / `campus123`. Copy `.env.example` to `.env.local` to change the login credentials. To use Neon instead, set `DATABASE_URL` and run [`database/schema.sql`](database/schema.sql) in the Neon SQL Editor. `.env.local` and the local database are excluded from Git.

## Assignment coverage

- **Add student:** name, roll number, email, phone, department, and semester. Required fields and email/phone formats are checked in the browser and again by the API.
- **Uniqueness:** the database enforces unique roll numbers and emails; duplicate insert errors are shown in the form.
- **Login:** the dashboard and records API require a signed, HTTP-only session cookie.
- **Sample data:** local SQLite starts with 12 example students and retains new records between runs.
- **Data table:** records load from Postgres and support text search, sortable columns, department filtering, and pagination.
- **Exports:** Copy, CSV, Excel (`.xlsx`), PDF, and Print. Exports use the current filtered result set.

## Structure

- `src/app/api/students/route.ts` — database-backed list and create endpoints.
- `src/lib/` — SQLite/Neon database access, session handling, shared student shape, and validation.
- `src/components/StudentDashboard.tsx` — dashboard, form, table controls, and exports.
- `database/schema.sql` — students table, uniqueness constraints, and index.
