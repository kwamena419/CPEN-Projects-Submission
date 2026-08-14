import { query } from "@/lib/db";
import AddPaymentForm from "./AddPaymentForm";

async function getData() {
  const [payments, students, feesFn] = await Promise.all([
    query(
      `SELECT fp.payment_id, s.first_name || ' ' || s.last_name AS student_name, s.student_number,
              fp.academic_year, fp.amount_paid, fp.payment_date, fp.payment_method
       FROM dept.fee_payments fp
       JOIN dept.students s ON s.student_id = fp.student_id
       ORDER BY fp.payment_date DESC, fp.payment_id DESC`
    ),
    query(`SELECT student_id, student_number, first_name, last_name FROM dept.students ORDER BY last_name`),
    query(`SELECT get_outstanding_fees('2025/2026') AS data`),
  ]);
  return {
    payments: payments.rows,
    students: students.rows,
    outstanding: feesFn.rows[0].data || [],
  };
}

export default async function FeesPage() {
  const { payments, students, outstanding } = await getData();

  return (
    <>
      <div className="page-header">
        <h1>2. Student fees payments</h1>
        <p>Record payments and track outstanding balances per student</p>
      </div>

      <div className="card">
        <h3>Record a payment</h3>
        <AddPaymentForm students={students} />
      </div>

      <div className="card">
        <h3>Outstanding balances — get_outstanding_fees()</h3>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Level</th>
              <th>Due</th>
              <th>Paid</th>
              <th>Balance</th>
            </tr>
          </thead>
          <tbody>
            {outstanding.map((row) => (
              <tr key={row.student_id}>
                <td>{row.full_name} ({row.student_number})</td>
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

      <div className="card">
        <h3>Payment history ({payments.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Year</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.payment_id}>
                <td>{p.student_name} ({p.student_number})</td>
                <td>{p.academic_year}</td>
                <td>GH₵ {Number(p.amount_paid).toFixed(2)}</td>
                <td>{new Date(p.payment_date).toLocaleDateString()}</td>
                <td>{p.payment_method}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
