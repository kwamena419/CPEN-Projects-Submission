import { query } from "@/lib/db";
import AddAssignmentForm from "./AddAssignmentForm";

async function getData() {
  const [assignments, lecturers, courses] = await Promise.all([
    query(
      `SELECT lca.assignment_id, l.first_name || ' ' || l.last_name AS lecturer_name,
              c.course_code, c.course_title, lca.academic_year
       FROM dept.lecturer_course_assignments lca
       JOIN dept.lecturers l ON l.lecturer_id = lca.lecturer_id
       JOIN dept.courses c ON c.course_id = lca.course_id
       ORDER BY lca.assignment_id DESC`
    ),
    query(`SELECT lecturer_id, first_name, last_name FROM dept.lecturers ORDER BY last_name`),
    query(`SELECT course_id, course_code, course_title FROM dept.courses ORDER BY course_code`),
  ]);
  return { assignments: assignments.rows, lecturers: lecturers.rows, courses: courses.rows };
}

export default async function CourseAssignmentPage() {
  const { assignments, lecturers, courses } = await getData();

  return (
    <>
      <div className="page-header">
        <h1>4. Lecturer to course assignment</h1>
        <p>Assign lecturers to teach specific courses each academic year</p>
      </div>

      <div className="card">
        <h3>Assign a lecturer to a course</h3>
        <AddAssignmentForm lecturers={lecturers} courses={courses} />
      </div>

      <div className="card">
        <h3>All assignments ({assignments.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Lecturer</th>
              <th>Course</th>
              <th>Year</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.assignment_id}>
                <td>{a.lecturer_name}</td>
                <td>{a.course_code} — {a.course_title}</td>
                <td>{a.academic_year}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
