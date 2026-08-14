import { query } from "@/lib/db";
import AddStudentForm from "./AddStudentForm";

async function getStudents() {
  const result = await query(
    `SELECT student_id, student_number, first_name, last_name, email, phone, level, programme
     FROM dept.students ORDER BY student_id`
  );
  return result.rows;
}

export default async function StudentsPage() {
  const students = await getStudents();

  return (
    <>
      <div className="page-header">
        <h1>1. Student personal information</h1>
        <p>All students registered in the Computer Engineering Department</p>
      </div>

      <div className="card">
        <h3>Add a student</h3>
        <AddStudentForm />
      </div>

      <div className="card">
        <h3>All students ({students.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Student no.</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Level</th>
              <th>Programme</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.student_id}>
                <td>{s.student_number}</td>
                <td>{s.first_name} {s.last_name}</td>
                <td>{s.email}</td>
                <td>{s.phone || "—"}</td>
                <td>{s.level}</td>
                <td>{s.programme}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
