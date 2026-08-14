-- ============================================================
-- CPEN 208 Project 1 — Computer Engineering Department Database
-- ============================================================

DROP DATABASE IF EXISTS cpen_dept_db;
CREATE DATABASE cpen_dept_db;

\c cpen_dept_db

CREATE SCHEMA IF NOT EXISTS dept;
SET search_path TO dept, public;

-- ------------------------------------------------------------
-- 1. Student personal information
-- ------------------------------------------------------------
CREATE TABLE students (
    student_id      SERIAL PRIMARY KEY,
    student_number  VARCHAR(20) UNIQUE NOT NULL,
    first_name      VARCHAR(50) NOT NULL,
    last_name       VARCHAR(50) NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    phone           VARCHAR(20),
    date_of_birth   DATE,
    level           INT NOT NULL CHECK (level IN (100,200,300,400)),
    programme       VARCHAR(100) NOT NULL DEFAULT 'BSc Computer Engineering',
    password_hash   VARCHAR(255) NOT NULL,   -- for login/register (student portal account)
    created_at      TIMESTAMP NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 2. Student fees payments
-- ------------------------------------------------------------
CREATE TABLE fee_structure (
    fee_structure_id SERIAL PRIMARY KEY,
    level            INT NOT NULL CHECK (level IN (100,200,300,400)),
    academic_year    VARCHAR(9) NOT NULL,     -- e.g. 2025/2026
    amount_due       NUMERIC(10,2) NOT NULL,
    UNIQUE (level, academic_year)
);

CREATE TABLE fee_payments (
    payment_id       SERIAL PRIMARY KEY,
    student_id       INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    academic_year    VARCHAR(9) NOT NULL,
    amount_paid      NUMERIC(10,2) NOT NULL CHECK (amount_paid >= 0),
    payment_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    payment_method   VARCHAR(30) DEFAULT 'Mobile Money'
);

-- ------------------------------------------------------------
-- 3. Course enrollment
-- ------------------------------------------------------------
CREATE TABLE courses (
    course_id        SERIAL PRIMARY KEY,
    course_code      VARCHAR(10) UNIQUE NOT NULL,
    course_title     VARCHAR(150) NOT NULL,
    credit_hours     INT NOT NULL DEFAULT 3,
    level            INT NOT NULL CHECK (level IN (100,200,300,400)),
    semester         INT NOT NULL CHECK (semester IN (1,2))
);

CREATE TABLE enrollments (
    enrollment_id    SERIAL PRIMARY KEY,
    student_id       INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    course_id        INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    academic_year    VARCHAR(9) NOT NULL,
    enrolled_on      DATE NOT NULL DEFAULT CURRENT_DATE,
    UNIQUE (student_id, course_id, academic_year)
);

-- ------------------------------------------------------------
-- Lecturers and TAs
-- ------------------------------------------------------------
CREATE TABLE lecturers (
    lecturer_id      SERIAL PRIMARY KEY,
    first_name       VARCHAR(50) NOT NULL,
    last_name        VARCHAR(50) NOT NULL,
    email            VARCHAR(100) UNIQUE NOT NULL,
    office            VARCHAR(50)
);

CREATE TABLE teaching_assistants (
    ta_id            SERIAL PRIMARY KEY,
    first_name       VARCHAR(50) NOT NULL,
    last_name        VARCHAR(50) NOT NULL,
    email            VARCHAR(100) UNIQUE NOT NULL,
    student_id       INT REFERENCES students(student_id)  -- TAs are often senior students
);

-- ------------------------------------------------------------
-- 4. Lecturer to course assignment
-- ------------------------------------------------------------
CREATE TABLE lecturer_course_assignments (
    assignment_id    SERIAL PRIMARY KEY,
    lecturer_id      INT NOT NULL REFERENCES lecturers(lecturer_id) ON DELETE CASCADE,
    course_id        INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    academic_year    VARCHAR(9) NOT NULL,
    UNIQUE (lecturer_id, course_id, academic_year)
);

-- ------------------------------------------------------------
-- 5. Lecturer to TA assignment
-- ------------------------------------------------------------
CREATE TABLE lecturer_ta_assignments (
    assignment_id    SERIAL PRIMARY KEY,
    lecturer_id      INT NOT NULL REFERENCES lecturers(lecturer_id) ON DELETE CASCADE,
    ta_id            INT NOT NULL REFERENCES teaching_assistants(ta_id) ON DELETE CASCADE,
    course_id        INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    academic_year    VARCHAR(9) NOT NULL,
    UNIQUE (lecturer_id, ta_id, course_id, academic_year)
);
