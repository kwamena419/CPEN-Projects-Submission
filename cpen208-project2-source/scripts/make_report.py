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
cell = ParagraphStyle(name="Cell", fontSize=8.5, leading=11, fontName="Helvetica")
cellMono = ParagraphStyle(name="CellMono", fontSize=7.8, leading=10, fontName="Courier")
cellHead = ParagraphStyle(name="CellHead", fontSize=8.5, leading=11, fontName="Helvetica-Bold", textColor=colors.white)

story = []

story.append(Paragraph("University of Ghana", styles["TitleCustom"]))
story.append(Paragraph("College of Basic and Applied Sciences — School of Engineering Sciences", styles["Subtitle"]))
story.append(Paragraph("CPEN 208: Introduction to Software Engineering — Project 2", styles["H1"]))
story.append(Paragraph("Department REST API Service — Project Report", styles["H2"]))
story.append(Paragraph("Submitted by: Kwamena Mensah &nbsp;&nbsp;|&nbsp;&nbsp; First Semester 2025/2026", styles["Small"]))
story.append(Spacer(1, 14))

# 1. Overview
story.append(Paragraph("1. Overview", styles["H1"]))
story.append(Paragraph(
    "Project 2 required building an API/web service implementing the functions created in "
    "Project 1. This report covers a standalone REST API built with Node.js, Express, and "
    "TypeScript, running against the same <font name='Courier'>cpen_dept_db</font> PostgreSQL "
    "database and schema (<font name='Courier'>dept</font>) created for Project 1 — the same "
    "database name, tables, sample data, and <font name='Courier'>get_outstanding_fees()</font> "
    "function are reused, since the brief asks for a service layer around the existing "
    "database rather than a new one.", styles["Body"]))
story.append(Paragraph(
    "The service exposes all five functionalities from Project 1 as authenticated JSON "
    "endpoints with full create/read/update/delete (CRUD) support where it makes sense, plus "
    "a dedicated endpoint that wraps the outstanding-fees database function.", styles["Body"]))

# 2. Architecture
story.append(Paragraph("2. Architecture", styles["H1"]))
story.append(Paragraph(
    "The service is a single Express application (<font name='Courier'>src/index.ts</font>) "
    "that mounts one router per resource. A shared PostgreSQL connection pool "
    "(<font name='Courier'>src/db.ts</font>) sets <font name='Courier'>search_path</font> to "
    "<font name='Courier'>dept, public</font> on every new connection, so routes can call "
    "tables and the fee function without schema-qualifying every query. Authentication is "
    "handled with JSON Web Tokens: <font name='Courier'>/api/auth/login</font> and "
    "<font name='Courier'>/api/auth/register</font> issue a signed token, and a "
    "<font name='Courier'>requireAuth</font> middleware (<font name='Courier'>src/auth.ts</font>) "
    "checks the <font name='Courier'>Authorization: Bearer &lt;token&gt;</font> header on every "
    "other route.", styles["Body"]))

# 3. Endpoints
story.append(Paragraph("3. Endpoints implemented", styles["H1"]))
data = [
    ["Functionality", "Method / Path", "Notes"],
    ["Auth", "POST /api/auth/register", "Create account, returns JWT"],
    ["", "POST /api/auth/login", "Returns JWT"],
    ["1. Student info", "GET /api/students", "List all"],
    ["", "GET /api/students/:id", "Get one"],
    ["", "POST /api/students", "Create"],
    ["", "PUT /api/students/:id", "Update"],
    ["", "DELETE /api/students/:id", "Delete"],
    ["2. Fees payments", "GET /api/fees", "List all payments"],
    ["", "GET /api/fees/outstanding", "Calls get_outstanding_fees()"],
    ["", "POST /api/fees", "Record a payment"],
    ["", "DELETE /api/fees/:id", "Delete a payment"],
    ["3. Enrollment", "GET /api/courses, POST /api/courses", "Course catalogue"],
    ["", "GET /api/enrollments", "List enrollments"],
    ["", "POST /api/enrollments", "Enroll a student"],
    ["", "DELETE /api/enrollments/:id", "Remove enrollment"],
    ["4. Lecturer→course", "GET/POST /api/course-assignments", "Assign lecturer to course"],
    ["", "DELETE /api/course-assignments/:id", "Remove assignment"],
    ["5. Lecturer→TA", "GET/POST /api/ta-assignments", "Assign TA to lecturer/course"],
    ["", "DELETE /api/ta-assignments/:id", "Remove assignment"],
]
rows = [[Paragraph(c, cellHead) if r == 0 else Paragraph(c, cellMono if col == 1 else cell) for col, c in enumerate(row)] for r, row in enumerate(data)]
t = Table(rows, colWidths=[1.3 * inch, 2.7 * inch, 2.2 * inch], repeatRows=1)
t.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1d4ed8")),
    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#dddddd")),
    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f8fa")]),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("TOPPADDING", (0, 0), (-1, -1), 4),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
]))
story.append(t)
story.append(Spacer(1, 8))
story.append(Paragraph(
    "Every write route validates required fields, and Postgres unique-constraint violations "
    "(error code 23505 — e.g. a duplicate enrollment or a re-used email) are caught and "
    "returned as a 409 Conflict with a readable message rather than a raw 500 error. Routes "
    "with no <font name='Courier'>Authorization</font> header, or an invalid/expired token, "
    "return 401.", styles["Body"]))

story.append(PageBreak())

# 4. Outstanding fees endpoint
story.append(Paragraph("4. The outstanding fees endpoint", styles["H1"]))
story.append(Paragraph(
    "GET /api/fees/outstanding wraps the get_outstanding_fees(academic_year) function built "
    "in Project 1, so the API returns the same JSON shape the database function produces "
    "directly:", styles["Body"]))
story.append(Paragraph(
    "GET /api/fees/outstanding?academic_year=2025/2026<br/><br/>"
    "[{&quot;student_id&quot;:1,&quot;student_number&quot;:&quot;10987654&quot;,"
    "&quot;full_name&quot;:&quot;Kwamena Mensah&quot;,&quot;level&quot;:300,"
    "&quot;academic_year&quot;:&quot;2025/2026&quot;,&quot;amount_due&quot;:5000,"
    "&quot;amount_paid&quot;:3000,&quot;outstanding_balance&quot;:2000}, ...]",
    styles["CodeBlock"]))

# 5. Testing
story.append(Paragraph("5. Testing performed", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("Compiled the TypeScript source with tsc — no type errors.", styles["Body"])),
    ListItem(Paragraph("Started the compiled service and confirmed GET /api/health returns 200.", styles["Body"])),
    ListItem(Paragraph("Logged in with a seeded account via POST /api/auth/login and received a valid JWT.", styles["Body"])),
    ListItem(Paragraph("Called every GET endpoint with the token and confirmed correct row counts (5 students, 6 courses, 12 enrollments, 3 lecturers, 2 TAs, 6 course assignments, 2 TA assignments).", styles["Body"])),
    ListItem(Paragraph("Called GET /api/fees/outstanding and confirmed it returns the same JSON the get_outstanding_fees() function produces in psql.", styles["Body"])),
    ListItem(Paragraph("Exercised full CRUD on students: POST created a record, PUT updated it, DELETE removed it, each confirmed by response body.", styles["Body"])),
    ListItem(Paragraph("Recorded a new fee payment via POST /api/fees, then re-called /api/fees/outstanding and confirmed the balance for that student dropped by exactly the payment amount (GH₵2000.00 → GH₵1500.00).", styles["Body"])),
    ListItem(Paragraph("Confirmed duplicate-record protection: re-enrolling a student in a course they're already enrolled in returns 409 Conflict with a clear message.", styles["Body"])),
    ListItem(Paragraph("Confirmed auth protection: calling a protected route with no Authorization header returns 401.", styles["Body"])),
    ListItem(Paragraph("Reset the database to a clean seeded state and produced fresh SQL and custom-format backups for submission.", styles["Body"])),
], bulletType="bullet", start="•"))

# 6. Notes
story.append(Paragraph("6. Notes and assumptions", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("The database is unchanged from Project 1 (same name, schema, tables, sample data, and function) — Project 2 adds an API layer on top rather than a new database.", styles["Body"])),
    ListItem(Paragraph("Auth uses stateless JWT bearer tokens rather than cookies, since this is a plain API service rather than a browser app — any HTTP client (curl, Postman, a future frontend) can call it the same way.", styles["Body"])),
    ListItem(Paragraph("CRUD is complete (create/read/update/delete) for the resources it makes sense for (students, payments, enrollments, assignments); course and lecturer/TA records are read/create only, since editing a course catalogue or lecturer roster wasn't part of the required functionality.", styles["Body"])),
], bulletType="bullet", start="•"))

# 7. Submission contents
story.append(Paragraph("7. Submission contents", styles["H1"]))
story.append(ListFlowable([
    ListItem(Paragraph("Source code of the API/web service application (src/).", styles["Body"])),
    ListItem(Paragraph("All database scripts used to create the database (db/01_schema.sql, db/02_seed.sql, db/03_functions.sql — same as Project 1).", styles["Body"])),
    ListItem(Paragraph("A backup of the database (db/backup/, plain SQL and pg_dump custom format).", styles["Body"])),
    ListItem(Paragraph("This report (PDF).", styles["Body"])),
], bulletType="bullet", start="•"))

doc = SimpleDocTemplate(
    "/home/claude/cpen208-project2-api/CPEN208_Project2_Report.pdf",
    pagesize=letter,
    topMargin=0.7 * inch, bottomMargin=0.7 * inch,
    leftMargin=0.8 * inch, rightMargin=0.8 * inch,
)
doc.build(story)
print("done")
