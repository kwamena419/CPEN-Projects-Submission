import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

async function getStats() {
  const [students, courses, lecturers, feesResult] = await Promise.all([
    query("SELECT COUNT(*)::int AS count FROM dept.students"),
    query("SELECT COUNT(*)::int AS count FROM dept.courses"),
    query("SELECT COUNT(*)::int AS count FROM dept.lecturers"),
    query("SELECT get_outstanding_fees('2025/2026') AS data"),
  ]);

  const feesData = feesResult.rows[0].data || [];
  const totalOutstanding = feesData.reduce((sum, r) => sum + Number(r.outstanding_balance), 0);

  return {
    studentCount: students.rows[0].count,
    courseCount: courses.rows[0].count,
    lecturerCount: lecturers.rows[0].count,
    totalOutstanding,
    feesData,
  };
}

export default async function DashboardPage() {
  const session = getSession();
  const stats = await getStats();

  return (
    <>
      <div className="page-header">
        <h1>Welcome, {session.name}</h1>
        <p>Overview of the Computer Engineering Department database</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="label">Students</div>
          <div className="value">{stats.studentCount}</div>
        </div>
        <div className="stat-card">
          <div className="label">Courses</div>
          <div className="value">{stats.courseCount}</div>
        </div>
        <div className="stat-card">
          <div className="label">Lecturers</div>
          <div className="value">{stats.lecturerCount}</div>
        </div>
        <div className="stat-card">
          <div className="label">Outstanding fees (all)</div>
          <div className="value">GH₵ {stats.totalOutstanding.toFixed(2)}</div>
        </div>
      </div>

      <div className="card">
        <h3>Outstanding fees by student — get_outstanding_fees(&apos;2025/2026&apos;)</h3>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Level</th>
              <th>Amount due</th>
              <th>Amount paid</th>
              <th>Outstanding</th>
            </tr>
          </thead>
          <tbody>
            {stats.feesData.map((row) => (
              <tr key={row.student_id}>
                <td>{row.full_name} <span style={{ color: "var(--muted)" }}>({row.student_number})</span></td>
                <td>{row.level}</td>
                <td>GH₵ {Number(row.amount_due).toFixed(2)}</td>
                <td>GH₵ {Number(row.amount_paid).toFixed(2)}</td>
                <td>
                  {Number(row.outstanding_balance) > 0 ? (
                    <span className="badge badge-danger">GH₵ {Number(row.outstanding_balance).toFixed(2)}</span>
                  ) : (
                    <span className="badge badge-success">Paid up</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
