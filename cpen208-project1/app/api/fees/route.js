import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT fp.payment_id, fp.student_id, s.first_name || ' ' || s.last_name AS student_name,
            s.student_number, fp.academic_year, fp.amount_paid, fp.payment_date, fp.payment_method
     FROM dept.fee_payments fp
     JOIN dept.students s ON s.student_id = fp.student_id
     ORDER BY fp.payment_date DESC, fp.payment_id DESC`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req) {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { student_id, academic_year, amount_paid, payment_method } = await req.json();
    if (!student_id || !academic_year || !amount_paid) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const result = await query(
      `INSERT INTO dept.fee_payments (student_id, academic_year, amount_paid, payment_method)
       VALUES ($1,$2,$3,COALESCE($4,'Mobile Money'))
       RETURNING payment_id`,
      [student_id, academic_year, amount_paid, payment_method || null]
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to record payment" }, { status: 500 });
  }
}
