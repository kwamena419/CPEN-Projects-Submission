import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT e.enrollment_id, e.student_id, s.first_name || ' ' || s.last_name AS student_name,
            s.student_number, e.course_id, c.course_code, c.course_title, e.academic_year, e.enrolled_on
     FROM dept.enrollments e
     JOIN dept.students s ON s.student_id = e.student_id
     JOIN dept.courses c ON c.course_id = e.course_id
     ORDER BY e.enrollment_id DESC`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req) {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { student_id, course_id, academic_year } = await req.json();
    if (!student_id || !course_id || !academic_year) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const result = await query(
      `INSERT INTO dept.enrollments (student_id, course_id, academic_year)
       VALUES ($1,$2,$3) RETURNING enrollment_id`,
      [student_id, course_id, academic_year]
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    if (err.code === "23505") {
      return NextResponse.json({ error: "This student is already enrolled in this course for this year" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to enroll student" }, { status: 500 });
  }
}
