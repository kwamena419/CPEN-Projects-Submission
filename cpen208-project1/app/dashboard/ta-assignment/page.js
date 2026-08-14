import { query } from "@/lib/db";
import AddTAAssignmentForm from "./AddTAAssignmentForm";

async function getData() {
  const [assignments, lecturers, tas, courses] = await Promise.all([
    query(
      `SELECT lta.assignment_id, l.first_name || ' ' || l.last_name AS lecturer_name,
              t.first_name || ' ' || t.last_name AS ta_name,
              c.course_code, c.course_title, lta.academic_year
       FROM dept.lecturer_ta_assignments lta
       JOIN dept.lecturers l ON l.lecturer_id = lta.lecturer_id
       JOIN dept.teaching_assistants t ON t.ta_id = lta.ta_id
       JOIN dept.courses c ON c.course_id = lta.course_id
       ORDER BY lta.assignment_id DESC`
    ),
    query(`SELECT lecturer_id, first_name, last_name FROM dept.lecturers ORDER BY last_name`),
    query(`SELECT ta_id, first_name, last_name FROM dept.teaching_assistants ORDER BY last_name`),
    query(`SELECT course_id, course_code, course_title FROM dept.courses ORDER BY course_code`),
  ]);
  return { assignments: assignments.rows, lecturers: lecturers.rows, tas: tas.rows, courses: courses.rows };
}

export default async function TAAssignmentPage() {
  const { assignments, lecturers, tas, courses } = await getData();

  return (
    <>
      <div className="page-header">
        <h1>5. Lecturer to TA assignment</h1>
        <p>Assign teaching assistants to support lecturers on specific courses</p>
      </div>

      <div className="card">
        <h3>Assign a TA</h3>
        <AddTAAssignmentForm lecturers={lecturers} tas={tas} courses={courses} />
      </div>

      <div className="card">
        <h3>All TA assignments ({assignments.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Lecturer</th>
              <th>TA</th>
              <th>Course</th>
              <th>Year</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.assignment_id}>
                <td>{a.lecturer_name}</td>
                <td>{a.ta_name}</td>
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
