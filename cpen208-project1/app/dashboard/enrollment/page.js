import { query } from "@/lib/db";
import AddEnrollmentForm from "./AddEnrollmentForm";

async function getData() {
  const [enrollments, students, courses] = await Promise.all([
    query(
      `SELECT e.enrollment_id, s.first_name || ' ' || s.last_name AS student_name, s.student_number,
              c.course_code, c.course_title, e.academic_year, e.enrolled_on
       FROM dept.enrollments e
       JOIN dept.students s ON s.student_id = e.student_id
       JOIN dept.courses c ON c.course_id = e.course_id
       ORDER BY e.enrollment_id DESC`
    ),
    query(`SELECT student_id, student_number, first_name, last_name FROM dept.students ORDER BY last_name`),
    query(`SELECT course_id, course_code, course_title FROM dept.courses ORDER BY course_code`),
  ]);
  return { enrollments: enrollments.rows, students: students.rows, courses: courses.rows };
}

export default async function EnrollmentPage() {
  const { enrollments, students, courses } = await getData();

  return (
    <>
      <div className="page-header">
        <h1>3. Course enrollment</h1>
        <p>Enroll students into courses for the academic year</p>
      </div>

      <div className="card">
        <h3>Enroll a student</h3>
        <AddEnrollmentForm students={students} courses={courses} />
      </div>

      <div className="card">
        <h3>All enrollments ({enrollments.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Year</th>
              <th>Enrolled on</th>
            </tr>
          </thead>
          <tbody>
            {enrollments.map((e) => (
              <tr key={e.enrollment_id}>
                <td>{e.student_name} ({e.student_number})</td>
                <td>{e.course_code} — {e.course_title}</td>
                <td>{e.academic_year}</td>
                <td>{new Date(e.enrolled_on).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
