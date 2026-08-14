# CPEN 208 — Project 1: Computer Engineering Department Portal

A PostgreSQL database and Next.js 14 web application for the Computer Engineering
Department, covering student records, fee payments, course enrollment, and
lecturer/TA assignment.

## Functionality

1. Student personal information
2. Student fees payments (with a `get_outstanding_fees()` DB function returning JSON)
3. Course enrollment
4. Lecturer to course assignment
5. Lecturer to TA assignment

Each of the five is available both as a database table (or set of tables) and as a
page in the web dashboard, with a form to add new records and a table to view all
existing records.

## Tech stack

- **Database:** PostgreSQL, schema `dept` inside database `cpen_dept_db`
- **Backend/Frontend:** Next.js 14 (App Router), API routes calling `pg` directly
- **Auth:** JWT stored in an httpOnly cookie, passwords hashed with bcrypt

## Project structure

```
db/
  01_schema.sql        -- creates the database, schema, and all tables
  02_seed.sql           -- sample data (uses the developer as a student record)
  03_functions.sql      -- get_outstanding_fees() function
  backup/
    cpen_dept_db_backup.sql    -- plain SQL dump (psql -f to restore)
    cpen_dept_db_backup.dump   -- pg_dump custom format (pg_restore to restore)
app/
  login/, register/     -- auth pages
  dashboard/             -- protected dashboard + the 5 functionality pages
  api/                    -- REST endpoints backing each page
lib/
  db.js                  -- Postgres connection pool
  auth.js                 -- JWT sign/verify + session helper
```

## Setting up the database

```bash
psql -U postgres -f db/01_schema.sql
psql -U postgres -f db/02_seed.sql
psql -U postgres -f db/03_functions.sql
```

To restore from the backup instead of re-running the scripts:

```bash
# plain SQL
createdb cpen_dept_db
psql -U postgres -d cpen_dept_db -f db/backup/cpen_dept_db_backup.sql

# or custom format
pg_restore -U postgres -d cpen_dept_db --create db/backup/cpen_dept_db_backup.dump
```

## Running the app

```bash
npm install
cp .env.local.example .env.local   # edit DATABASE_URL / JWT_SECRET as needed
npm run dev
```

Visit `http://localhost:3000`. It redirects to `/login` if you're not signed in.

**Demo account** (from the seed data): `kwamena.mensah@st.ug.edu.gh` / `password123`
(all seeded students use the same password). You can also register a new account
from `/register`.

## Database function

`get_outstanding_fees(academic_year)` returns a JSON array — one object per student
— with `amount_due`, `amount_paid`, and `outstanding_balance` for the given academic
year. It's called both from the dashboard overview page and the fees page.

```sql
SELECT get_outstanding_fees('2025/2026');
```

## Notes / assumptions

- Database name: `cpen_dept_db`; schema: `dept`.
- Fee amounts are set per level per academic year in `fee_structure`, and a
  student's outstanding balance is `amount_due - sum(payments for that year)`.
- Teaching assistants are modelled as their own entity (`teaching_assistants`),
  optionally linked back to a `students` row, since TAs are usually senior students.
- The Next.js app itself provides student login/register/dashboard as required by
  part 2 of the brief; the "student" account created at registration is what's used
  to sign in, while staff/admin data entry (adding students, recording payments,
  making assignments) happens through the same authenticated dashboard for simplicity.
