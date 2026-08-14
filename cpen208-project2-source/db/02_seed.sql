\c cpen_dept_db
SET search_path TO dept, public;

-- ------------------------------------------------------------
-- Fee structure
-- ------------------------------------------------------------
INSERT INTO fee_structure (level, academic_year, amount_due) VALUES
(100, '2025/2026', 4500.00),
(200, '2025/2026', 4800.00),
(300, '2025/2026', 5000.00),
(400, '2025/2026', 5200.00);

-- ------------------------------------------------------------
-- 1. Students (password for all seeded accounts is: "password123")
-- bcrypt hash generated once and reused for sample data only
-- ------------------------------------------------------------
INSERT INTO students (student_number, first_name, last_name, email, phone, date_of_birth, level, programme, password_hash) VALUES
('10987654', 'Kwamena', 'Mensah', 'kwamena.mensah@st.ug.edu.gh', '0244000001', '2003-04-12', 300, 'BSc Computer Engineering', '$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu'),
('10987655', 'Ama', 'Boateng', 'ama.boateng@st.ug.edu.gh', '0244000002', '2003-01-22', 300, 'BSc Computer Engineering', '$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu'),
('10987656', 'Kojo', 'Owusu', 'kojo.owusu@st.ug.edu.gh', '0244000003', '2002-11-05', 400, 'BSc Computer Engineering', '$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu'),
('10987657', 'Esi', 'Danso', 'esi.danso@st.ug.edu.gh', '0244000004', '2004-06-30', 200, 'BSc Computer Engineering', '$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu'),
('10987658', 'Yaw', 'Adjei', 'yaw.adjei@st.ug.edu.gh', '0244000005', '2004-09-18', 100, 'BSc Computer Engineering', '$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu');

-- ------------------------------------------------------------
-- 2. Fee payments (Kwamena has an outstanding balance on purpose)
-- ------------------------------------------------------------
INSERT INTO fee_payments (student_id, academic_year, amount_paid, payment_date, payment_method) VALUES
(1, '2025/2026', 3000.00, '2025-09-10', 'Mobile Money'),
(2, '2025/2026', 4800.00, '2025-09-05', 'Bank Transfer'),
(3, '2025/2026', 5200.00, '2025-09-01', 'Mobile Money'),
(4, '2025/2026', 2000.00, '2025-09-12', 'Cash'),
(5, '2025/2026', 4500.00, '2025-09-03', 'Mobile Money');

-- ------------------------------------------------------------
-- 3. Courses
-- ------------------------------------------------------------
INSERT INTO courses (course_code, course_title, credit_hours, level, semester) VALUES
('CPEN 202', 'Computer Systems Design', 3, 200, 1),
('CPEN 206', 'Linear Circuits', 3, 200, 1),
('CPEN 208', 'Introduction to Software Engineering', 3, 200, 1),
('SENG 202', 'Differential Equations', 3, 200, 1),
('CPEN 301', 'Data Structures and Algorithms', 3, 300, 1),
('CPEN 401', 'Embedded Systems Design', 3, 400, 1);

-- Enrollments
INSERT INTO enrollments (student_id, course_id, academic_year) VALUES
(1, 1, '2025/2026'), (1, 2, '2025/2026'), (1, 3, '2025/2026'), (1, 4, '2025/2026'),
(2, 1, '2025/2026'), (2, 2, '2025/2026'), (2, 3, '2025/2026'),
(3, 5, '2025/2026'), (3, 6, '2025/2026'),
(4, 1, '2025/2026'), (4, 3, '2025/2026'),
(5, 3, '2025/2026');

-- ------------------------------------------------------------
-- Lecturers
-- ------------------------------------------------------------
INSERT INTO lecturers (first_name, last_name, email, office) VALUES
('Dr. Nana', 'Kufuor', 'n.kufuor@ug.edu.gh', 'CE Block A12'),
('Dr. Abena', 'Sarpong', 'a.sarpong@ug.edu.gh', 'CE Block A14'),
('Prof. Kwabena', 'Ansah', 'k.ansah@ug.edu.gh', 'CE Block B02');

-- Teaching assistants (drawn from senior students)
INSERT INTO teaching_assistants (first_name, last_name, email, student_id) VALUES
('Kojo', 'Owusu', 'kojo.owusu.ta@ug.edu.gh', 3),
('Ama', 'Boateng', 'ama.boateng.ta@ug.edu.gh', 2);

-- ------------------------------------------------------------
-- 4. Lecturer to course assignment
-- ------------------------------------------------------------
INSERT INTO lecturer_course_assignments (lecturer_id, course_id, academic_year) VALUES
(1, 1, '2025/2026'),
(2, 2, '2025/2026'),
(3, 3, '2025/2026'),
(2, 4, '2025/2026'),
(1, 5, '2025/2026'),
(3, 6, '2025/2026');

-- ------------------------------------------------------------
-- 5. Lecturer to TA assignment
-- ------------------------------------------------------------
INSERT INTO lecturer_ta_assignments (lecturer_id, ta_id, course_id, academic_year) VALUES
(3, 1, 3, '2025/2026'),
(1, 2, 1, '2025/2026');
