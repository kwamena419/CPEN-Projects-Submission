from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, ListFlowable, ListItem
)

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="TitleCustom", fontSize=18, leading=22, spaceAfter=6, alignment=TA_CENTER, fontName="Helvetica-Bold"))
styles.add(ParagraphStyle(name="Subtitle", fontSize=11, leading=14, alignment=TA_CENTER, textColor=colors.HexColor("#555555"), spaceAfter=18))
styles.add(ParagraphStyle(name="H1", fontSize=14, leading=18, spaceBefore=16, spaceAfter=8, fontName="Helvetica-Bold", textColor=colors.HexColor("#1d4ed8")))
styles.add(ParagraphStyle(name="H2", fontSize=12, leading=15, spaceBefore=10, spaceAfter=6, fontName="Helvetica-Bold"))
styles.add(ParagraphStyle(name="Body", fontSize=10, leading=15, spaceAfter=6))
styles.add(ParagraphStyle(name="CodeBlock", fontSize=8.5, leading=11, fontName="Courier", backColor=colors.HexColor("#f4f6f8"),
                           borderPadding=6, leftIndent=6))
styles.add(ParagraphStyle(name="Small", fontSize=8.5, leading=11, textColor=colors.HexColor("#666666")))

story = []

story.append(Paragraph("University of Ghana", styles["TitleCustom"]))
story.append(Paragraph("College of Basic and Applied Sciences — School of Engineering Sciences", styles["Subtitle"]))
story.append(Paragraph("CPEN 208: Introduction to Software Engineering — Project 1", styles["H1"]))
story.append(Paragraph("Computer Engineering Department Portal — Project Report", styles["H2"]))
story.append(Paragraph("Submitted by: Kwamena Mensah &nbsp;&nbsp;|&nbsp;&nbsp; First Semester 2025/2026", styles["Small"]))
story.append(Spacer(1, 14))

# 1. Overview
story.append(Paragraph("1. Overview", styles["H1"]))
story.append(Paragraph(
    "This project implements a relational database and a Next.js 14 web application for a "
    "software system the Computer Engineering Department intends to develop. The system "
    "provides five core functionalities: student personal information, student fee payments, "
    "course enrollment, lecturer-to-course assignment, and lecturer-to-TA assignment. "
    "The database is implemented in PostgreSQL, and the web front end provides login, "
    "registration, and a dashboard with a dedicated page for each functionality.",
    styles["Body"]))

# 2. Database design
story.append(Paragraph("2. Database design", styles["H1"]))
story.append(Paragraph(
    "The database is named <b>cpen_dept_db</b> with all objects created inside a dedicated "
    "schema named <b>dept</b>. The following tables were created:", styles["Body"]))

tables_info = [
    ["Table", "Purpose"],
    ["students", "Student personal information and login credentials"],
    ["fee_structure", "Amount due per level per academic year"],
    ["fee_payments", "Individual payments made by students"],
    ["courses", "Course catalogue"],
    ["enrollments", "Which students are enrolled in which courses"],
    ["lecturers", "Lecturer personal information"],
    ["teaching_assistants", "TA personal information (optionally linked to a student)"],
    ["lecturer_course_assignments", "Which lecturer teaches which course"],
    ["lecturer_ta_assignments", "Which TA supports which lecturer on which course"],
]
t = Table(tables_info, colWidths=[1.8 * inch, 4.4 * inch])
t.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1d4ed8")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ("FONTSIZE", (0, 0), (-1, -1), 9),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#dddddd")),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f8fa")]),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(t)
story.append(Spacer(1, 8))
story.append(Paragraph(
    "Referential integrity is enforced with foreign keys throughout (e.g. every payment and "
    "enrollment references a student, every assignment references a lecturer and a course). "
    "Unique constraints prevent duplicate enrollments and duplicate assignments for the same "
    "academic year. Full DDL is in <font name='Courier'>db/01_schema.sql</font>.",
    styles["Body"]))

# 3. Sample data
story.append(Paragraph("3. Sample data", styles["H1"]))
story.append(Paragraph(
    "Sample data was inserted for five students (including the developer, Kwamena Mensah, "
    "as required), a fee structure for levels 100-400 in academic year 2025/2026, six "
    "courses drawn from the department's own curriculum (CPEN 202, CPEN 206, CPEN 208, "
    "SENG 202, plus two others), three lecturers, two teaching assistants, and matching "
    "enrollment, payment, and assignment records. The insert scripts are in "
    "<font name='Courier'>db/02_seed.sql</font>.", styles["Body"]))

# 4. Function
story.append(Paragraph("4. Outstanding fees function", styles["H1"]))
story.append(Paragraph(
    "A PL/pgSQL function, <font name='Courier'>get_outstanding_fees(academic_year)</font>, "
    "calculates the outstanding balance for every student and returns the result as a JSON "
    "array, as required by the brief. For each student it looks up the fee due for their "
    "level/year from <font name='Courier'>fee_structure</font>, sums their payments from "
    "<font name='Courier'>fee_payments</font> for that year, and returns the difference.",
    styles["Body"]))
story.append(Paragraph("Example call and output:", styles["Body"]))
story.append(Paragraph(
    "SELECT get_outstanding_fees('2025/2026');<br/><br/>"
    "[{&quot;student_id&quot;:1,&quot;student_number&quot;:&quot;10987654&quot;,"
    "&quot;full_name&quot;:&quot;Kwamena Mensah&quot;,&quot;level&quot;:300,"
    "&quot;amount_due&quot;:5000.00,&quot;amount_paid&quot;:3000.00,"
    "&quot;outstanding_balance&quot;:2000.00}, ...]",
    styles["CodeBlock"]))
story.append(Paragraph(
    "This function was tested directly in psql and through the web application (both the "
    "dashboard overview page and the fees page call it), and correctly recalculates the "
    "balance immediately after a new payment is recorded.", styles["Body"]))

# 5. Web application
story.append(Paragraph("5. Web application", styles["H1"]))
story.append(Paragraph(
    "The web application is built with Next.js 14 (App Router). It provides:", styles["Body"]))
story.append(ListFlowable([
    ListItem(Paragraph("<b>Register</b> — creates a new student account (hashed password, JWT session cookie).", styles["Body"])),
    ListItem(Paragraph("<b>Login</b> — authenticates against the students table and issues a JWT session cookie.", styles["Body"])),
    ListItem(Paragraph("<b>Dashboard</b> — protected route (redirects to /login if not signed in) with an overview page and a sidebar linking to all five functionalities.", styles["Body"])),
], bulletType="bullet", start="•"))
story.append(Paragraph("Each of the five functionality pages provides a form to add a new record and a table listing all existing records, backed by its own REST API route under <font name='Courier'>/api</font>:", styles["Body"]))
api_table = [
    ["Page", "Route"],
    ["1. Student information", "/dashboard/students → /api/students"],
    ["2. Fees payments", "/dashboard/fees → /api/fees"],
    ["3. Course enrollment", "/dashboard/enrollment → /api/enrollments"],
    ["4. Lecturer to course", "/dashboard/course-assignment → /api/course-assignments"],
    ["5. Lecturer to TA", "/dashboard/ta-assignment → /api/ta-assignments"],
]
api_table = [[Paragraph(c, styles["Body"]) if r == 0 else Paragraph(f"<font name='Courier' size=7.5>{c}</font>", styles["Body"]) for c in row] for r, row in enumerate(api_table)]
t2 = Table(api_table, colWidths=[1.9 * inch, 4.3 * inch])
t2.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1d4ed8")),
    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
    ("FONTSIZE", (0, 0), (-1, -1), 8.5),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#dddddd")),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f8fa")]),
    ("TOPPADDING", (0, 0), (-1, -1), 5),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
]))
story.append(t2)
story.append(Spacer(1, 8))
story.append(Paragraph(
    "All API routes check for a valid session (except register/login) before touching the "
    "database, and reject duplicate records with a friendly error message (e.g. re-enrolling "
    "a student in the same course, or registering an email/student number that already exists).",
    styles["Body"]))

story.append(PageBreak())

# 6. Testing
story.append(Paragraph("6. Testing performed", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("Ran the schema, seed, and function scripts against a fresh PostgreSQL 16 instance with no errors.", styles["Body"])),
    ListItem(Paragraph("Called get_outstanding_fees('2025/2026') directly in psql and confirmed correct JSON output for all five seeded students.", styles["Body"])),
    ListItem(Paragraph("Started the Next.js app and confirmed / redirects to /login, and /login and /register render correctly (HTTP 200).", styles["Body"])),
    ListItem(Paragraph("Logged in with a seeded account and confirmed the session cookie is issued and the dashboard renders live data from the database.", styles["Body"])),
    ListItem(Paragraph("Loaded all five functionality pages while authenticated and confirmed each returns HTTP 200 with the correct data.", styles["Body"])),
    ListItem(Paragraph("Submitted the add-record form on each page (new student, new payment, new enrollment, new course assignment, new TA assignment) via the API and confirmed each insert succeeded.", styles["Body"])),
    ListItem(Paragraph("Recorded a new payment for an existing student and confirmed get_outstanding_fees() immediately reflected the reduced balance (GH₵2000.00 → GH₵1500.00).", styles["Body"])),
], bulletType="bullet", start="•"))

# 7. Assumptions
story.append(Paragraph("7. Assumptions made", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("Database name: cpen_dept_db; all tables live in a single schema, dept.", styles["Body"])),
    ListItem(Paragraph("Fee amounts are defined per level per academic year, rather than per student, since that reflects how university fees are typically billed.", styles["Body"])),
    ListItem(Paragraph("Teaching assistants are modelled as their own entity, optionally linked to a students row, since TAs are usually senior students but the requirement doesn't guarantee that.", styles["Body"])),
    ListItem(Paragraph("The student account created at registration is the login used for the Next.js app (login/register/dashboard), satisfying part 2 of the brief; the same authenticated session is used to manage all five functionalities from the dashboard for simplicity.", styles["Body"])),
], bulletType="bullet", start="•"))

# 8. Submission contents
story.append(Paragraph("8. Submission contents", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("Source code of the Next.js 14 application (app/, lib/).", styles["Body"])),
    ListItem(Paragraph("All database scripts (db/01_schema.sql, db/02_seed.sql, db/03_functions.sql).", styles["Body"])),
    ListItem(Paragraph("A backup of the database (db/backup/, both plain SQL and pg_dump custom format).", styles["Body"])),
    ListItem(Paragraph("This report (PDF).", styles["Body"])),
], bulletType="bullet", start="•"))

doc = SimpleDocTemplate(
    "/home/claude/cpen208-project1/CPEN208_Project1_Report.pdf",
    pagesize=letter,
    topMargin=0.7 * inch, bottomMargin=0.7 * inch,
    leftMargin=0.8 * inch, rightMargin=0.8 * inch,
)
doc.build(story)
print("done")
