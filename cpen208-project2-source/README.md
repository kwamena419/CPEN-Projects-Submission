# CPEN 208 — Project 2: Department REST API Service

A standalone Node.js / Express / TypeScript REST API implementing the five
functionalities and the `get_outstanding_fees()` database function built in
Project 1, against the same `cpen_dept_db` PostgreSQL database.

## Functionality

1. Student personal information — `/api/students`
2. Student fees payments — `/api/fees` (+ `/api/fees/outstanding`, wrapping `get_outstanding_fees()`)
3. Course enrollment — `/api/courses`, `/api/enrollments`
4. Lecturer to course assignment — `/api/course-assignments`
5. Lecturer to TA assignment — `/api/ta-assignments`

All routes except `/api/auth/register` and `/api/auth/login` require a JWT
bearer token, obtained by logging in.

## Tech stack

- **Runtime:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (`pg`), reusing the `cpen_dept_db` / `dept` schema from Project 1
- **Auth:** JWT bearer tokens, passwords hashed with bcrypt

## Project structure

```
db/
  01_schema.sql          -- same schema as Project 1
  02_seed.sql              -- same sample data as Project 1
  03_functions.sql         -- get_outstanding_fees()
  backup/
    cpen_dept_db_backup.sql    -- plain SQL dump
    cpen_dept_db_backup.dump   -- pg_dump custom format
src/
  db.ts                   -- Postgres connection pool
  auth.ts                  -- JWT helpers + requireAuth middleware
  index.ts                  -- Express app / route mounting
  routes/
    auth.routes.ts            -- register, login
    students.routes.ts         -- functionality 1 (full CRUD)
    fees.routes.ts              -- functionality 2 (+ outstanding fees)
    courses.routes.ts            -- course catalogue
    enrollments.routes.ts         -- functionality 3
    lecturers.routes.ts            -- lecturer + TA lookups
    courseAssignments.routes.ts     -- functionality 4
    taAssignments.routes.ts          -- functionality 5
```

## Setting up the database

```bash
psql -U postgres -f db/01_schema.sql
psql -U postgres -f db/02_seed.sql
psql -U postgres -f db/03_functions.sql
```

To restore from the backup instead:

```bash
createdb cpen_dept_db
psql -U postgres -d cpen_dept_db -f db/backup/cpen_dept_db_backup.sql
# or: pg_restore -U postgres -d cpen_dept_db --create db/backup/cpen_dept_db_backup.dump
```

## Running the API

```bash
npm install
cp .env.example .env      # edit DATABASE_URL / JWT_SECRET as needed
npm run build
npm start                  # or: npm run dev (hot reload)
```

The service listens on `http://localhost:4000` by default.

## Example usage

```bash
# Log in (demo account from seed data, password: password123)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"kwamena.mensah@st.ug.edu.gh","password":"password123"}'
# -> { "token": "..." }

# Use the token for everything else
curl http://localhost:4000/api/students \
  -H "Authorization: Bearer <token>"

curl "http://localhost:4000/api/fees/outstanding?academic_year=2025/2026" \
  -H "Authorization: Bearer <token>"
```

## Endpoint reference

| Method | Path | Description |
|---|---|---|
| POST | /api/auth/register | Create a student account, returns a token |
| POST | /api/auth/login | Log in, returns a token |
| GET | /api/students | List all students |
| GET | /api/students/:id | Get one student |
| POST | /api/students | Create a student |
| PUT | /api/students/:id | Update a student |
| DELETE | /api/students/:id | Delete a student |
| GET | /api/fees | List all payments |
| GET | /api/fees/outstanding | Outstanding balance per student (calls get_outstanding_fees) |
| POST | /api/fees | Record a payment |
| DELETE | /api/fees/:id | Delete a payment |
| GET | /api/courses | List courses |
| POST | /api/courses | Create a course |
| GET | /api/enrollments | List enrollments |
| POST | /api/enrollments | Enroll a student in a course |
| DELETE | /api/enrollments/:id | Remove an enrollment |
| GET | /api/lecturers | List lecturers |
| GET | /api/lecturers/tas | List teaching assistants |
| GET | /api/course-assignments | List lecturer→course assignments |
| POST | /api/course-assignments | Assign a lecturer to a course |
| DELETE | /api/course-assignments/:id | Remove an assignment |
| GET | /api/ta-assignments | List lecturer→TA assignments |
| POST | /api/ta-assignments | Assign a TA to a lecturer/course |
| DELETE | /api/ta-assignments/:id | Remove a TA assignment |

## Notes

- This reuses the exact database created for Project 1 — same name, schema, and
  data — since Project 2's brief is to build an API/web service around the
  functions already implemented, not a new database.
- Every write route validates required fields and translates Postgres unique-
  constraint violations (`23505`) into a friendly `409 Conflict` instead of a
  raw 500 error.
