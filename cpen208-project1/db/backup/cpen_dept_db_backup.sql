--
-- PostgreSQL database dump
--

\restrict FmT2IRzL0jZMlDvagfdCv03E4toImqXB5pyhc3SOD4Iag0pnexKjHI3mV87uOrB

-- Dumped from database version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)
-- Dumped by pg_dump version 16.14 (Ubuntu 16.14-0ubuntu0.24.04.1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: dept; Type: SCHEMA; Schema: -; Owner: postgres
--

CREATE SCHEMA dept;


ALTER SCHEMA dept OWNER TO postgres;

--
-- Name: get_outstanding_fees(character varying); Type: FUNCTION; Schema: dept; Owner: postgres
--

CREATE FUNCTION dept.get_outstanding_fees(p_academic_year character varying DEFAULT '2025/2026'::character varying) RETURNS json
    LANGUAGE plpgsql
    SET search_path TO 'dept', 'public'
    AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_agg(row_to_json(t))
    INTO result
    FROM (
        SELECT
            s.student_id,
            s.student_number,
            s.first_name || ' ' || s.last_name AS full_name,
            s.level,
            p_academic_year AS academic_year,
            fs.amount_due,
            COALESCE(SUM(fp.amount_paid), 0) AS amount_paid,
            fs.amount_due - COALESCE(SUM(fp.amount_paid), 0) AS outstanding_balance
        FROM students s
        JOIN fee_structure fs
            ON fs.level = s.level AND fs.academic_year = p_academic_year
        LEFT JOIN fee_payments fp
            ON fp.student_id = s.student_id AND fp.academic_year = p_academic_year
        GROUP BY s.student_id, s.student_number, s.first_name, s.last_name, s.level, fs.amount_due
        ORDER BY s.student_id
    ) t;

    RETURN COALESCE(result, '[]'::json);
END;
$$;


ALTER FUNCTION dept.get_outstanding_fees(p_academic_year character varying) OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: courses; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.courses (
    course_id integer NOT NULL,
    course_code character varying(10) NOT NULL,
    course_title character varying(150) NOT NULL,
    credit_hours integer DEFAULT 3 NOT NULL,
    level integer NOT NULL,
    semester integer NOT NULL,
    CONSTRAINT courses_level_check CHECK ((level = ANY (ARRAY[100, 200, 300, 400]))),
    CONSTRAINT courses_semester_check CHECK ((semester = ANY (ARRAY[1, 2])))
);


ALTER TABLE dept.courses OWNER TO postgres;

--
-- Name: courses_course_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.courses_course_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.courses_course_id_seq OWNER TO postgres;

--
-- Name: courses_course_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.courses_course_id_seq OWNED BY dept.courses.course_id;


--
-- Name: enrollments; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.enrollments (
    enrollment_id integer NOT NULL,
    student_id integer NOT NULL,
    course_id integer NOT NULL,
    academic_year character varying(9) NOT NULL,
    enrolled_on date DEFAULT CURRENT_DATE NOT NULL
);


ALTER TABLE dept.enrollments OWNER TO postgres;

--
-- Name: enrollments_enrollment_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.enrollments_enrollment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.enrollments_enrollment_id_seq OWNER TO postgres;

--
-- Name: enrollments_enrollment_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.enrollments_enrollment_id_seq OWNED BY dept.enrollments.enrollment_id;


--
-- Name: fee_payments; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.fee_payments (
    payment_id integer NOT NULL,
    student_id integer NOT NULL,
    academic_year character varying(9) NOT NULL,
    amount_paid numeric(10,2) NOT NULL,
    payment_date date DEFAULT CURRENT_DATE NOT NULL,
    payment_method character varying(30) DEFAULT 'Mobile Money'::character varying,
    CONSTRAINT fee_payments_amount_paid_check CHECK ((amount_paid >= (0)::numeric))
);


ALTER TABLE dept.fee_payments OWNER TO postgres;

--
-- Name: fee_payments_payment_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.fee_payments_payment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.fee_payments_payment_id_seq OWNER TO postgres;

--
-- Name: fee_payments_payment_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.fee_payments_payment_id_seq OWNED BY dept.fee_payments.payment_id;


--
-- Name: fee_structure; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.fee_structure (
    fee_structure_id integer NOT NULL,
    level integer NOT NULL,
    academic_year character varying(9) NOT NULL,
    amount_due numeric(10,2) NOT NULL,
    CONSTRAINT fee_structure_level_check CHECK ((level = ANY (ARRAY[100, 200, 300, 400])))
);


ALTER TABLE dept.fee_structure OWNER TO postgres;

--
-- Name: fee_structure_fee_structure_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.fee_structure_fee_structure_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.fee_structure_fee_structure_id_seq OWNER TO postgres;

--
-- Name: fee_structure_fee_structure_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.fee_structure_fee_structure_id_seq OWNED BY dept.fee_structure.fee_structure_id;


--
-- Name: lecturer_course_assignments; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.lecturer_course_assignments (
    assignment_id integer NOT NULL,
    lecturer_id integer NOT NULL,
    course_id integer NOT NULL,
    academic_year character varying(9) NOT NULL
);


ALTER TABLE dept.lecturer_course_assignments OWNER TO postgres;

--
-- Name: lecturer_course_assignments_assignment_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.lecturer_course_assignments_assignment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.lecturer_course_assignments_assignment_id_seq OWNER TO postgres;

--
-- Name: lecturer_course_assignments_assignment_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.lecturer_course_assignments_assignment_id_seq OWNED BY dept.lecturer_course_assignments.assignment_id;


--
-- Name: lecturer_ta_assignments; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.lecturer_ta_assignments (
    assignment_id integer NOT NULL,
    lecturer_id integer NOT NULL,
    ta_id integer NOT NULL,
    course_id integer NOT NULL,
    academic_year character varying(9) NOT NULL
);


ALTER TABLE dept.lecturer_ta_assignments OWNER TO postgres;

--
-- Name: lecturer_ta_assignments_assignment_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.lecturer_ta_assignments_assignment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.lecturer_ta_assignments_assignment_id_seq OWNER TO postgres;

--
-- Name: lecturer_ta_assignments_assignment_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.lecturer_ta_assignments_assignment_id_seq OWNED BY dept.lecturer_ta_assignments.assignment_id;


--
-- Name: lecturers; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.lecturers (
    lecturer_id integer NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    email character varying(100) NOT NULL,
    office character varying(50)
);


ALTER TABLE dept.lecturers OWNER TO postgres;

--
-- Name: lecturers_lecturer_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.lecturers_lecturer_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.lecturers_lecturer_id_seq OWNER TO postgres;

--
-- Name: lecturers_lecturer_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.lecturers_lecturer_id_seq OWNED BY dept.lecturers.lecturer_id;


--
-- Name: students; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.students (
    student_id integer NOT NULL,
    student_number character varying(20) NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    email character varying(100) NOT NULL,
    phone character varying(20),
    date_of_birth date,
    level integer NOT NULL,
    programme character varying(100) DEFAULT 'BSc Computer Engineering'::character varying NOT NULL,
    password_hash character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT students_level_check CHECK ((level = ANY (ARRAY[100, 200, 300, 400])))
);


ALTER TABLE dept.students OWNER TO postgres;

--
-- Name: students_student_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.students_student_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.students_student_id_seq OWNER TO postgres;

--
-- Name: students_student_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.students_student_id_seq OWNED BY dept.students.student_id;


--
-- Name: teaching_assistants; Type: TABLE; Schema: dept; Owner: postgres
--

CREATE TABLE dept.teaching_assistants (
    ta_id integer NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    email character varying(100) NOT NULL,
    student_id integer
);


ALTER TABLE dept.teaching_assistants OWNER TO postgres;

--
-- Name: teaching_assistants_ta_id_seq; Type: SEQUENCE; Schema: dept; Owner: postgres
--

CREATE SEQUENCE dept.teaching_assistants_ta_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE dept.teaching_assistants_ta_id_seq OWNER TO postgres;

--
-- Name: teaching_assistants_ta_id_seq; Type: SEQUENCE OWNED BY; Schema: dept; Owner: postgres
--

ALTER SEQUENCE dept.teaching_assistants_ta_id_seq OWNED BY dept.teaching_assistants.ta_id;


--
-- Name: courses course_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.courses ALTER COLUMN course_id SET DEFAULT nextval('dept.courses_course_id_seq'::regclass);


--
-- Name: enrollments enrollment_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.enrollments ALTER COLUMN enrollment_id SET DEFAULT nextval('dept.enrollments_enrollment_id_seq'::regclass);


--
-- Name: fee_payments payment_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_payments ALTER COLUMN payment_id SET DEFAULT nextval('dept.fee_payments_payment_id_seq'::regclass);


--
-- Name: fee_structure fee_structure_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_structure ALTER COLUMN fee_structure_id SET DEFAULT nextval('dept.fee_structure_fee_structure_id_seq'::regclass);


--
-- Name: lecturer_course_assignments assignment_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_course_assignments ALTER COLUMN assignment_id SET DEFAULT nextval('dept.lecturer_course_assignments_assignment_id_seq'::regclass);


--
-- Name: lecturer_ta_assignments assignment_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments ALTER COLUMN assignment_id SET DEFAULT nextval('dept.lecturer_ta_assignments_assignment_id_seq'::regclass);


--
-- Name: lecturers lecturer_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturers ALTER COLUMN lecturer_id SET DEFAULT nextval('dept.lecturers_lecturer_id_seq'::regclass);


--
-- Name: students student_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.students ALTER COLUMN student_id SET DEFAULT nextval('dept.students_student_id_seq'::regclass);


--
-- Name: teaching_assistants ta_id; Type: DEFAULT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.teaching_assistants ALTER COLUMN ta_id SET DEFAULT nextval('dept.teaching_assistants_ta_id_seq'::regclass);


--
-- Data for Name: courses; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.courses (course_id, course_code, course_title, credit_hours, level, semester) FROM stdin;
1	CPEN 202	Computer Systems Design	3	200	1
2	CPEN 206	Linear Circuits	3	200	1
3	CPEN 208	Introduction to Software Engineering	3	200	1
4	SENG 202	Differential Equations	3	200	1
5	CPEN 301	Data Structures and Algorithms	3	300	1
6	CPEN 401	Embedded Systems Design	3	400	1
\.


--
-- Data for Name: enrollments; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.enrollments (enrollment_id, student_id, course_id, academic_year, enrolled_on) FROM stdin;
1	1	1	2025/2026	2026-08-10
2	1	2	2025/2026	2026-08-10
3	1	3	2025/2026	2026-08-10
4	1	4	2025/2026	2026-08-10
5	2	1	2025/2026	2026-08-10
6	2	2	2025/2026	2026-08-10
7	2	3	2025/2026	2026-08-10
8	3	5	2025/2026	2026-08-10
9	3	6	2025/2026	2026-08-10
10	4	1	2025/2026	2026-08-10
11	4	3	2025/2026	2026-08-10
12	5	3	2025/2026	2026-08-10
\.


--
-- Data for Name: fee_payments; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.fee_payments (payment_id, student_id, academic_year, amount_paid, payment_date, payment_method) FROM stdin;
1	1	2025/2026	3000.00	2025-09-10	Mobile Money
2	2	2025/2026	4800.00	2025-09-05	Bank Transfer
3	3	2025/2026	5200.00	2025-09-01	Mobile Money
4	4	2025/2026	2000.00	2025-09-12	Cash
5	5	2025/2026	4500.00	2025-09-03	Mobile Money
\.


--
-- Data for Name: fee_structure; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.fee_structure (fee_structure_id, level, academic_year, amount_due) FROM stdin;
1	100	2025/2026	4500.00
2	200	2025/2026	4800.00
3	300	2025/2026	5000.00
4	400	2025/2026	5200.00
\.


--
-- Data for Name: lecturer_course_assignments; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.lecturer_course_assignments (assignment_id, lecturer_id, course_id, academic_year) FROM stdin;
1	1	1	2025/2026
2	2	2	2025/2026
3	3	3	2025/2026
4	2	4	2025/2026
5	1	5	2025/2026
6	3	6	2025/2026
\.


--
-- Data for Name: lecturer_ta_assignments; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.lecturer_ta_assignments (assignment_id, lecturer_id, ta_id, course_id, academic_year) FROM stdin;
1	3	1	3	2025/2026
2	1	2	1	2025/2026
\.


--
-- Data for Name: lecturers; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.lecturers (lecturer_id, first_name, last_name, email, office) FROM stdin;
1	Dr. Nana	Kufuor	n.kufuor@ug.edu.gh	CE Block A12
2	Dr. Abena	Sarpong	a.sarpong@ug.edu.gh	CE Block A14
3	Prof. Kwabena	Ansah	k.ansah@ug.edu.gh	CE Block B02
\.


--
-- Data for Name: students; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.students (student_id, student_number, first_name, last_name, email, phone, date_of_birth, level, programme, password_hash, created_at) FROM stdin;
1	10987654	Kwamena	Mensah	kwamena.mensah@st.ug.edu.gh	0244000001	2003-04-12	300	BSc Computer Engineering	$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu	2026-08-10 22:07:27.665529
2	10987655	Ama	Boateng	ama.boateng@st.ug.edu.gh	0244000002	2003-01-22	300	BSc Computer Engineering	$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu	2026-08-10 22:07:27.665529
3	10987656	Kojo	Owusu	kojo.owusu@st.ug.edu.gh	0244000003	2002-11-05	400	BSc Computer Engineering	$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu	2026-08-10 22:07:27.665529
4	10987657	Esi	Danso	esi.danso@st.ug.edu.gh	0244000004	2004-06-30	200	BSc Computer Engineering	$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu	2026-08-10 22:07:27.665529
5	10987658	Yaw	Adjei	yaw.adjei@st.ug.edu.gh	0244000005	2004-09-18	100	BSc Computer Engineering	$2a$10$MPnALG15m8lMD/h/W5RIbegTv1OEqQ1cookRB9G3685je3IuNP2mu	2026-08-10 22:07:27.665529
\.


--
-- Data for Name: teaching_assistants; Type: TABLE DATA; Schema: dept; Owner: postgres
--

COPY dept.teaching_assistants (ta_id, first_name, last_name, email, student_id) FROM stdin;
1	Kojo	Owusu	kojo.owusu.ta@ug.edu.gh	3
2	Ama	Boateng	ama.boateng.ta@ug.edu.gh	2
\.


--
-- Name: courses_course_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.courses_course_id_seq', 6, true);


--
-- Name: enrollments_enrollment_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.enrollments_enrollment_id_seq', 12, true);


--
-- Name: fee_payments_payment_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.fee_payments_payment_id_seq', 5, true);


--
-- Name: fee_structure_fee_structure_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.fee_structure_fee_structure_id_seq', 4, true);


--
-- Name: lecturer_course_assignments_assignment_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.lecturer_course_assignments_assignment_id_seq', 6, true);


--
-- Name: lecturer_ta_assignments_assignment_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.lecturer_ta_assignments_assignment_id_seq', 2, true);


--
-- Name: lecturers_lecturer_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.lecturers_lecturer_id_seq', 3, true);


--
-- Name: students_student_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.students_student_id_seq', 5, true);


--
-- Name: teaching_assistants_ta_id_seq; Type: SEQUENCE SET; Schema: dept; Owner: postgres
--

SELECT pg_catalog.setval('dept.teaching_assistants_ta_id_seq', 2, true);


--
-- Name: courses courses_course_code_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.courses
    ADD CONSTRAINT courses_course_code_key UNIQUE (course_code);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (course_id);


--
-- Name: enrollments enrollments_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.enrollments
    ADD CONSTRAINT enrollments_pkey PRIMARY KEY (enrollment_id);


--
-- Name: enrollments enrollments_student_id_course_id_academic_year_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.enrollments
    ADD CONSTRAINT enrollments_student_id_course_id_academic_year_key UNIQUE (student_id, course_id, academic_year);


--
-- Name: fee_payments fee_payments_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_payments
    ADD CONSTRAINT fee_payments_pkey PRIMARY KEY (payment_id);


--
-- Name: fee_structure fee_structure_level_academic_year_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_structure
    ADD CONSTRAINT fee_structure_level_academic_year_key UNIQUE (level, academic_year);


--
-- Name: fee_structure fee_structure_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_structure
    ADD CONSTRAINT fee_structure_pkey PRIMARY KEY (fee_structure_id);


--
-- Name: lecturer_course_assignments lecturer_course_assignments_lecturer_id_course_id_academic__key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_course_assignments
    ADD CONSTRAINT lecturer_course_assignments_lecturer_id_course_id_academic__key UNIQUE (lecturer_id, course_id, academic_year);


--
-- Name: lecturer_course_assignments lecturer_course_assignments_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_course_assignments
    ADD CONSTRAINT lecturer_course_assignments_pkey PRIMARY KEY (assignment_id);


--
-- Name: lecturer_ta_assignments lecturer_ta_assignments_lecturer_id_ta_id_course_id_academi_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments
    ADD CONSTRAINT lecturer_ta_assignments_lecturer_id_ta_id_course_id_academi_key UNIQUE (lecturer_id, ta_id, course_id, academic_year);


--
-- Name: lecturer_ta_assignments lecturer_ta_assignments_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments
    ADD CONSTRAINT lecturer_ta_assignments_pkey PRIMARY KEY (assignment_id);


--
-- Name: lecturers lecturers_email_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturers
    ADD CONSTRAINT lecturers_email_key UNIQUE (email);


--
-- Name: lecturers lecturers_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturers
    ADD CONSTRAINT lecturers_pkey PRIMARY KEY (lecturer_id);


--
-- Name: students students_email_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.students
    ADD CONSTRAINT students_email_key UNIQUE (email);


--
-- Name: students students_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (student_id);


--
-- Name: students students_student_number_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.students
    ADD CONSTRAINT students_student_number_key UNIQUE (student_number);


--
-- Name: teaching_assistants teaching_assistants_email_key; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.teaching_assistants
    ADD CONSTRAINT teaching_assistants_email_key UNIQUE (email);


--
-- Name: teaching_assistants teaching_assistants_pkey; Type: CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.teaching_assistants
    ADD CONSTRAINT teaching_assistants_pkey PRIMARY KEY (ta_id);


--
-- Name: enrollments enrollments_course_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.enrollments
    ADD CONSTRAINT enrollments_course_id_fkey FOREIGN KEY (course_id) REFERENCES dept.courses(course_id) ON DELETE CASCADE;


--
-- Name: enrollments enrollments_student_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.enrollments
    ADD CONSTRAINT enrollments_student_id_fkey FOREIGN KEY (student_id) REFERENCES dept.students(student_id) ON DELETE CASCADE;


--
-- Name: fee_payments fee_payments_student_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.fee_payments
    ADD CONSTRAINT fee_payments_student_id_fkey FOREIGN KEY (student_id) REFERENCES dept.students(student_id) ON DELETE CASCADE;


--
-- Name: lecturer_course_assignments lecturer_course_assignments_course_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_course_assignments
    ADD CONSTRAINT lecturer_course_assignments_course_id_fkey FOREIGN KEY (course_id) REFERENCES dept.courses(course_id) ON DELETE CASCADE;


--
-- Name: lecturer_course_assignments lecturer_course_assignments_lecturer_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_course_assignments
    ADD CONSTRAINT lecturer_course_assignments_lecturer_id_fkey FOREIGN KEY (lecturer_id) REFERENCES dept.lecturers(lecturer_id) ON DELETE CASCADE;


--
-- Name: lecturer_ta_assignments lecturer_ta_assignments_course_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments
    ADD CONSTRAINT lecturer_ta_assignments_course_id_fkey FOREIGN KEY (course_id) REFERENCES dept.courses(course_id) ON DELETE CASCADE;


--
-- Name: lecturer_ta_assignments lecturer_ta_assignments_lecturer_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments
    ADD CONSTRAINT lecturer_ta_assignments_lecturer_id_fkey FOREIGN KEY (lecturer_id) REFERENCES dept.lecturers(lecturer_id) ON DELETE CASCADE;


--
-- Name: lecturer_ta_assignments lecturer_ta_assignments_ta_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.lecturer_ta_assignments
    ADD CONSTRAINT lecturer_ta_assignments_ta_id_fkey FOREIGN KEY (ta_id) REFERENCES dept.teaching_assistants(ta_id) ON DELETE CASCADE;


--
-- Name: teaching_assistants teaching_assistants_student_id_fkey; Type: FK CONSTRAINT; Schema: dept; Owner: postgres
--

ALTER TABLE ONLY dept.teaching_assistants
    ADD CONSTRAINT teaching_assistants_student_id_fkey FOREIGN KEY (student_id) REFERENCES dept.students(student_id);


--
-- PostgreSQL database dump complete
--

\unrestrict FmT2IRzL0jZMlDvagfdCv03E4toImqXB5pyhc3SOD4Iag0pnexKjHI3mV87uOrB

